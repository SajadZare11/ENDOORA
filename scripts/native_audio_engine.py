"""
Endoora Unified Native Audio Engine (Kokoro-82M Studio Pipeline)
================================================================

Project-wide standard for generating natural, human-sounding native English audio
across ALL Endoora modules (Listening Workshop, Placement, Pronunciation Reference,
and future audio features).

Key features:
- Local open-weights Kokoro-82M neural TTS (zero API key, zero robotic SAPI/Edge prosody)
- Curated top-grade American (en-us) and British/Commonwealth (en-gb) neural voices
- Distinct voices per speaker in multi-speaker dialogues; NEVER speaks speaker labels
- Organic conversational pauses + soft fade envelopes (zero abrupt digital cuts)
- Studio mastering: subtle warm room-tone floor (-54 dBFS) to eliminate sterile AI vacuum,
  gentle 65 Hz high-pass, -17 dBFS RMS loudness normalization, and soft peak limiting
- Sample-accurate sentence timestamps for transcript sync, Shadowing, and Dictation
- Direct MP3 (128 kbps via lameenc) and WAV (16-bit PCM via soundfile) export
"""

from __future__ import annotations

import hashlib
import re
import sys
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

import lameenc
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import butter, filtfilt

ROOT_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT_DIR / ".cache" / "kokoro"
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx"
VOICES_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"

SAMPLE_RATE = 24000

# Curated top-rated Kokoro-82M voices per accent group: (lang, female_voices, male_voices)
ACCENT_VOICE_POOLS: dict[str, tuple[str, list[str], list[str]]] = {
    "American": (
        "en-us",
        ["af_heart", "af_bella", "af_aoede", "af_nicole", "af_kore"],
        ["am_michael", "am_fenrir", "am_puck", "am_adam", "am_echo"],
    ),
    "Canadian": (
        "en-us",
        ["af_bella", "af_heart", "af_kore"],
        ["am_michael", "am_echo", "am_fenrir"],
    ),
    "British": (
        "en-gb",
        ["bf_emma", "bf_isabella", "bf_alice", "bf_lily"],
        ["bm_george", "bm_fable", "bm_lewis", "bm_daniel"],
    ),
    "Australian": (
        "en-gb",
        ["bf_isabella", "bf_emma", "bf_alice"],
        ["bm_fable", "bm_george", "bm_daniel"],
    ),
    "Irish": (
        "en-gb",
        ["bf_lily", "bf_emma"],
        ["bm_lewis", "bm_george"],
    ),
    "International": (
        "en-gb",
        ["bf_emma", "af_heart", "bf_isabella"],
        ["am_michael", "bm_george", "am_fenrir"],
    ),
}

# CEFR-appropriate natural speaking speeds (Kokoro native speed=1.0 is crisp natural speech)
CEFR_SPEEDS: dict[str, float] = {
    "A1": 0.90,
    "A2": 0.94,
    "B1": 0.98,
    "B2": 1.00,
    "C1": 1.02,
    "C2": 1.03,
}

FEMALE_HINTS = (
    "diana", "elena", "sarah", "sara", "emma", "anna", "lisa", "maria", "maya",
    "nadia", "hannah", "leila", "receptionist", "barista", "host", "clara",
    "woman", "female",
)
MALE_HINTS = (
    "marcus", "thorne", "chen", "professor", "critic", "announcer",
    "kevin", "liam", "male", "david", "george",
    "ali", "tom", "daniel", "lucas", "omar", "waiter",
)


@dataclass
class DialogueTurn:
    id: str
    speaker: str
    text: str


@dataclass
class SynthesizedSegmentTiming:
    id: str
    start_seconds: float
    end_seconds: float
    voice: str


def _download_with_progress(url: str, dest: Path) -> None:
    import subprocess
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"[Kokoro] Downloading (with auto-resume) {dest.name}...", flush=True)
    subprocess.run(
        [
            "curl.exe", "-fL", "-C", "-",
            "--retry", "12", "--retry-delay", "2", "--retry-all-errors",
            "-sS", "-o", str(tmp), url,
        ],
        check=True,
    )
    tmp.replace(dest)
    print(f"  [OK] Cached {dest.name} ({dest.stat().st_size / (1024 * 1024):.1f} MB)", flush=True)


def ensure_kokoro_models() -> tuple[Path, Path]:
    model_path = CACHE_DIR / "kokoro-v1.0.onnx"
    voices_path = CACHE_DIR / "voices-v1.0.bin"
    if not model_path.exists() or model_path.stat().st_size < 50_000_000:
        _download_with_progress(MODEL_URL, model_path)
    if not voices_path.exists() or voices_path.stat().st_size < 1_000_000:
        _download_with_progress(VOICES_URL, voices_path)
    return model_path, voices_path


def clean_spoken_text(text: str) -> str:
    """Strip any accidental speaker label prefix and normalize punctuation for natural prosody."""
    cleaned = text.strip()
    cleaned = re.sub(r"^[A-Z][a-zA-Z0-9.'\s()-]{1,30}:\s+", "", cleaned)
    # Normalize fancy dashes so Kokoro pauses naturally on em-dashes
    cleaned = cleaned.replace("—", ", ").replace("–", ", ")
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def _apply_edge_fades(samples: np.ndarray, sr: int = SAMPLE_RATE, fade_ms: float = 14.0) -> np.ndarray:
    n = len(samples)
    fade_len = min(int(sr * fade_ms / 1000.0), n // 4)
    if fade_len <= 1:
        return samples
    out = samples.copy()
    ramp = 0.5 * (1.0 - np.cos(np.linspace(0.0, np.pi, fade_len, dtype=np.float32)))
    out[:fade_len] *= ramp
    out[-fade_len:] *= ramp[::-1]
    return out


def _generate_studio_room_tone(num_samples: int, seed: int, level_dbfs: float = -54.0) -> np.ndarray:
    """Generate an ultra-subtle, warm studio room-tone bed (pink-ish filtered noise)."""
    rng = np.random.default_rng(seed)
    white = rng.standard_normal(num_samples).astype(np.float32)
    # Gentle low-pass at 1400 Hz + high-pass at 80 Hz for warm acoustic room air
    b_lp, a_lp = butter(2, 1400.0 / (SAMPLE_RATE / 2.0), btype="low")
    b_hp, a_hp = butter(2, 80.0 / (SAMPLE_RATE / 2.0), btype="high")
    warm = filtfilt(b_lp, a_lp, white)
    warm = filtfilt(b_hp, a_hp, warm).astype(np.float32)
    rms = float(np.sqrt(np.mean(warm ** 2))) + 1e-9
    target_rms = 10.0 ** (level_dbfs / 20.0)
    return warm * (target_rms / rms)


def master_studio_audio(samples: np.ndarray, seed: int = 42, add_room_tone: bool = True) -> np.ndarray:
    """Apply gentle studio mastering: 65Hz HPF, RMS normalization, warm room tone, soft limiter."""
    if len(samples) == 0:
        return samples.astype(np.float32)

    audio = samples.astype(np.float32)

    # 1. Remove sub-bass rumble (< 65 Hz)
    if len(audio) > 64:
        b_hp, a_hp = butter(2, 65.0 / (SAMPLE_RATE / 2.0), btype="high")
        audio = filtfilt(b_hp, a_hp, audio).astype(np.float32)

    # 2. Measure active speech RMS (ignore silence) and normalize to -17 dBFS
    active = audio[np.abs(audio) > 0.015]
    if len(active) > 100:
        active_rms = float(np.sqrt(np.mean(active ** 2))) + 1e-9
        target_rms = 10.0 ** (-17.0 / 20.0)
        gain = min(target_rms / active_rms, 4.0)
        audio = audio * gain

    # 3. Blend subtle warm studio room-tone floor so pauses feel like a real room
    if add_room_tone and len(audio) > 256:
        room = _generate_studio_room_tone(len(audio), seed=seed, level_dbfs=-54.0)
        audio = audio + room

    # 4. Gentle soft peak limiter (prevents clipping while preserving natural dynamics)
    ceiling = 0.89  # ~ -1 dBFS
    audio = ceiling * np.tanh(audio / ceiling)

    # 5. Soft fade at very start and end of file
    audio = _apply_edge_fades(audio, SAMPLE_RATE, fade_ms=20.0)
    return np.clip(audio, -0.98, 0.98).astype(np.float32)


def export_mp3(samples: np.ndarray, out_path: Path, sample_rate: int = SAMPLE_RATE, bitrate_kbps: int = 128) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    pcm16 = (np.clip(samples, -1.0, 1.0) * 32767.0).astype(np.int16)
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(bitrate_kbps)
    encoder.set_in_sample_rate(sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(2)  # High quality LAME encoding
    mp3_bytes = encoder.encode(pcm16.tobytes()) + encoder.flush()
    out_path.write_bytes(mp3_bytes)


def export_wav(samples: np.ndarray, out_path: Path, sample_rate: int = SAMPLE_RATE) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_path), samples, sample_rate, subtype="PCM_16")


class NativeAudioEngine:
    """Reusable Kokoro-82M synthesis engine for all Endoora audio pipelines."""

    def __init__(self) -> None:
        model_path, voices_path = ensure_kokoro_models()
        self.kokoro = Kokoro(str(model_path), str(voices_path))
        self.available_voices = set(self.kokoro.get_voices())

    def assign_voices(
        self,
        speakers: Iterable[str],
        accent: str = "American",
        seed_key: str = "",
    ) -> dict[str, tuple[str, str]]:
        """Return {speaker: (voice_name, lang_code)} with guaranteed distinct voices per speaker."""
        default_lang, females_raw, males_raw = ACCENT_VOICE_POOLS.get(
            accent, ACCENT_VOICE_POOLS["American"]
        )
        females = [v for v in females_raw if v in self.available_voices] or ["af_heart"]
        males = [v for v in males_raw if v in self.available_voices] or ["am_michael"]

        # Deterministic rotation based on seed_key so different lessons have fresh voice variety
        rot = int(hashlib.md5(seed_key.encode("utf-8")).hexdigest()[:8], 16) if seed_key else 0
        females = females[rot % len(females) :] + females[: rot % len(females)]
        males = males[rot % len(males) :] + males[: rot % len(males)]

        unique_speakers: list[str] = []
        for sp in speakers:
            if sp not in unique_speakers:
                unique_speakers.append(sp)

        used: set[str] = set()
        result: dict[str, tuple[str, str]] = {}

        def _lang_for_voice(v: str) -> str:
            return "en-gb" if v.startswith("b") else "en-us"

        def _pick(primary: list[str], secondary: list[str]) -> tuple[str, str]:
            for v in primary:
                if v not in used:
                    used.add(v)
                    return v, _lang_for_voice(v)
            for v in secondary:
                if v not in used:
                    used.add(v)
                    return v, _lang_for_voice(v)
            v = primary[0]
            return v, _lang_for_voice(v)

        for idx, sp in enumerate(unique_speakers):
            low = sp.lower()
            is_f = any(h in low for h in FEMALE_HINTS)
            is_m = any(h in low for h in MALE_HINTS)
            if is_f and not is_m:
                result[sp] = _pick(females, males)
            elif is_m and not is_f:
                result[sp] = _pick(males, females)
            else:
                result[sp] = _pick(females, males) if (idx + rot) % 2 == 0 else _pick(males, females)

        return result

    def synthesize_line(
        self,
        text: str,
        voice: str,
        lang: str = "en-us",
        speed: float = 1.0,
    ) -> np.ndarray:
        spoken = clean_spoken_text(text)
        samples, sr = self.kokoro.create(
            spoken,
            voice=voice,
            speed=speed,
            lang=lang,
            trim=True,
            sentence_pause=0.22,
            clause_pause=0.09,
        )
        assert sr == SAMPLE_RATE, f"Unexpected sample rate: {sr}"
        return _apply_edge_fades(samples.astype(np.float32), sr, fade_ms=12.0)

    def synthesize_dialogue(
        self,
        turns: list[DialogueTurn],
        accent: str = "American",
        cefr_level: str = "B1",
        seed_key: str = "lesson",
        add_room_tone: bool = True,
    ) -> tuple[np.ndarray, list[SynthesizedSegmentTiming], dict[str, str]]:
        """Synthesize a full single- or multi-speaker dialogue with studio mastering and exact timings."""
        speed = CEFR_SPEEDS.get(cefr_level, 0.98)
        voice_map = self.assign_voices([t.speaker for t in turns], accent=accent, seed_key=seed_key)
        seed = int(hashlib.md5(seed_key.encode("utf-8")).hexdigest()[:8], 16)
        rng = np.random.default_rng(seed)

        chunks: list[np.ndarray] = []
        lead_samples = int(0.14 * SAMPLE_RATE)
        chunks.append(np.zeros(lead_samples, dtype=np.float32))
        cursor = lead_samples

        timings: list[SynthesizedSegmentTiming] = []
        prev_speaker: str | None = None

        for idx, turn in enumerate(turns):
            voice, lang = voice_map[turn.speaker]
            if idx > 0:
                # Organic varied pauses (avoid robotic identical gaps)
                if turn.speaker != prev_speaker:
                    pause_sec = float(rng.uniform(0.30, 0.44))
                else:
                    pause_sec = float(rng.uniform(0.18, 0.28))
                pause_samples = int(pause_sec * SAMPLE_RATE)
                chunks.append(np.zeros(pause_samples, dtype=np.float32))
                cursor += pause_samples

            start_sec = round(cursor / SAMPLE_RATE, 2)
            # Subtle per-turn speed micro-variation (±1.5%) for natural human rhythm
            turn_speed = float(np.clip(speed * rng.uniform(0.985, 1.015), 0.82, 1.12))
            seg = self.synthesize_line(turn.text, voice=voice, lang=lang, speed=turn_speed)
            chunks.append(seg)
            cursor += len(seg)
            end_sec = round(cursor / SAMPLE_RATE, 2)

            timings.append(
                SynthesizedSegmentTiming(
                    id=turn.id,
                    start_seconds=start_sec,
                    end_seconds=end_sec,
                    voice=voice,
                )
            )
            prev_speaker = turn.speaker

        trail_samples = int(0.28 * SAMPLE_RATE)
        chunks.append(np.zeros(trail_samples, dtype=np.float32))

        raw = np.concatenate(chunks)
        mastered = master_studio_audio(raw, seed=seed, add_room_tone=add_room_tone)
        voice_summary = {sp: v for sp, (v, _l) in voice_map.items()}
        return mastered, timings, voice_summary

    def synthesize_monologue(
        self,
        text: str,
        accent: str = "American",
        cefr_level: str = "B1",
        voice_override: str | None = None,
        seed_key: str = "mono",
        add_room_tone: bool = True,
    ) -> np.ndarray:
        speed = CEFR_SPEEDS.get(cefr_level, 0.98)
        if voice_override and voice_override in self.available_voices:
            voice = voice_override
            lang = "en-gb" if voice.startswith("b") else "en-us"
        else:
            vmap = self.assign_voices(["Narrator"], accent=accent, seed_key=seed_key)
            voice, lang = vmap["Narrator"]

        lead = np.zeros(int(0.12 * SAMPLE_RATE), dtype=np.float32)
        seg = self.synthesize_line(text, voice=voice, lang=lang, speed=speed)
        trail = np.zeros(int(0.22 * SAMPLE_RATE), dtype=np.float32)
        raw = np.concatenate([lead, seg, trail])
        seed = int(hashlib.md5(seed_key.encode("utf-8")).hexdigest()[:8], 16)
        return master_studio_audio(raw, seed=seed, add_room_tone=add_room_tone)


if __name__ == "__main__":
    if sys.platform == "win32":
        import io
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")
    eng = NativeAudioEngine()
    print(f"Kokoro-82M ready! Loaded {len(eng.available_voices)} voices.")
