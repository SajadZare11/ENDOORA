from __future__ import annotations

import logging
from typing import Any

logger = logging.getLogger("endoora.observability.error_tracking")

_SENSITIVE_KEYS = frozenset({
    "password",
    "new_password",
    "current_password",
    "secret",
    "token",
    "csrf_token",
    "authorization",
    "cookie",
    "x-csrftoken",
    "x-endoora-pow",
    "code",
    "otp",
    "api_key",
})


def scrub_event(event: dict[str, Any], _hint: dict[str, Any] | None = None) -> dict[str, Any]:
    """Redact credentials, cookies, OTPs, and auth tokens before sending to GlitchTip/Sentry."""
    request_data = event.get("request")
    if isinstance(request_data, dict):
        headers = request_data.get("headers")
        if isinstance(headers, dict):
            for key in list(headers.keys()):
                if key.lower() in _SENSITIVE_KEYS:
                    headers[key] = "[REDACTED]"
        body = request_data.get("data")
        if isinstance(body, dict):
            for key in list(body.keys()):
                if any(s in key.lower() for s in _SENSITIVE_KEYS):
                    body[key] = "[REDACTED]"
        request_data.pop("cookies", None)
    return event


def init_error_tracking(*, dsn: str, environment: str = "production", traces_sample_rate: float = 0.1) -> bool:
    """Initialize GlitchTip / Sentry-compatible error tracking when DSN and SDK are available."""
    cleaned_dsn = (dsn or "").strip()
    if not cleaned_dsn:
        return False

    try:
        import sentry_sdk
        from sentry_sdk.integrations.django import DjangoIntegration
    except ImportError:
        logger.warning("ENDOORA_GLITCHTIP_DSN is set but sentry-sdk is not installed.")
        return False

    integrations = [DjangoIntegration()]
    try:
        from sentry_sdk.integrations.celery import CeleryIntegration
        integrations.append(CeleryIntegration())
    except Exception:
        pass

    sentry_sdk.init(
        dsn=cleaned_dsn,
        environment=environment,
        integrations=integrations,
        traces_sample_rate=max(0.0, min(1.0, float(traces_sample_rate))),
        send_default_pii=False,
        before_send=scrub_event,
    )
    logger.info("Initialized GlitchTip/Sentry error tracking for environment=%s", environment)
    return True
