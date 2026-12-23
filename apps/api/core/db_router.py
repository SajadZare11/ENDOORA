from __future__ import annotations

import contextvars
import logging
import threading
import time
from typing import Any

from django.conf import settings
from django.db import connections
from django.http import HttpRequest, HttpResponse

logger = logging.getLogger("endoora.db.router")

# Apps that require strong primary consistency for all reads (auth, sessions, exams, payments, audit).
PRIMARY_ONLY_APPS = frozenset({
    "admin",
    "auth",
    "contenttypes",
    "sessions",
    "accounts",
    "permissions",
    "online_exams",
    "marketplace",
    "ledger",
    "audit",
    "security",
    "incident_response",
    "production_launch",
    "waitlist",
})

_PRIMARY_PINNED: contextvars.ContextVar[bool] = contextvars.ContextVar("endoora_primary_pinned", default=False)

_HEALTH_LOCK = threading.Lock()
_REPLICA_UNHEALTHY_UNTIL = 0.0

STICKY_COOKIE_NAME = "endoora_rw_pin"


def mark_primary_pinned() -> None:
    _PRIMARY_PINNED.set(True)


def clear_primary_pin() -> None:
    _PRIMARY_PINNED.set(False)


def is_primary_pinned() -> bool:
    return bool(_PRIMARY_PINNED.get())


def has_replica_configured() -> bool:
    return "replica" in getattr(settings, "DATABASES", {})


def mark_replica_unhealthy(cooldown_seconds: float | None = None) -> None:
    global _REPLICA_UNHEALTHY_UNTIL
    cooldown = (
        float(cooldown_seconds)
        if cooldown_seconds is not None
        else float(getattr(settings, "ENDOORA_DB_REPLICA_COOLDOWN_SECONDS", 30))
    )
    with _HEALTH_LOCK:
        _REPLICA_UNHEALTHY_UNTIL = time.monotonic() + max(1.0, cooldown)
    logger.warning("Database read replica marked unhealthy for %.1fs; routing reads to primary.", cooldown)


def reset_replica_health() -> None:
    global _REPLICA_UNHEALTHY_UNTIL
    with _HEALTH_LOCK:
        _REPLICA_UNHEALTHY_UNTIL = 0.0


def is_replica_available() -> bool:
    if not has_replica_configured():
        return False
    with _HEALTH_LOCK:
        return time.monotonic() >= _REPLICA_UNHEALTHY_UNTIL


def probe_replica_health() -> bool:
    """Actively test connectivity to the configured read replica and update circuit breaker."""
    if not has_replica_configured():
        return False
    try:
        with connections["replica"].cursor() as cursor:
            cursor.execute("SELECT 1")
        reset_replica_health()
        return True
    except Exception as exc:
        logger.warning("Read replica health probe failed: %s", exc)
        mark_replica_unhealthy()
        return False


class PrimaryReplicaRouter:
    """
    Smart Primary/Replica Database Router for Endoora multi-node scaling:
    - All writes and migrations always go to `default` (primary).
    - Strongly consistent apps (auth, exams, marketplace, ledger, audit) always read from `default`.
    - Read-heavy catalog/content/learning reads route to `replica` when configured, healthy, and
      the current request/session is not pinned to primary for read-after-write consistency.
    """

    def db_for_read(self, model: Any, **hints: Any) -> str:
        if not is_replica_available():
            return "default"
        if is_primary_pinned():
            return "default"
        if model._meta.app_label in PRIMARY_ONLY_APPS:
            return "default"
        if hints.get("force_primary"):
            return "default"
        return "replica"

    def db_for_write(self, model: Any, **hints: Any) -> str:
        mark_primary_pinned()
        return "default"

    def allow_relation(self, obj1: Any, obj2: Any, **hints: Any) -> bool:
        allowed = {"default", "replica"}
        if obj1._state.db in allowed and obj2._state.db in allowed:
            return True
        return True

    def allow_migrate(self, db: str, app_label: str, model_name: str | None = None, **hints: Any) -> bool:
        return db == "default"


class PrimaryPinningMiddleware:
    """
    Enforces read-after-write stickiness across consecutive HTTP requests:
    - Any mutating request (POST/PUT/PATCH/DELETE) pins reads to primary and sets a short-lived
      cookie (`endoora_rw_pin`) for `ENDOORA_DB_REPLICA_STICKY_SECONDS` (default 5s).
    - Subsequent GET requests within that window also read from primary so learners immediately
      see their own saved progress without waiting for streaming replication lag.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        clear_primary_pin()
        sticky_seconds = max(1, int(getattr(settings, "ENDOORA_DB_REPLICA_STICKY_SECONDS", 5)))
        is_mutating = request.method in ("POST", "PUT", "PATCH", "DELETE")

        if is_mutating:
            mark_primary_pinned()
        else:
            pin_cookie = request.COOKIES.get(STICKY_COOKIE_NAME)
            if pin_cookie:
                try:
                    if float(pin_cookie) > time.time():
                        mark_primary_pinned()
                except ValueError:
                    pass

        try:
            response = self.get_response(request)
        finally:
            pinned_after = is_primary_pinned()
            clear_primary_pin()

        if is_mutating or pinned_after:
            if is_mutating and has_replica_configured():
                expires_at = f"{time.time() + sticky_seconds:.3f}"
                response.set_cookie(
                    STICKY_COOKIE_NAME,
                    expires_at,
                    max_age=sticky_seconds,
                    httponly=True,
                    samesite="Lax",
                    secure=getattr(settings, "SESSION_COOKIE_SECURE", False),
                )
        return response
