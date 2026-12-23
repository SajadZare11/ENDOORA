"""
Endoora Acoustic Phoneme Forced-Aligner & GOP Engine (wav2vec2 XLS-R 300M ONNX)
===============================================================================
100% local, $0 API cost, Net Melli compliant acoustic pronunciation scorer.

Pipeline:
  1. Decode uploaded audio (webm/ogg/mp3/wav/m4a) -> 16 kHz mono float32 via PyAV
  2. Run local quantized XLS-R 300M phoneme CTC model via ONNX Runtime
  3. Phonemize target English text -> canonical IPA tokens via bundled eSpeak-NG
  4. Exact Viterbi CTC forced alignment -> per-phoneme & per-word timestamps
  5. Compute acoustic Goodness of Pronunciation (GOP) scores (0-100) per phoneme
  6. Detect Persian-L1 acoustic substitutions directly from frame-level posteriors:
     - W_SUBSTITUTION_V     (/w/ pronounced as /v/)
     - TH_SUBSTITUTION_S    (/θ/ pronounced as /s/ or /t/)
     - DH_SUBSTITUTION_D    (/ð/ pronounced as /d/ or /z/)
     - VOWEL_LAX_I_TENSE_II (/ɪ/ pronounced as tense /iː/)
     - NG_SUBSTITUTION_G    (word-final /ŋ/ released with /g/)
     - EPENTHETIC_E_CLUSTER (vowel /e/ or /ə/ inserted before initial /s/ cluster)
"""

from __future__ import annotations

import json
import logging
import math
import os
import re
import threading
import time
from pathlib import Path
from typing import Any

import numpy as np

logger = logging.getLogger("endoora.speech.phoneme")

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
WAV2VEC2_CACHE_DIR = Path(
    os.getenv("ENDOORA_WAV2VEC2_CACHE_DIR", str(REPO_ROOT / ".cache" / "wav2vec2-phoneme"))
)
TARGET_SR = 16000
FRAME_STRIDE_SEC = 0.020  # wav2vec2 CNN stride = 320 samples @ 16kHz = 20ms

# Multi-character IPA symbols matched greedily before single characters
_MULTI_CHAR_MAP: list[tuple[str, str]] = [
    ("t͡ʃ", "ʧ"),
    ("tʃ", "ʧ"),
    ("d͡ʒ", "ʤ"),
    ("dʒ", "ʤ"),
    ("aɪ", "aɪ"),
    ("aʊ", "aʊ"),
    ("eɪ", "eɪ"),
    ("oʊ", "oʊ"),
    ("əʊ", "oʊ"),
    ("ɔɪ", "ɔɪ"),
    ("iː", "i"),
    ("uː", "u"),
    ("ɑː", "ɑ"),
    ("ɔː", "ɑ"),
    ("ɜː", "ɝ"),
    ("ɝː", "ɝ"),
    ("ɪə", "ɪ"),
    ("eə", "ɛ"),
    ("ʊə", "ʊ"),
]

# Single-character eSpeak IPA -> XLS-R TIMIT 42-token vocab normalization
_SINGLE_CHAR_MAP: dict[str, str] = {
    "a": "æ",
    "b": "b",
    "d": "d",
    "e": "ɛ",
    "f": "f",
    "g": "g",
    "ɡ": "g",  # U+0261 -> ASCII g
    "h": "h",
    "i": "i",
    "j": "j",
    "k": "k",
    "l": "l",
    "m": "m",
    "n": "n",
    "o": "oʊ",
    "p": "p",
    "r": "ɹ",
    "s": "s",
    "t": "t",
    "u": "u",
    "v": "v",
    "w": "w",
    "z": "z",
    "æ": "æ",
    "ð": "ð",
    "ŋ": "ŋ",
    "ɑ": "ɑ",
    "ɒ": "ɑ",
    "ɔ": "ɑ",
    "ɐ": "ə",
    "ʌ": "ə",
    "ə": "ə",
    "ᵻ": "ɪ",
    "ɛ": "ɛ",
    "ɜ": "ɝ",
    "ɝ": "ɝ",
    "ɚ": "ɝ",
    "ɪ": "ɪ",
    "ɹ": "ɹ",
    "ɾ": "ɾ",
    "ʃ": "ʃ",
    "ʒ": "ʃ",
    "ʊ": "ʊ",
    "ʤ": "ʤ",
    "ʧ": "ʧ",
    "θ": "θ",
}

# Articulation coaching metadata aligned with Django SpectrogramDiagnosticSyncView
PERSIAN_L1_ACOUSTIC_GUIDANCE: dict[str, dict[str, str]] = {
    "W_SUBSTITUTION_V": {
        "sound": "/w/ vs /v/",
        "title_en": "Labio-velar /w/ sounded closer to /v/",
        "title_fa": "تداخل آوایی شناسایی‌شده در صوت: تبدیل /w/ به /v/",
        "tip_en": "Round both lips forward tightly for /w/ and keep your upper teeth completely off your lower lip.",
        "tip_fa": "در موج صوتی شما صدای /w/ نزدیک به /v/ ثبت شد. لب‌ها را کاملاً گرد و رو به جلو کنید و اجازه ندهید دندان بالا با لب پایین تماس پیدا کند.",
    },
    "TH_SUBSTITUTION_S": {
        "sound": "/θ/ vs /s,t/",
        "title_en": "Voiceless dental /θ/ sounded closer to /s/ or /t/",
        "title_fa": "تداخل آوایی شناسایی‌شده در صوت: تبدیل /θ/ به /s/ یا /t/",
        "tip_en": "Place your tongue tip gently between your upper and lower front teeth and release steady airflow for /θ/.",
        "tip_fa": "در صوت شما صدای /θ/ به /s/ یا /t/ نزدیک بود. نوک زبان را به آرامی بین دندان‌های پیشین بالا و پایین بگذارید و هوا را بدون لرزش حنجره خارج کنید.",
    },
    "DH_SUBSTITUTION_D": {
        "sound": "/ð/ vs /d,z/",
        "title_en": "Voiced dental /ð/ sounded closer to /d/ or /z/",
        "title_fa": "تداخل آوایی شناسایی‌شده در صوت: تبدیل /ð/ به /d/ یا /z/",
        "tip_en": "Keep your tongue tip lightly between your teeth while vibrating your vocal cords for /ð/ (as in 'this/the').",
        "tip_fa": "نوک زبان را بین دندان‌ها نگه دارید و هم‌زمان تارهای صوتی را بلرزانید تا صدای /ð/ به /d/ یا /z/ تبدیل نشود.",
    },
    "VOWEL_LAX_I_TENSE_II": {
        "sound": "/ɪ/ vs /iː/",
        "title_en": "Short lax vowel /ɪ/ sounded too tense like /iː/",
        "title_fa": "تداخل آوایی شناسایی‌شده در صوت: کشیده شدن مصوت کوتاه /ɪ/ به /iː/",
        "tip_en": "Relax your lips and shorten the vowel for /ɪ/ (e.g. 'ship', 'live') so it stays distinct from tense /iː/ ('sheep', 'leave').",
        "tip_fa": "مصوت کوتاه /ɪ/ در کلماتی مثل ship باید کوتاه و با عضلات شل لب ادا شود تا با /iː/ کشیده در sheep اشتباه نشود.",
    },
    "NG_SUBSTITUTION_G": {
        "sound": "/ŋ/ vs /ŋg/",
        "title_en": "Audible /g/ release detected after word-final /ŋ/",
        "title_fa": "تداخل آوایی شناسایی‌شده در صوت: رهاسازی صدای /g/ در انتهای /ŋ/",
        "tip_en": "Let air resonate through your nose on word-final '-ng' without releasing a hard /g/ burst.",
        "tip_fa": "در پایان کلمات مختوم به ng، هوا را از بینی خارج کنید و صدای انفجاری «گ» را در انتها رها نکنید.",
    },
    "EPENTHETIC_E_CLUSTER": {
        "sound": "Initial /s/-cluster",
        "title_en": "Epenthetic vowel detected before initial /s/ consonant cluster",
        "title_fa": "تداخل آوایی شناسایی‌شده در صوت: افزودن مصوت «اِ» پیش از خوشه /s/",
        "tip_en": "Start directly with the voiceless /s/ hiss (e.g. 'sport', 'student') with no vowel sound before it.",
        "tip_fa": "در ابتدای خوشه‌های /sp/ و /st/ (مثل sport و student) پیش از /s/ مصوت کوتاه ثبت شد؛ کلمه را مستقیماً با صدای سوت /s/ شروع کنید.",
    },
}


# ==================== Audio Decoding (PyAV + SoundFile) ====================
def decode_audio_to_16k_mono(file_path: Path, max_seconds: float = 45.0) -> tuple[np.ndarray, float]:
    """
    Decode any browser/mobile audio file (webm, ogg, opus, mp3, wav, m4a, mp4, flac)
    into a 16 kHz mono float32 numpy waveform in [-1, 1].
    """
    samples: np.ndarray | None = None

    # Fast path for WAV/FLAC via soundfile
    if file_path.suffix.lower() in (".wav", ".flac"):
        try:
            import soundfile as sf
            from scipy.signal import resample_poly

            data, sr = sf.read(str(file_path), dtype="float32", always_2d=True)
            mono = data.mean(axis=1)
            if sr != TARGET_SR:
                g = math.gcd(TARGET_SR, int(sr))
                mono = resample_poly(mono, TARGET_SR // g, int(sr) // g).astype(np.float32)
            samples = mono.astype(np.float32)
        except Exception:
            samples = None

    # Universal path via PyAV (handles webm/opus/mp3/m4a/ogg without external ffmpeg binary)
    if samples is None:
        import av

        chunks: list[np.ndarray] = []
        resampler = av.audio.resampler.AudioResampler(
            format="fltp", layout="mono", rate=TARGET_SR
        )
        with av.open(str(file_path)) as container:
            audio_streams = [s for s in container.streams if s.type == "audio"]
            if not audio_streams:
                raise ValueError("Invalid data: audio file contains no audio stream.")
            stream = audio_streams[0]
            for frame in container.decode(stream):
                for resampled in resampler.resample(frame):
                    arr = resampled.to_ndarray()
                    if arr.ndim == 2:
                        arr = arr[0]
                    chunks.append(arr.astype(np.float32, copy=False))
            # Flush resampler
            for resampled in resampler.resample(None):
                arr = resampled.to_ndarray()
                if arr.ndim == 2:
                    arr = arr[0]
                chunks.append(arr.astype(np.float32, copy=False))

        if not chunks:
            raise ValueError("Invalid data: decoded audio waveform is empty.")
        samples = np.concatenate(chunks, axis=0).astype(np.float32)

    max_samples = int(max_seconds * TARGET_SR)
    if len(samples) > max_samples:
        samples = samples[:max_samples]

    duration_sec = round(len(samples) / float(TARGET_SR), 2)
    return samples, duration_sec


# ==================== Phonemizer (Bundled eSpeak-NG) ====================
_ESPEAK_LOCK = threading.Lock()
_ESPEAK_BACKENDS: dict[str, Any] = {}


def _get_espeak_backend(accent: str = "en-US"):
    lang = "en-gb" if ("gb" in accent.lower() or "uk" in accent.lower()) else "en-us"
    if lang in _ESPEAK_BACKENDS:
        return _ESPEAK_BACKENDS[lang]
    with _ESPEAK_LOCK:
        if lang in _ESPEAK_BACKENDS:
            return _ESPEAK_BACKENDS[lang]
        import espeakng_loader
        from phonemizer.backend import EspeakBackend
        from phonemizer.backend.espeak.wrapper import EspeakWrapper

        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        backend = EspeakBackend(lang, preserve_punctuation=False, with_stress=False)
        _ESPEAK_BACKENDS[lang] = backend
        return backend


def ipa_string_to_vocab_tokens(ipa_str: str, vocab: dict[str, int]) -> list[str]:
    """Convert raw eSpeak IPA string into canonical XLS-R TIMIT phoneme tokens."""
    cleaned = ipa_str.replace("ˈ", "").replace("ˌ", "").replace("ː", "").replace("̩", "").strip()
    tokens: list[str] = []
    i = 0
    n = len(cleaned)
    while i < n:
        ch = cleaned[i]
        if ch.isspace():
            i += 1
            continue
        matched = False
        for src, dst in _MULTI_CHAR_MAP:
            if cleaned.startswith(src, i):
                if dst in vocab:
                    tokens.append(dst)
                i += len(src)
                matched = True
                break
        if matched:
            continue
        mapped = _SINGLE_CHAR_MAP.get(ch)
        if mapped and mapped in vocab:
            tokens.append(mapped)
        i += 1
    return tokens


def phonemize_words(
    target_text: str,
    vocab: dict[str, int],
    accent: str = "en-US",
) -> list[dict[str, Any]]:
    """
    Phonemize each word in `target_text` into its aligned IPA token list.
    Strips helper label words like 'vs' in minimal-pair prompts ('thought vs sought')
    only if requested? Keep actual spoken words from target_text cleanly.
    """
    raw_words = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", target_text)
    if not raw_words:
        return []

    backend = _get_espeak_backend(accent)
    with _ESPEAK_LOCK:
        ipa_list = backend.phonemize(raw_words, strip=True)

    word_entries: list[dict[str, Any]] = []
    for word, raw_ipa in zip(raw_words, ipa_list):
        tokens = ipa_string_to_vocab_tokens(raw_ipa, vocab)
        if not tokens:
            continue
        word_entries.append(
            {
                "word": word,
                "raw_ipa": raw_ipa.strip(),
                "phonemes": tokens,
            }
        )
    return word_entries


# ==================== Pure-NumPy Viterbi CTC Forced Aligner ====================
def _log_softmax(logits: np.ndarray) -> np.ndarray:
    max_val = np.max(logits, axis=-1, keepdims=True)
    shifted = logits - max_val
    log_sum = np.log(np.sum(np.exp(shifted), axis=-1, keepdims=True) + 1e-12)
    return shifted - log_sum


def viterbi_ctc_align(
    log_probs: np.ndarray,
    target_ids: list[int],
    blank_id: int,
) -> list[tuple[int, int]]:
    """
    Exact CTC Viterbi forced alignment in pure NumPy.
    Args:
      log_probs: [T, V] log-probabilities per frame
      target_ids: list of N target phoneme token IDs
      blank_id: CTC blank token ID (`[PAD]`)
    Returns:
      list of N `(start_frame, end_frame)` inclusive spans (0 <= start <= end < T)
    """
    T = int(log_probs.shape[0])
    N = len(target_ids)
    if N == 0 or T == 0:
        return []

    # Expanded CTC states: [b, p0, b, p1, b, ..., p_{N-1}, b] (length S = 2N + 1)
    S = 2 * N + 1
    states = np.full(S, blank_id, dtype=np.int32)
    for idx, tok_id in enumerate(target_ids):
        states[2 * idx + 1] = tok_id

    neg_inf = -1e30
    dp = np.full((T, S), neg_inf, dtype=np.float64)
    backptr = np.zeros((T, S), dtype=np.int32)

    dp[0, 0] = float(log_probs[0, states[0]])
    if S > 1:
        dp[0, 1] = float(log_probs[0, states[1]])

    # Vectorized inner loop over S states per time frame T
    s_idx = np.arange(S)
    can_skip = np.zeros(S, dtype=bool)
    for s in range(2, S):
        # Standard CTC rule: can skip blank between two DIFFERENT phoneme tokens
        if states[s] != blank_id and states[s] != states[s - 2]:
            can_skip[s] = True

    for t in range(1, T):
        prev = dp[t - 1]
        stay = prev
        step1 = np.full(S, neg_inf, dtype=np.float64)
        step1[1:] = prev[:-1]
        step2 = np.full(S, neg_inf, dtype=np.float64)
        step2[2:] = np.where(can_skip[2:], prev[:-2], neg_inf)

        # Pick argmax among {stay (s), step1 (s-1), step2 (s-2)}
        best = stay.copy()
        bp = s_idx.copy()

        better1 = step1 > best
        best = np.where(better1, step1, best)
        bp = np.where(better1, s_idx - 1, bp)

        better2 = step2 > best
        best = np.where(better2, step2, best)
        bp = np.where(better2, s_idx - 2, bp)

        dp[t] = best + log_probs[t, states]
        backptr[t] = bp

    # Backtrack from final state (either last blank S-1 or last phoneme S-2)
    if S > 1 and dp[T - 1, S - 2] > dp[T - 1, S - 1]:
        cur = S - 2
    else:
        cur = S - 1

    path = np.zeros(T, dtype=np.int32)
    path[T - 1] = cur
    for t in range(T - 1, 0, -1):
        cur = int(backptr[t, cur])
        path[t - 1] = cur

    # Extract frame spans for each phoneme state (odd indices 2*k + 1)
    spans: list[tuple[int, int]] = []
    for k in range(N):
        state_idx = 2 * k + 1
        frames = np.where(path == state_idx)[0]
        if len(frames) > 0:
            spans.append((int(frames[0]), int(frames[-1])))
        else:
            # Degenerate fallback if audio was far too short for all phonemes
            est = min(T - 1, int(round((k / max(1, N)) * (T - 1))))
            spans.append((est, est))
    return spans


def greedy_ctc_decode(
    log_probs: np.ndarray,
    id_to_token: dict[int, str],
    blank_id: int,
) -> list[str]:
    """Unconstrained greedy CTC decoding to see raw observed IPA phonemes."""
    best_ids = np.argmax(log_probs, axis=-1)
    out: list[str] = []
    prev = -1
    for idx in best_ids:
        ii = int(idx)
        if ii != prev and ii != blank_id:
            tok = id_to_token.get(ii, "")
            if tok and tok not in ("|", " ", "[UNK]", "[PAD]"):
                out.append(tok)
        prev = ii
    return out


# Accepted natural English allophones (e.g., US alveolar flap /ɾ/ for intervocalic /t,d/)
_ACCEPTED_ALLOPHONES: dict[str, tuple[str, ...]] = {
    "t": ("ɾ",),
    "d": ("ɾ",),
    "ə": ("ɪ", "ɛ"),
}


# ==================== Main Wav2Vec2 ONNX Phoneme Scorer ====================
class Wav2Vec2PhonemeAligner:
    """
    Thread-safe lazy singleton for local quantized XLS-R 300M ONNX phoneme CTC model.
    Scores pronunciation directly from audio waveform using CTC Forced Alignment + GOP.
    """

    def __init__(self, cache_dir: Path | None = None) -> None:
        self.cache_dir = cache_dir or WAV2VEC2_CACHE_DIR
        self._session = None
        self._vocab: dict[str, int] = {}
        self._id_to_token: dict[int, str] = {}
        self._blank_id: int = 41
        self._model_file: str = ""
        self._lock = threading.Lock()
        self._error: str | None = None

    def _find_onnx_file(self) -> Path | None:
        for candidate in ("model_quantized.onnx", "model.onnx", "model_fp16.onnx"):
            p = self.cache_dir / candidate
            if p.exists() and p.stat().st_size > 10 * 1024 * 1024:
                return p
        return None

    def is_cached(self) -> bool:
        return self._find_onnx_file() is not None and (self.cache_dir / "vocab.json").exists()

    def status(self) -> dict[str, Any]:
        onnx_path = self._find_onnx_file()
        return {
            "engine": "wav2vec2-xlsr-300m-phoneme-onnx",
            "cached": self.is_cached(),
            "ready": self._session is not None,
            "model_file": onnx_path.name if onnx_path else None,
            "vocab_size": len(self._vocab) or None,
            "error": self._error,
        }

    def load(self):
        if self._session is not None:
            return self._session
        with self._lock:
            if self._session is not None:
                return self._session
            try:
                import onnxruntime as ort

                onnx_path = self._find_onnx_file()
                vocab_path = self.cache_dir / "vocab.json"
                if onnx_path is None or not vocab_path.exists():
                    raise FileNotFoundError(
                        f"wav2vec2 phoneme ONNX model not found in {self.cache_dir}."
                    )

                self._vocab = json.loads(vocab_path.read_text(encoding="utf-8"))
                self._id_to_token = {int(v): k for k, v in self._vocab.items()}
                self._blank_id = int(self._vocab.get("[PAD]", 41))

                opts = ort.SessionOptions()
                opts.intra_op_num_threads = max(2, min(4, os.cpu_count() or 4))
                opts.inter_op_num_threads = 1
                opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

                self._session = ort.InferenceSession(
                    str(onnx_path),
                    sess_options=opts,
                    providers=["CPUExecutionProvider"],
                )
                self._model_file = onnx_path.name
                self._error = None
                logger.info(
                    "Loaded wav2vec2 phoneme ONNX aligner (%s, %d IPA tokens) from %s",
                    onnx_path.name,
                    len(self._vocab),
                    self.cache_dir,
                )
                return self._session
            except Exception as exc:
                self._error = str(exc)
                logger.exception("Failed to load wav2vec2 phoneme ONNX aligner")
                raise

    def infer_log_probs(self, samples_16k: np.ndarray) -> np.ndarray:
        """Run wav2vec2 ONNX inference on 16kHz mono float32 waveform -> [T, V] log-probs."""
        session = self.load()
        if len(samples_16k) < 400:
            raise ValueError("Audio clip is too short (<25ms) for acoustic phoneme analysis.")

        # Standard Wav2Vec2 zero-mean, unit-variance normalization
        mean = float(np.mean(samples_16k))
        var = float(np.var(samples_16k))
        norm = ((samples_16k - mean) / math.sqrt(var + 1e-7)).astype(np.float32)

        input_values = norm[np.newaxis, :]  # [1, L]
        input_names = [inp.name for inp in session.get_inputs()]
        feeds: dict[str, Any] = {input_names[0]: input_values}
        if len(input_names) > 1 and "attention_mask" in input_names[1]:
            feeds[input_names[1]] = np.ones_like(input_values, dtype=np.int64)

        with self._lock:
            outputs = session.run(None, feeds)

        logits = np.asarray(outputs[0][0], dtype=np.float32)  # [T, V]
        return _log_softmax(logits)

    @staticmethod
    def _gop_margin_to_score(gop_margin: float, target_peak_prob: float) -> int:
        """
        Map CTC-GOP log-posterior margin (`log P(target) - log P(best_competitor)`)
        and peak target posterior into a calibrated 0-100 acoustic accuracy score.
        - margin >= 0.0 (target is #1 acoustic phoneme): 84..100
        - margin in [-2.5, 0.0): 55..83
        - margin < -2.5 (strong acoustic mismatch/substitution): 15..54
        """
        # Smooth logistic calibration combining margin and absolute confidence
        sig = 1.0 / (1.0 + math.exp(-0.75 * (gop_margin + 1.8)))
        prob_bonus = 0.15 * max(0.0, min(1.0, target_peak_prob))
        score = int(round(100.0 * min(1.0, max(0.05, 0.88 * sig + prob_bonus))))
        return max(5, min(100, score))

    @staticmethod
    def _score_to_ielts_band(overall_score: float) -> str:
        if overall_score >= 92:
            return "8.5"
        if overall_score >= 86:
            return "8.0"
        if overall_score >= 80:
            return "7.5"
        if overall_score >= 73:
            return "7.0"
        if overall_score >= 65:
            return "6.5"
        if overall_score >= 56:
            return "6.0"
        if overall_score >= 47:
            return "5.5"
        if overall_score >= 38:
            return "5.0"
        return "4.5"

    def score_file(
        self,
        file_path: Path,
        target_text: str,
        accent: str = "en-US",
    ) -> dict[str, Any]:
        """
        Perform full acoustic forced alignment, per-phoneme GOP scoring,
        and direct waveform Persian-L1 substitution detection.
        """
        t0 = time.perf_counter()
        self.load()

        samples, duration_sec = decode_audio_to_16k_mono(file_path)
        word_entries = phonemize_words(target_text, self._vocab, accent=accent)
        if not word_entries:
            raise ValueError("Target text must contain at least one English word.")

        log_probs = self.infer_log_probs(samples)
        probs = np.exp(log_probs)
        T, V = log_probs.shape

        # Flatten target phonemes while tracking parent word index
        flat_tokens: list[str] = []
        flat_ids: list[int] = []
        flat_meta: list[tuple[int, int, str]] = []  # (word_idx, pos_in_word, word_str)
        for w_idx, entry in enumerate(word_entries):
            for p_idx, tok in enumerate(entry["phonemes"]):
                flat_tokens.append(tok)
                flat_ids.append(self._vocab[tok])
                flat_meta.append((w_idx, p_idx, entry["word"]))

        spans = viterbi_ctc_align(log_probs, flat_ids, blank_id=self._blank_id)
        observed_ipa = greedy_ctc_decode(log_probs, self._id_to_token, blank_id=self._blank_id)

        # Mask out blank/special tokens when finding strongest competing phoneme
        special_ids = {
            self._blank_id,
            self._vocab.get("|", 0),
            self._vocab.get(" ", 16),
            self._vocab.get("[UNK]", 40),
        }

        phoneme_results: list[dict[str, Any]] = []
        l1_flag_hits: dict[str, list[dict[str, Any]]] = {}

        def _record_l1(flag_code: str, word_str: str, detail: dict[str, Any]) -> None:
            l1_flag_hits.setdefault(flag_code, []).append({"word": word_str, **detail})

        def _tok_prob_in_window(tok: str, f1: int, f2: int) -> float:
            tid = self._vocab.get(tok)
            if tid is None:
                return 0.0
            lo = max(0, f1)
            hi = min(T - 1, f2)
            if hi < lo:
                return 0.0
            return float(np.max(probs[lo : hi + 1, tid]))

        for k, (tok, tid, (f_start, f_end), (w_idx, p_idx, word_str)) in enumerate(
            zip(flat_tokens, flat_ids, spans, flat_meta)
        ):
            # Include +/- 1 frame (20ms) tolerance window around short consonants
            w_lo = max(0, f_start - 1)
            w_hi = min(T - 1, f_end + 1)
            seg_lp = log_probs[w_lo : w_hi + 1]  # [W, V]
            seg_p = probs[w_lo : w_hi + 1]

            target_lp = float(np.max(seg_lp[:, tid]))
            target_p = float(np.max(seg_p[:, tid]))

            # Credit valid English allophones (e.g., US flap /ɾ/ for /t/ in "thought about it")
            allophone_ids: set[int] = set()
            for allo_tok in _ACCEPTED_ALLOPHONES.get(tok, ()):
                aid = self._vocab.get(allo_tok)
                if aid is not None:
                    allophone_ids.add(aid)
                    allo_lp = float(np.max(seg_lp[:, aid]))
                    allo_p = float(np.max(seg_p[:, aid]))
                    if allo_lp > target_lp:
                        target_lp = allo_lp
                        target_p = max(target_p, allo_p)

            # Find strongest non-target, non-blank competitor phoneme in the aligned segment
            comp_lp = seg_lp.copy()
            comp_lp[:, tid] = -1e9
            for aid in allophone_ids:
                comp_lp[:, aid] = -1e9
            for sid in special_ids:
                if 0 <= sid < V:
                    comp_lp[:, sid] = -1e9

            # Compare at peak frame of the segment (most acoustically energized frame)
            seg_nonblank_max = np.max(comp_lp, axis=1)
            peak_frame_rel = int(np.argmax(seg_lp[:, tid]))
            best_comp_id = int(np.argmax(comp_lp[peak_frame_rel]))
            best_comp_lp = float(comp_lp[peak_frame_rel, best_comp_id])
            best_comp_tok = self._id_to_token.get(best_comp_id, "")
            best_comp_p = float(seg_p[peak_frame_rel, best_comp_id])

            # Use overall max competitor if target was nearly silent at every frame
            if target_p < 0.05 and float(np.max(seg_nonblank_max)) > best_comp_lp:
                flat_max_idx = int(np.argmax(comp_lp))
                r_idx, c_idx = divmod(flat_max_idx, V)
                best_comp_lp = float(comp_lp[r_idx, c_idx])
                best_comp_tok = self._id_to_token.get(c_idx, "")
                best_comp_p = float(seg_p[r_idx, c_idx])

            gop_margin = target_lp - best_comp_lp
            score = self._gop_margin_to_score(gop_margin, target_p)

            # ---- Direct Waveform Persian-L1 Acoustic Substitution Detectors ----
            if tok == "w":
                p_v = _tok_prob_in_window("v", w_lo, w_hi)
                if p_v > max(0.18, target_p * 1.15) or (score < 62 and best_comp_tok == "v"):
                    _record_l1(
                        "W_SUBSTITUTION_V",
                        word_str,
                        {
                            "expected": "w",
                            "heard": "v",
                            "p_expected": round(target_p, 3),
                            "p_competitor": round(p_v, 3),
                            "start_ms": int(f_start * FRAME_STRIDE_SEC * 1000),
                            "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                        },
                    )
            elif tok == "θ":
                p_s = _tok_prob_in_window("s", w_lo, w_hi)
                p_t = _tok_prob_in_window("t", w_lo, w_hi)
                p_sub = max(p_s, p_t)
                heard = "s" if p_s >= p_t else "t"
                if p_sub > max(0.20, target_p * 1.15) or (score < 62 and best_comp_tok in ("s", "t")):
                    _record_l1(
                        "TH_SUBSTITUTION_S",
                        word_str,
                        {
                            "expected": "θ",
                            "heard": heard,
                            "p_expected": round(target_p, 3),
                            "p_competitor": round(p_sub, 3),
                            "start_ms": int(f_start * FRAME_STRIDE_SEC * 1000),
                            "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                        },
                    )
            elif tok == "ð":
                p_d = _tok_prob_in_window("d", w_lo, w_hi)
                p_z = _tok_prob_in_window("z", w_lo, w_hi)
                p_sub = max(p_d, p_z)
                heard = "d" if p_d >= p_z else "z"
                if p_sub > max(0.25, target_p * 1.35) or (score < 58 and best_comp_tok in ("d", "z")):
                    _record_l1(
                        "DH_SUBSTITUTION_D",
                        word_str,
                        {
                            "expected": "ð",
                            "heard": heard,
                            "p_expected": round(target_p, 3),
                            "p_competitor": round(p_sub, 3),
                            "start_ms": int(f_start * FRAME_STRIDE_SEC * 1000),
                            "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                        },
                    )
            elif tok == "ɪ" and len(word_entries[w_idx]["phonemes"]) <= 5:
                p_i = _tok_prob_in_window("i", w_lo, w_hi)
                if p_i > max(0.30, target_p * 1.40) and score < 68:
                    _record_l1(
                        "VOWEL_LAX_I_TENSE_II",
                        word_str,
                        {
                            "expected": "ɪ",
                            "heard": "i",
                            "p_expected": round(target_p, 3),
                            "p_competitor": round(p_i, 3),
                            "start_ms": int(f_start * FRAME_STRIDE_SEC * 1000),
                            "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                        },
                    )
            elif tok == "ŋ" and p_idx == len(word_entries[w_idx]["phonemes"]) - 1:
                # Check 1..4 frames immediately following word-final /ŋ/ for an epenthetic /g/ release
                p_g = _tok_prob_in_window("g", f_end + 1, min(T - 1, f_end + 5))
                if p_g > 0.35:
                    _record_l1(
                        "NG_SUBSTITUTION_G",
                        word_str,
                        {
                            "expected": "ŋ",
                            "heard": "ŋg",
                            "p_expected": round(target_p, 3),
                            "p_competitor": round(p_g, 3),
                            "start_ms": int(f_start * FRAME_STRIDE_SEC * 1000),
                            "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                        },
                    )
            elif (
                tok == "s"
                and p_idx == 0
                and len(word_entries[w_idx]["phonemes"]) >= 2
                and word_entries[w_idx]["phonemes"][1] in ("p", "t", "k", "m", "n", "l", "f", "w")
            ):
                # Check 1..5 frames (20..100ms) right BEFORE initial /s/ cluster for epenthetic vowel /e,ə,ɪ/
                pre_lo = max(0, f_start - 5)
                pre_hi = max(0, f_start - 1)
                if f_start > 0:
                    p_ep = max(
                        _tok_prob_in_window("ɛ", pre_lo, pre_hi),
                        _tok_prob_in_window("ɪ", pre_lo, pre_hi),
                        _tok_prob_in_window("eɪ", pre_lo, pre_hi),
                        _tok_prob_in_window("ə", pre_lo, pre_hi),
                    )
                    # Only flag if not preceded by another word ending in a vowel right next to it
                    prev_is_vowel = (
                        k > 0
                        and flat_meta[k - 1][0] != w_idx
                        and flat_tokens[k - 1] in ("i", "ɪ", "ɛ", "æ", "ɑ", "ə", "ʊ", "u", "eɪ", "aɪ", "oʊ", "aʊ", "ɔɪ", "ɝ")
                        and (f_start - spans[k - 1][1]) <= 3
                    )
                    if p_ep > 0.42 and not prev_is_vowel:
                        _record_l1(
                            "EPENTHETIC_E_CLUSTER",
                            word_str,
                            {
                                "expected": f"s{word_entries[w_idx]['phonemes'][1]}",
                                "heard": f"ɛs{word_entries[w_idx]['phonemes'][1]}",
                                "p_expected": round(target_p, 3),
                                "p_competitor": round(p_ep, 3),
                                "start_ms": int(pre_lo * FRAME_STRIDE_SEC * 1000),
                                "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                            },
                        )

            phoneme_results.append(
                {
                    "phoneme": tok,
                    "word": word_str,
                    "word_index": w_idx,
                    "score": score,
                    "gop_margin": round(gop_margin, 3),
                    "confidence": round(target_p, 3),
                    "top_competitor": best_comp_tok if score < 72 else None,
                    "competitor_prob": round(best_comp_p, 3) if score < 72 else None,
                    "start_ms": int(f_start * FRAME_STRIDE_SEC * 1000),
                    "end_ms": int((f_end + 1) * FRAME_STRIDE_SEC * 1000),
                }
            )

        # Aggregate per-word acoustic scores
        word_results: list[dict[str, Any]] = []
        for w_idx, entry in enumerate(word_entries):
            w_phones = [p for p in phoneme_results if p["word_index"] == w_idx]
            w_score = int(round(float(np.mean([p["score"] for p in w_phones])))) if w_phones else 0
            weak_in_word = [p["phoneme"] for p in w_phones if p["score"] < 65]
            word_results.append(
                {
                    "word": entry["word"],
                    "ipa": f"/{entry['raw_ipa']}/",
                    "score": w_score,
                    "start_ms": w_phones[0]["start_ms"] if w_phones else 0,
                    "end_ms": w_phones[-1]["end_ms"] if w_phones else 0,
                    "weak_phonemes": weak_in_word,
                    "phonemes": [
                        {
                            "phoneme": p["phoneme"],
                            "score": p["score"],
                            "start_ms": p["start_ms"],
                            "end_ms": p["end_ms"],
                            "top_competitor": p["top_competitor"],
                        }
                        for p in w_phones
                    ],
                }
            )

        overall_score = round(
            float(np.mean([p["score"] for p in phoneme_results])) if phoneme_results else 0.0,
            1,
        )

        # Penalize overall slightly if confirmed L1 substitutions were detected directly in audio
        if l1_flag_hits:
            overall_score = round(max(20.0, overall_score - min(12.0, len(l1_flag_hits) * 4.0)), 1)

        weak_phonemes = sorted(
            {p["phoneme"] for p in phoneme_results if p["score"] < 65}
        )
        persian_l1_flags = list(l1_flag_hits.keys())

        l1_diagnostics = [
            {
                "flag": flag,
                **PERSIAN_L1_ACOUSTIC_GUIDANCE[flag],
                "occurrences": hits[:5],
            }
            for flag, hits in l1_flag_hits.items()
            if flag in PERSIAN_L1_ACOUSTIC_GUIDANCE
        ]

        # Build clear bilingual feedback
        feedback_en_parts: list[str] = []
        feedback_fa_parts: list[str] = []
        if overall_score >= 82:
            feedback_en_parts.append(
                f"Strong acoustic phoneme clarity ({overall_score}/100 across {len(phoneme_results)} aligned phonemes)."
            )
            feedback_fa_parts.append(
                f"وضوح آوایی بسیار خوب در تحلیل مستقیم موج صوتی ({overall_score} از ۱۰۰ در {len(phoneme_results)} واج هم‌ترازشده)."
            )
        elif overall_score >= 65:
            feedback_en_parts.append(
                f"Good communicative clarity ({overall_score}/100); focus on the highlighted phonemes below to sharpen intelligibility."
            )
            feedback_fa_parts.append(
                f"وضوح تلفظ قابل‌قبول است ({overall_score} از ۱۰۰)؛ برای دقت بیشتر روی واج‌های مشخص‌شده تمرکز کنید."
            )
        else:
            feedback_en_parts.append(
                f"Acoustic alignment detected noticeable phoneme divergence ({overall_score}/100). Slow down and articulate each target sound clearly."
            )
            feedback_fa_parts.append(
                f"در هم‌ترازی آوایی تفاوت محسوسی با تلفظ هدف ثبت شد ({overall_score} از ۱۰۰). کمی آهسته‌تر و با دقت روی واج‌های کلیدی تمرین کنید."
            )

        for diag in l1_diagnostics[:3]:
            feedback_en_parts.append(diag["tip_en"])
            feedback_fa_parts.append(diag["tip_fa"])

        elapsed_ms = round((time.perf_counter() - t0) * 1000)
        return {
            "engine": "wav2vec2-xlsr-300m-phoneme-onnx",
            "model_file": self._model_file,
            "api_cost_usd": 0.0,
            "target_text": target_text,
            "accent": accent,
            "duration_seconds": duration_sec,
            "processing_ms": elapsed_ms,
            "overall_score": overall_score,
            "ielts_band_estimate": self._score_to_ielts_band(overall_score),
            "phoneme_count": len(phoneme_results),
            "observed_ipa": " ".join(observed_ipa[:80]),
            "weak_phonemes": weak_phonemes,
            "persian_l1_flags": persian_l1_flags,
            "l1_diagnostics": l1_diagnostics,
            "words": word_results,
            "phonemes": phoneme_results,
            "feedback_en": " ".join(feedback_en_parts),
            "feedback_fa": " ".join(feedback_fa_parts),
        }
