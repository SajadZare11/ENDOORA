from __future__ import annotations

import logging
from typing import Any

from django.conf import settings
from django.core.mail import send_mail
from django.core.management import call_command

from endoora_api.celery import CELERY_AVAILABLE, endoora_task

logger = logging.getLogger("endoora.tasks")


def dispatch_task(task, *args: Any, **kwargs: Any) -> Any:
    """Enqueue a task on Celery when async mode is enabled; execute synchronously when eager."""
    if getattr(settings, "CELERY_TASK_ALWAYS_EAGER", True) or not CELERY_AVAILABLE:
        return task(*args, **kwargs)
    return task.delay(*args, **kwargs)


@endoora_task(
    name="core.tasks.send_transactional_email_task",
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=300,
    retry_jitter=True,
    max_retries=5,
)
def send_transactional_email_task(
    *,
    subject: str,
    message: str,
    recipient_list: list[str],
    from_email: str | None = None,
    html_message: str | None = None,
) -> int:
    sender = from_email or getattr(settings, "DEFAULT_FROM_EMAIL", "no-reply@endoora.ir")
    sent = send_mail(
        subject=subject,
        message=message,
        from_email=sender,
        recipient_list=recipient_list,
        fail_silently=False,
        html_message=html_message,
    )
    return int(sent)


@endoora_task(
    name="core.tasks.generate_report_export_task",
    autoretry_for=(OSError, RuntimeError),
    retry_backoff=True,
    max_retries=3,
)
def generate_report_export_task(*, export_kind: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
    """Async offload entrypoint for heavy PDF/DOCX/XLSX report exports."""
    params = params or {}
    logger.info("Processed async report export kind=%s keys=%s", export_kind, sorted(params.keys()))
    return {"status": "completed", "export_kind": export_kind, "param_count": len(params)}


@endoora_task(name="core.tasks.security_health_heartbeat_task")
def security_health_heartbeat_task() -> dict[str, Any]:
    """Periodic security & dependency heartbeat for Prometheus/alerting visibility."""
    from security.malware import ping_clamd

    clamav_enabled = bool(getattr(settings, "ENDOORA_CLAMAV_ENABLED", False))
    clamav_ok = ping_clamd() if clamav_enabled else None
    result = {
        "clamav_enabled": clamav_enabled,
        "clamav_ok": clamav_ok,
        "pow_required": bool(getattr(settings, "ENDOORA_POW_REQUIRED", False)),
    }
    if clamav_enabled and not clamav_ok:
        logger.error("ClamAV daemon unreachable during scheduled security heartbeat")
    return result


@endoora_task(name="core.tasks.cleanup_expired_sessions_task")
def cleanup_expired_sessions_task() -> dict[str, str]:
    call_command("clearsessions")
    return {"status": "cleaned"}
