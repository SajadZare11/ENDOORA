"""
Endoora Learner Twin — Live Bayesian Knowledge Tracing (BKT) & Telemetry Fusion Engine
======================================================================================
Fuses multi-source learner evidence into real-time skill mastery probabilities (0.0..1.0):
  1. Placement Diagnostic IRT Baseline (6 core skills)
  2. Mistake Genome active recurring/occasional patterns & mastered patterns
  3. Spaced Repetition (SRS) retention, due queue, and leech pressure
  4. Writing Mentor 3-Layer Hybrid Evaluation scores
  5. Acoustic Pronunciation Lab (wav2vec2 XLS-R GOP scores & Persian-L1 waveform flags)

$0 API cost, 100% deterministic/Bayesian, strict per-learner isolation.
"""

from __future__ import annotations

import math
import re
from typing import Any

from django.utils import timezone


CORE_SKILLS = ("grammar", "vocabulary", "reading", "listening", "speaking", "writing")

# Map Mistake Genome categories -> Endoora 6 core skills
_MISTAKE_CATEGORY_TO_SKILL: dict[str, str] = {
    "grammar": "grammar",
    "lexical": "vocabulary",
    "collocation": "vocabulary",
    "spelling": "writing",
    "discourse": "writing",
    "comprehension": "reading",
    "pronunciation": "speaking",
    "strategy": "speaking",
}


def bkt_update(
    prior_mastery: float,
    observed_score: float,
    *,
    p_learn: float = 0.12,
    p_slip: float = 0.10,
    p_guess: float = 0.18,
) -> float:
    """
    Continuous-evidence Bayesian Knowledge Tracing (BKT) posterior update.
    Args:
      prior_mastery: P(L_{t-1}) in [0.05, 0.98]
      observed_score: continuous performance signal in [0.0, 1.0] (1.0=mastered, 0.0=missed)
    Returns:
      updated P(L_t) clamped to [0.05, 0.98]
    """
    p_l = max(0.05, min(0.98, float(prior_mastery)))
    obs = max(0.0, min(1.0, float(observed_score)))

    # Posterior given correct observation
    p_correct = p_l * (1.0 - p_slip) + (1.0 - p_l) * p_guess
    post_correct = (p_l * (1.0 - p_slip)) / max(1e-9, p_correct)

    # Posterior given incorrect observation
    p_incorrect = p_l * p_slip + (1.0 - p_l) * (1.0 - p_guess)
    post_incorrect = (p_l * p_slip) / max(1e-9, p_incorrect)

    # Interpolate posterior for continuous evidence (e.g., IELTS Band 6.5 -> 0.72, GOP 84 -> 0.84)
    posterior = obs * post_correct + (1.0 - obs) * post_incorrect
    # Learning transition probability (only boosted when learner engages with positive evidence)
    next_p = posterior + (1.0 - posterior) * (p_learn * obs)
    return round(max(0.05, min(0.98, next_p)), 4)


def _recency_weight(dt, half_life_days: float = 21.0) -> float:
    if dt is None:
        return 0.7
    try:
        age_days = max(0.0, (timezone.now() - dt).total_seconds() / 86400.0)
        return math.exp(-math.log(2.0) * (age_days / max(1.0, half_life_days)))
    except Exception:
        return 0.7


def _parse_band_midpoint(band_range_str: str) -> float | None:
    nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", str(band_range_str or ""))]
    if not nums:
        return None
    avg = sum(nums[:2]) / len(nums[:2])
    return max(0.0, min(1.0, avg / 9.0))


def compute_live_telemetry_profile(
    user: Any,
    placement_scores: dict[str, float] | None = None,
) -> dict[str, Any]:
    """
    Aggregates all live evidence for `user` across Placement, Mistake Genome, SRS,
    Writing Mentor, and Acoustic Pronunciation Lab using BKT mastery updates.
    """
    base_scores = placement_scores or {}
    skill_state: dict[str, dict[str, Any]] = {}
    for sk in CORE_SKILLS:
        has_base = sk in base_scores
        prior = max(0.10, min(0.95, float(base_scores.get(sk, 50.0)) / 100.0)) if has_base else 0.50
        skill_state[sk] = {
            "baseline_score": round(float(base_scores.get(sk, 0.0)), 2) if has_base else None,
            "mastery_prob": round(prior, 4),
            "evidence_events": 1 if has_base else 0,
            "active_weaknesses": [],
            "positive_signals": 0,
            "negative_signals": 0,
        }

    total_events = sum(s["evidence_events"] for s in skill_state.values())
    active_mistakes_summary: list[dict[str, Any]] = []
    acoustic_l1_flags: list[str] = []
    known_vocab: list[str] = []
    learning_vocab: list[str] = []
    srs_metrics = {"total": 0, "mastered": 0, "due_now": 0, "leeches": 0}

    if not user or not getattr(user, "is_authenticated", False):
        return {
            "mastery_model": "bayesian-knowledge-tracing-v1",
            "total_evidence_events": total_events,
            "skills": {},
            "srs": srs_metrics,
            "active_mistakes": [],
            "acoustic_l1_flags": [],
            "known_vocabulary": [],
            "learning_vocabulary": [],
        }

    # 1. Mistake Genome live patterns (active weaknesses vs mastered breakthroughs)
    try:
        from mistake_genome.models import LearnerMistakePattern, MistakeStatus

        patterns = list(
            LearnerMistakePattern.objects.filter(learner=user, is_disputed=False).order_by("-last_seen_at")[:40]
        )
        for pat in patterns:
            sk = _MISTAKE_CATEGORY_TO_SKILL.get(pat.category, "grammar")
            rec = _recency_weight(pat.last_seen_at)
            if pat.status == MistakeStatus.MASTERED:
                skill_state[sk]["mastery_prob"] = bkt_update(
                    skill_state[sk]["mastery_prob"], 0.90, p_learn=0.14 * rec
                )
                skill_state[sk]["positive_signals"] += 1
                skill_state[sk]["evidence_events"] += 1
                total_events += 1
            elif pat.status in (MistakeStatus.RECURRING, MistakeStatus.OCCASIONAL):
                sev_penalty = {"critical": 0.12, "moderate": 0.24, "minor": 0.38}.get(pat.severity, 0.25)
                # Repeated recurring mistakes exert stronger downward Bayesian pull
                obs = max(0.08, sev_penalty - min(0.10, (pat.evidence_count - 1) * 0.03))
                weight_blend = 0.45 + 0.45 * rec
                updated = bkt_update(skill_state[sk]["mastery_prob"], obs, p_learn=0.04)
                skill_state[sk]["mastery_prob"] = round(
                    (1.0 - weight_blend) * skill_state[sk]["mastery_prob"] + weight_blend * updated,
                    4,
                )
                skill_state[sk]["negative_signals"] += 1
                skill_state[sk]["evidence_events"] += 1
                total_events += 1
                if len(skill_state[sk]["active_weaknesses"]) < 4:
                    skill_state[sk]["active_weaknesses"].append(pat.title_fa or pat.title_en or pat.tag)
                if len(active_mistakes_summary) < 6:
                    active_mistakes_summary.append(
                        {
                            "tag": pat.tag,
                            "skill": sk,
                            "category": pat.category,
                            "status": pat.status,
                            "severity": pat.severity,
                            "evidence_count": pat.evidence_count,
                            "title_fa": pat.title_fa,
                            "title_en": pat.title_en,
                        }
                    )
                if "l1_transfer." in (pat.tag or ""):
                    flag = pat.tag.split("l1_transfer.", 1)[1].upper()
                    if flag and flag not in acoustic_l1_flags:
                        acoustic_l1_flags.append(flag)
    except Exception:
        pass

    # 2. Spaced Repetition (SRS) live retention & due pressure
    try:
        from srs.models import SrsItem

        now = timezone.now()
        items = list(SrsItem.objects.filter(learner=user).order_by("-updated_at")[:120])
        if items:
            due_now = sum(1 for it in items if it.due_at and it.due_at <= now and it.status != "mastered")
            mastered = [it for it in items if it.status == "mastered"]
            learning = [it for it in items if it.status in ("new", "learning", "review")]
            leeches = sum(1 for it in items if it.is_leech)

            srs_metrics = {
                "total": len(items),
                "mastered": len(mastered),
                "due_now": due_now,
                "leeches": leeches,
            }
            known_vocab = [it.term for it in mastered[:25]]
            learning_vocab = [it.term for it in learning[:25]]

            mastery_ratio = len(mastered) / max(1, len(items))
            leech_penalty = min(0.25, leeches * 0.06)
            due_penalty = min(0.15, max(0, due_now - 3) * 0.015)
            srs_obs = max(0.15, min(0.95, 0.35 + 0.60 * mastery_ratio - leech_penalty - due_penalty))
            skill_state["vocabulary"]["mastery_prob"] = bkt_update(
                skill_state["vocabulary"]["mastery_prob"], srs_obs, p_learn=0.10
            )
            skill_state["vocabulary"]["evidence_events"] += min(len(items), 10)
            total_events += min(len(items), 10)
            if due_now >= 5:
                skill_state["vocabulary"]["negative_signals"] += 1
                skill_state["vocabulary"]["active_weaknesses"].append(
                    f"{due_now} واژه موعدرسیده در صف مرور SRS"
                )
            elif len(mastered) >= 5:
                skill_state["vocabulary"]["positive_signals"] += 1
    except Exception:
        pass

    # 3. Writing Mentor 3-Layer Hybrid Evaluation history
    try:
        from writing_mentor.models import WritingAnalysis

        analyses = list(
            WritingAnalysis.objects.filter(draft__learner=user)
            .select_related("draft")
            .order_by("created_at")[:8]
        )
        for analysis in analyses:
            band_range = (analysis.ielts_scores or {}).get("overall_band_range", "")
            obs = _parse_band_midpoint(band_range)
            if obs is None:
                continue
            skill_state["writing"]["mastery_prob"] = bkt_update(
                skill_state["writing"]["mastery_prob"], obs, p_learn=0.10
            )
            skill_state["writing"]["evidence_events"] += 1
            total_events += 1
            if obs >= 0.72:
                skill_state["writing"]["positive_signals"] += 1
            elif obs < 0.55:
                skill_state["writing"]["negative_signals"] += 1
    except Exception:
        pass

    # 4. Acoustic Pronunciation Lab (wav2vec2 GOP + fluency attempts)
    try:
        from pronunciation.models import PronunciationAttempt

        attempts = list(
            PronunciationAttempt.objects.filter(learner=user).order_by("created_at")[:8]
        )
        for att in attempts:
            obs = max(0.10, min(0.98, float(att.intelligibility_score or 70) / 100.0))
            skill_state["speaking"]["mastery_prob"] = bkt_update(
                skill_state["speaking"]["mastery_prob"], obs, p_learn=0.10
            )
            skill_state["speaking"]["evidence_events"] += 1
            total_events += 1
            if obs >= 0.80:
                skill_state["speaking"]["positive_signals"] += 1
            elif obs < 0.68:
                skill_state["speaking"]["negative_signals"] += 1
            key = str(att.genome_pattern_key or "")
            if "l1_transfer." in key:
                flag = key.split("l1_transfer.", 1)[1].split(";")[0].upper()
                if flag and flag not in acoustic_l1_flags:
                    acoustic_l1_flags.append(flag)
    except Exception:
        pass

    # Finalize fused_score (0..100), confidence, and trend per skill
    finalized_skills: dict[str, dict[str, Any]] = {}
    for sk, st in skill_state.items():
        ev = st["evidence_events"]
        baseline = st["baseline_score"]
        # When learner ONLY has placement baseline (ev <= 1), preserve exact placement score;
        # once post-placement telemetry arrives (ev > 1), smoothly blend BKT posterior with baseline!
        if baseline is not None and ev <= 1:
            fused_pct = round(baseline, 2)
        elif baseline is not None:
            bkt_pct = st["mastery_prob"] * 100.0
            live_weight = min(0.75, 0.25 + 0.12 * (ev - 1))
            fused_pct = round((1.0 - live_weight) * baseline + live_weight * bkt_pct, 2)
        else:
            fused_pct = round(st["mastery_prob"] * 100.0, 2)

        confidence = "high" if ev >= 4 else ("medium" if ev >= 2 else "low")
        if st["negative_signals"] > st["positive_signals"]:
            trend = "needs_attention"
        elif st["positive_signals"] > st["negative_signals"]:
            trend = "improving"
        else:
            trend = "stable"

        finalized_skills[sk] = {
            "baseline_score": baseline,
            "fused_score": round(max(0.0, min(100.0, fused_pct)), 2),
            "mastery_prob": round(st["mastery_prob"], 3),
            "confidence": confidence,
            "evidence_events": ev,
            "trend": trend,
            "active_weaknesses": st["active_weaknesses"][:4],
        }

    return {
        "mastery_model": "bayesian-knowledge-tracing-v1",
        "total_evidence_events": total_events,
        "skills": finalized_skills,
        "srs": srs_metrics,
        "active_mistakes": active_mistakes_summary,
        "acoustic_l1_flags": acoustic_l1_flags,
        "known_vocabulary": known_vocab,
        "learning_vocabulary": learning_vocab,
    }


def build_twin_summary(evidence_events, user: Any = None) -> dict[str, Any]:
    """
    Constructs a real Bayesian mastery summary for the Learner Twin model.
    Supports both raw event lists (legacy signature) and live user telemetry fusion.
    """
    if user is not None:
        profile = compute_live_telemetry_profile(user)
        return {
            "mastery_model": profile["mastery_model"],
            "skills": profile["skills"],
            "known_vocabulary": profile["known_vocabulary"],
            "learning_vocabulary": profile["learning_vocabulary"],
            "grammar_patterns": [m["tag"] for m in profile["active_mistakes"] if m["skill"] == "grammar"],
            "acoustic_l1_flags": profile["acoustic_l1_flags"],
            "srs": profile["srs"],
            "preferences": {},
            "evidence_count": max(len(evidence_events), profile["total_evidence_events"]),
            "claims": [],
        }

    # Aggregate raw event list via BKT when called without a User instance
    skills: dict[str, dict[str, Any]] = {}
    grammar_patterns: list[str] = []
    for ev in evidence_events or []:
        if not isinstance(ev, dict):
            continue
        sk = str(ev.get("skill") or "grammar").lower()
        obs = float(ev.get("score", 1.0 if ev.get("is_correct") else 0.0))
        if obs > 1.0:
            obs = obs / 100.0
        cur = skills.setdefault(sk, {"mastery_prob": 0.5, "evidence_events": 0})
        cur["mastery_prob"] = bkt_update(cur["mastery_prob"], obs)
        cur["evidence_events"] += 1
        tag = ev.get("tag")
        if tag and sk == "grammar" and tag not in grammar_patterns:
            grammar_patterns.append(str(tag))

    return {
        "mastery_model": "bayesian-knowledge-tracing-v1",
        "skills": skills,
        "known_vocabulary": [],
        "learning_vocabulary": [],
        "grammar_patterns": grammar_patterns,
        "preferences": {},
        "evidence_count": len(evidence_events or []),
        "claims": [],
    }


def reset_twin(twin):
    twin.summary = {}
    twin.evidence_count = 0
    twin.save(update_fields=["summary", "evidence_count"])
