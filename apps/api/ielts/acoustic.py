"""Short-lived, transcript-bound pronunciation evidence for IELTS practice."""
from difflib import SequenceMatcher
from functools import lru_cache
import hashlib
import io
import logging
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import threading
import wave

from django.conf import settings
from django.core import signing
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework import serializers
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView
from .feedback_jobs import submit
from .calibration import pronunciation_accuracy
from .prosody import describe

logger = logging.getLogger(__name__)
SALT = "ielts.recorded.part.v1"
SAMPLE_RATE = 16000
capacity = threading.BoundedSemaphore(1)


def words(text):
    return re.findall(r"[a-z]+(?:'[a-z]+)?", text.lower().replace("’", "'"))


def fingerprint(text):
    tokens = re.findall(r"\w+(?:'\w+)?", text.casefold().replace("’", "'"))
    return hashlib.sha256(" ".join(tokens).encode()).hexdigest()


def receipt(user, part, text, result):
    return signing.dumps({
        "user": str(user.pk), "part": part, "text": fingerprint(text),
        "prosody": result.get("prosody"),
        "accent": result.get("accent"),
        **{k: result[k] for k in ("duration", "phones", "score", "pauses", "audio")},
    }, salt=SALT)


def verify(user, part, text, token):
    if not token:
        return None
    try:
        data = signing.loads(token, salt=SALT, max_age=7200)
    except signing.BadSignature:
        return None
    if (str(user.pk), part, fingerprint(text)) != (data["user"], data["part"], data["text"]):
        return None
    return data


@lru_cache(maxsize=1)
def recognizer():
    from faster_whisper import WhisperModel

    root = Path(settings.BASE_DIR).parent.parent / ".cache/whisper"
    return WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4,
                        download_root=str(root), local_files_only=True)


def decode(upload):
    import av
    import numpy as np

    chunks, frames = [], 0
    try:
        with av.open(upload, mode="r", options={"protocol_whitelist": "pipe,fileless"},
                     format=None) as media:
            if not media.streams.audio:
                raise ValueError
            resampler = av.AudioResampler(format="fltp", layout="mono", rate=SAMPLE_RATE)
            for packet in media.decode(audio=0):
                for frame in resampler.resample(packet):
                    frames += frame.samples
                    if frames > 360 * SAMPLE_RATE:
                        raise ValueError
                    chunks.append(frame.to_ndarray().reshape(-1))
            chunks.extend(f.to_ndarray().reshape(-1) for f in resampler.resample(None))
        if not chunks:
            raise ValueError
        samples = np.concatenate(chunks)
    except (ValueError, EOFError, OSError, av.error.FFmpegError) as exc:
        raise ValueError("فایل صوتی قابل خواندن نیست یا بیش از شش دقیقه است.") from exc
    if len(samples) < 4*SAMPLE_RATE or not np.isfinite(samples).all():
        raise ValueError("ضبط خیلی کوتاه یا آسیب‌دیده است.")
    rms = np.sqrt(np.mean(samples[:len(samples)//400*400].reshape(-1, 400)**2, axis=1))
    peak = float(np.quantile(rms, .95))
    if peak < .003 or np.mean(np.abs(samples) >= .995) > .04:
        raise ValueError("سطح صدا برای ارزیابی مناسب نیست. فاصله از میکروفن را تنظیم کنید.")
    active = np.flatnonzero(rms >= max(.002, peak * .08))
    if len(active) < 80:
        raise ValueError("گفتار کافی در این فایل تشخیص داده نشد.")
    return samples, int(np.sum(np.diff(active) > 24))


def segments_for_alignment(reference, timed):
    """Use ASR only for locating the supplied words. Keep interior mismatches."""
    match = SequenceMatcher(None, reference, [t[0] for t in timed], autojunk=False)
    if match.ratio() < .68:
        raise ValueError("متن و صدا به اندازهٔ کافی منطبق نیستند. متن همین بخش را بازبینی کنید.")
    pairs = [(block.a+i, block.b+i) for block in match.get_matching_blocks() for i in range(block.size)]
    spans = []
    pos = 0
    while pos < len(pairs):
        start, first = pairs[pos]
        stop = pos
        while stop+1 < len(pairs) and timed[pairs[stop+1][1]][2]-timed[first][1] <= 13:
            stop += 1
        end, last = pairs[stop]
        if end-start >= 4 and timed[last][2]-timed[first][1] >= 1.5:
            t0 = max(0., float(timed[first][1])-.06)
            if spans:
                t0 = max(t0, spans[-1][1])
            spans.append((t0, float(timed[last][2])+.06, reference[start:end+1]))
        pos = stop+1
    if not spans or sum(len(s[2]) for s in spans) < .6*len(reference):
        raise ValueError("هم‌ترازی گفتار کافی نیست. یک پاسخ پیوسته با رونویسی دقیق ضبط کنید.")
    if len(spans) > 3:
        spans = [spans[0], spans[len(spans)//2], spans[-1]]
    return spans, round(match.ratio()*100)


def replay_window(entry, duration_ms):
    # A sound cut off at a clip edge can look like a pronunciation error.
    return 80 < entry["start_ms"] < entry["end_ms"] < duration_ms - 80


def replay_words(entries, accent):
    """Rank listening suggestions without changing the acoustic score."""
    candidates = [(word, offset) for word, offset in entries if word["weak_phonemes"]]
    candidates.sort(key=lambda pair: pair[0]["score"])
    priority = range(len(candidates))
    if accent == "en-US":
        # Selection evaluated with the US reference on held-out read speech.
        priority = [i for i, (word, _) in enumerate(candidates)
                    if word["score"] <= 85 and any(p["score"] < 10 for p in word["phonemes"])]
    chosen = priority[:5]

    def item(index):
        word, offset = candidates[index]
        return {"word": word["word"], "ipa": word["ipa"], "score": word["score"],
                "at": round(offset+word["start_ms"]/1000, 1),
                "sounds": word["weak_phonemes"][:4]}

    # Keep earlier suggestions discoverable even if the stricter rule hid them.
    return ([item(i) for i in chosen],
            [item(i) for i in range(min(5, len(candidates))) if i not in chosen])


def analyse(upload, text, accent):
    from pronunciation.services import _get_local_phoneme_aligner

    samples, pauses = decode(upload)
    aligner = _get_local_phoneme_aligner()
    if not aligner:
        raise RuntimeError("Acoustic model unavailable")
    segments, _ = recognizer().transcribe(samples, language="en", beam_size=1, word_timestamps=True,
                                          condition_on_previous_text=False, vad_filter=True)
    timed = [(word, w.start, w.end) for seg in segments for w in seg.words or [] for word in words(w.word)]
    spans, similarity = segments_for_alignment(words(text), timed)
    phones = total = 0
    entries, coverage = [], []
    with TemporaryDirectory() as folder:
        path = Path(folder) / "clip.wav"
        for start, end, tokens in spans:
            clip = samples[int(start*SAMPLE_RATE):int(end*SAMPLE_RATE)]
            with wave.open(str(path), "wb") as target:
                target.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "NONE"))
                target.writeframes((clip.clip(-1,1)*32767).astype("<i2").tobytes())
            scored = aligner.score_file(path, " ".join(tokens), accent=accent)
            phones += scored["phoneme_count"]
            total += sum(phone["score"] for phone in scored["phonemes"])
            coverage.append([round(start, 1), round(start+len(clip)/SAMPLE_RATE, 1)])
            entries.extend((entry, start) for entry in scored["words"]
                           if replay_window(entry, 1000*len(clip)/SAMPLE_RATE))
    if phones < 20:
        raise ValueError("نمونه برای تحلیل واج‌ها کافی نیست.")
    weak, optional = replay_words(entries, accent)
    return {"duration": round(len(samples)/SAMPLE_RATE, 2), "score": pronunciation_accuracy(total/phones),
            "accent": accent,
            "phones": phones, "pauses": pauses, "matched": similarity, "coverage": coverage,
            "prosody": describe(samples, timed),
            "weak": weak, "optional_replays": optional,
            "audio": hashlib.sha256(samples.tobytes()).hexdigest()}


class AudioInput(serializers.Serializer):
    part = serializers.IntegerField(min_value=1, max_value=3)
    transcript = serializers.CharField(max_length=8500)
    audio = serializers.FileField()
    accent = serializers.ChoiceField(choices=["en-US", "en-GB"], default="en-GB")

    def validate_audio(self, upload):
        if upload.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("حداکثر حجم فایل ده مگابایت است.")
        prefix = upload.read(12)
        upload.seek(0)
        if not (prefix.startswith((b"\x1aE\xdf\xa3", b"OggS", b"RIFF", b"fLaC", b"ID3"))
                or prefix[4:8] == b"ftyp"):
            raise serializers.ValidationError("قالب ضبط صدا پشتیبانی نمی‌شود.")
        return upload

    def validate_transcript(self, value):
        if len(words(value)) < 10:
            raise serializers.ValidationError("حداقل ده واژه از گفتار همین بخش را وارد کنید.")
        return value


class AudioLimit(UserRateThrottle):
    rate = "12/hour"
    scope = "ielts_audio_analysis"


@method_decorator(never_cache, name="dispatch")
class PronunciationFeedback(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser]
    throttle_classes = [AudioLimit]

    def post(self, request):
        form = AudioInput(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        user = request.user
        if request.query_params.get("background") == "1":
            # Django closes the upload at the end of the POST request.
            data["audio"] = io.BytesIO(data["audio"].read())
            return submit(user.pk, lambda: PronunciationFeedback.evaluate(user, data))
        return self.evaluate(user, data)

    @staticmethod
    def evaluate(user, data):
        if not capacity.acquire(blocking=False):
            return Response({"detail": "تحلیل دیگری در جریان است. کمی بعد دوباره تلاش کنید."}, status=429)
        try:
            result = analyse(data["audio"], data["transcript"], data["accent"])
            result["token"] = receipt(user, data["part"], data["transcript"], result)
            del result["audio"]
            return Response(result)
        except ValueError as exc:
            return Response({"detail": str(exc) if re.search("[آ-ی]", str(exc)) else
                             "متن و فایل صوتی را بررسی کنید."}, status=422)
        except (ImportError, OSError, RuntimeError) as exc:
            logger.warning("IELTS speech model unavailable (%s)", type(exc).__name__)
            return Response({"detail": "مدل تحلیل صدا در این سرور در دسترس نیست."}, status=503)
        finally:
            capacity.release()
