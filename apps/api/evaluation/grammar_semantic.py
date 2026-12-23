"""
Layer 2: Offline CPU Neural & Self-Hosted Grammar + Semantic Engine ($0 Forever)
================================================================================
Combines:
  2A. Self-hosted LanguageTool HTTP API (`ENDOORA_LANGUAGETOOL_URL`, Docker container)
  2B. Pure-Python offline Neural GEC (`flan-t5-small-grammar-synthesis` in `.cache/eval-models/`)
  2C. Offline Semantic Engine (`all-MiniLM-L6-v2` via `sentence-transformers`) for:
      - Prompt relevance (detects off-topic responses)
      - Inter-sentence & inter-paragraph coherence

100% Net Melli compliant — loads strictly from local disk caches when present, never calls paid APIs.
"""

from __future__ import annotations

import difflib
import json
import logging
import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import numpy as np

from .linguistic_features import EvaluationIssue, split_paragraphs, split_sentences

logger = logging.getLogger(__name__)

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
EVAL_CACHE_DIR = Path(
    os.getenv("ENDOORA_EVAL_CACHE_DIR", str(REPO_ROOT / ".cache" / "eval-models"))
)
EMBEDDING_LOCAL_DIR = EVAL_CACHE_DIR / "all-MiniLM-L6-v2"
GEC_LOCAL_DIR = EVAL_CACHE_DIR / "flan-t5-small-grammar"

_EMB_MODEL = None
_EMB_LOCK = threading.Lock()
_EMB_FAILED = False

_GEC_TOKENIZER = None
_GEC_MODEL = None
_GEC_PREFIX = ""
_GEC_LOCK = threading.Lock()
_GEC_FAILED = False


def _neural_disabled() -> bool:
    return os.getenv("ENDOORA_EVAL_DISABLE_NEURAL", "0").strip() == "1"


def _languagetool_url() -> str:
    return os.getenv("ENDOORA_LANGUAGETOOL_URL", "").strip().rstrip("/")


@dataclass
class SemanticMetrics:
    prompt_relevance: float | None = None  # 0.0..1.0 cosine similarity to prompt
    local_coherence: float | None = None   # 0.0..1.0 adjacent sentence coherence
    paragraph_coherence: float | None = None
    off_topic_flag: bool = False
    model_used: str | None = None


@dataclass
class Layer2Result:
    grammar_issues: list[EvaluationIssue] = field(default_factory=list)
    semantic: SemanticMetrics = field(default_factory=SemanticMetrics)
    rewritten_text: str = ""
    layers_used: list[str] = field(default_factory=list)


# ==================== 2A: Self-Hosted LanguageTool HTTP Client ====================
_LT_CATEGORY_MAP: dict[str, tuple[str, str]] = {
    "GRAMMAR": ("grammar", "خطای دستوری (ساختار فعل، تطابق یا حرف تعریف)"),
    "TYPOS": ("lexical", "غلط املایی در واژه"),
    "CASING": ("grammar", "رعایت حروف بزرگ و کوچک در آغاز جمله یا اسم خاص"),
    "PUNCTUATION": ("cohesion", "نشانه‌گذاری و علائم سجاوندی"),
    "STYLE": ("lexical", "بهبود سبک نگارش و انتخاب واژه طبیعی‌تر"),
    "REDUNDANCY": ("lexical", "پرهیز از تکرار و حشو واژگانی"),
    "CONFUSED_WORDS": ("lexical", "واژگان هم‌آوا یا اشتباه‌گرفته‌شده"),
    "COLLOCATIONS": ("lexical", "همنشینی طبیعی واژگان (Collocation)"),
}


def run_languagetool_check(
    text: str,
    accent: str = "en-US",
    task: int | None = None,
    part: int | None = None,
) -> tuple[list[EvaluationIssue], bool]:
    """Query self-hosted LanguageTool HTTP server if configured and reachable."""
    base_url = _languagetool_url()
    if not base_url or not text.strip():
        return [], False

    lang = "en-GB" if "gb" in accent.lower() or "uk" in accent.lower() else "en-US"
    form_data = urllib.parse.urlencode(
        {"text": text[:6000], "language": lang, "disabledRules": "WHITESPACE_RULE"}
    ).encode("utf-8")

    req = urllib.request.Request(
        f"{base_url}/v2/check",
        data=form_data,
        headers={"Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status != 200:
                return [], False
            payload = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as exc:
        logger.debug("LanguageTool unreachable (%s); will use Python neural GEC fallback.", exc)
        return [], False

    issues: list[EvaluationIssue] = []
    seen: set[str] = set()
    for idx, match in enumerate(payload.get("matches", [])[:18]):
        offset = int(match.get("offset", 0))
        length = int(match.get("length", 0))
        snippet = text[offset : offset + length].strip()
        if not snippet:
            continue
        replacements = [r.get("value", "").strip() for r in match.get("replacements", [])[:3] if r.get("value")]
        suggestion = " / ".join(replacements) if replacements else ""
        rule = match.get("rule", {}) or {}
        cat_id = str((rule.get("category") or {}).get("id", "GRAMMAR")).upper()
        cat_key, fa_prefix = _LT_CATEGORY_MAP.get(cat_id, ("grammar", "اصلاح گرامری"))
        is_style = cat_id in ("STYLE", "REDUNDANCY", "TYPOGRAPHY")
        dedup_key = f"{snippet.lower()}->{suggestion.lower()}"
        if dedup_key in seen:
            continue
        seen.add(dedup_key)

        msg_en = str(match.get("message") or "Grammar or usage issue detected.").strip()
        msg_fa = (
            f"{fa_prefix}: به‌جای «{snippet}» پیشنهاد می‌شود از «{suggestion}» استفاده کنید."
            if suggestion
            else f"{fa_prefix}: بخش «{snippet}» نیاز به بازبینی دارد."
        )
        issues.append(
            EvaluationIssue(
                id=f"lt_{rule.get('id', idx)}_{idx}",
                category=cat_key,
                mistake_tag=str(rule.get("id", "grammar_issue")).lower()[:40],
                snippet=snippet,
                suggestion=suggestion or snippet,
                explanation_en=msg_en,
                explanation_fa=msg_fa,
                is_style_only=is_style,
                source="layer2-languagetool",
                task=task,
                part=part,
            )
        )
    return issues, True


# ==================== 2B: Pure-Python Offline Neural GEC (Flan-T5) ====================
def _get_gec_model():
    global _GEC_TOKENIZER, _GEC_MODEL, _GEC_PREFIX, _GEC_FAILED
    if _neural_disabled() or _GEC_FAILED:
        return None, None, ""
    if _GEC_MODEL is not None and _GEC_TOKENIZER is not None:
        return _GEC_TOKENIZER, _GEC_MODEL, _GEC_PREFIX

    with _GEC_LOCK:
        if _GEC_MODEL is not None and _GEC_TOKENIZER is not None:
            return _GEC_TOKENIZER, _GEC_MODEL, _GEC_PREFIX
        if not (GEC_LOCAL_DIR / "config.json").exists():
            return None, None, ""
        try:
            from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

            meta_path = GEC_LOCAL_DIR / "gec_meta.json"
            if meta_path.exists():
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
                _GEC_PREFIX = str(meta.get("prefix") or "")

            _GEC_TOKENIZER = AutoTokenizer.from_pretrained(str(GEC_LOCAL_DIR), local_files_only=True)
            _GEC_MODEL = AutoModelForSeq2SeqLM.from_pretrained(str(GEC_LOCAL_DIR), local_files_only=True)
            if getattr(_GEC_MODEL, "generation_config", None) is not None:
                _GEC_MODEL.generation_config.max_length = None
            _GEC_MODEL.eval()
            logger.info("Loaded offline neural GEC model from %s (prefix=%r)", GEC_LOCAL_DIR, _GEC_PREFIX)
            return _GEC_TOKENIZER, _GEC_MODEL, _GEC_PREFIX
        except Exception as exc:
            _GEC_FAILED = True
            logger.warning("Offline neural GEC unavailable: %s", exc)
            return None, None, ""


_GRAMMAR_FUNCTION_WORDS: set[str] = {
    "a", "an", "the", "is", "are", "am", "was", "were", "be", "been", "being",
    "do", "does", "did", "don't", "doesn't", "didn't", "have", "has", "had",
    "will", "would", "can", "could", "should", "shall", "may", "might", "must",
    "in", "on", "at", "to", "for", "of", "with", "from", "by", "about", "into", "onto",
    "that", "which", "who", "whom", "whose", "where", "when", "than", "then",
    "i", "me", "my", "he", "him", "his", "she", "her", "it", "its", "we", "us", "our", "they", "them", "their",
    "there", "this", "these", "those", "some", "any", "much", "many", "few", "little",
}

_IRREGULAR_VERB_PAIRS: set[tuple[str, str]] = {
    ("go", "went"), ("go", "gone"), ("go", "goes"), ("went", "go"),
    ("eat", "ate"), ("eat", "eaten"), ("come", "came"), ("see", "saw"), ("see", "seen"),
    ("take", "took"), ("take", "taken"), ("make", "made"), ("give", "gave"), ("give", "given"),
    ("buy", "bought"), ("bring", "brought"), ("think", "thought"), ("teach", "taught"),
    ("speak", "spoke"), ("spoken", "spoke"), ("write", "wrote"), ("write", "written"),
    ("run", "ran"), ("feel", "felt"), ("find", "found"), ("get", "got"), ("get", "gotten"),
    ("know", "knew"), ("know", "known"), ("tell", "told"), ("say", "said"), ("leave", "left"),
    ("meet", "met"), ("pay", "paid"), ("hear", "heard"), ("keep", "kept"), ("begin", "began"),
    ("drink", "drank"), ("sing", "sang"), ("swim", "swam"), ("drive", "drove"), ("fly", "flew"),
    ("break", "broke"), ("choose", "chose"), ("fall", "fell"), ("forget", "forgot"), ("grow", "grew"),
    ("lose", "lost"), ("send", "sent"), ("spend", "spent"), ("build", "built"), ("understand", "understood"),
}

_FORBIDDEN_SEMANTIC_FLIPS: set[tuple[str, str]] = {
    ("yesterday", "today"), ("today", "yesterday"),
    ("tomorrow", "yesterday"), ("yesterday", "tomorrow"),
    ("tomorrow", "today"), ("today", "tomorrow"),
}


def _is_valid_grammar_edit(orig_tokens: list[str], corr_tokens: list[str], corr_span: str) -> bool:
    """
    Distinguish genuine grammar/inflection/article/preposition/spelling corrections
    from paraphrasing or hallucinated T5 mutations (e.g. 'has transforming', 'employment'->'job opportunities').
    """
    # Reject known broken T5 mutation: has/have/had + -ing without 'been'
    if re.search(r"\b(?:has|have|had)\s+[a-z]{3,}ing\b", corr_span.lower()):
        return False

    o_clean = [re.sub(r"[^a-z']", "", w.lower()) for w in orig_tokens if re.sub(r"[^a-z']", "", w.lower())]
    c_clean = [re.sub(r"[^a-z']", "", w.lower()) for w in corr_tokens if re.sub(r"[^a-z']", "", w.lower())]
    if not o_clean and not c_clean:
        return False

    # Reject meaning-inverting time-adverb flips (e.g., Yesterday -> Today)
    if len(o_clean) == 1 and len(c_clean) == 1 and (o_clean[0], c_clean[0]) in _FORBIDDEN_SEMANTIC_FLIPS:
        return False

    # Insertion or deletion of function words (articles, prepositions, auxiliaries) is genuine grammar
    if not o_clean or not c_clean:
        changed = o_clean or c_clean
        return len(changed) <= 2 and all(w in _GRAMMAR_FUNCTION_WORDS for w in changed)

    # Single-word replacement check
    if len(o_clean) == 1 and len(c_clean) == 1:
        w1, w2 = o_clean[0], c_clean[0]
        if w1 == w2:
            return False
        if (w1, w2) in _IRREGULAR_VERB_PAIRS or (w2, w1) in _IRREGULAR_VERB_PAIRS:
            return True
        if w1 in _GRAMMAR_FUNCTION_WORDS or w2 in _GRAMMAR_FUNCTION_WORDS:
            return True
        # Reject hallucinated awkward derivations like collaboration -> collaborativeness
        if w2.endswith("ness") and not w1.endswith("ness") and len(w2) > len(w1) + 4:
            return False
        # Inflectional / morphological / spelling fix shares high character similarity & common stem
        sim = difflib.SequenceMatcher(None, w1, w2).ratio()
        if sim >= 0.72 and w1[:3] == w2[:3]:
            return True
        return False

    # Small multi-word phrase (up to 3 words): accept if at least one changed token is a function word
    # or shares morphological stem, and reject pure synonym paraphrases like 'employment' -> 'job opportunities'
    if len(o_clean) <= 3 and len(c_clean) <= 3:
        all_changed = set(o_clean) ^ set(c_clean)
        if not all_changed:
            return False
        func_hits = sum(1 for w in all_changed if w in _GRAMMAR_FUNCTION_WORDS)
        if func_hits >= len(all_changed):
            return True
        # Auxiliary + verb contraction/expansion (e.g., "don't" -> "did not", "am agree" -> "agree")
        if func_hits >= 1 and any(
            (a, b) in _IRREGULAR_VERB_PAIRS or difflib.SequenceMatcher(None, a, b).ratio() >= 0.72
            for a in o_clean for b in c_clean
        ):
            return True
    return False


def _extract_word_diffs(
    original: str,
    corrected: str,
    base_idx: int,
    task: int | None = None,
    part: int | None = None,
) -> list[EvaluationIssue]:
    orig_words = original.split()
    corr_words = corrected.split()
    if not orig_words or not corr_words:
        return []

    matcher = difflib.SequenceMatcher(
        None,
        [w.lower().strip(".,!?;:\"'") for w in orig_words],
        [w.lower().strip(".,!?;:\"'") for w in corr_words],
    )
    issues: list[EvaluationIssue] = []
    diff_idx = 0
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        changed_orig = orig_words[i1:i2]
        changed_corr = corr_words[j1:j2]

        # Grab 1 word of left/right context for readable snippets
        ctx_i1 = max(0, i1 - 1)
        ctx_i2 = min(len(orig_words), i2 + 1)
        ctx_j1 = max(0, j1 - 1)
        ctx_j2 = min(len(corr_words), j2 + 1)

        orig_span = " ".join(orig_words[ctx_i1:ctx_i2]).strip()
        corr_span = " ".join(corr_words[ctx_j1:ctx_j2]).strip()

        # Skip noisy rewrites (too long or identical ignoring punctuation)
        if not orig_span or not corr_span:
            continue
        if len(orig_span.split()) > 8 or len(corr_span.split()) > 8:
            continue
        if re.sub(r"[^a-z0-9]", "", orig_span.lower()) == re.sub(r"[^a-z0-9]", "", corr_span.lower()):
            continue

        # Conservative precision filter: keep genuine grammar edits, discard synonym paraphrases & hallucinations
        if not _is_valid_grammar_edit(changed_orig, changed_corr, corr_span):
            continue

        diff_idx += 1
        issues.append(
            EvaluationIssue(
                id=f"gec_{base_idx}_{diff_idx}",
                category="grammar",
                mistake_tag="neural_grammar_correction",
                snippet=orig_span,
                suggestion=corr_span,
                explanation_en=f"Neural grammar check suggests revising '{orig_span}' to '{corr_span}'.",
                explanation_fa=f"اصلاح دستوری پیشنهادی موتور عصبی: به‌جای «{orig_span}» شکل طبیعی و صحیح «{corr_span}» را به کار ببرید.",
                is_style_only=False,
                source="layer2-neural-gec",
                task=task,
                part=part,
            )
        )
        if len(issues) >= 3:
            break
    return issues


def run_neural_gec(
    text: str,
    max_sentences: int = 12,
    task: int | None = None,
    part: int | None = None,
) -> tuple[list[EvaluationIssue], str, bool]:
    """Run local CPU Flan-T5 grammar error correction sentence-by-sentence."""
    tokenizer, model, prefix = _get_gec_model()
    if tokenizer is None or model is None:
        return [], "", False

    sentences = split_sentences(text)[:max_sentences]
    if not sentences:
        return [], "", False

    try:
        import torch

        corrected_sentences: list[str] = []
        issues: list[EvaluationIssue] = []

        # Batch inference in small chunks (4 sentences) for fast CPU throughput
        batch_size = 4
        with torch.no_grad():
            for start in range(0, len(sentences), batch_size):
                batch = sentences[start : start + batch_size]
                prefixed = [f"{prefix}{s}" for s in batch] if prefix else batch
                inputs = tokenizer(
                    prefixed,
                    return_tensors="pt",
                    padding=True,
                    truncation=True,
                    max_length=128,
                )
                outputs = model.generate(
                    **inputs,
                    max_new_tokens=128,
                    num_beams=2,
                    early_stopping=True,
                )
                decoded = tokenizer.batch_decode(outputs, skip_special_tokens=True)
                for offset, (orig, corr) in enumerate(zip(batch, decoded)):
                    corr_clean = corr.strip()
                    corrected_sentences.append(corr_clean or orig)
                    if corr_clean and corr_clean.lower() != orig.lower():
                        # Guard against hallucinated huge length divergence
                        if 0.55 <= (len(corr_clean) / max(1, len(orig))) <= 1.55:
                            issues.extend(
                                _extract_word_diffs(
                                    orig, corr_clean, base_idx=start + offset, task=task, part=part
                                )
                            )

        rewritten = " ".join(corrected_sentences).strip()
        return issues[:15], rewritten, True
    except Exception as exc:
        logger.warning("Neural GEC inference failed: %s", exc)
        return [], "", False


# ==================== 2C: Offline Semantic Relevance & Coherence (MiniLM) ====================
def _get_embedding_model():
    global _EMB_MODEL, _EMB_FAILED
    if _neural_disabled() or _EMB_FAILED:
        return None
    if _EMB_MODEL is not None:
        return _EMB_MODEL

    with _EMB_LOCK:
        if _EMB_MODEL is not None:
            return _EMB_MODEL
        if not (EMBEDDING_LOCAL_DIR / "modules.json").exists():
            return None
        try:
            from sentence_transformers import SentenceTransformer

            _EMB_MODEL = SentenceTransformer(str(EMBEDDING_LOCAL_DIR), device="cpu")
            logger.info("Loaded offline semantic model from %s", EMBEDDING_LOCAL_DIR)
            return _EMB_MODEL
        except Exception as exc:
            _EMB_FAILED = True
            logger.warning("Offline MiniLM embedding model unavailable: %s", exc)
            return None


def _cosine(a: np.ndarray, b: np.ndarray) -> float:
    denom = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denom <= 1e-9:
        return 0.0
    return float(np.dot(a, b) / denom)


def _lexical_overlap_relevance(prompt_text: str, response_text: str) -> float:
    """Zero-dependency fallback relevance estimate when MiniLM isn't cached."""
    stop = {
        "the", "a", "an", "and", "or", "to", "of", "in", "on", "for", "with", "is", "are",
        "was", "were", "be", "that", "this", "it", "you", "your", "some", "people", "about",
        "write", "essay", "discuss", "both", "views", "give", "opinion", "should", "would",
    }
    p_words = {w for w in re.findall(r"\b[a-z]{3,}\b", prompt_text.lower()) if w not in stop}
    r_words = {w for w in re.findall(r"\b[a-z]{3,}\b", response_text.lower()) if w not in stop}
    if not p_words or not r_words:
        return 0.55
    overlap = len(p_words.intersection(r_words))
    return round(min(1.0, overlap / max(3.0, len(p_words) * 0.45)), 3)


def run_semantic_analysis(text: str, prompt_text: str = "") -> tuple[SemanticMetrics, bool]:
    """Compute prompt relevance and sentence/paragraph coherence using local MiniLM."""
    sentences = split_sentences(text)[:24]
    paragraphs = split_paragraphs(text)[:8]

    model = _get_embedding_model()
    if model is None:
        rel = _lexical_overlap_relevance(prompt_text, text) if prompt_text.strip() else None
        return SemanticMetrics(
            prompt_relevance=rel,
            local_coherence=None,
            paragraph_coherence=None,
            off_topic_flag=(rel is not None and rel < 0.18),
            model_used=None,
        ), False

    try:
        prompt_rel: float | None = None
        if prompt_text.strip() and text.strip():
            vecs = model.encode([prompt_text.strip()[:800], text.strip()[:2500]], normalize_embeddings=True)
            prompt_rel = round(max(0.0, _cosine(vecs[0], vecs[1])), 3)

        local_coh: float | None = None
        if len(sentences) >= 2:
            s_vecs = model.encode(sentences, normalize_embeddings=True)
            sims = [max(0.0, _cosine(s_vecs[i], s_vecs[i + 1])) for i in range(len(s_vecs) - 1)]
            local_coh = round(float(np.mean(sims)), 3)

        para_coh: float | None = None
        if len(paragraphs) >= 2:
            p_vecs = model.encode(paragraphs, normalize_embeddings=True)
            psims = [max(0.0, _cosine(p_vecs[i], p_vecs[i + 1])) for i in range(len(p_vecs) - 1)]
            para_coh = round(float(np.mean(psims)), 3)

        # MiniLM cosine < 0.24 on English topical texts strongly indicates off-topic response
        off_topic = prompt_rel is not None and prompt_rel < 0.24
        return SemanticMetrics(
            prompt_relevance=prompt_rel,
            local_coherence=local_coh,
            paragraph_coherence=para_coh,
            off_topic_flag=off_topic,
            model_used="all-MiniLM-L6-v2",
        ), True
    except Exception as exc:
        logger.warning("MiniLM semantic inference failed: %s", exc)
        return SemanticMetrics(), False


def run_layer2_evaluation(
    text: str,
    prompt_text: str = "",
    accent: str = "en-US",
    task: int | None = None,
    part: int | None = None,
    enable_gec: bool = True,
) -> Layer2Result:
    """Execute the complete Layer 2 CPU Neural & LanguageTool stack."""
    result = Layer2Result()

    if enable_gec and text.strip():
        lt_issues, lt_ok = run_languagetool_check(text, accent=accent, task=task, part=part)
        if lt_ok:
            result.grammar_issues.extend(lt_issues)
            result.layers_used.append("layer2-languagetool")

        # Run pure-Python neural GEC whenever LanguageTool is not running (or to generate clean rewrite)
        if not lt_ok:
            gec_issues, rewritten, gec_ok = run_neural_gec(text, task=task, part=part)
            if gec_ok:
                result.grammar_issues.extend(gec_issues)
                result.rewritten_text = rewritten
                result.layers_used.append("layer2-neural-gec-flan-t5")

    sem, sem_ok = run_semantic_analysis(text, prompt_text=prompt_text)
    result.semantic = sem
    if sem_ok:
        result.layers_used.append("layer2-semantic-minilm")

    return result


def get_layer2_status() -> dict[str, Any]:
    return {
        "languagetool_url": _languagetool_url() or None,
        "neural_gec_cached": (GEC_LOCAL_DIR / "config.json").exists(),
        "semantic_minilm_cached": (EMBEDDING_LOCAL_DIR / "modules.json").exists(),
        "neural_disabled": _neural_disabled(),
    }
