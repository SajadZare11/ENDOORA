"""
IELTS Writing Evaluator — Powered by Endoora's 3-Layer Hybrid Evaluation Engine ($0 Forever).
Preserves 100% backwards-compatible IELTS Task 1 + Task 2 rubric contracts while upgrading
from pure regex heuristics to Layer 1 (48 L1/anti-gaming rules) + Layer 2 (LanguageTool /
offline Neural GEC + MiniLM semantic relevance & coherence) + Layer 3 (self-hosted Ollama LLM).
"""

import re
from decimal import Decimal
from typing import Any, Dict, List

from evaluation.engine import evaluate_writing_hybrid
from evaluation.linguistic_features import (
    ACADEMIC_WORD_LIST,
    COHESIVE_CONNECTORS,
)
from .scoring import map_band_to_cefr, round_to_ielts_half_band
from .calibration import writing_scores
from .task_guidance import review_writing


def count_words(text: str) -> int:
    if not text or not text.strip():
        return 0
    return len(re.findall(r"\b[\w'-]+\b", text))


def evaluate_task1(
    text: str,
    task_type: str = "academic",
    prompt_text: str = "",
    use_llm: bool = True,
) -> Dict[str, Any]:
    """Evaluates IELTS Writing Task 1 (Academic Chart/Process or General Letter) using the 3-layer engine."""
    hybrid = evaluate_writing_hybrid(
        text,
        prompt_text=prompt_text,
        task_type=f"task1_{task_type}",
        min_words=150,
        task_number=1,
        use_llm=use_llm,
    )
    features = hybrid["features"]
    scores, raw = writing_scores(hybrid, 150)
    scores, raw, review = review_writing(text, prompt_text, "letter" if task_type == "general" else "chart",
                                         hybrid, scores, raw)
    annotations = [issue.to_ielts_annotation() for issue in hybrid["issues"]]

    return {
        "band": float(round_to_ielts_half_band(raw)),
        "unrounded_band": float(raw),
        "ta": float(scores["tr"]),
        "cc": float(scores["cc"]),
        "lr": float(scores["lr"]),
        "gra": float(scores["gra"]),
        "metadata": {
            "review": review,
            "word_count": features.word_count,
            "paragraphs": features.paragraph_count,
            "sentences": features.sentence_count,
            "awl_count": len(features.awl_words),
            "connectors_count": len(features.cohesive_markers),
            "syntactic_variety": features.syntactic_variety_score,
            "semantic": hybrid.get("semantic", {}),
            "anti_gaming": hybrid.get("anti_gaming", {}),
        },
        "annotations": annotations,
        "advice_fa": hybrid.get("advice_fa", []),
        "rewritten_text": hybrid.get("rewritten_text", ""),
        "evaluation_engine": hybrid.get("evaluation_engine", {}),
    }


def evaluate_task2(
    text: str,
    prompt_text: str = "",
    use_llm: bool = True,
) -> Dict[str, Any]:
    """Evaluates IELTS Writing Task 2 Essay using the 3-layer hybrid engine."""
    hybrid = evaluate_writing_hybrid(
        text,
        prompt_text=prompt_text,
        task_type="task2",
        min_words=250,
        task_number=2,
        use_llm=use_llm,
    )
    features = hybrid["features"]
    scores, raw = writing_scores(hybrid, 250)
    scores, raw, review = review_writing(text, prompt_text, "essay", hybrid, scores, raw)
    annotations = [issue.to_ielts_annotation() for issue in hybrid["issues"]]

    return {
        "band": float(round_to_ielts_half_band(raw)),
        "unrounded_band": float(raw),
        "tr": float(scores["tr"]),
        "cc": float(scores["cc"]),
        "lr": float(scores["lr"]),
        "gra": float(scores["gra"]),
        "metadata": {
            "review": review,
            "word_count": features.word_count,
            "paragraphs": features.paragraph_count,
            "sentences": features.sentence_count,
            "awl_count": len(features.awl_words),
            "connectors_count": len(features.cohesive_markers),
            "syntactic_variety": features.syntactic_variety_score,
            "semantic": hybrid.get("semantic", {}),
            "anti_gaming": hybrid.get("anti_gaming", {}),
        },
        "annotations": annotations,
        "advice_fa": hybrid.get("advice_fa", []),
        "rewritten_text": hybrid.get("rewritten_text", ""),
        "evaluation_engine": hybrid.get("evaluation_engine", {}),
    }


def evaluate_ielts_writing_submission(
    task1_text: str = "",
    task2_text: str = "",
    task1_type: str = "academic",
    task1_time_seconds: int = 0,
    task2_time_seconds: int = 0,
    task1_prompt: str = "",
    task2_prompt: str = "",
    use_llm: bool = True,
) -> Dict[str, Any]:
    """
    Evaluates a complete CD-IELTS Writing submission (Task 1 + Task 2).
    Official IELTS weighting: Task 2 carries 2/3 weight, Task 1 carries 1/3 weight.
    """
    has_t1 = count_words(task1_text) >= 8
    has_t2 = count_words(task2_text) >= 8

    t1_scores: Dict[str, Any] = {}
    t2_scores: Dict[str, Any] = {}
    all_annotations: List[Dict[str, Any]] = []
    pedagogical_advice: List[str] = []
    engine_meta: Dict[str, Any] = {
        "engine_tier": "cpu-neural-fallback",
        "layers_used": ["layer1-linguistic-l1"],
        "api_cost_usd": 0.0,
    }

    if has_t1:
        t1_scores = evaluate_task1(task1_text, task_type=task1_type, prompt_text=task1_prompt, use_llm=use_llm)
        all_annotations.extend(t1_scores.pop("annotations", []))
        engine_meta = t1_scores.get("evaluation_engine") or engine_meta

    if has_t2:
        t2_scores = evaluate_task2(task2_text, prompt_text=task2_prompt, use_llm=use_llm)
        all_annotations.extend(t2_scores.pop("annotations", []))
        t2_engine = t2_scores.get("evaluation_engine") or {}
        if t2_engine.get("engine_tier") == "hybrid-llm" or not has_t1:
            engine_meta = t2_engine

    if has_t1 and has_t2:
        weighted_raw = (t1_scores.get("unrounded_band", t1_scores["band"]) +
                        2 * t2_scores.get("unrounded_band", t2_scores["band"])) / 3.0
        overall_band = round_to_ielts_half_band(weighted_raw)
    elif has_t2:
        overall_band = Decimal(str(t2_scores["band"]))
    elif has_t1:
        overall_band = Decimal(str(t1_scores["band"]))
    else:
        overall_band = Decimal("0.0")

    total_words = (
        t1_scores.get("metadata", {}).get("word_count", 0)
        + t2_scores.get("metadata", {}).get("word_count", 0)
    )

    if total_words < 25 or (not has_t1 and not has_t2):
        return {
            "status": "insufficient_evidence",
            "overall_band": None,
            "overall_band_min": None,
            "overall_band_max": None,
            "confidence_score": 0.0,
            "cefr_level": "A0",
            "task1_scores": t1_scores,
            "task2_scores": t2_scores,
            "criteria_breakdown": {},
            "annotations": all_annotations,
            "pedagogical_advice": [
                "تعداد واژگان متن نگارش‌شده برای ارزیابی رسمی بند آیلتس کافی نیست. لطفاً پاسخ مشروح‌تری ارائه دهید (حداقل ۱۵۰ کلمه برای تسک ۱ و ۲۵۰ کلمه برای تسک ۲)."
            ],
            "total_words": total_words,
            "evaluation_engine": engine_meta,
        }

    band_min = max(Decimal("1.0"), overall_band - Decimal("0.5"))
    band_max = min(Decimal("9.0"), max(band_min, overall_band + Decimal("0.5")))
    confidence = min(
        Decimal("0.95"),
        max(Decimal("0.50"), Decimal(str(round(min(1.0, total_words / 350.0) * 0.90, 2)))),
    )

    cefr_data = map_band_to_cefr(overall_band)
    cefr_level = cefr_data["level"]

    if has_t1 and t1_scores.get("metadata", {}).get("word_count", 0) < 150:
        pedagogical_advice.append(
            "تعداد کلمات تسک ۱ کمتر از ۱۵۰ است. بررسی کنید که نکات اصلی سؤال را با جزئیات کافی پوشش داده‌اید."
        )

    if has_t2 and t2_scores.get("metadata", {}).get("word_count", 0) < 250:
        pedagogical_advice.append(
            "تعداد کلمات تسک ۲ کمتر از ۲۵۰ است. برای هر ایده دلیل و مثال بیاورید و نتیجه‌گیری را کامل کنید."
        )

    for tip in (t2_scores.get("advice_fa") or []) + (t1_scores.get("advice_fa") or []):
        if tip not in pedagogical_advice:
            pedagogical_advice.append(tip)

    if len(all_annotations) > 0:
        note = "بررسی نکات درون‌متنی: برای بهبود نمره گرامر و واژگان، اصلاحات املایی و جایگزینی عبارات آکادمیک در بخش تحلیل بندها را مرور نمایید."
        if note not in pedagogical_advice:
            pedagogical_advice.append(note)

    def combined(first, second):
        if has_t1 and has_t2:
            return round((t1_scores[first] + 2 * t2_scores[second]) / 3, 2)
        return t2_scores.get(second, t1_scores.get(first, 0))

    criteria_breakdown = {
        "task_achievement_or_response": {
            "score": combined("ta", "tr"),
            "descriptor_en": "Addresses all parts of the task with a well-developed response and supported main ideas.",
            "guidance_fa": "پوشش جامع تمام ابعاد صورت سوال، تبیین شفاف موضع و ارائه شواهد و مثال‌های منطقی.",
        },
        "coherence_and_cohesion": {
            "score": combined("cc", "cc"),
            "descriptor_en": "Information and ideas are logically organized with clear progression throughout.",
            "guidance_fa": "سازمان‌بندی منطقی پاراگراف‌ها و استفاده متوازن از کلمات ربط و پیش‌برنده بحث.",
        },
        "lexical_resource": {
            "score": combined("lr", "lr"),
            "descriptor_en": "Uses an adequate to wide range of vocabulary with academic precision and awareness of collocation.",
            "guidance_fa": "تنوع مناسب لغات آکادمیک، رعایت هم‌آیی واژگان و پرهیز از خطاهای فاحش املایی.",
        },
        "grammatical_range_and_accuracy": {
            "score": combined("gra", "gra"),
            "descriptor_en": "Demonstrates a blend of simple and complex sentence structures with good grammatical control.",
            "guidance_fa": "کاربرد متنوع جملات مرکب و مجهول هم‌زمان با کنترل و دقت ساختاری مناسب.",
        },
    }

    return {
        "overall_band": float(overall_band),
        "overall_band_min": float(band_min),
        "overall_band_max": float(band_max),
        "confidence_score": float(confidence),
        "cefr_level": cefr_level,
        "task1_scores": t1_scores,
        "task2_scores": t2_scores,
        "criteria_breakdown": criteria_breakdown,
        "annotations": all_annotations,
        "pedagogical_advice": pedagogical_advice[:7],
        "rewritten_sample": t2_scores.get("rewritten_text") or t1_scores.get("rewritten_text") or "",
        "evaluation_engine": engine_meta,
    }
