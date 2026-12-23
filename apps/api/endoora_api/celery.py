from __future__ import annotations

import os
from typing import Any, Callable

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "endoora_api.settings.development")

try:
    from celery import Celery
    from celery.schedules import crontab

    CELERY_AVAILABLE = True
    app = Celery("endoora_api")
    app.config_from_object("django.conf:settings", namespace="CELERY")
    app.conf.update(
        task_acks_late=True,
        task_reject_on_worker_lost=True,
        worker_prefetch_multiplier=1,
        broker_connection_retry_on_startup=True,
        result_expires=3600,
        task_default_queue="default",
        task_routes={
            "core.tasks.send_transactional_email_task": {"queue": "emails"},
            "notifications.tasks.*": {"queue": "notifications"},
            "core.tasks.generate_report_export_task": {"queue": "exports"},
            "core.tasks.security_health_heartbeat_task": {"queue": "security"},
        },
        beat_schedule={
            "security-health-heartbeat-5m": {
                "task": "core.tasks.security_health_heartbeat_task",
                "schedule": 300.0,
            },
            "cleanup-expired-sessions-daily": {
                "task": "core.tasks.cleanup_expired_sessions_task",
                "schedule": crontab(hour=3, minute=30),
            },
        },
    )
    app.autodiscover_tasks()
except ImportError:  # pragma: no cover - local offline venv without celery installed
    CELERY_AVAILABLE = False

    class _EagerTaskWrapper:
        def __init__(self, func: Callable[..., Any], *, bind: bool = False, name: str | None = None):
            self._func = func
            self._bind = bind
            self.name = name or f"{func.__module__}.{func.__name__}"
            self.__name__ = func.__name__
            self.__doc__ = func.__doc__

        def __call__(self, *args: Any, **kwargs: Any) -> Any:
            if self._bind:
                return self._func(self, *args, **kwargs)
            return self._func(*args, **kwargs)

        def delay(self, *args: Any, **kwargs: Any) -> Any:
            return self(*args, **kwargs)

        def apply_async(self, args: tuple[Any, ...] = (), kwargs: dict[str, Any] | None = None, **_opts: Any) -> Any:
            return self(*args, **(kwargs or {}))

    class _FallbackCeleryApp:
        def __init__(self, name: str) -> None:
            self.main = name
            self.conf: dict[str, Any] = {}

        def task(self, *dargs: Any, **dkwargs: Any) -> Callable[..., Any]:
            bind = bool(dkwargs.get("bind", False))
            name = dkwargs.get("name")

            def decorator(fn: Callable[..., Any]) -> _EagerTaskWrapper:
                return _EagerTaskWrapper(fn, bind=bind, name=name)

            if len(dargs) == 1 and callable(dargs[0]):
                return decorator(dargs[0])
            return decorator

    app = _FallbackCeleryApp("endoora_api")


def endoora_task(*args: Any, **kwargs: Any):
    """Decorator that registers a Celery task when installed, or an eager fallback locally."""
    return app.task(*args, **kwargs)
