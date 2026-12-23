"""
Layer 3: Self-Hosted Local LLM Rubric Judge (Ollama / vLLM) + Calibrated Hybrid Fusion
======================================================================================
- Calls Endoora's $0 `LocalLLMClient` (`ENDOORA_LOCAL_LLM_BASE_URL`, default `http://127.0.0.1:11434/v1`)
  across free open-weights tiers (`qwen2.5:7b-instruct` -> `gemma3:4b` -> `qwen2.5:3b-instruct`).
- Fast-fail 2s TCP pre-check so when Ollama is stopped, fallback to Layer 1+2 happens in <20ms!
- Strict JSON validation + Calibrated Hybrid Fusion:
  Blends Layer 1+2 objective scores (35%) with Layer 3 LLM rubric scores (65%) and enforces
  objective anti-gaming ceilings (length, off-topic, prompt copying, repetition, error density).
"""

from __future__ import annotations

import json
import logging
import os
import re
import socket
import urllib.parse
from dataclasses import dataclass, field
from typing import Any

from ai_gateway.client import AIClientError, LocalLLMClient
from ai_gateway.model_router import ModelRouter

logger = logging.getLogger(__name__)


@dataclass
class LLMJudgeOutput:
    available: bool = False
    model_used: str | None = None
    criteria_bands: dict[str, float] = field(default_factory=dict)  # keys depend on mode
    speaking_100: dict[str, int] = field(default_factory=dict)      # 5x20 rubric for /skills/speaking
    issues: list[dict[str, Any]] = field(default_factory=list)
    rewritten_text: str = ""
    advice_fa: list[str] = field(default_factory=list)
    summary_fa: str = ""


def _ollama_tcp_reachable(base_url: str, timeout_sec: float = 1.5) -> bool:
    """Fast-fail TCP check so offline Ollama never stalls requests."""
    try:
        parsed = urllib.parse.urlparse(base_url)
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or (443 if parsed.scheme == "https" else 80)
        with socket.create_connection((host, port), timeout=timeout_sec):
            return True
    except OSError:
        return False


def _extract_json_object(raw: str) -> dict[str, Any] | None:
    if not raw or not raw.strip():
        return None
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        obj = json.loads(cleaned)
        return obj if isinstance(obj, dict) else None
    except json.JSONDecodeError:
        pass
    match = re.search(r"\{[\s\S]*\}", cleaned)
    if match:
        try:
            obj = json.loads(match.group(0))
            return obj if isinstance(obj, dict) else None
        except json.JSONDecodeError:
            return None
    return None


def _clamp_band(val: Any) -> float | None:
    try:
        f = float(val)
    except (TypeError, ValueError):
        return None
    if f < 1.0 or f > 9.0:
        f = max(1.0, min(9.0, f))
    return round(f * 2.0) / 2.0


def _clamp_20(val: Any) -> int | None:
    try:
        n = int(round(float(val)))
    except (TypeError, ValueError):
        return None
    return max(0, min(20, n))


def _build_writing_prompt(
    text: str,
    prompt_text: str,
    task_type: str,
    objective_summary: dict[str, Any],
) -> tuple[str, str]:
    system_prompt = (
        "You are a strict, calibrated IELTS & CEFR Writing examiner for Persian-speaking learners. "
        "Never inflate band scores for short, repetitive, copied, or off-topic essays. "
        "Return ONLY valid JSON matching the exact schema requested, with natural Persian explanations in `advice_fa`, `summary_fa`, and `explanation_fa`."
    )
    user_prompt = json.dumps(
        {
            "task": "Evaluate this English writing response and return strictly valid JSON.",
            "task_type": task_type,
            "prompt": prompt_text[:700] if prompt_text else "(general writing prompt)",
            "learner_text": text[:3500],
            "objective_metrics_from_layer1_2": objective_summary,
            "required_json_schema": {
                "criteria_bands": {
                    "tr": "float 1.0-9.0 (Task Response/Achievement)",
                    "cc": "float 1.0-9.0 (Coherence & Cohesion)",
                    "lr": "float 1.0-9.0 (Lexical Resource)",
                    "gra": "float 1.0-9.0 (Grammatical Range & Accuracy)",
                },
                "issues": [
                    {
                        "category": "grammar|lexical|cohesion|task",
                        "snippet": "exact erroneous quote from learner_text",
                        "suggestion": "natural corrected phrasing",
                        "explanation_en": "brief English explanation",
                        "explanation_fa": "توضیح کوتاه و دقیق فارسی",
                    }
                ],
                "rewritten_text": "polished natural version preserving learner ideas (max 220 words)",
                "summary_fa": "جمع‌بندی کوتاه ۲ جمله‌ای فارسی از سطح فعلی و اولویت اصلی",
                "advice_fa": ["3 concrete Persian improvement tips tailored to this text"],
            },
        },
        ensure_ascii=False,
    )
    return system_prompt, user_prompt


def _build_speaking_prompt(
    transcript: str,
    topic_title: str,
    target_cefr: str,
    objective_summary: dict[str, Any],
) -> tuple[str, str]:
    system_prompt = (
        "You are a strict, constructive IELTS & CEFR Speaking examiner for Persian-speaking learners. "
        "Grade accurately based on the spoken transcript and objective fluency/grammar metrics. "
        "Return ONLY valid JSON matching the requested schema, with clear Persian coaching in `advice_fa`, `summary_fa`, and `explanation_fa`."
    )
    user_prompt = json.dumps(
        {
            "task": "Evaluate this English speaking transcript and return strictly valid JSON.",
            "topic": topic_title[:250] if topic_title else "General Speaking",
            "target_cefr": target_cefr,
            "learner_transcript": transcript[:3500],
            "objective_metrics_from_layer1_2": objective_summary,
            "required_json_schema": {
                "criteria_bands": {
                    "fc": "float 1.0-9.0 (Fluency & Coherence)",
                    "lr": "float 1.0-9.0 (Lexical Resource)",
                    "gra": "float 1.0-9.0 (Grammatical Range & Accuracy)",
                    "pr": "float 1.0-9.0 (Pronunciation / Intelligibility estimate)",
                },
                "speaking_100": {
                    "fluency": "int 0-20",
                    "lexical": "int 0-20",
                    "grammar": "int 0-20",
                    "pronunciation": "int 0-20",
                    "content": "int 0-20",
                },
                "issues": [
                    {
                        "category": "grammar|lexical|cohesion|pronunciation",
                        "snippet": "exact erroneous quote from learner_transcript",
                        "suggestion": "natural spoken English alternative",
                        "explanation_en": "brief English explanation",
                        "explanation_fa": "توضیح کوتاه فارسی",
                    }
                ],
                "rewritten_text": "natural spoken rewrite at target CEFR level (max 160 words)",
                "summary_fa": "جمع‌بندی ۲ جمله‌ای فارسی از عملکرد گفتاری",
                "advice_fa": ["3 concrete Persian speaking improvement tips"],
            },
        },
        ensure_ascii=False,
    )
    return system_prompt, user_prompt


def run_local_llm_judge(
    *,
    mode: str,  # "writing" | "speaking"
    text: str,
    prompt_text: str,
    objective_summary: dict[str, Any],
    task_type: str = "task2",
    target_cefr: str = "B1",
    client: LocalLLMClient | None = None,
) -> LLMJudgeOutput:
    """
    Invoke self-hosted Ollama / vLLM Layer 3 rubric judge.
    Fast-fails in <2s if local LLM isn't running so Layer 1+2 fallback is seamless.
    """
    if os.getenv("ENDOORA_EVAL_DISABLE_LLM", "0").strip() == "1":
        return LLMJudgeOutput(available=False)

    base_url = os.getenv("ENDOORA_LOCAL_LLM_BASE_URL", "http://127.0.0.1:11434/v1").strip().rstrip("/")
    if client is None and not _ollama_tcp_reachable(base_url, timeout_sec=1.5):
        return LLMJudgeOutput(available=False)

    if mode == "writing":
        sys_prompt, usr_prompt = _build_writing_prompt(text, prompt_text, task_type, objective_summary)
    else:
        sys_prompt, usr_prompt = _build_speaking_prompt(text, prompt_text, target_cefr, objective_summary)

    llm_client = client
    if llm_client is None:
        try:
            llm_client = LocalLLMClient()
        except Exception:
            # Allow running outside Django DB initialization cleanly
            class _StatelessConfig:
                enabled = True
                api_base_url = base_url
                api_key_env_var = "ENDOORA_LOCAL_LLM_API_KEY"
                timeout_seconds = int(os.getenv("ENDOORA_EVAL_LLM_TIMEOUT", "25"))
                daily_budget_usd = 0.0
                current_daily_spend_usd = 0.0
            llm_client = LocalLLMClient(config=_StatelessConfig())  # type: ignore[arg-type]

    models = ModelRouter.get_models_for_task("writing_diagnostics")
    for model_id in models:
        try:
            resp = llm_client.chat_completion(
                model=model_id,
                system_prompt=sys_prompt,
                user_prompt=usr_prompt,
                temperature=0.2,
                max_tokens=1200,
                response_format={"type": "json_object"},
            )
            parsed = _extract_json_object(str(resp.get("content", "")))
            if not parsed:
                continue

            raw_bands = parsed.get("criteria_bands") or {}
            bands: dict[str, float] = {}
            expected_keys = ("tr", "cc", "lr", "gra") if mode == "writing" else ("fc", "lr", "gra", "pr")
            for k in expected_keys:
                b = _clamp_band(raw_bands.get(k))
                if b is not None:
                    bands[k] = b

            if len(bands) < 3:
                continue

            speaking_100: dict[str, int] = {}
            if mode == "speaking":
                raw_100 = parsed.get("speaking_100") or {}
                for k in ("fluency", "lexical", "grammar", "pronunciation", "content"):
                    v = _clamp_20(raw_100.get(k))
                    if v is not None:
                        speaking_100[k] = v

            issues_clean: list[dict[str, Any]] = []
            for item in (parsed.get("issues") or [])[:8]:
                if not isinstance(item, dict):
                    continue
                snip = str(item.get("snippet") or "").strip()
                sugg = str(item.get("suggestion") or "").strip()
                if not snip or not sugg:
                    continue
                issues_clean.append(
                    {
                        "category": str(item.get("category") or "grammar").lower(),
                        "snippet": snip[:160],
                        "suggestion": sugg[:180],
                        "explanation_en": str(item.get("explanation_en") or "").strip()[:280],
                        "explanation_fa": str(item.get("explanation_fa") or "").strip()[:280],
                    }
                )

            advice_fa = [
                str(tip).strip()
                for tip in (parsed.get("advice_fa") or [])[:5]
                if isinstance(tip, str) and len(tip.strip()) > 6
            ]
            rewritten = str(parsed.get("rewritten_text") or "").strip()[:1800]
            summary_fa = str(parsed.get("summary_fa") or "").strip()[:500]

            return LLMJudgeOutput(
                available=True,
                model_used=str(resp.get("model") or model_id),
                criteria_bands=bands,
                speaking_100=speaking_100,
                issues=issues_clean,
                rewritten_text=rewritten,
                advice_fa=advice_fa,
                summary_fa=summary_fa,
            )
        except AIClientError as exc:
            logger.debug("Layer 3 local LLM model %s skipped: %s", model_id, exc)
            continue
        except Exception as exc:
            logger.debug("Layer 3 unexpected error on %s: %s", model_id, exc)
            continue

    return LLMJudgeOutput(available=False)


def fuse_criterion_band(
    objective_band: float,
    llm_band: float | None,
    hard_ceiling: float = 9.0,
    llm_weight: float = 0.65,
) -> float:
    """
    Calibrated Hybrid Fusion:
    Combines Layer 1+2 objective score with Layer 3 LLM score while enforcing
    un-gameable objective ceiling guardrails (short, copied, off-topic, high error density).
    """
    if llm_band is None:
        raw = objective_band
    else:
        # Prevent LLM hallucination swings > 2.0 bands away from objective evidence
        clamped_llm = max(objective_band - 2.0, min(objective_band + 2.0, llm_band))
        raw = ((1.0 - llm_weight) * objective_band) + (llm_weight * clamped_llm)
    capped = max(1.0, min(hard_ceiling, raw))
    return round(capped * 2.0) / 2.0
