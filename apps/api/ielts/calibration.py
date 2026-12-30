"""Conservative adjustments for the local practice models, never examiner grades."""


def pronunciation_accuracy(raw):
    """Estimate 0–100 sentence accuracy, not an IELTS pronunciation band.

    Rounded slope and intercept from the 67 adult SpeechOcean762 development
    speakers. Fade the correction out beyond the observed central score range.
    """
    score = max(0., min(float(raw), 100.))
    weight = max(0., min(1., (score - 40) / 10, (100 - score) / 5))
    return round(score + weight * (6.45 - .116 * score), 1)


def language_scores(scores, *, speaking, words, variety, diversity, issues, minimum, eligible):
    """Adjust only language criteria. Never award extra credit for length alone."""
    out = dict(scores)
    if not eligible or words < minimum / 2:
        return out
    density = 100 * issues / words
    # GEC suggestions are noisy in conversational transcripts. Do not apply
    # written error thresholds to pauses, fragments and self-corrections.
    if not speaking and density >= 3.5:
        out["gra"] = max(1., out["gra"] - (1.5 if density >= 6 else 1.))
    if words < minimum or density > (3 if speaking else 2) or variety < .4:
        return out
    # The unadjusted vocabulary scale depends heavily on academic word lists.
    # Look for range in everyday vocabulary too, with independent syntax evidence.
    if diversity >= 7.5:
        out["lr"] = min(9., out["lr"] + (1. if diversity >= 8.5 else .5))
        out["gra"] = min(9., out["gra"] + (1. if variety >= .55 else .5))
    return out


def adjusted_language(analysis, *, speaking=False, minimum=150):
    scores = analysis["bands" if speaking else "scores"]
    layers = analysis.get("evaluation_engine", {}).get("layers_used", [])
    if "layer2-neural-gec-flan-t5" not in layers or any(s.startswith("layer3") for s in layers):
        return scores
    features = analysis["features"]
    signals = analysis.get("anti_gaming", {})
    eligible = (not analysis.get("semantic", {}).get("off_topic")
                and signals.get("repetition_ratio", 0) < .35
                and signals.get("prompt_copy_ratio", 0) < .4
                and not signals.get("connector_stuffing"))
    count = sum(not i.is_style_only and i.category in ("grammar", "lexical") for i in analysis["issues"])
    return language_scores(scores, speaking=speaking, words=features.word_count,
                           variety=features.syntactic_variety_score, diversity=features.root_ttr,
                           issues=count, minimum=minimum, eligible=eligible)


def writing_scores(analysis, minimum):
    scores = adjusted_language(analysis, minimum=minimum)
    original = analysis["scores"]
    # Preserve any existing ceiling and postpone rounding until after weighting.
    raw = analysis.get("unrounded_band", original["band"])
    mean = sum(original[k] for k in ("tr", "cc", "lr", "gra")) / 4
    delta = sum(scores[k] - original[k] for k in ("lr", "gra")) / 4
    if raw < mean:
        return original, raw
    return scores, raw + delta
