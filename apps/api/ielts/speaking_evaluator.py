"""
IELTS Speaking Evaluator — Powered by Endoora's 3-Layer Hybrid Evaluation Engine ($0 Forever).
Preserves 100% backwards-compatible CD-IELTS 3-part response contracts while upgrading
from pure regex heuristics to Layer 1 (48 L1/anti-gaming rules + phonology) + Layer 2
(LanguageTool / offline Neural GEC + MiniLM semantic coherence/relevance) + Layer 3 (Ollama LLM).
"""

import re
from decimal import Decimal
from typing import Any, Dict, List

from evaluation.engine import evaluate_speaking_hybrid
from evaluation.linguistic_features import (
    ACADEMIC_WORD_LIST,
    HESITATION_MARKERS,
    PERSIAN_PHONOLOGICAL_PATTERNS,
    SPOKEN_DISCOURSE_MARKERS,
    SPOKEN_IDIOMATIC_COLLOCATIONS,
    extract_linguistic_features,
)
from .scoring import map_band_to_cefr, round_to_ielts_half_band


def count_spoken_words(text: str) -> int:
    if not text or not text.strip():
        return 0
    return len(re.findall(r"\b[\w'-]+\b", text))


def calculate_speech_rate(word_count: int, duration_seconds: int) -> float:
    if duration_seconds <= 0 or word_count <= 0:
        return 0.0
    return round((word_count / duration_seconds) * 60.0, 1)


def evaluate_speaking_part(
    transcript: str,
    duration_seconds: int = 0,
    part_number: int = 1,
) -> Dict[str, Any]:
    """Analyzes an individual speaking part (Part 1, Part 2, or Part 3)."""
    features = extract_linguistic_features(transcript, mode="speaking", part=part_number)
    wpm = calculate_speech_rate(features.word_count, duration_seconds)
    annotations = [issue.to_ielts_annotation() for issue in features.issues]

    return {
        "word_count": features.word_count,
        "duration_seconds": duration_seconds,
        "wpm": wpm,
        "hesitation_count": features.hesitation_count,
        "discourse_markers": features.discourse_markers,
        "type_token_ratio": round(features.ttr, 2),
        "awl_words": features.awl_words,
        "idioms_used": features.idioms_used,
        "complex_clauses": features.subordinate_clauses + features.relative_clauses,
        "modal_verbs": features.modal_verbs,
        "phonology_flags": features.phonology_flags,
        "annotations": annotations,
    }


def evaluate_ielts_speaking_submission(
    part1_transcript: str = "",
    part1_duration_seconds: int = 0,
    part2_transcript: str = "",
    part2_duration_seconds: int = 0,
    part3_transcript: str = "",
    part3_duration_seconds: int = 0,
    topic_prompt: str = "",
    use_llm: bool = True,
) -> Dict[str, Any]:
    """
    Evaluates a candidate's complete 3-Part CD-IELTS Speaking simulation using the
    3-Layer Hybrid Evaluation Engine ($0 API cost).
    Overall Band = round_to_ielts_half_band((FC + LR + GRA + PR) / 4.0)
    """
    p1 = evaluate_speaking_part(part1_transcript, part1_duration_seconds, part_number=1)
    p2 = evaluate_speaking_part(part2_transcript, part2_duration_seconds, part_number=2)
    p3 = evaluate_speaking_part(part3_transcript, part3_duration_seconds, part_number=3)

    total_words = p1["word_count"] + p2["word_count"] + p3["word_count"]
    total_duration = p1["duration_seconds"] + p2["duration_seconds"] + p3["duration_seconds"]

    combined_transcript = "\n\n".join(
        t.strip() for t in (part1_transcript, part2_transcript, part3_transcript) if t and t.strip()
    )

    if total_words < 15:
        return {
            "status": "insufficient_evidence",
            "overall_band": None,
            "overall_band_min": None,
            "overall_band_max": None,
            "confidence_score": 0.0,
            "cefr_level": "A0",
            "fc_score": 0.0,
            "lr_score": 0.0,
            "gra_score": 0.0,
            "pr_score": 0.0,
            "criteria_breakdown": {},
            "fluency_metrics": {
                "composite_wpm": 0.0,
                "total_words": total_words,
                "total_duration_seconds": total_duration,
                "hesitation_count": 0,
                "hesitation_ratio": 0.0,
                "discourse_markers_count": 0,
                "discourse_markers_used": [],
                "part1_wpm": 0.0,
                "part2_wpm": 0.0,
                "part3_wpm": 0.0,
            },
            "pronunciation_diagnostics": {
                "intelligibility_score": 0,
                "pacing_stability": "Insufficient",
                "persian_phonological_flags": [],
            },
            "annotations": [],
            "pedagogical_advice": [
                "تعداد کلمات ضبط‌شده در بخش اسپیکینگ برای ارزیابی استاندارد کافی نیست. لطفاً در تمام بخش‌ها پاسخ‌های مشروح‌تری ارائه دهید."
            ],
            "evaluation_engine": {
                "engine_tier": "cpu-neural-fallback",
                "layers_used": ["layer1-linguistic-l1"],
                "api_cost_usd": 0.0,
            },
        }

    hybrid = evaluate_speaking_hybrid(
        combined_transcript,
        topic_title=topic_prompt,
        duration_seconds=total_duration,
        use_llm=use_llm,
    )
    bands = hybrid["bands"]
    fc = round_to_ielts_half_band(bands["fc"])
    lr = round_to_ielts_half_band(bands["lr"])
    gra = round_to_ielts_half_band(bands["gra"])
    pr = round_to_ielts_half_band(bands["pr"])
    overall_band = round_to_ielts_half_band((float(fc) + float(lr) + float(gra) + float(pr)) / 4.0)

    band_min = max(Decimal("1.0"), overall_band - Decimal("0.5"))
    band_max = min(Decimal("9.0"), max(band_min, overall_band + Decimal("0.5")))
    confidence = min(
        Decimal("0.92"),
        max(Decimal("0.50"), Decimal(str(round(min(1.0, total_words / 250.0) * 0.88, 2)))),
    )

    cefr_data = map_band_to_cefr(overall_band)
    cefr_level = cefr_data["level"]

    composite_wpm = calculate_speech_rate(total_words, total_duration)
    total_hesitations = p1["hesitation_count"] + p2["hesitation_count"] + p3["hesitation_count"]
    hesitation_ratio = total_hesitations / max(1, total_words)
    all_discourse = sorted(set(p1["discourse_markers"] + p2["discourse_markers"] + p3["discourse_markers"]))

    combined_phonology_map: Dict[str, Dict[str, Any]] = {}
    for flag in p1["phonology_flags"] + p2["phonology_flags"] + p3["phonology_flags"]:
        if flag["sound"] not in combined_phonology_map:
            combined_phonology_map[flag["sound"]] = flag
    combined_phonology = list(combined_phonology_map.values())

    all_annotations = [issue.to_ielts_annotation() for issue in hybrid["issues"]]

    intelligibility = min(
        96,
        max(
            45,
            int(58 + (float(pr) - 5.0) * 8 + (6 if 105 <= composite_wpm <= 165 else 0) - hesitation_ratio * 80),
        ),
    )

    pedagogical_advice: List[str] = list(hybrid.get("advice_fa") or [])
    if composite_wpm > 0 and composite_wpm < 100:
        pedagogical_advice.append(
            f"سرعت کلامی شما ({composite_wpm} WPM) اندکی آهسته است. تمرین Shadowing برای رسیدن به محدوده ۱۱۰ تا ۱۵۰ کلمه در دقیقه توصیه می‌شود."
        )
    elif composite_wpm > 165:
        pedagogical_advice.append(
            f"سرعت کلامی شما ({composite_wpm} WPM) نسبتاً شتاب‌زده است. مکث هدفمند روی نکات کلیدی وضوح و کنترل لحن را افزایش می‌دهد."
        )
    if p2["duration_seconds"] < 60 and p2["word_count"] > 0:
        pedagogical_advice.append(
            "در بخش دوم (Cue Card)، پاسخ شما کمتر از ۱ دقیقه بود. در آزمون رسمی حتماً بین ۱ تا ۲ دقیقه صحبت کنید."
        )

    criteria_breakdown = {
        "fluency_and_coherence": {
            "score": float(fc),
            "title_fa": "روانی و انسجام کلامی (FC)",
            "descriptor_en": "Speaks at length without noticeable effort or loss of coherence. Uses a range of connective markers.",
            "guidance_fa": "سخن گفتن پیوسته بدون مکث‌های طولانی برای پیدا کردن لغات، حفظ سرعت مکالمه بین ۱۱۰ تا ۱۵۰ کلمه در دقیقه و بسط منطقی ایده‌ها.",
        },
        "lexical_resource": {
            "score": float(lr),
            "title_fa": "دامنه واژگان و اصطلاحات (LR)",
            "descriptor_en": "Uses vocabulary resource flexibly to discuss a variety of topics and uses some less common and idiomatic words.",
            "guidance_fa": "استفاده متنوع و طبیعی از لغات آکادمیک، کالوکیشن‌های رایج در مکالمه و بیان اصطلاحات بدون احساس تصنع.",
        },
        "grammatical_range_and_accuracy": {
            "score": float(gra),
            "title_fa": "تنوع و صحت ساختارهای دستوری (GRA)",
            "descriptor_en": "Uses a mix of simple and complex structures and produces a majority of error-free sentences.",
            "guidance_fa": "به‌کارگیری جملات مرکب با حروف ربط، کاربرد افعال وجهی (Modals) و حداقل خطای ساختاری و زمانی.",
        },
        "pronunciation": {
            "score": float(pr),
            "title_fa": "تلفظ، ریتم و وضوح کلامی (PR)",
            "descriptor_en": "Uses a range of pronunciation features with mixed control. Shows ability to be understood throughout.",
            "guidance_fa": "وضوح و شفافیت آوایی بالا، تکیه هجایی متناسب و رعایت ریتم طبیعی زبان بدون ایجاد ابهام در درک شنونده.",
        },
    }

    fluency_metrics = {
        "composite_wpm": composite_wpm,
        "total_words": total_words,
        "total_duration_seconds": total_duration,
        "hesitation_count": total_hesitations,
        "hesitation_ratio": round(hesitation_ratio, 3),
        "discourse_markers_count": len(all_discourse),
        "discourse_markers_used": all_discourse,
        "part1_wpm": p1["wpm"],
        "part2_wpm": p2["wpm"],
        "part3_wpm": p3["wpm"],
    }

    pronunciation_diagnostics = {
        "intelligibility_score": intelligibility,
        "pacing_stability": "Optimal"
        if (110 <= composite_wpm <= 155)
        else ("Slow" if composite_wpm < 110 else "Fast"),
        "persian_phonological_flags": combined_phonology,
        "syllable_stress_note": "تمرکز بر رعایت تکیه هجایی کلمات چندبخشی جهت افزایش خوانایی و روانی بین‌المللی کلام.",
    }

    return {
        "overall_band": float(overall_band),
        "overall_band_min": float(band_min),
        "overall_band_max": float(band_max),
        "confidence_score": float(confidence),
        "cefr_level": cefr_level,
        "fc_score": float(fc),
        "lr_score": float(lr),
        "gra_score": float(gra),
        "pr_score": float(pr),
        "rubric_100": hybrid.get("rubric_100", {}),
        "criteria_breakdown": criteria_breakdown,
        "fluency_metrics": fluency_metrics,
        "pronunciation_diagnostics": pronunciation_diagnostics,
        "annotations": all_annotations,
        "pedagogical_advice": pedagogical_advice[:7],
        "rewritten_sample": hybrid.get("rewritten_text", ""),
        "semantic_metrics": hybrid.get("semantic", {}),
        "evaluation_engine": hybrid.get("evaluation_engine", {}),
        "parts_metadata": {
            "part1": {"word_count": p1["word_count"], "duration_seconds": p1["duration_seconds"], "wpm": p1["wpm"]},
            "part2": {"word_count": p2["word_count"], "duration_seconds": p2["duration_seconds"], "wpm": p2["wpm"]},
            "part3": {"word_count": p3["word_count"], "duration_seconds": p3["duration_seconds"], "wpm": p3["wpm"]},
        },
    }
