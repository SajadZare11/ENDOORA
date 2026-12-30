"""
Endoora Hybrid Search Ranker (BM25Okapi + Typo-Tolerant Fuzzy + Multilingual ONNX RRF)
======================================================================================
Upgrades search from basic SQL `icontains` to true 3-signal hybrid retrieval:
  1. BM25Okapi over normalized Persian/English tokens (2.5x title, 1.5x tags, 1.0x body)
  2. Typo-tolerant Persian/English fuzzy token matching (edit similarity >= 0.78)
  3. Cross-lingual Persian<->English dense retrieval via cached `multilingual-e5-small` ONNX
  4. Reciprocal Rank Fusion (RRF) with strict permission pre-filtering & zero-result guard
"""

from __future__ import annotations

import difflib
import logging
import math
from functools import lru_cache
from pathlib import Path
from typing import Any

from django.conf import settings

from search.normalizer import normalize_text, tokenize

logger = logging.getLogger(__name__)

# Calibrated cosine similarity gate for semantic-only matches (prevents nonsense false positives).
# E5-small cosines sit around ~0.75-0.81 for unrelated pairs and >=0.835 for genuine semantic matches.
SEMANTIC_ONLY_MIN_COSINE_E5 = 0.835
SEMANTIC_ONLY_MIN_COSINE_DEFAULT = 0.45
MAX_HYBRID_POOL = 400
RRF_K = 60.0

# High-precision bidirectional Persian<->English ESL domain concept bridge
# Eliminates cross-script bias in multilingual embeddings for core language-learning queries.
_BILINGUAL_ESL_CONCEPTS: list[tuple[tuple[str, ...], tuple[str, ...]]] = [
    (("grammar", "grammatical", "syntax"), ("گرامر", "دستور زبان")),
    (("passive", "voice"), ("مجهول", "جمله مجهول")),
    (("conditional", "conditionals", "clause"), ("شرطی", "جملات شرطی", "جملات پیرو")),
    (("tense", "tenses", "past", "present", "future"), ("زمان", "زمانها", "گذشته", "حال")),
    (("pronunciation", "phonetics", "phoneme", "accent"), ("تلفظ", "اواشناسی", "لهجه")),
    (("speaking", "conversation", "fluency", "dialogue"), ("اسپیکینگ", "مکالمه", "گفتاری")),
    (("writing", "essay", "paragraph", "composition"), ("رایتینگ", "نگارش", "مقاله")),
    (("listening", "audio", "dictation"), ("لیسنینگ", "شنیداری", "صوتی")),
    (("reading", "comprehension", "passage"), ("ریدینگ", "درک مطلب", "متن")),
    (("vocabulary", "words", "lexical", "collocation", "flashcard"), ("واژگان", "لغت", "کالوکیشن", "فلش کارت")),
    (("ielts", "academic", "band"), ("ایلتس", "اکادمیک", "باند")),
    (("placement", "level", "cefr", "diagnostic"), ("تعیین سطح", "سطح")),
    (("stress", "syllable", "intonation"), ("استرس", "سیلاب", "اهنگ کلام")),
    (("vowel", "consonant", "cluster"), ("مصوت", "صامت", "خوشه")),
    (("homework", "assignment", "lesson", "course"), ("تکلیف", "طرح درس", "دوره")),
]


def _expand_bilingual_tokens(tokens: list[str], norm_q: str) -> list[str]:
    """Return cross-lingual ESL bridge tokens matched by the query (never overrides original tokens)."""
    expanded: list[str] = []
    token_set = set(tokens)
    for en_terms, fa_terms in _BILINGUAL_ESL_CONCEPTS:
        en_hit = any(t in token_set or (len(t) >= 4 and t in norm_q) for t in en_terms)
        fa_hit = any(t in token_set or (len(t) >= 3 and t in norm_q) for t in fa_terms)
        if en_hit and not fa_hit:
            for ft in fa_terms:
                expanded.extend(tokenize(ft))
        elif fa_hit and not en_hit:
            for et in en_terms:
                expanded.extend(tokenize(et))
    return list(dict.fromkeys(t for t in expanded if t not in token_set))


def _resolve_search_model_dir() -> str:
    configured = str(getattr(settings, "ENDOORA_SEARCH_MODEL_DIR", "") or "").strip()
    if configured:
        return configured
    # Auto-discover cached multilingual-e5-small when present
    repo_root = getattr(settings, "REPO_ROOT", Path(__file__).resolve().parents[3])
    default_dir = Path(repo_root) / ".cache" / "search-models" / "multilingual-e5-small"
    if (default_dir / "tokenizer.json").exists() and (
        (default_dir / "onnx" / "model_quantized.onnx").exists()
        or (default_dir / "onnx" / "model.onnx").exists()
    ):
        return str(default_dir)
    return ""


@lru_cache(maxsize=2)
def load_model(directory: str):
    """Thread-safe cached loader for the local ONNX multilingual embedding encoder."""
    if not directory:
        return None
    try:
        from .onnx_encoder import MiniLMEncoder

        return MiniLMEncoder(directory)
    except Exception as exc:
        logger.warning("Local search model unavailable (%s). Using BM25 + Fuzzy hybrid order.", exc)
        return None


def _doc_field_tokens(doc: Any) -> tuple[list[str], list[str], list[str], str, str]:
    norm_title = getattr(doc, "normalized_title", "") or normalize_text(getattr(doc, "title", ""))
    norm_content = getattr(doc, "normalized_content", "") or normalize_text(getattr(doc, "content", ""))
    tags_raw = getattr(doc, "tags", None) or []
    tags_text = " ".join(str(t) for t in tags_raw) if isinstance(tags_raw, (list, tuple)) else str(tags_raw)
    title_toks = tokenize(norm_title)
    tag_toks = tokenize(tags_text)
    body_toks = tokenize(norm_content)
    return title_toks, tag_toks, body_toks, norm_title, norm_content


def _compute_bm25_scores(
    docs: list[Any],
    query_tokens: list[str],
    norm_q: str,
    k1: float = 1.5,
    b: float = 0.75,
) -> dict[int, float]:
    """
    Field-weighted BM25Okapi over permission-filtered candidate documents.
    Also awards exact/prefix title phrase bonuses cleanly.
    """
    n_docs = len(docs)
    if n_docs == 0 or not query_tokens:
        return {}

    doc_bags: list[tuple[dict[str, float], float, str, str]] = []
    df: dict[str, int] = {}
    total_len = 0.0

    for doc in docs:
        title_toks, tag_toks, body_toks, norm_title, norm_content = _doc_field_tokens(doc)
        tf: dict[str, float] = {}
        for t in title_toks:
            tf[t] = tf.get(t, 0.0) + 2.5
        for t in tag_toks:
            tf[t] = tf.get(t, 0.0) + 1.5
        for t in body_toks:
            tf[t] = tf.get(t, 0.0) + 1.0

        dl = sum(tf.values())
        total_len += dl
        for term in tf:
            df[term] = df.get(term, 0) + 1
        doc_bags.append((tf, dl, norm_title, norm_content, title_toks, body_toks))

    avg_dl = max(1.0, total_len / n_docs)
    scores: dict[int, float] = {}

    for idx, (tf, dl, norm_title, norm_content, title_toks, body_toks) in enumerate(doc_bags):
        score = 0.0
        for qt in query_tokens:
            f = tf.get(qt, 0.0)
            if f <= 0.0:
                # Morphological prefix fallback (e.g., "آیلتس" inside "آیلتسی" or "conditional" vs "conditionals"),
                # never matching unrelated English substrings like "voice" inside "voiceless"!
                if len(qt) >= 4:
                    if any(t.startswith(qt) and len(t) <= len(qt) + 3 for t in title_toks):
                        f = 1.6
                    elif any(t.startswith(qt) and len(t) <= len(qt) + 3 for t in body_toks):
                        f = 0.7
            if f <= 0.0:
                continue
            doc_freq = df.get(qt, 1)
            idf = math.log(1.0 + (n_docs - doc_freq + 0.5) / (doc_freq + 0.5))
            denom = f + k1 * (1.0 - b + b * (dl / avg_dl))
            score += idf * ((f * (k1 + 1.0)) / max(1e-9, denom))

        # Phrase bonuses (exact / starts-with / substring in title)
        if norm_q and norm_title == norm_q:
            score += 12.0
        elif norm_q and norm_title.startswith(norm_q):
            score += 6.0
        elif norm_q and norm_q in norm_title:
            score += 3.5
        elif norm_q and norm_q in norm_content:
            score += 1.2

        if score > 0.0:
            scores[idx] = score

    return scores


def _compute_fuzzy_scores(docs: list[Any], query_tokens: list[str]) -> dict[int, float]:
    """
    Typo-tolerant fuzzy token matching for Persian & English misspellings
    (e.g., 'pronunciaton' -> 'pronunciation', 'ايلتتس' -> 'ایلتیس'/'ایلتس', 'grammer' -> 'grammar').
    """
    long_q_tokens = [t for t in query_tokens if len(t) >= 4]
    if not long_q_tokens or not docs:
        return {}

    scores: dict[int, float] = {}
    for idx, doc in enumerate(docs):
        title_toks, tag_toks, body_toks, _, _ = _doc_field_tokens(doc)
        vocab = set(title_toks + tag_toks + body_toks[:80])
        if not vocab:
            continue

        doc_fuzzy = 0.0
        matched_terms = 0
        for qt in long_q_tokens:
            if qt in vocab:
                doc_fuzzy += 1.0
                matched_terms += 1
                continue
            best_sim = 0.0
            q_len = len(qt)
            for vt in vocab:
                # Length pruning for speed (<1ms)
                if abs(len(vt) - q_len) > 2:
                    continue
                sim = difflib.SequenceMatcher(None, qt, vt).ratio()
                if sim > best_sim:
                    best_sim = sim
            if best_sim >= 0.78:
                doc_fuzzy += best_sim * (1.25 if any(difflib.SequenceMatcher(None, qt, tt).ratio() >= 0.78 for tt in title_toks) else 0.9)
                matched_terms += 1

        # Require meaningful fraction of query terms to fuzzy-match
        if matched_terms > 0 and (matched_terms / len(long_q_tokens)) >= 0.5:
            scores[idx] = doc_fuzzy / len(long_q_tokens)

    return scores


def _compute_semantic_scores(
    docs: list[Any],
    raw_query: str,
) -> tuple[dict[int, float], float, str | None]:
    """
    Compute cross-lingual Persian<->English semantic cosine similarity using cached
    quantized ONNX multilingual encoder (`multilingual-e5-small`).
    """
    model_dir = _resolve_search_model_dir()
    if not model_dir or not docs:
        return {}, SEMANTIC_ONLY_MIN_COSINE_DEFAULT, None

    encoder = load_model(model_dir)
    if encoder is None:
        return {}, SEMANTIC_ONLY_MIN_COSINE_DEFAULT, None

    try:
        q_vec = encoder.encode_query(raw_query)
        keyed_passages: list[tuple[str, str]] = []
        for doc in docs:
            updated = getattr(doc, "updated_at", None)
            stamp = updated.isoformat() if updated is not None else "0"
            cache_key = f"{getattr(doc, 'pk', id(doc))}:{stamp}"
            tags_raw = getattr(doc, "tags", None) or []
            tags_str = " ".join(str(t) for t in tags_raw) if isinstance(tags_raw, (list, tuple)) else ""
            passage = f"{getattr(doc, 'title', '')[:200]}. {tags_str[:120]}. {getattr(doc, 'content', '')[:380]}"
            keyed_passages.append((cache_key, passage))

        doc_vecs = encoder.encode_passages_cached(keyed_passages)
        sims = doc_vecs @ q_vec
        min_gate = SEMANTIC_ONLY_MIN_COSINE_E5 if getattr(encoder, "query_prefix", "") else SEMANTIC_ONLY_MIN_COSINE_DEFAULT
        return {idx: float(sims[idx]) for idx in range(len(docs))}, min_gate, encoder.model_repo
    except Exception as exc:
        logger.warning("Local semantic search encoding failed (%s); falling back to BM25 + Fuzzy.", exc)
        return {}, SEMANTIC_ONLY_MIN_COSINE_DEFAULT, None


def hybrid_search_documents(
    base_queryset,
    raw_query: str,
    norm_q: str,
    tokens: list[str],
    start: int,
    end: int,
) -> tuple[list[Any], int, dict[str, Any]]:
    """
    Execute permission-bounded 3-signal Hybrid Retrieval (BM25 + Fuzzy + Multilingual Semantic RRF).
    `base_queryset` MUST already have `SearchService.build_permission_filter(user)` applied!
    """
    pool = list(base_queryset.order_by("-popularity_score", "-updated_at", "pk")[:MAX_HYBRID_POOL])
    if not pool:
        return [], 0, {"mode": "empty", "semantic_model": None}

    base_tokens = tokens or ([norm_q] if norm_q else [])
    bridge_tokens = _expand_bilingual_tokens(base_tokens, norm_q)
    bm25_scores = _compute_bm25_scores(pool, base_tokens, norm_q)
    bridge_scores = _compute_bm25_scores(pool, bridge_tokens, "") if bridge_tokens else {}
    for idx, bsc in bridge_scores.items():
        # Cross-lingual concept match contributes strong BM25 signal without overshadowing exact literal matches
        bm25_scores[idx] = bm25_scores.get(idx, 0.0) + (0.75 * bsc)

    fuzzy_scores = _compute_fuzzy_scores(pool, base_tokens)
    sem_scores, sem_gate, sem_model = _compute_semantic_scores(pool, raw_query)

    # Determine qualifying candidates:
    # - Any document with BM25 > 0 or Fuzzy > 0 qualifies immediately.
    # - A document with NO lexical/fuzzy match qualifies ONLY if semantic cosine >= sem_gate
    #   (enables Persian<->English conceptual search while keeping nonsense queries at 0 results!).
    qualifying: set[int] = set(bm25_scores.keys()) | set(fuzzy_scores.keys())
    if sem_scores:
        # Guard against pure gibberish/underscore strings triggering false semantic hits
        has_real_words = any(len(t) >= 2 and "_" not in t for t in (tokens or [norm_q]))
        if has_real_words:
            for idx, sim in sem_scores.items():
                if sim >= sem_gate:
                    qualifying.add(idx)

    if not qualifying:
        return [], 0, {"mode": "zero_result", "semantic_model": sem_model}

    # Build rank maps for Reciprocal Rank Fusion (RRF)
    bm25_ranked = sorted(bm25_scores.items(), key=lambda kv: kv[1], reverse=True)
    fuzzy_ranked = sorted(fuzzy_scores.items(), key=lambda kv: kv[1], reverse=True)
    sem_ranked = sorted(
        ((i, s) for i, s in sem_scores.items() if i in qualifying),
        key=lambda kv: kv[1],
        reverse=True,
    )

    bm25_rank = {idx: r for r, (idx, _) in enumerate(bm25_ranked, start=1)}
    fuzzy_rank = {idx: r for r, (idx, _) in enumerate(fuzzy_ranked, start=1)}
    sem_rank = {idx: r for r, (idx, _) in enumerate(sem_ranked, start=1)}

    fused: list[tuple[tuple[int, float, int], Any]] = []
    for idx in qualifying:
        doc = pool[idx]
        norm_title = getattr(doc, "normalized_title", "") or normalize_text(getattr(doc, "title", ""))
        title_tok_set = set(tokenize(norm_title))
        exact_title_flag = 1 if (norm_q and norm_title == norm_q) else 0
        title_hit = bool(norm_q and norm_q in norm_title) or any(t in title_tok_set for t in base_tokens if len(t) >= 3)

        rrf = 0.0
        if idx in bm25_rank:
            rrf += 1.65 / (RRF_K + bm25_rank[idx])
        if idx in fuzzy_rank:
            rrf += 0.85 / (RRF_K + fuzzy_rank[idx])
        if idx in sem_rank:
            sem_sim = sem_scores.get(idx, 0.0)
            rrf += (1.20 if sem_sim >= sem_gate else 0.65) / (RRF_K + sem_rank[idx])

        # Explicit title relevance boost so title matches always outrank body-only mentions
        if title_hit:
            rrf += 0.006

        # True popularity tie-breaker (strictly smaller than a 1-rank RRF step)
        pop = int(getattr(doc, "popularity_score", 0) or 0)
        rrf += min(0.00008, math.log1p(max(0, pop)) * 0.000015)

        fused.append(((exact_title_flag, rrf, pop), doc))

    fused.sort(key=lambda item: item[0], reverse=True)
    ordered_docs = [doc for _, doc in fused]
    total_count = len(ordered_docs)
    return ordered_docs[start:end], total_count, {
        "mode": "hybrid_bm25_fuzzy_semantic_rrf" if sem_model else "hybrid_bm25_fuzzy",
        "semantic_model": sem_model,
        "lexical_hits": len(bm25_scores),
        "fuzzy_hits": len(fuzzy_scores),
        "semantic_only_hits": len(qualifying - set(bm25_scores.keys()) - set(fuzzy_scores.keys())),
    }


def ranked_page(queryset, query, start, end):
    """Backward-compatible wrapper for legacy callers passing an already-filtered queryset."""
    # Materialized legacy results already have an order and no ORM methods.
    if isinstance(queryset, (list, tuple)):
        return list(queryset[start:end])
    norm_q = normalize_text(query or "")
    tokens = tokenize(query or "")
    docs, _total, _meta = hybrid_search_documents(queryset, query or "", norm_q, tokens, start, end)
    return docs
