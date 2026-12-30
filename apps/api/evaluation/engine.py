"""
Unified 3-Layer Hybrid Speaking & Writing Evaluation Facade ($0 Forever)
========================================================================
Used across ALL Endoora evaluation surfaces:
  1. IELTS Academic/General Writing (`ielts/writing_evaluator.py`)
  2. IELTS 3-Part Speaking (`ielts/speaking_evaluator.py`)
  3. Django Writing Mentor (`writing_mentor/services.py`)
  4. Public `/skills/speaking` & `/skills/writing` built-in 1-click free evaluator (`/api/evaluation/*`)
"""

from __future__ import annotations

import re
from typing import Any

from .grammar_semantic import Layer2Result, run_layer2_evaluation
from .linguistic_features import (
    EvaluationIssue,
    LinguisticFeatures,
    extract_linguistic_features,
)
from .llm_judge import LLMJudgeOutput, fuse_criterion_band, run_local_llm_judge


def round_half_band(val: float) -> float:
    clamped = max(1.0, min(9.0, float(val)))
    return round(clamped * 2.0) / 2.0


def band_to_cefr(band: float) -> str:
    if band >= 8.5:
        return "C2"
    if band >= 7.0:
        return "C1"
    if band >= 5.5:
        return "B2"
    if band >= 4.0:
        return "B1"
    if band >= 3.0:
        return "A2"
    return "A1"


def _merge_issues(
    layer1: list[EvaluationIssue],
    layer2: list[EvaluationIssue],
    layer3_raw: list[dict[str, Any]],
    task: int | None = None,
    part: int | None = None,
) -> list[EvaluationIssue]:
    """Merge and deduplicate issues from Layers 1, 2, and 3 (L1 rules prioritized for Persian clarity)."""
    merged: list[EvaluationIssue] = []
    seen: set[str] = set()

    def _key(snip: str, sugg: str) -> str:
        s1 = re.sub(r"[^a-z0-9]+", "", snip.lower())
        s2 = re.sub(r"[^a-z0-9]+", "", sugg.lower())
        return f"{s1}->{s2}"

    for issue in layer1:
        k = _key(issue.snippet, issue.suggestion)
        if k not in seen:
            seen.add(k)
            merged.append(issue)

    for issue in layer2:
        k = _key(issue.snippet, issue.suggestion)
        # Avoid duplicate if snippet overlaps an already-caught L1 rule
        if k in seen or any(issue.snippet.lower() in m.snippet.lower() or m.snippet.lower() in issue.snippet.lower() for m in merged if m.source == "layer1-l1-rules"):
            continue
        seen.add(k)
        merged.append(issue)

    for idx, raw in enumerate(layer3_raw):
        snip = raw.get("snippet", "")
        sugg = raw.get("suggestion", "")
        k = _key(snip, sugg)
        if k in seen or not snip:
            continue
        seen.add(k)
        merged.append(
            EvaluationIssue(
                id=f"llm_issue_{idx}",
                category=raw.get("category", "grammar"),
                mistake_tag="llm_rubric_issue",
                snippet=snip,
                suggestion=sugg,
                explanation_en=raw.get("explanation_en") or f"Revise '{snip}' to '{sugg}'.",
                explanation_fa=raw.get("explanation_fa") or f"پیشنهاد اصلاح: به‌جای «{snip}» از «{sugg}» استفاده کنید.",
                is_style_only=raw.get("category") == "style",
                source="layer3-local-llm",
                task=task,
                part=part,
            )
        )

    return merged[:20]


def _objective_writing_scores(
    features: LinguisticFeatures,
    layer2: Layer2Result,
    grammar_error_count: int,
    min_words: int,
    task_type: str,
) -> tuple[dict[str, float], dict[str, float], list[str]]:
    """
    Compute calibrated Layer 1+2 objective IELTS bands (TR/TA, CC, LR, GRA)
    plus hard anti-gaming ceilings and Persian diagnostic warnings.
    """
    wc = features.word_count
    lower_flags: list[str] = []

    # Base Task Response / Achievement
    tr = 5.0
    if wc >= min_words:
        tr += 1.5
    elif wc >= int(min_words * 0.75):
        tr += 0.5
    elif wc < int(min_words * 0.5):
        tr -= 1.5

    if features.paragraph_count >= 3:
        tr += 0.5
    if features.paragraph_count >= 4 and task_type == "task2":
        tr += 0.5

    # Semantic prompt relevance boost / off-topic penalty (Layer 2 MiniLM)
    tr_ceiling = 9.0
    overall_ceiling = 9.0
    if layer2.semantic.prompt_relevance is not None:
        rel = layer2.semantic.prompt_relevance
        if rel >= 0.52:
            tr += 0.5
        elif rel < 0.24:
            tr = min(tr, 4.5)
            tr_ceiling = 5.0
            overall_ceiling = 5.0
            lower_flags.append(
                "ارتباط موضوعی متن با صورت سؤال پایین ارزیابی شد (خطر Off-Topic). حتماً مستقیماً به تمام بخش‌های پرسش پاسخ دهید."
            )
        elif rel < 0.34:
            tr -= 0.5
            tr_ceiling = 6.0

    # Anti-gaming: Prompt copying & Repetition spam
    if features.prompt_copy_ratio >= 0.40:
        tr = min(tr, 4.0)
        tr_ceiling = min(tr_ceiling, 4.5)
        overall_ceiling = min(overall_ceiling, 4.5)
        lower_flags.append(
            "بخش قابل‌توجهی از متن عیناً از صورت سؤال کپی شده است؛ در آیلتس واژگان کپی‌شده از صورت سؤال در نمره لحاظ نمی‌شوند."
        )
    if features.repetition_ratio >= 0.35:
        tr = min(tr, 4.5)
        overall_ceiling = min(overall_ceiling, 5.0)
        lower_flags.append(
            "تکرار بیش‌ازحد جملات یا عبارات یکسان تشخیص داده شد؛ برای کسب نمره بالاتر ایده‌های جدید را بسط دهید."
        )

    # Coherence & Cohesion (CC)
    cc = 5.0
    if features.paragraph_count >= 3:
        cc += 1.0
    if features.paragraph_count >= 4:
        cc += 0.5
    if len(features.cohesive_markers) >= 3 and not features.connector_stuffing:
        cc += 0.5
    if len(features.cohesive_markers) >= 6 and not features.connector_stuffing:
        cc += 0.5
    if features.connector_stuffing:
        cc = min(cc, 5.5)
        lower_flags.append(
            "استفاده مکانیکی و بیش‌ازحد از کلمات ربط (Connector Stuffing) مشاهده شد؛ پیوندهای معنایی باید طبیعی باشند."
        )
    if layer2.semantic.local_coherence is not None:
        if layer2.semantic.local_coherence >= 0.38:
            cc += 0.5
        elif layer2.semantic.local_coherence < 0.16 and features.sentence_count >= 4:
            cc -= 0.5
            lower_flags.append(
                "انسجام معنایی بین جملات متوالی ضعیف است؛ هر جمله باید به‌صورت منطقی جمله قبلی را تکمیل کند."
            )

    # Lexical Resource (LR)
    lr = 5.0
    if features.root_ttr >= 7.5:
        lr += 1.0
    elif features.root_ttr >= 6.0:
        lr += 0.5
    if len(features.awl_words) >= 5:
        lr += 0.5
    if len(features.awl_words) >= 12:
        lr += 0.5
    if len(features.awl_words) >= 20:
        lr += 0.5
    if features.vague_ratio > 0.06:
        lr -= 0.5

    # Grammatical Range & Accuracy (GRA)
    gra = 5.0
    if features.syntactic_variety_score >= 0.55:
        gra += 1.5
    elif features.syntactic_variety_score >= 0.35:
        gra += 1.0
    elif features.syntactic_variety_score >= 0.20:
        gra += 0.5
    if 14 <= features.avg_sentence_length <= 26 and features.sentence_length_std >= 4.0:
        gra += 0.5

    err_per_100 = (grammar_error_count / max(1, wc)) * 100.0
    gra_ceiling = 9.0
    if err_per_100 >= 12.0:
        gra -= 1.5
        gra_ceiling = 5.5
    elif err_per_100 >= 7.0:
        gra -= 1.0
        gra_ceiling = 6.5
    elif err_per_100 >= 3.5:
        gra -= 0.5
        gra_ceiling = 7.5

    if wc < int(min_words * 0.5):
        overall_ceiling = min(overall_ceiling, 5.0)
        tr_ceiling = min(tr_ceiling, 4.5)
    elif wc < min_words:
        tr_ceiling = min(tr_ceiling, 6.0)

    scores = {
        "tr": round_half_band(min(tr_ceiling, tr)),
        "cc": round_half_band(min(overall_ceiling, cc)),
        "lr": round_half_band(min(overall_ceiling, lr)),
        "gra": round_half_band(min(gra_ceiling, gra)),
    }
    ceilings = {
        "tr": tr_ceiling,
        "cc": overall_ceiling,
        "lr": overall_ceiling,
        "gra": min(gra_ceiling, overall_ceiling),
        "overall": overall_ceiling,
    }
    return scores, ceilings, lower_flags


def evaluate_writing_hybrid(
    text: str,
    *,
    prompt_text: str = "",
    task_type: str = "task2",
    min_words: int = 250,
    accent: str = "en-US",
    task_number: int | None = None,
    use_llm: bool = True,
) -> dict[str, Any]:
    """
    Full 3-Layer Hybrid Writing Evaluation ($0 API cost).
    Returns objective Layer 1+2 metrics, merged grammar/L1 issues, optional Layer 3 Ollama
    rubric fusion, rewrite suggestion, and Persian coaching.
    """
    features = extract_linguistic_features(
        text, mode="writing", prompt_text=prompt_text, task=task_number
    )
    if features.word_count < 8:
        return {
            "sufficient": False,
            "features": features,
            "scores": {"tr": 0.0, "cc": 0.0, "lr": 0.0, "gra": 0.0, "band": 0.0},
            "cefr_level": "A0",
            "issues": features.issues,
            "rewritten_text": "",
            "summary_fa": "تعداد کلمات متن برای ارزیابی دقیق کافی نیست. لطفاً متن کامل‌تری بنویسید.",
            "advice_fa": ["حداقل ۲۵ کلمه (و برای آیلتس حداقل ۱۵۰ تا ۲۵۰ کلمه) بنویسید تا ارزیابی دقیق انجام شود."],
            "semantic": {"prompt_relevance": None, "local_coherence": None, "off_topic": False},
            "evaluation_engine": {
                "engine_tier": "cpu-neural-fallback",
                "layers_used": ["layer1-linguistic-l1"],
                "api_cost_usd": 0.0,
            },
        }

    layer2 = run_layer2_evaluation(
        text, prompt_text=prompt_text, accent=accent, task=task_number, enable_gec=True
    )
    non_style_l12 = [i for i in (features.issues + layer2.grammar_issues) if not i.is_style_only]
    obj_scores, ceilings, anti_gaming_advice = _objective_writing_scores(
        features, layer2, len(non_style_l12), min_words=min_words, task_type=task_type
    )

    llm_out = LLMJudgeOutput(available=False)
    if use_llm:
        objective_summary = {
            "word_count": features.word_count,
            "min_words_target": min_words,
            "paragraph_count": features.paragraph_count,
            "awl_word_count": len(features.awl_words),
            "syntactic_variety_score": features.syntactic_variety_score,
            "prompt_relevance": layer2.semantic.prompt_relevance,
            "local_coherence": layer2.semantic.local_coherence,
            "off_topic_flag": layer2.semantic.off_topic_flag,
            "prompt_copy_ratio": features.prompt_copy_ratio,
            "repetition_ratio": features.repetition_ratio,
            "detected_grammar_error_count": len(non_style_l12),
            "layer1_2_objective_bands": obj_scores,
        }
        llm_out = run_local_llm_judge(
            mode="writing",
            text=text,
            prompt_text=prompt_text,
            objective_summary=objective_summary,
            task_type=task_type,
        )

    fused = {
        "tr": fuse_criterion_band(obj_scores["tr"], llm_out.criteria_bands.get("tr"), ceilings["tr"]),
        "cc": fuse_criterion_band(obj_scores["cc"], llm_out.criteria_bands.get("cc"), ceilings["cc"]),
        "lr": fuse_criterion_band(obj_scores["lr"], llm_out.criteria_bands.get("lr"), ceilings["lr"]),
        "gra": fuse_criterion_band(obj_scores["gra"], llm_out.criteria_bands.get("gra"), ceilings["gra"]),
    }
    avg_band = (fused["tr"] + fused["cc"] + fused["lr"] + fused["gra"]) / 4.0
    raw_band = min(ceilings["overall"], avg_band)
    fused["band"] = round_half_band(raw_band)

    merged_issues = _merge_issues(features.issues, layer2.grammar_issues, llm_out.issues, task=task_number)
    layers_used = ["layer1-linguistic-l1", *layer2.layers_used]
    if llm_out.available and llm_out.model_used:
        layers_used.append(f"layer3-ollama:{llm_out.model_used}")

    advice_fa = list(anti_gaming_advice)
    for tip in llm_out.advice_fa:
        if tip not in advice_fa:
            advice_fa.append(tip)

    if len(advice_fa) < 2:
        if len(features.awl_words) < 6:
            advice_fa.append(
                "دامنه واژگان آکادمیک: جایگزین کردن واژگان عمومی با کالوکیشن‌های دقیق آکادمیک نمره Lexical Resource را ارتقا می‌دهد."
            )
        if features.syntactic_variety_score < 0.45:
            advice_fa.append(
                "تنوع ساختاری: استفاده از جملات پیرو (although / whereas)، جملات شرطی و ساختارهای موصولی (which / whereby) نمره GRA را بالا می‌برد."
            )
        if len(non_style_l12) > 0:
            advice_fa.append(
                f"در متن شما {len(non_style_l12)} نکته دستوری/تداخل زبان فارسی شناسایی شد؛ مرور اصلاحات پیشنهادی باعث کاهش خطا در پیش‌نویس بعدی می‌شود."
            )

    rewritten = llm_out.rewritten_text or layer2.rewritten_text
    cefr = band_to_cefr(fused["band"])
    summary_fa = llm_out.summary_fa or (
        f"ارزیابی کلی متن شما در محدوده باند {fused['band']} (سطح {cefr}) با {len(merged_issues)} نکته اصلاحی قابل بهبود قرار گرفت."
    )

    return {
        "sufficient": True,
        "features": features,
        "scores": fused,
        "unrounded_band": raw_band,
        "objective_scores": obj_scores,
        "cefr_level": cefr,
        "issues": merged_issues,
        "rewritten_text": rewritten,
        "summary_fa": summary_fa,
        "advice_fa": advice_fa[:6],
        "semantic": {
            "prompt_relevance": layer2.semantic.prompt_relevance,
            "local_coherence": layer2.semantic.local_coherence,
            "paragraph_coherence": layer2.semantic.paragraph_coherence,
            "off_topic": layer2.semantic.off_topic_flag,
        },
        "anti_gaming": {
            "prompt_copy_ratio": features.prompt_copy_ratio,
            "repetition_ratio": features.repetition_ratio,
            "connector_stuffing": features.connector_stuffing,
        },
        "evaluation_engine": {
            "engine_tier": "hybrid-llm" if llm_out.available else "cpu-neural-fallback",
            "layers_used": layers_used,
            "llm_model": llm_out.model_used,
            "api_cost_usd": 0.0,
        },
    }


def _band_to_20(band: float) -> int:
    # Calibrated map from IELTS band (1..9) to 0..20 speaking studio rubric
    return max(2, min(20, int(round((band / 9.0) * 20.0))))


def evaluate_speaking_hybrid(
    transcript: str,
    *,
    topic_title: str = "",
    target_cefr: str = "B1",
    duration_seconds: float = 0.0,
    accent: str = "en-US",
    part_number: int | None = None,
    use_llm: bool = True,
) -> dict[str, Any]:
    """
    Full 3-Layer Hybrid Speaking Evaluation ($0 API cost).
    Produces BOTH IELTS 4-criteria bands (FC, LR, GRA, PR) AND `/skills/speaking` 5x20 = 100 rubric!
    """
    features = extract_linguistic_features(
        transcript, mode="speaking", prompt_text=topic_title, part=part_number
    )
    wc = features.word_count
    wpm = round((wc / duration_seconds) * 60.0, 1) if duration_seconds > 0 and wc > 0 else 0.0

    if wc < 10:
        return {
            "sufficient": False,
            "features": features,
            "wpm": wpm,
            "bands": {"fc": 0.0, "lr": 0.0, "gra": 0.0, "pr": 0.0, "overall": 0.0},
            "rubric_100": {
                "fluency": 0, "lexical": 0, "grammar": 0, "pronunciation": 0, "content": 0, "total": 0
            },
            "cefr_level": "A0",
            "issues": features.issues,
            "phonology_flags": features.phonology_flags,
            "rewritten_text": "",
            "summary_fa": "متن گفتار بسیار کوتاه است (حداقل ۱۰ کلمه لازم است). لطفاً حداقل ۳۰ تا ۶۰ ثانیه صحبت کنید و دوباره ارزیابی بزنید.",
            "advice_fa": ["پاسخ کامل‌تری بیان کنید (حداقل ۳ تا ۴ جمله پیوسته) تا ارزیابی دقیق انجام شود."],
            "semantic": {"prompt_relevance": None, "local_coherence": None, "off_topic": False},
            "evaluation_engine": {
                "engine_tier": "cpu-neural-fallback",
                "layers_used": ["layer1-linguistic-l1"],
                "api_cost_usd": 0.0,
            },
        }

    layer2 = run_layer2_evaluation(
        transcript, prompt_text=topic_title, accent=accent, part=part_number, enable_gec=True
    )
    non_style_l12 = [i for i in (features.issues + layer2.grammar_issues) if not i.is_style_only]
    anti_gaming_advice: list[str] = []

    # Objective Layer 1+2 Speaking Bands
    fc = 5.0
    if wc >= 180:
        fc += 1.5
    elif wc >= 90:
        fc += 1.0
    elif wc >= 45:
        fc += 0.5
    elif wc < 25:
        fc -= 1.0

    if 105 <= wpm <= 165:
        fc += 0.5
    elif wpm > 0 and (wpm < 75 or wpm > 190):
        fc -= 0.5

    if len(features.discourse_markers) >= 2:
        fc += 0.5
    if len(features.discourse_markers) >= 4:
        fc += 0.5
    if features.hesitation_ratio > 0.08:
        fc -= 1.0
    elif features.hesitation_ratio > 0.04:
        fc -= 0.5

    if layer2.semantic.local_coherence is not None and layer2.semantic.local_coherence >= 0.35:
        fc += 0.5

    lr = 5.0
    if features.root_ttr >= 7.0:
        lr += 1.0
    elif features.root_ttr >= 5.5:
        lr += 0.5
    if len(features.awl_words) >= 4:
        lr += 0.5
    if len(features.awl_words) >= 10:
        lr += 0.5
    if len(features.idioms_used) >= 1:
        lr += 0.5
    if len(features.idioms_used) >= 3:
        lr += 0.5
    if features.vague_ratio > 0.08:
        lr -= 0.5

    gra = 5.0
    if features.syntactic_variety_score >= 0.50:
        gra += 1.5
    elif features.syntactic_variety_score >= 0.30:
        gra += 1.0
    elif features.syntactic_variety_score >= 0.15:
        gra += 0.5

    err_per_100 = (len(non_style_l12) / max(1, wc)) * 100.0
    gra_ceiling = 9.0
    if err_per_100 >= 12.0:
        gra -= 1.5
        gra_ceiling = 5.5
    elif err_per_100 >= 6.5:
        gra -= 1.0
        gra_ceiling = 6.5
    elif err_per_100 >= 3.0:
        gra -= 0.5
        gra_ceiling = 7.5

    pr = 5.5
    if 105 <= wpm <= 165:
        pr += 1.0
    elif 85 <= wpm <= 180 or wpm == 0:
        pr += 0.5
    if features.hesitation_ratio < 0.04 and wc >= 60:
        pr += 0.5

    overall_ceiling = 9.0
    if layer2.semantic.off_topic_flag:
        overall_ceiling = 5.5
        fc = min(fc, 5.0)
        anti_gaming_advice.append(
            "پاسخ شما ارتباط معنایی کمی با موضوع جلسه داشت؛ سعی کنید مستقیم‌تر به پرسش‌های موضوع پاسخ دهید."
        )
    if features.repetition_ratio >= 0.35:
        overall_ceiling = min(overall_ceiling, 5.0)
        fc = min(fc, 4.5)
        anti_gaming_advice.append(
            "تکرار زیاد عبارات یکسان در گفتار شما دیده شد؛ از واژگان جایگزین و مثال‌های متنوع‌تر استفاده کنید."
        )
    if wc < 35:
        overall_ceiling = min(overall_ceiling, 5.5)

    obj_bands = {
        "fc": round_half_band(min(overall_ceiling, fc)),
        "lr": round_half_band(min(overall_ceiling, lr)),
        "gra": round_half_band(min(gra_ceiling, overall_ceiling, gra)),
        "pr": round_half_band(min(overall_ceiling, pr)),
    }

    llm_out = LLMJudgeOutput(available=False)
    if use_llm:
        objective_summary = {
            "word_count": wc,
            "duration_seconds": duration_seconds,
            "wpm": wpm,
            "hesitation_count": features.hesitation_count,
            "discourse_markers_used": features.discourse_markers,
            "idioms_used": features.idioms_used,
            "awl_word_count": len(features.awl_words),
            "syntactic_variety_score": features.syntactic_variety_score,
            "prompt_relevance": layer2.semantic.prompt_relevance,
            "local_coherence": layer2.semantic.local_coherence,
            "off_topic_flag": layer2.semantic.off_topic_flag,
            "detected_grammar_error_count": len(non_style_l12),
            "layer1_2_objective_bands": obj_bands,
        }
        llm_out = run_local_llm_judge(
            mode="speaking",
            text=transcript,
            prompt_text=topic_title,
            objective_summary=objective_summary,
            target_cefr=target_cefr,
        )

    fused = {
        "fc": fuse_criterion_band(obj_bands["fc"], llm_out.criteria_bands.get("fc"), overall_ceiling),
        "lr": fuse_criterion_band(obj_bands["lr"], llm_out.criteria_bands.get("lr"), overall_ceiling),
        "gra": fuse_criterion_band(obj_bands["gra"], llm_out.criteria_bands.get("gra"), min(gra_ceiling, overall_ceiling)),
        "pr": fuse_criterion_band(obj_bands["pr"], llm_out.criteria_bands.get("pr"), overall_ceiling),
    }
    fused["overall"] = round_half_band(
        min(overall_ceiling, (fused["fc"] + fused["lr"] + fused["gra"] + fused["pr"]) / 4.0)
    )

    # 5 x 20 = 100 Speaking Practice Studio rubric (calibrated with hybrid bands)
    content_band = fused["fc"]
    if layer2.semantic.prompt_relevance is not None:
        if layer2.semantic.prompt_relevance >= 0.48:
            content_band = min(9.0, content_band + 0.5)
        elif layer2.semantic.off_topic_flag:
            content_band = min(content_band, 4.5)

    obj_100 = {
        "fluency": _band_to_20(fused["fc"]),
        "lexical": _band_to_20(fused["lr"]),
        "grammar": _band_to_20(fused["gra"]),
        "pronunciation": _band_to_20(fused["pr"]),
        "content": _band_to_20(content_band),
    }
    rubric_100: dict[str, int] = {}
    for k, v in obj_100.items():
        if k in llm_out.speaking_100:
            blended = int(round(0.4 * v + 0.6 * llm_out.speaking_100[k]))
            rubric_100[k] = max(2, min(20, blended))
        else:
            rubric_100[k] = v
    rubric_100["total"] = sum(rubric_100[k] for k in ("fluency", "lexical", "grammar", "pronunciation", "content"))

    merged_issues = _merge_issues(features.issues, layer2.grammar_issues, llm_out.issues, part=part_number)
    layers_used = ["layer1-linguistic-l1", *layer2.layers_used]
    if llm_out.available and llm_out.model_used:
        layers_used.append(f"layer3-ollama:{llm_out.model_used}")

    advice_fa = list(anti_gaming_advice)
    for tip in llm_out.advice_fa:
        if tip not in advice_fa:
            advice_fa.append(tip)
    if len(advice_fa) < 2:
        if len(features.discourse_markers) < 2:
            advice_fa.append(
                "از نشانگرهای طبیعی مکالمه مانند «To be honest» و «On the other hand» برای اتصال روان‌تر ایده‌ها استفاده کنید."
            )
        if len(non_style_l12) > 0:
            advice_fa.append(
                f"{len(non_style_l12)} نکته گرامری/واژگانی در گفتار شما شناسایی شد؛ اصلاحات زیر را در مرحله Repetition تمرین کنید."
            )
        if features.phonology_flags:
            advice_fa.append(
                "در تلفظ واژگان دارای /w/، /θ/ و خوشه‌های آغازین /s/ (مثل sport/student) به نکات تداخل زبان فارسی توجه کنید."
            )

    rewritten = llm_out.rewritten_text or layer2.rewritten_text
    cefr = band_to_cefr(fused["overall"])
    summary_fa = llm_out.summary_fa or (
        f"نمره تخمینی گفتار شما {rubric_100['total']}/100 (معادل سطح {cefr} و باند {fused['overall']}) با {len(merged_issues)} نکته اصلاحی است."
    )

    return {
        "sufficient": True,
        "features": features,
        "wpm": wpm,
        "bands": fused,
        "objective_bands": obj_bands,
        "rubric_100": rubric_100,
        "cefr_level": cefr,
        "issues": merged_issues,
        "phonology_flags": features.phonology_flags,
        "rewritten_text": rewritten,
        "summary_fa": summary_fa,
        "advice_fa": advice_fa[:6],
        "semantic": {
            "prompt_relevance": layer2.semantic.prompt_relevance,
            "local_coherence": layer2.semantic.local_coherence,
            "off_topic": layer2.semantic.off_topic_flag,
        },
        "anti_gaming": {
            "repetition_ratio": features.repetition_ratio,
            "connector_stuffing": features.connector_stuffing,
        },
        "evaluation_engine": {
            "engine_tier": "hybrid-llm" if llm_out.available else "cpu-neural-fallback",
            "layers_used": layers_used,
            "llm_model": llm_out.model_used,
            "api_cost_usd": 0.0,
        },
    }
