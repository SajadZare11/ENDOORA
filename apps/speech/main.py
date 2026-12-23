r"""
Endoora Unified Domestic Speech Microservice (Kokoro-82M TTS + faster-whisper STT)
==================================================================================

100% self-hosted, Net Melli compliant speech engine serving:
  - GET /synthesize           : Studio-grade Kokoro-82M MP3 TTS with persistent SHA-256 disk cache
  - POST /synthesize          : JSON body equivalent of /synthesize
  - POST /transcribe          : Offline faster-whisper STT (default: small.en int8, configurable to large-v3-turbo)
  - POST /pronunciation/score : Local wav2vec2 XLS-R 300M ONNX phoneme forced-aligner & GOP acoustic scorer
  - GET /health               : Liveness & readiness diagnostics

Run locally:
  .\.venv\Scripts\uvicorn.exe apps.speech.main:app --host 127.0.0.1 --port 8001
"""

from __future__ import annotations

import asyncio
import collections
import hashlib
import logging
import os
import re
import tempfile
import threading
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import lameenc
import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, Field
from scipy.signal import butter, filtfilt

try:
    from apps.speech.phoneme_aligner import Wav2Vec2PhonemeAligner
except ImportError:
    from .phoneme_aligner import Wav2Vec2PhonemeAligner

logger = logging.getLogger("endoora.speech")
logging.basicConfig(
    level=os.getenv("ENDOORA_SPEECH_LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

# ==================== Paths & Configuration ====================
REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_CACHE_ROOT = REPO_ROOT / ".cache"

KOKORO_CACHE_DIR = Path(
    os.getenv("ENDOORA_KOKORO_CACHE_DIR", str(DEFAULT_CACHE_ROOT / "kokoro"))
)
WHISPER_CACHE_DIR = Path(
    os.getenv("ENDOORA_WHISPER_CACHE_DIR", str(DEFAULT_CACHE_ROOT / "whisper"))
)
TTS_CACHE_DIR = Path(
    os.getenv("ENDOORA_TTS_CACHE_DIR", str(DEFAULT_CACHE_ROOT / "tts-cache"))
)

TTS_CACHE_MAX_BYTES = int(os.getenv("ENDOORA_TTS_CACHE_MAX_MB", "512")) * 1024 * 1024
TTS_MAX_CHARS = int(os.getenv("ENDOORA_TTS_MAX_CHARS", "300"))
STT_MAX_BYTES = int(os.getenv("ENDOORA_STT_MAX_MB", "10")) * 1024 * 1024
STT_MAX_SECONDS = float(os.getenv("ENDOORA_STT_MAX_SECONDS", "90"))

TTS_RATE_LIMIT_PER_MIN = int(os.getenv("ENDOORA_TTS_RATE_LIMIT", "90"))
STT_RATE_LIMIT_PER_MIN = int(os.getenv("ENDOORA_STT_RATE_LIMIT", "25"))
MAX_CONCURRENT_TTS = max(1, int(os.getenv("ENDOORA_SPEECH_MAX_CONCURRENT_TTS", "4")))
MAX_CONCURRENT_STT = max(1, int(os.getenv("ENDOORA_SPEECH_MAX_CONCURRENT_STT", "2")))
SPEECH_QUEUE_TIMEOUT_SECONDS = max(1.0, float(os.getenv("ENDOORA_SPEECH_QUEUE_TIMEOUT_SECONDS", "15")))

WHISPER_MODEL_NAME = os.getenv("ENDOORA_WHISPER_MODEL", "small.en").strip() or "small.en"
WHISPER_DEVICE_PREF = os.getenv("ENDOORA_WHISPER_DEVICE", "auto").strip().lower()
WHISPER_COMPUTE_PREF = os.getenv("ENDOORA_WHISPER_COMPUTE_TYPE", "int8").strip().lower()
WHISPER_LOCAL_ONLY = os.getenv("ENDOORA_WHISPER_LOCAL_ONLY", "0").strip() == "1"

SAMPLE_RATE = 24000
TTS_CACHE_SCHEMA_VERSION = "kokoro-v1-mp3-128"

DEFAULT_VOICES = {
    "en-US": "af_heart",
    "en-GB": "bf_emma",
}

ALLOWED_AUDIO_EXTENSIONS = {
    ".webm", ".ogg", ".opus", ".wav", ".mp3", ".mpeg", ".mp4", ".m4a", ".aac", ".flac",
}


# ==================== Sliding-Window Rate Limiter ====================
class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, collections.deque[float]] = {}
        self._lock = threading.Lock()

    def check(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            dq = self._hits.setdefault(key, collections.deque())
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= self.max_requests:
                retry_after = max(1, int(dq[0] + self.window_seconds - now) + 1)
                return False, retry_after
            dq.append(now)
            return True, 0


tts_limiter = SlidingWindowRateLimiter(TTS_RATE_LIMIT_PER_MIN, 60)
stt_limiter = SlidingWindowRateLimiter(STT_RATE_LIMIT_PER_MIN, 60)
tts_semaphore = asyncio.Semaphore(MAX_CONCURRENT_TTS)
stt_semaphore = asyncio.Semaphore(MAX_CONCURRENT_STT)


def _client_ip(request: Request) -> str:
    real_ip = request.headers.get("x-real-ip", "").strip()
    if real_ip:
        return real_ip
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


# ==================== Studio Audio Mastering & Cache ====================
def _clean_text(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = cleaned.replace("—", ", ").replace("–", ", ")
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def _master_and_encode_mp3(samples: np.ndarray, sample_rate: int = SAMPLE_RATE) -> bytes:
    if len(samples) == 0:
        return b""
    audio = samples.astype(np.float32)

    if len(audio) > 64:
        b_hp, a_hp = butter(2, 65.0 / (sample_rate / 2.0), btype="high")
        audio = filtfilt(b_hp, a_hp, audio).astype(np.float32)

    active = audio[np.abs(audio) > 0.015]
    if len(active) > 64:
        active_rms = float(np.sqrt(np.mean(active ** 2))) + 1e-9
        target_rms = 10.0 ** (-17.0 / 20.0)
        audio = audio * min(target_rms / active_rms, 4.0)

    ceiling = 0.89
    audio = ceiling * np.tanh(audio / ceiling)

    # Soft fade-in / fade-out (10ms) to avoid clicks
    fade_len = min(int(sample_rate * 0.01), len(audio) // 4)
    if fade_len > 1:
        ramp = 0.5 * (1.0 - np.cos(np.linspace(0.0, np.pi, fade_len, dtype=np.float32)))
        audio[:fade_len] *= ramp
        audio[-fade_len:] *= ramp[::-1]

    # Small padding for clean HTML5 playback
    pad_lead = np.zeros(int(sample_rate * 0.05), dtype=np.float32)
    pad_tail = np.zeros(int(sample_rate * 0.08), dtype=np.float32)
    audio = np.clip(np.concatenate([pad_lead, audio, pad_tail]), -0.98, 0.98)

    pcm16 = (audio * 32767.0).astype(np.int16)
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(128)
    encoder.set_in_sample_rate(sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return bytes(encoder.encode(pcm16.tobytes()) + encoder.flush())


class PersistentTTSCache:
    def __init__(self, cache_dir: Path, max_bytes: int) -> None:
        self.cache_dir = cache_dir
        self.max_bytes = max_bytes
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()

    def _path_for_key(self, key: str) -> Path:
        return self.cache_dir / f"{key}.mp3"

    def make_key(self, text: str, lang: str, voice: str, speed: float) -> str:
        payload = f"{TTS_CACHE_SCHEMA_VERSION}|{lang}|{voice}|{speed:.2f}|{text}"
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    def get(self, key: str) -> bytes | None:
        p = self._path_for_key(key)
        if not p.exists():
            return None
        try:
            os.utime(p, None)  # Refresh mtime for LRU
            return p.read_bytes()
        except OSError:
            return None

    def put(self, key: str, data: bytes) -> None:
        if not data:
            return
        p = self._path_for_key(key)
        tmp = p.with_suffix(".mp3.tmp")
        with self._lock:
            try:
                tmp.write_bytes(data)
                tmp.replace(p)
                self._evict_if_needed()
            except OSError as exc:
                logger.warning("TTS cache write failed: %s", exc)
                if tmp.exists():
                    tmp.unlink(missing_ok=True)

    def _evict_if_needed(self) -> None:
        files = []
        total = 0
        for f in self.cache_dir.glob("*.mp3"):
            try:
                st = f.stat()
                total += st.st_size
                files.append((st.st_mtime, st.st_size, f))
            except OSError:
                continue
        if total <= self.max_bytes:
            return
        files.sort(key=lambda item: item[0])  # oldest first
        target = int(self.max_bytes * 0.85)
        for _mtime, size, f in files:
            if total <= target:
                break
            try:
                f.unlink(missing_ok=True)
                total -= size
            except OSError:
                continue

    def stats(self) -> dict[str, Any]:
        count = 0
        total_bytes = 0
        for f in self.cache_dir.glob("*.mp3"):
            try:
                total_bytes += f.stat().st_size
                count += 1
            except OSError:
                continue
        return {"files": count, "size_mb": round(total_bytes / (1024 * 1024), 2)}


# ==================== Lazy Thread-Safe Engine Singletons ====================
class SpeechRuntime:
    def __init__(self) -> None:
        self._kokoro = None
        self._kokoro_voices: set[str] = set()
        self._kokoro_lock = threading.Lock()
        self._kokoro_error: str | None = None

        self._whisper = None
        self._whisper_lock = threading.Lock()
        self._whisper_device = "unloaded"
        self._whisper_compute = WHISPER_COMPUTE_PREF
        self._whisper_error: str | None = None

        self.tts_cache = PersistentTTSCache(TTS_CACHE_DIR, TTS_CACHE_MAX_BYTES)

    def get_kokoro(self):
        if self._kokoro is not None:
            return self._kokoro
        with self._kokoro_lock:
            if self._kokoro is not None:
                return self._kokoro
            try:
                from kokoro_onnx import Kokoro

                model_path = KOKORO_CACHE_DIR / "kokoro-v1.0.onnx"
                voices_path = KOKORO_CACHE_DIR / "voices-v1.0.bin"
                if not model_path.exists() or not voices_path.exists():
                    raise FileNotFoundError(
                        f"Kokoro model files missing in {KOKORO_CACHE_DIR}. "
                        "Run scripts/native_audio_engine.py once to cache them."
                    )
                self._kokoro = Kokoro(str(model_path), str(voices_path))
                self._kokoro_voices = set(self._kokoro.get_voices())
                self._kokoro_error = None
                logger.info("Loaded Kokoro-82M (%d voices) from %s", len(self._kokoro_voices), KOKORO_CACHE_DIR)
                return self._kokoro
            except Exception as exc:
                self._kokoro_error = str(exc)
                logger.exception("Failed to initialize Kokoro-82M")
                raise

    def resolve_voice(self, lang: str, requested_voice: str | None) -> tuple[str, str]:
        normalized_lang = "en-GB" if lang.lower().startswith("en-gb") or "uk" in lang.lower() else "en-US"
        kokoro_lang = "en-gb" if normalized_lang == "en-GB" else "en-us"
        if requested_voice and requested_voice in self._kokoro_voices:
            v = requested_voice
            kokoro_lang = "en-gb" if v.startswith("b") else "en-us"
            return v, kokoro_lang
        default_v = DEFAULT_VOICES[normalized_lang]
        if default_v in self._kokoro_voices:
            return default_v, kokoro_lang
        if self._kokoro_voices:
            return sorted(self._kokoro_voices)[0], kokoro_lang
        return default_v, kokoro_lang

    def synthesize_mp3(self, text: str, lang: str, voice: str | None, speed: float) -> tuple[bytes, bool]:
        kokoro = self.get_kokoro()
        chosen_voice, kokoro_lang = self.resolve_voice(lang, voice)
        clamped_speed = round(max(0.6, min(1.5, speed)), 2)
        cleaned = _clean_text(text)

        cache_key = self.tts_cache.make_key(cleaned, kokoro_lang, chosen_voice, clamped_speed)
        cached = self.tts_cache.get(cache_key)
        if cached is not None:
            return cached, True

        with self._kokoro_lock:
            samples, sr = kokoro.create(
                cleaned,
                voice=chosen_voice,
                speed=clamped_speed,
                lang=kokoro_lang,
                trim=True,
                sentence_pause=0.20,
                clause_pause=0.08,
            )
        mp3_bytes = _master_and_encode_mp3(samples, sample_rate=sr)
        self.tts_cache.put(cache_key, mp3_bytes)
        return mp3_bytes, False

    def _pick_whisper_device(self) -> tuple[str, str]:
        if WHISPER_DEVICE_PREF == "cpu":
            return "cpu", WHISPER_COMPUTE_PREF or "int8"
        if WHISPER_DEVICE_PREF in ("cuda", "auto"):
            try:
                import ctranslate2
                if ctranslate2.get_cuda_device_count() > 0:
                    # Only use CUDA if explicitly requested or enough VRAM (>3 GB) for safety;
                    # small.en int8 on CPU is fast and avoids OOM on 2 GB laptop GPUs unless forced.
                    if WHISPER_DEVICE_PREF == "cuda":
                        return "cuda", "int8_float16" if WHISPER_COMPUTE_PREF == "auto" else WHISPER_COMPUTE_PREF
            except Exception:
                pass
        return "cpu", "int8" if WHISPER_COMPUTE_PREF in ("auto", "") else WHISPER_COMPUTE_PREF

    def get_whisper(self):
        if self._whisper is not None:
            return self._whisper
        with self._whisper_lock:
            if self._whisper is not None:
                return self._whisper
            try:
                from faster_whisper import WhisperModel

                WHISPER_CACHE_DIR.mkdir(parents=True, exist_ok=True)
                device, compute_type = self._pick_whisper_device()
                cpu_threads = max(2, min(6, (os.cpu_count() or 4)))

                model_target = WHISPER_MODEL_NAME
                # Support direct local folder path if provided or pre-placed in scripts/
                local_dir = WHISPER_CACHE_DIR / WHISPER_MODEL_NAME
                if (local_dir / "model.bin").exists():
                    model_target = str(local_dir)

                logger.info(
                    "Loading faster-whisper model=%s device=%s compute_type=%s cache=%s",
                    model_target, device, compute_type, WHISPER_CACHE_DIR,
                )
                self._whisper = WhisperModel(
                    model_target,
                    device=device,
                    compute_type=compute_type,
                    cpu_threads=cpu_threads,
                    download_root=str(WHISPER_CACHE_DIR),
                    local_files_only=WHISPER_LOCAL_ONLY,
                )
                self._whisper_device = device
                self._whisper_compute = compute_type
                self._whisper_error = None
                logger.info("Loaded faster-whisper (%s) successfully.", WHISPER_MODEL_NAME)
                return self._whisper
            except Exception as exc:
                self._whisper_error = str(exc)
                logger.exception("Failed to initialize faster-whisper")
                raise

    def transcribe_file(
        self,
        file_path: Path,
        language: str = "en",
        initial_prompt: str | None = None,
    ) -> dict[str, Any]:
        model = self.get_whisper()
        t0 = time.perf_counter()
        with self._whisper_lock:
            segments_iter, info = model.transcribe(
                str(file_path),
                language=language or "en",
                beam_size=3,
                vad_filter=True,
                vad_parameters={"min_silence_duration_ms": 400},
                condition_on_previous_text=False,
                initial_prompt=initial_prompt or None,
            )
            duration = float(getattr(info, "duration", 0.0) or 0.0)
            if duration > STT_MAX_SECONDS + 2.0:
                raise HTTPException(
                    status_code=413,
                    detail=f"Audio duration ({duration:.1f}s) exceeds maximum {STT_MAX_SECONDS:.0f}s.",
                )
            segments = []
            parts = []
            for seg in segments_iter:
                txt = (seg.text or "").strip()
                if not txt:
                    continue
                segments.append(
                    {
                        "start": round(float(seg.start), 2),
                        "end": round(float(seg.end), 2),
                        "text": txt,
                    }
                )
                parts.append(txt)

        elapsed_ms = round((time.perf_counter() - t0) * 1000)
        return {
            "text": " ".join(parts).strip(),
            "language": getattr(info, "language", language or "en"),
            "duration_seconds": round(duration, 2),
            "processing_ms": elapsed_ms,
            "model": WHISPER_MODEL_NAME,
            "device": self._whisper_device,
            "segments": segments,
        }


runtime = SpeechRuntime()
phoneme_aligner = Wav2Vec2PhonemeAligner()
pronunciation_semaphore = asyncio.Semaphore(MAX_CONCURRENT_STT)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Preload Kokoro quickly (takes ~1s); load Whisper lazily or eagerly if ENDOORA_SPEECH_EAGER_LOAD=1
    try:
        await asyncio.to_thread(runtime.get_kokoro)
    except Exception as exc:
        logger.warning("Kokoro preload skipped: %s", exc)
    if os.getenv("ENDOORA_SPEECH_EAGER_LOAD", "1") == "1":
        try:
            await asyncio.to_thread(runtime.get_whisper)
        except Exception as exc:
            logger.warning("Whisper preload skipped: %s", exc)
    yield


app = FastAPI(
    title="Endoora Domestic Speech Service",
    version="1.0.0",
    lifespan=lifespan,
)


class SynthesizeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=TTS_MAX_CHARS)
    lang: str = Field(default="en-US")
    voice: str | None = Field(default=None)
    speed: float = Field(default=1.0, ge=0.6, le=1.5)


@app.get("/health")
async def health() -> JSONResponse:
    kokoro_ready = runtime._kokoro is not None
    whisper_ready = runtime._whisper is not None
    return JSONResponse(
        {
            "status": "ok" if (kokoro_ready or whisper_ready) else "initializing",
            "service": "endoora-speech",
            "tts": {
                "engine": "kokoro-82m",
                "ready": kokoro_ready,
                "voices_count": len(runtime._kokoro_voices),
                "cache": runtime.tts_cache.stats(),
                "error": runtime._kokoro_error,
            },
            "stt": {
                "engine": "faster-whisper",
                "model": WHISPER_MODEL_NAME,
                "device": runtime._whisper_device,
                "compute_type": runtime._whisper_compute,
                "ready": whisper_ready,
                "error": runtime._whisper_error,
            },
            "pronunciation": phoneme_aligner.status(),
        }
    )


async def _handle_synthesize(
    request: Request,
    text: str,
    lang: str,
    voice: str | None,
    speed: float,
) -> Response:
    ip = _client_ip(request)
    allowed, retry_after = tts_limiter.check(ip)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="TTS rate limit exceeded. Please slow down.",
            headers={"Retry-After": str(retry_after)},
        )

    cleaned = _clean_text(text)
    if not cleaned:
        raise HTTPException(status_code=400, detail="Text parameter is required.")
    if len(cleaned) > TTS_MAX_CHARS:
        cleaned = cleaned[:TTS_MAX_CHARS]

    try:
        await asyncio.wait_for(tts_semaphore.acquire(), timeout=SPEECH_QUEUE_TIMEOUT_SECONDS)
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=503,
            detail="Speech synthesis queue is busy. Please retry shortly.",
            headers={"Retry-After": "5"},
        ) from exc

    try:
        mp3_bytes, cache_hit = await asyncio.to_thread(
            runtime.synthesize_mp3, cleaned, lang, voice, speed
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("TTS synthesis failed")
        raise HTTPException(status_code=500, detail="TTS synthesis failed.") from exc
    finally:
        tts_semaphore.release()

    return Response(
        content=mp3_bytes,
        media_type="audio/mpeg",
        headers={
            "Cache-Control": "public, max-age=604800, immutable",
            "X-Endoora-TTS-Engine": "kokoro-82m",
            "X-Endoora-TTS-Cache": "HIT" if cache_hit else "MISS",
        },
    )


@app.get("/synthesize")
async def synthesize_get(
    request: Request,
    text: str = Query(..., min_length=1, max_length=TTS_MAX_CHARS),
    lang: str = Query(default="en-US"),
    voice: str | None = Query(default=None),
    speed: float = Query(default=1.0, ge=0.6, le=1.5),
) -> Response:
    return await _handle_synthesize(request, text, lang, voice, speed)


@app.post("/synthesize")
async def synthesize_post(request: Request, payload: SynthesizeRequest) -> Response:
    return await _handle_synthesize(
        request, payload.text, payload.lang, payload.voice, payload.speed
    )


@app.post("/transcribe")
async def transcribe_post(
    request: Request,
    file: UploadFile | None = File(default=None),
    audio: UploadFile | None = File(default=None),
    audio_file: UploadFile | None = File(default=None),
    language: str = Form(default="en"),
    prompt: str | None = Form(default=None),
) -> JSONResponse:
    ip = _client_ip(request)
    allowed, retry_after = stt_limiter.check(ip)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="STT rate limit exceeded. Please try again shortly.",
            headers={"Retry-After": str(retry_after)},
        )

    upload = file or audio or audio_file
    if upload is None:
        raise HTTPException(status_code=400, detail="Audio file field ('file') is required.")

    raw_bytes = await upload.read(STT_MAX_BYTES + 1)
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")
    if len(raw_bytes) > STT_MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Audio file exceeds {STT_MAX_BYTES // (1024 * 1024)} MB limit.",
        )

    ext = Path(upload.filename or "recording.webm").suffix.lower()
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        ext = ".webm"

    tmp_path: Path | None = None
    acquired = False
    try:
        await asyncio.wait_for(stt_semaphore.acquire(), timeout=SPEECH_QUEUE_TIMEOUT_SECONDS)
        acquired = True
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(raw_bytes)
            tmp_path = Path(tmp.name)

        result = await asyncio.to_thread(
            runtime.transcribe_file,
            tmp_path,
            language.split("-")[0].lower() if language else "en",
            prompt[:200] if prompt else None,
        )
        return JSONResponse(result)
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=503,
            detail="Speech transcription queue is busy. Please retry shortly.",
            headers={"Retry-After": "5"},
        ) from exc
    except HTTPException:
        raise
    except Exception as exc:
        err_name = type(exc).__name__
        if "InvalidData" in err_name or "EOF" in err_name or "Invalid data" in str(exc):
            raise HTTPException(status_code=400, detail="Invalid or corrupted audio payload.") from exc
        logger.exception("STT transcription failed")
        raise HTTPException(status_code=500, detail="Audio transcription failed.") from exc
    finally:
        if acquired:
            stt_semaphore.release()
        if tmp_path is not None:
            tmp_path.unlink(missing_ok=True)


@app.post("/pronunciation/score")
async def pronunciation_score_post(
    request: Request,
    file: UploadFile | None = File(default=None),
    audio: UploadFile | None = File(default=None),
    audio_file: UploadFile | None = File(default=None),
    target_text: str = Form(...),
    accent: str = Form(default="en-US"),
    include_transcript: bool = Form(default=False),
) -> JSONResponse:
    """
    Acoustic Phoneme Forced-Alignment & Goodness of Pronunciation (GOP) endpoint.
    Scores per-phoneme articulation directly from raw learner audio waveform using
    local wav2vec2 XLS-R 300M ONNX ($0 API cost, 100% Net Melli compliant).
    """
    ip = _client_ip(request)
    allowed, retry_after = stt_limiter.check(ip)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="Pronunciation rate limit exceeded. Please try again shortly.",
            headers={"Retry-After": str(retry_after)},
        )

    cleaned_target = _clean_text(target_text)
    if not cleaned_target:
        raise HTTPException(status_code=400, detail="target_text is required.")
    if len(cleaned_target) > 500:
        cleaned_target = cleaned_target[:500]

    upload = file or audio or audio_file
    if upload is None:
        raise HTTPException(status_code=400, detail="Audio file field ('file') is required.")

    raw_bytes = await upload.read(STT_MAX_BYTES + 1)
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")
    if len(raw_bytes) > STT_MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Audio file exceeds {STT_MAX_BYTES // (1024 * 1024)} MB limit.",
        )

    ext = Path(upload.filename or "recording.webm").suffix.lower()
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        ext = ".webm"

    tmp_path: Path | None = None
    acquired = False
    try:
        await asyncio.wait_for(
            pronunciation_semaphore.acquire(), timeout=SPEECH_QUEUE_TIMEOUT_SECONDS
        )
        acquired = True
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(raw_bytes)
            tmp_path = Path(tmp.name)

        result = await asyncio.to_thread(
            phoneme_aligner.score_file,
            tmp_path,
            cleaned_target,
            accent[:16] if accent else "en-US",
        )

        if include_transcript:
            try:
                stt_res = await asyncio.to_thread(
                    runtime.transcribe_file, tmp_path, "en", cleaned_target[:180]
                )
                result["transcript"] = stt_res.get("text", "")
            except Exception as exc:
                logger.warning("Optional transcript during pronunciation scoring skipped: %s", exc)
                result["transcript"] = ""

        return JSONResponse(result)
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=503,
            detail="Pronunciation scoring queue is busy. Please retry shortly.",
            headers={"Retry-After": "5"},
        ) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except HTTPException:
        raise
    except Exception as exc:
        err_name = type(exc).__name__
        if "InvalidData" in err_name or "EOF" in err_name or "Invalid data" in str(exc):
            raise HTTPException(status_code=400, detail="Invalid or corrupted audio payload.") from exc
        logger.exception("Acoustic pronunciation scoring failed")
        raise HTTPException(status_code=500, detail="Acoustic pronunciation scoring failed.") from exc
    finally:
        if acquired:
            pronunciation_semaphore.release()
        if tmp_path is not None:
            tmp_path.unlink(missing_ok=True)
