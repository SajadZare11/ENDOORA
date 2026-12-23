from __future__ import annotations

import logging
from typing import Any

from endoora_api.celery import endoora_task

logger = logging.getLogger("endoora.notifications.tasks")


@endoora_task(
    name="notifications.tasks.dispatch_broadcast_batch_task",
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=300,
    max_retries=4,
)
def dispatch_broadcast_batch_task(
    *,
    title: str,
    body: str,
    user_ids: list[str],
    category: str = "SYSTEM",
    batch_size: int = 200,
) -> dict[str, Any]:
    """Create broadcast notification records in bounded chunks to avoid DB lock spikes."""
    from django.contrib.auth import get_user_model
    from notifications.models import Notification

    User = get_user_model()
    valid_ids = list(User.objects.filter(id__in=user_ids, is_active=True).values_list("id", flat=True))
    normalized_category = category.upper()
    if normalized_category not in set(Notification.Category.values):
        normalized_category = Notification.Category.SYSTEM
    created_total = 0
    chunk = max(1, min(int(batch_size), 500))

    for idx in range(0, len(valid_ids), chunk):
        slice_ids = valid_ids[idx : idx + chunk]
        objs = [
            Notification(
                recipient_id=uid,
                title=title[:255],
                message=body[:2000],
                category=normalized_category,
            )
            for uid in slice_ids
        ]
        Notification.objects.bulk_create(objs, ignore_conflicts=True)
        created_total += len(objs)

    logger.info("Dispatched broadcast batch category=%s count=%d", normalized_category, created_total)
    return {"status": "dispatched", "created": created_total, "requested": len(user_ids)}
