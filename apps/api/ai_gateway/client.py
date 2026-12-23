"""
Endoora AI Gateway - Zero-Cost Self-Hosted Local LLM Client
===========================================================
Connects exclusively to a self-hosted, OpenAI-compatible domestic LLM runtime
(Ollama, vLLM, or llama.cpp server) with:
1. Strict backend-only invocation (never called from browser).
2. Zero external paid APIs ($0.00 cost; enforces local/private host allowlist).
3. Circuit breaker timeout & optional budget cap compatibility.
4. Credential redaction from all logs and exception messages.
5. Seamless fallback to CURATED_FALLBACK_BANK when no local LLM is running.
"""

import ipaddress
import json
import logging
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

from .models import AIProviderConfig

logger = logging.getLogger(__name__)


def _is_local_or_private_endpoint(url: str) -> bool:
    """Allow only loopback, private RFC1918/ULA IPs, or internal Docker hostnames."""
    try:
        parsed = urllib.parse.urlparse(url)
    except ValueError:
        return False
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        return False
    host = parsed.hostname.strip().lower()
    if host in {"localhost", "127.0.0.1", "::1"}:
        return True
    if host.endswith(".local") or host.endswith(".internal"):
        return True
    # Single-label internal Docker/Compose service names (e.g. "ollama", "vllm")
    if "." not in host and ":" not in host:
        return True
    try:
        ip = ipaddress.ip_address(host)
        return ip.is_loopback or ip.is_private
    except ValueError:
        return False


class AIClientError(Exception):
    """Base exception for AI client failures."""


class AIClientTimeoutError(AIClientError):
    """Raised when a local LLM call times out."""


class BudgetExceededError(AIClientError):
    """Raised when a configured daily budget ceiling has been reached."""


class LocalLLMClient:
    """Secure, zero-cost backend client for self-hosted Ollama / vLLM endpoints."""

    DEFAULT_BASE_URL = "http://127.0.0.1:11434/v1"
    DEFAULT_TIMEOUT_SECONDS = 20
    DEFAULT_DAILY_BUDGET_USD = 0.00

    def __init__(self, config: AIProviderConfig | None = None):
        self.config = config or self._get_or_create_default_config()

    @classmethod
    def _default_base_url(cls) -> str:
        return (
            os.getenv("ENDOORA_LOCAL_LLM_BASE_URL", "").strip()
            or cls.DEFAULT_BASE_URL
        ).rstrip("/")

    @classmethod
    def _get_or_create_default_config(cls) -> AIProviderConfig:
        config = AIProviderConfig.objects.filter(enabled=True).first()
        if not config:
            config, _ = AIProviderConfig.objects.get_or_create(
                name="local_llm_main",
                defaults={
                    "provider": "local_llm",
                    "api_base_url": cls._default_base_url(),
                    "api_key_env_var": "ENDOORA_LOCAL_LLM_API_KEY",
                    "timeout_seconds": cls.DEFAULT_TIMEOUT_SECONDS,
                    "daily_budget_usd": cls.DEFAULT_DAILY_BUDGET_USD,
                    "current_daily_spend_usd": 0.0,
                    "enabled": True,
                },
            )
        return config

    def get_api_key(self) -> str:
        env_var = self.config.api_key_env_var or "ENDOORA_LOCAL_LLM_API_KEY"
        return os.getenv(env_var, "").strip()

    def check_budget(self) -> None:
        """Enforces provider enable flag and optional daily budget ceiling."""
        if not self.config.enabled:
            raise AIClientError("AI Provider is currently disabled by administrator.")

        if (
            self.config.daily_budget_usd > 0
            and self.config.current_daily_spend_usd >= self.config.daily_budget_usd
        ):
            raise BudgetExceededError(
                f"Daily AI budget limit (${self.config.daily_budget_usd:.2f}) reached. "
                f"Current spend: ${self.config.current_daily_spend_usd:.4f}."
            )

    def redact_sensitive_info(self, text: str) -> str:
        """Sanitizes optional bearer tokens from strings and exception messages."""
        if not text:
            return ""
        key = self.get_api_key()
        if key and len(key) > 4:
            text = text.replace(key, "[REDACTED_API_KEY]")
        return text

    def chat_completion(
        self,
        model: str,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.4,
        max_tokens: int = 1500,
        response_format: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        """
        Executes a zero-cost chat completion against the self-hosted local LLM runtime.
        Never contacts external or paid third-party AI APIs.
        """
        self.check_budget()

        base_url = (self.config.api_base_url or self._default_base_url()).rstrip("/")
        if not _is_local_or_private_endpoint(base_url):
            logger.warning("Blocked non-local LLM endpoint '%s'; redirecting to local runtime.", base_url)
            base_url = self._default_base_url()
            if not _is_local_or_private_endpoint(base_url):
                raise AIClientError(
                    "External paid LLM endpoints are disabled; configure a self-hosted local LLM URL."
                )

        endpoint = f"{base_url}/chat/completions"
        timeout = self.config.timeout_seconds or self.DEFAULT_TIMEOUT_SECONDS

        payload: dict[str, Any] = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if response_format:
            payload["response_format"] = response_format

        data_bytes = json.dumps(payload).encode("utf-8")

        headers = {
            "Content-Type": "application/json",
            "User-Agent": "Endoora-Local-LLM-Gateway/2.0",
        }
        api_key = self.get_api_key()
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"

        req = urllib.request.Request(endpoint, data=data_bytes, headers=headers, method="POST")
        start_time = time.monotonic()

        try:
            with urllib.request.urlopen(req, timeout=timeout) as response:
                status_code = response.getcode()
                raw_body = response.read().decode("utf-8")
                elapsed_ms = int((time.monotonic() - start_time) * 1000)

                parsed = json.loads(raw_body)
                choices = parsed.get("choices", [])
                if not choices:
                    raise AIClientError("Local LLM returned empty choices in response.")

                message = choices[0].get("message", {})
                content = message.get("content", "")

                usage = parsed.get("usage", {})
                prompt_tokens = usage.get("prompt_tokens", 0)
                completion_tokens = usage.get("completion_tokens", 0)

                return {
                    "content": content,
                    "model": parsed.get("model", model),
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                    "response_time_ms": elapsed_ms,
                    "cost_usd": 0.0,
                    "status_code": status_code,
                }

        except urllib.error.HTTPError as exc:
            err_body = ""
            try:
                err_body = exc.read().decode("utf-8", errors="replace")
            except Exception:
                pass
            sanitized = self.redact_sensitive_info(f"HTTP {exc.code} {exc.reason}: {err_body}")
            raise AIClientError(f"Local LLM HTTP {exc.code} error: {sanitized}")

        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            elapsed_ms = int((time.monotonic() - start_time) * 1000)
            if "timed out" in str(exc).lower() or isinstance(exc, TimeoutError):
                raise AIClientTimeoutError(
                    f"Local LLM call timed out after {timeout}s on model {model} ({elapsed_ms}ms)"
                )
            sanitized = self.redact_sensitive_info(str(exc))
            raise AIClientError(f"Local LLM runtime unreachable (falling back to curated bank): {sanitized}")

        except json.JSONDecodeError as exc:
            raise AIClientError(f"Invalid JSON received from local LLM: {exc}")

    def _estimate_cost(self, _model: str, _prompt_tokens: int, _completion_tokens: int) -> float:
        return 0.0

    def _record_spend(self, _cost_usd: float) -> None:
        return
