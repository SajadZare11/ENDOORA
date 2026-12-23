from __future__ import annotations

import base64
import hashlib
import hmac
import json
import re
import secrets
import threading
import time
from typing import Any

from django.conf import settings
from django.core.cache import cache
from rest_framework import status
from rest_framework.response import Response

_HEX_64_RE = re.compile(r"^[0-9a-f]{64}$")
_SALT_RE = re.compile(r"^[0-9a-f]{16,64}\?expires=(\d+)$")
_MAX_TOKEN_LENGTH = 2048

_FALLBACK_LOCK = threading.Lock()
_FALLBACK_USED: dict[str, float] = {}


def _hmac_key() -> bytes:
    secret = getattr(settings, "SECRET_KEY", "unsafe-local-development-key")
    return hashlib.sha256(f"endoora-altcha-pow-v1:{secret}".encode("utf-8")).digest()


def _pow_ttl_seconds() -> int:
    return max(30, int(getattr(settings, "ENDOORA_POW_TTL_SECONDS", 300)))


def _pow_max_number() -> int:
    return max(100, int(getattr(settings, "ENDOORA_POW_MAX_NUMBER", 45000)))


def is_pow_required() -> bool:
    return bool(getattr(settings, "ENDOORA_POW_REQUIRED", False))


def create_pow_challenge(*, max_number: int | None = None, ttl_seconds: int | None = None) -> dict[str, Any]:
    """Generate a self-hosted ALTCHA-compatible SHA-256 Proof-of-Work challenge."""
    bound = max(100, int(max_number)) if max_number is not None else _pow_max_number()
    ttl = max(30, int(ttl_seconds)) if ttl_seconds is not None else _pow_ttl_seconds()

    expires = int(time.time()) + ttl
    salt = f"{secrets.token_hex(12)}?expires={expires}"
    secret_number = secrets.randbelow(bound + 1)
    challenge = hashlib.sha256(f"{salt}{secret_number}".encode("utf-8")).hexdigest()
    signature = hmac.new(_hmac_key(), challenge.encode("utf-8"), hashlib.sha256).hexdigest()

    return {
        "required": is_pow_required(),
        "algorithm": "SHA-256",
        "challenge": challenge,
        "maxnumber": bound,
        "salt": salt,
        "signature": signature,
    }


def _mark_challenge_used(challenge: str, expires: int) -> bool:
    """Atomically record challenge as consumed. Returns False if already replayed."""
    now = time.time()
    remaining = max(15, int(expires - now) + 15)
    cache_key = f"pow:used:{challenge}"

    try:
        return bool(cache.add(cache_key, 1, timeout=remaining))
    except Exception:
        with _FALLBACK_LOCK:
            expired_keys = [k for k, exp in _FALLBACK_USED.items() if exp <= now]
            for k in expired_keys:
                del _FALLBACK_USED[k]
            if challenge in _FALLBACK_USED:
                return False
            _FALLBACK_USED[challenge] = now + remaining
            return True


def _decode_payload(raw_token: str | dict[str, Any]) -> dict[str, Any] | None:
    if isinstance(raw_token, dict):
        return raw_token
    if not isinstance(raw_token, str):
        return None
    token = raw_token.strip()
    if not token or len(token) > _MAX_TOKEN_LENGTH:
        return None

    try:
        if token.startswith("{"):
            parsed = json.loads(token)
        else:
            padded = token + "=" * (-len(token) % 4)
            decoded = base64.b64decode(padded, validate=False)
            parsed = json.loads(decoded.decode("utf-8"))
    except Exception:
        return None

    return parsed if isinstance(parsed, dict) else None


def verify_pow_payload(raw_token: str | dict[str, Any] | None) -> tuple[bool, str]:
    """Verify an ALTCHA-compatible PoW solution and enforce single-use replay protection."""
    if raw_token is None:
        return False, "missing_token"

    payload = _decode_payload(raw_token)
    if payload is None:
        return False, "malformed_token"

    algorithm = payload.get("algorithm")
    challenge = payload.get("challenge")
    salt = payload.get("salt")
    signature = payload.get("signature")
    number = payload.get("number")

    if algorithm != "SHA-256":
        return False, "unsupported_algorithm"
    if not isinstance(challenge, str) or not _HEX_64_RE.match(challenge):
        return False, "invalid_challenge"
    if not isinstance(signature, str) or not _HEX_64_RE.match(signature):
        return False, "invalid_signature_format"
    if not isinstance(salt, str):
        return False, "invalid_salt"
    if isinstance(number, bool) or not isinstance(number, int) or number < 0:
        return False, "invalid_number"

    match = _SALT_RE.match(salt)
    if not match:
        return False, "invalid_salt_format"

    expires = int(match.group(1))
    now = int(time.time())
    if now > expires:
        return False, "challenge_expired"
    if expires > now + _pow_ttl_seconds() + 120:
        return False, "invalid_expiry"

    expected_signature = hmac.new(
        _hmac_key(), challenge.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(expected_signature, signature):
        return False, "invalid_signature"

    computed_challenge = hashlib.sha256(f"{salt}{number}".encode("utf-8")).hexdigest()
    if not hmac.compare_digest(computed_challenge, challenge):
        return False, "invalid_solution"

    if not _mark_challenge_used(challenge, expires):
        return False, "challenge_replayed"

    return True, "ok"


def extract_pow_token(request) -> str | dict[str, Any] | None:
    header_token = (request.META.get("HTTP_X_ENDOORA_POW") or "").strip()
    if header_token:
        return header_token
    data = getattr(request, "data", None)
    if isinstance(data, dict):
        return data.get("pow_payload") or data.get("altcha")
    return None


def enforce_pow_if_required(request) -> Response | None:
    """Return a 403 bilingual DRF Response if PoW is required and verification fails."""
    if not is_pow_required():
        return None

    ok, reason = verify_pow_payload(extract_pow_token(request))
    try:
        from observability.metrics import record_pow_outcome
        record_pow_outcome("ok" if ok else reason)
    except Exception:
        pass
    if ok:
        return None

    return Response(
        {
            "code": "pow_verification_failed",
            "reason": reason,
            "message_fa": "تأیید امنیتی مرورگر کامل نشد. لطفاً صفحه را تازه کرده و دوباره تلاش کنید.",
            "message_en": "Browser security verification failed. Please retry.",
        },
        status=status.HTTP_403_FORBIDDEN,
    )
