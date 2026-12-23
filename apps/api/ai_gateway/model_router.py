"""
Endoora AI Gateway - Zero-Cost Self-Hosted Local LLM Model Router
=================================================================
Routes tasks across free, open-weights local LLM models served via any
domestic OpenAI-compatible runtime (Ollama / vLLM / llama.cpp).
Zero paid external APIs, zero vendor lock-in, 100% Net Melli compliant.
"""

from dataclasses import dataclass
import os
from typing import Any


@dataclass(frozen=True)
class ModelTier:
    model_id: str
    tier_level: int
    context_window: int
    supports_json: bool
    is_free: bool
    description: str


TASK_ROUTING_TABLE: dict[str, list[ModelTier]] = {
    "exercise_generation": [
        ModelTier(
            model_id="qwen2.5:7b-instruct",
            tier_level=1,
            context_window=32768,
            supports_json=True,
            is_free=True,
            description="Primary self-hosted open-weights model with strong English/Persian JSON adherence",
        ),
        ModelTier(
            model_id="gemma3:4b",
            tier_level=2,
            context_window=32768,
            supports_json=True,
            is_free=True,
            description="Secondary lightweight open-weights model for fast local inference",
        ),
        ModelTier(
            model_id="qwen2.5:3b-instruct",
            tier_level=3,
            context_window=32768,
            supports_json=True,
            is_free=True,
            description="Ultra-lightweight open-weights fallback for CPU / modest-RAM servers",
        ),
    ],
    "writing_diagnostics": [
        ModelTier(
            model_id="qwen2.5:7b-instruct",
            tier_level=1,
            context_window=32768,
            supports_json=True,
            is_free=True,
            description="Primary self-hosted IELTS/CEFR writing diagnostics model",
        ),
        ModelTier(
            model_id="gemma3:4b",
            tier_level=2,
            context_window=32768,
            supports_json=True,
            is_free=True,
            description="Lightweight self-hosted diagnostics fallback",
        ),
    ],
}


class ModelRouter:
    """Manages zero-cost self-hosted model routing without external paid APIs."""

    @classmethod
    def get_models_for_task(cls, task_type: str = "exercise_generation") -> list[str]:
        tiers = TASK_ROUTING_TABLE.get(task_type, TASK_ROUTING_TABLE["exercise_generation"])
        ordered = [t.model_id for t in sorted(tiers, key=lambda x: x.tier_level)]
        override = os.getenv("ENDOORA_LOCAL_LLM_MODEL", "").strip()
        if override and override not in ordered:
            ordered.insert(0, override)
        return ordered

    @classmethod
    def get_model_info(cls, model_id: str) -> dict[str, Any] | None:
        for tiers in TASK_ROUTING_TABLE.values():
            for tier in tiers:
                if tier.model_id == model_id:
                    return {
                        "model_id": tier.model_id,
                        "tier_level": tier.tier_level,
                        "context_window": tier.context_window,
                        "supports_json": tier.supports_json,
                        "is_free": tier.is_free,
                        "description": tier.description,
                    }
        return None
