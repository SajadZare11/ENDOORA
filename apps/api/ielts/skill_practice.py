"""Authenticated practice, separate from reviewed full mocks and credentials."""
import json
import re
from decimal import Decimal
from functools import lru_cache
from pathlib import Path

from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework import serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from .models import SkillPractice
from .calibration import adjusted_language
from .scoring import calculate_ielts_band
from .services import _paper_answer
from .feedback_jobs import submit


@lru_cache(maxsize=1)
def papers():
    return json.loads(Path(__file__).with_name("skill_keys.json").read_text(encoding="utf-8"))


class AttemptInput(serializers.Serializer):
    reference = serializers.RegexField(r"^[A-Za-z0-9_-]{1,140}$")
    exam = serializers.SlugField(max_length=100)
    skill = serializers.ChoiceField(choices=["reading", "listening"])
    answers = serializers.DictField(child=serializers.CharField(max_length=500, allow_blank=True))
    seconds = serializers.IntegerField(min_value=0, max_value=7200)

    def validate(self, attrs):
        if attrs["exam"] not in papers() or set(attrs["answers"]) - {str(n) for n in range(1, 41)}:
            raise serializers.ValidationError("Invalid paper or answer number.")
        return attrs


def score(attempt):
    paper = papers()[attempt["exam"]]
    keys = paper[attempt["skill"]]
    used = set()
    attempted = False
    for i, (group, _) in enumerate(keys):
        answer = _paper_answer(attempt["answers"].get(str(i + 1), ""))
        if not answer:
            continue
        attempted = True
        candidates = (group - 1, group) if group else (i,)
        for j in candidates:
            if j not in used and any(answer == _paper_answer(key) for key in keys[j][1]):
                used.add(j)
                break
    return len(used), calculate_ielts_band(len(used), 40, attempt["skill"], paper["category"], attempted=attempted)


class PracticeLimit(UserRateThrottle):
    rate = "60/min"
    scope = "ielts_archive"


@method_decorator(never_cache, name="dispatch")
class PracticeArchive(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [PracticeLimit]

    def get(self, request):
        rows = SkillPractice.objects.filter(learner=request.user).order_by("-created_at")
        return Response(list(rows.values("exam", "reference", "skill", "answers", "seconds", "raw", "band", "created_at")[:50]))

    def post(self, request):
        form = AttemptInput(data=request.data)
        form.is_valid(raise_exception=True)
        record = dict(form.validated_data)
        raw, band = score(record)
        reference = record.pop("reference")
        saved, created = SkillPractice.objects.get_or_create(
            learner=request.user, reference=reference, defaults={**record, "raw": raw, "band": band})
        if not created and any(getattr(saved, k) != v for k, v in record.items()):
            return Response({"detail": "Another attempt uses that reference."}, status=409)
        return Response({"raw": saved.raw, "band": float(saved.band)}, status=201 if created else 200)


class CoachingLimit(UserRateThrottle):
    rate = "8/min"
    scope = "ielts_coaching"


class FeedbackInput(serializers.Serializer):
    skill = serializers.ChoiceField(choices=["writing", "speaking"])
    texts = serializers.ListField(child=serializers.CharField(max_length=8500, allow_blank=True), max_length=3)
    prompts = serializers.ListField(child=serializers.CharField(max_length=2600, allow_blank=True), max_length=3)
    durations = serializers.ListField(child=serializers.IntegerField(min_value=0, max_value=3600), max_length=3)
    general = serializers.BooleanField(default=False)
    evidence = serializers.ListField(child=serializers.CharField(max_length=1800, allow_blank=True),
                                     min_length=3, max_length=3, required=False)

    def validate(self, attrs):
        expected = 2 if attrs["skill"] == "writing" else 3
        if any(len(attrs[key]) != expected for key in ("texts", "prompts", "durations")):
            raise serializers.ValidationError("Incomplete task list.")
        return attrs


def _limited_checks(analyses):
    """Surface missing model passes even if a rules-only estimate is available."""
    missing = set()
    for analysis in analyses:
        layers = set((analysis.get("evaluation_engine") or {}).get("layers_used", []))
        if not layers.intersection({"layer2-neural-gec-flan-t5", "layer2-languagetool"}):
            missing.add("grammar")
        if "layer2-semantic-minilm" not in layers:
            missing.add("relevance")
    return sorted(missing)


def _writing_feedback(texts, prompts, seconds, general):
    from .task_guidance import overlap
    from .writing_evaluator import evaluate_ielts_writing_submission
    result = evaluate_ielts_writing_submission(
        texts[0], texts[1], "general" if general else "academic", *seconds, *prompts, use_llm=False)
    tasks = [result.get(key, {}) for key in ("task1_scores", "task2_scores")]
    reasons, parts, cautions = [], [], []
    normalized = [re.findall(r"[a-z0-9]+", text.lower()) for text in texts]
    duplicate = bool(normalized[0]) and normalized[0] == normalized[1]
    if duplicate:
        reasons.append("برای هر تسک متن مستقلی بنویسید. پاسخ دو تسک یکسان است.")
    elif min(map(len, normalized)) >= 40 and overlap(*texts, width=12)[0] >= .4*len(normalized[0]):
        duplicate = True
        reasons.append("بخش زیادی از پاسخ اول در پاسخ دوم نیز آمده است. دو متن مستقل بنویسید.")
    for i, task in enumerate(tasks):
        previous = len(reasons)
        meta = task.get("metadata", {})
        signals = meta.get("anti_gaming") or {}
        # Evidence thresholds for this coach only, not IELTS cut-offs.
        if meta.get("word_count", 0) < (75 if i == 0 else 125):
            reasons.append(f"تسک {i+1} برای برآورد کلی نمونهٔ کافی ندارد.")
        if (signals.get("prompt_copy_ratio", 0) >= .5 or signals.get("repetition_ratio", 0) >= .45
                or meta.get("review", {}).get("shared", 0) >= .5*max(1, meta.get("word_count", 0))):
            reasons.append(f"در تسک {i+1} تکرار یا رونویسی زیاد است. متن مستقل بیشتری لازم است.")
        if (meta.get("semantic") or {}).get("off_topic"):
            reasons.append(f"ارتباط تسک {i+1} با سؤال نیاز به بازبینی دارد.")
        reliable = not duplicate and len(reasons) == previous
        if reliable and task.get("gra") is not None and task["gra"] <= 4.5:
            cautions.append(f"در تسک {i+1} خطاهای زبانی متعددی شناسایی شد. ممکن است نمرهٔ تخمینی بالاتر از نظر ممتحن باشد. متن را با مدرس مرور کنید.")
        parts.append({"metadata": meta, **{
            k: task.get(k) if reliable else None for k in ("band", "ta", "tr", "lr", "gra", "cc")
        }})
    return {
        "band": None if reasons else result.get("overall_band"),
        "limited_checks": _limited_checks(task for task in tasks if task.get("band") is not None),
        "advice": reasons + cautions + result.get("pedagogical_advice", []),
        "annotations": result.get("annotations", []),
        "parts": parts,
    }


def _shared_speech(texts, prompts):
    """Flag sustained verbatim passages, allowing short topic phrases to recur."""
    from .acoustic import words
    from .task_guidance import overlap

    responses = [" ".join(words(text)) for text in texts]
    for i, response in enumerate(responses):
        # Coaching evidence rule only. Count shared words once across overlapping runs.
        length = len(response.split())
        if length < 12:
            continue
        if overlap(response, " ".join(words(prompts[i])))[0] >= max(12, length / 2):
            return f"بخش زیادی از گفتار بخش {i+1} تکرار متن سؤال است. پاسخ را با واژه‌های خودتان گسترش دهید."
        for j, other in enumerate(responses):
            if i != j and overlap(response, other)[0] >= max(12, length / 2):
                return (f"در بخش‌های {min(i,j)+1} و {max(i,j)+1} عبارت‌های طولانی یکسان پیدا شد. "
                        "متن هر ضبط را بررسی کنید و برای هر سؤال پاسخ مستقلی بدهید.")
    return None


def _practice_pronunciation(audio):
    """Measure recording sensitivity with the same phone weighting as the full estimate."""
    from pronunciation.services import _load_phoneme_aligner_module
    convert = _load_phoneme_aligner_module().Wav2Vec2PhonemeAligner._score_to_ielts_band
    floor = float(convert(0))

    def estimate(clips):
        weighted = sum(Decimal(str(a["score"])) * a["phones"] for a in clips)
        return float(convert(weighted / sum(a["phones"] for a in clips)))

    value = estimate(audio)
    if value == floor:
        # This catch-all bucket cannot distinguish any of the lower levels.
        return None, None
    pairs = [estimate(audio[:i] + audio[i+1:]) for i in range(3)]
    low, high = min(pairs), max(pairs)
    if high - low < 1:
        return value, None
    return value, {"min": None if low == floor else low, "max": high}


def _speaking_feedback(user, data):
    from evaluation.engine import evaluate_speaking_hybrid
    from .acoustic import verify
    from .scoring import round_to_ielts_half_band
    from .speaking_evaluator import evaluate_speaking_part

    texts = data["texts"]
    tokens = data.get("evidence") or [""] * 3
    audio = [verify(user, i+1, text, tokens[i]) for i, text in enumerate(texts)]
    parts = []
    for i, text in enumerate(texts):
        duration = audio[i]["duration"] if audio[i] else data["durations"][i]
        part = evaluate_speaking_part(text, duration, i+1)
        parts.append({k: part[k] for k in ("word_count", "wpm", "hesitation_count", "complex_clauses",
                                          "duration_seconds", "annotations")})
        if audio[i]:
            parts[-1]["pauses"] = audio[i]["pauses"]
            parts[-1]["prosody"] = audio[i].get("prosody")
    report = {"parts": parts, "band": None, "criteria": {}, "advice": []}
    if sum(p["word_count"] for p in parts) < 35:
        report["advice"].append("برای تحلیل زبان به گفتار بیشتری نیاز است.")
        return report
    shared = _shared_speech(texts, data["prompts"])
    if shared:
        report["advice"].append(shared)
        report["withheld"] = "shared_speech"
        return report
    references = {a.get("accent") for a in audio if a}
    mixed_references = len(references) > 1
    independent = (all(audio) and not mixed_references and len({a["audio"] for a in audio}) == 3
                   and len({a["text"] for a in audio}) == 3)
    analysis = evaluate_speaking_hybrid(
        "\n".join(texts), topic_title=" ".join(data["prompts"]),
        accent="en-GB" if references == {"en-GB"} else "en-US",
        duration_seconds=sum(p["duration_seconds"] for p in parts) if independent else 0,
        use_llm=False)
    if not analysis.get("sufficient"):
        return report
    # Ignore all transcript-only pronunciation estimates, including the hybrid total.
    scores = adjusted_language(analysis, speaking=True, minimum=150)
    report["limited_checks"] = _limited_checks([analysis])
    report["criteria"] = {key: scores[key] for key in ("lr", "gra")}
    report["annotations"] = [issue.to_ielts_annotation() for issue in analysis["issues"]]
    report["advice"] = [tip for tip in analysis.get("advice_fa", []) if "تلفظ" not in tip]
    if not independent:
        invalid = [str(i+1) for i, token in enumerate(tokens) if token and not audio[i]]
        if invalid:
            reason = (f"نتیجهٔ صوتی بخش {' و '.join(invalid)} منقضی شده یا با پاسخ فعلی هماهنگ نیست. "
                      "تحلیل تلفظ همان بخش را دوباره اجرا کنید.")
        elif mixed_references:
            reason = "هر سه بخش را با یک مرجع تلفظ تحلیل کنید."
        else:
            reason = "برای نمرهٔ کامل، سه ضبط مجزا را با متن همان بخش تحلیل کنید."
        report["advice"].insert(0, reason)
        return report
    report["criteria"]["fc"] = analysis["bands"]["fc"]
    for i, part in enumerate(parts, 1):
        cues = part.get("prosody") or {}
        if cues.get("long_gaps", 0) >= 2:
            report["advice"].append(f"بخش {i} را بازشنوی کنید. اگر مکث‌های طولانی وسط عبارت هستند، همان عبارت‌ها را پیوسته‌تر تکرار کنید.")
    if parts[1]["duration_seconds"] < 60:
        report["advice"].append("برای گسترش بخش دوم، یک مثال شخصی با جزئیات زمان، مکان و نتیجه اضافه کنید.")
    if (any(p["word_count"] < 15 for p in parts) or parts[1]["word_count"] < 40 or
            analysis.get("anti_gaming", {}).get("repetition_ratio", 0) >= .45 or
            analysis.get("semantic", {}).get("off_topic")):
        report["advice"].insert(0, "برای برآورد کلی، پاسخ‌های مستقل و مرتبط بیشتری در هر سه بخش لازم است.")
        return report
    pronunciation, sensitivity = _practice_pronunciation(audio)
    if pronunciation is None:
        report["withheld"] = "pronunciation_floor"
        report["advice"].insert(0, "در این محدوده ابزار نمی‌تواند باندهای پایین تلفظ را از هم جدا کند. "
                                    "ضبط‌ها و متن را بازبینی کنید و برای سنجش تلفظ از مدرس بازخورد بگیرید.")
        return report
    if sensitivity:
        report["pronunciation_sensitivity"] = sensitivity
    report["criteria"]["pr"] = pronunciation
    report["band"] = float(round_to_ielts_half_band(sum(report["criteria"].values()) / 4))
    return report


@method_decorator(never_cache, name="dispatch")
class PracticeFeedback(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [CoachingLimit]

    def post(self, request):
        form = FeedbackInput(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        user = request.user
        if request.query_params.get("background") == "1":
            return submit(user.pk, lambda: PracticeFeedback.evaluate(user, data))
        return self.evaluate(user, data)

    @staticmethod
    def evaluate(user, data):
        if data["skill"] == "writing":
            return Response(_writing_feedback(data["texts"], data["prompts"], data["durations"], data["general"]))
        return Response(_speaking_feedback(user, data))
