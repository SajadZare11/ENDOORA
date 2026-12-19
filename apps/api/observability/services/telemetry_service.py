from __future__ import annotations

from math import ceil
import uuid
from datetime import datetime, timedelta
from typing import Any
from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from core.views import _database_ok, _redis_ok
from ..models import DistributedTraceRecord, IncidentAlert
from ..middleware import STRUCTURED_LOG_BUFFER


def process_sample(now: datetime) -> dict[str, Any]:
    """The ring buffer is local to one process. It cannot establish uptime or server capacity."""
    cutoff = now - timedelta(minutes=5)
    records = [row for row in list(STRUCTURED_LOG_BUFFER)
               if cutoff <= datetime.fromisoformat(row["timestamp"]) <= now]
    durations = sorted(row["duration_ms"] for row in records)
    count = len(durations)

    def percentile(fraction):
        return durations[ceil(fraction * count) - 1] if count else None

    return {
        "scope": "process", "sample_count": count,
        "last_request_at": max((row["timestamp"] for row in records), default=None),
        "p50_latency_ms": percentile(.50), "p95_latency_ms": percentile(.95), "p99_latency_ms": percentile(.99),
        "error_rate_percentage": round(100 * sum(r["status_code"] >= 500 for r in records) / count, 2)
        if count else None,
        "uptime_percentage": None, "requests_per_second": None,
    }


def get_observability_overview() -> dict[str, Any]:
    # Earlier versions inserted these two exact examples on first read. Preserve the rows
    # for audit but do not count them as real incidents.
    incidents = IncidentAlert.objects.exclude(
        Q(title="Database Connection Pool Normalization",
          details="PgBouncer active pool returned to steady state at 18/100 connections.") |
        Q(title="Occasional External AI Model Latency Spike",
          details="Provider mistralai/mistral-7b-instruct response latency reached 480ms (circuit breaker intact).")
    )
    active_alerts = list(incidents.filter(status=IncidentAlert.Status.ACTIVE)[:5])
    resolved_alerts = list(incidents.filter(status=IncidentAlert.Status.RESOLVED)[:3])
    now = timezone.now()
    sample = process_sample(now)
    db_ready, redis_ready = _database_ok(), _redis_ok()
    review = active_alerts or sample["error_rate_percentage"] or not db_ready or not redis_ready

    def serialize_alert(a: IncidentAlert) -> dict[str, Any]:
        return {
            "id": str(a.id),
            "title": a.title,
            "title_fa": a.title_fa,
            "severity": a.severity,
            "component": a.component,
            "status": a.status,
            "details": a.details,
            "threshold_breach": a.threshold_breach,
            "triggered_at": a.triggered_at.isoformat(),
            "acknowledged_at": a.acknowledged_at.isoformat() if a.acknowledged_at else None,
            "resolved_at": a.resolved_at.isoformat() if a.resolved_at else None,
        }

    return {
        "status": "REVIEW_REQUIRED" if review else "UNVERIFIED",
        "service_name": "endoora-api",
        "environment": settings.ENDOORA_ENV,
        "evaluated_at": now.isoformat(),
        "apm_metrics": sample,
        "database_pool": {"status": "ok" if db_ready else "error"},
        "redis_cache": {"status": "ok" if redis_ready else "error"},
        "worker_queues": {"status": "unavailable"},
        "alerts_summary": {
            "active_count": incidents.filter(status=IncidentAlert.Status.ACTIVE).count(),
            "acknowledged_count": incidents.filter(status=IncidentAlert.Status.ACKNOWLEDGED).count(),
            "resolved_count": incidents.filter(status=IncidentAlert.Status.RESOLVED).count(),
            "active_items": [serialize_alert(a) for a in active_alerts],
            "recent_resolved": [serialize_alert(a) for a in resolved_alerts],
        },
    }


def get_recent_traces(limit: int = 20) -> list[dict[str, Any]]:
    # Hide the complete legacy sample trees, including their child spans.
    examples = DistributedTraceRecord.objects.filter(
        Q(operation_name="HTTP GET /api/dashboard/home/", duration_ms=64.2,
          metadata={"user_role": "learner", "client_ip": "5.218.42.19"}) |
        Q(operation_name="HTTP POST /api/writing-mentor/evaluate/", duration_ms=385.0,
          metadata={"task_type": "ielts_task2", "words": 284}) |
        Q(operation_name="HTTP GET /api/taxonomy/skills/", duration_ms=28.4,
          metadata={"cache_control": "public, max-age=3600"}),
        service_name="web-gateway", parent_span_id=None,
    ).order_by().values("trace_id")
    spans = list(DistributedTraceRecord.objects.exclude(trace_id__in=examples)[:limit * 3])

    # Group spans by trace_id to construct hierarchical waterfall trees
    traces_map: dict[str, list[dict[str, Any]]] = {}
    for s in spans:
        span_dict = {
            "id": str(s.id),
            "trace_id": s.trace_id,
            "span_id": s.span_id,
            "parent_span_id": s.parent_span_id,
            "service_name": s.service_name,
            "operation_name": s.operation_name,
            "duration_ms": s.duration_ms,
            "status": s.status,
            "http_method": s.http_method,
            "http_status": s.http_status,
            "metadata": s.metadata,
            "created_at": s.created_at.isoformat(),
        }
        traces_map.setdefault(s.trace_id, []).append(span_dict)

    result_traces = []
    for tid, span_list in list(traces_map.items())[:limit]:
        # Find root span (parent_span_id is None)
        root = next((sp for sp in span_list if not sp["parent_span_id"]), span_list[0])
        total_duration = root["duration_ms"]
        result_traces.append({
            "trace_id": tid,
            "root_service": root["service_name"],
            "root_operation": root["operation_name"],
            "total_duration_ms": total_duration,
            "http_status": root["http_status"],
            "status": root["status"],
            "span_count": len(span_list),
            "timestamp": root["created_at"],
            "spans": span_list,
        })

    return result_traces


def get_structured_logs(limit: int = 50, level: str | None = None, search: str | None = None) -> list[dict[str, Any]]:
    logs = list(STRUCTURED_LOG_BUFFER)

    # Filter
    filtered = logs
    if level and level != "ALL":
        filtered = [l for l in filtered if l.get("level") == level]
    if search:
        s_lower = search.lower()
        filtered = [
            l for l in filtered
            if s_lower in str(l.get("path", "")).lower()
            or s_lower in str(l.get("trace_id", "")).lower()
            or s_lower in str(l.get("client_ip", "")).lower()
        ]

    return filtered[:limit]


@transaction.atomic
def acknowledge_alert(alert_id: str, user: Any) -> dict[str, Any]:
    try:
        alert = IncidentAlert.objects.select_for_update().get(id=alert_id)
    except (IncidentAlert.DoesNotExist, ValueError):
        return {"success": False, "error": "هشدار مورد نظر یافت نشد."}

    if alert.status == IncidentAlert.Status.RESOLVED:
        return {"success": False, "error": "این هشدار قبلاً برطرف شده است."}
    if alert.status == IncidentAlert.Status.ACKNOWLEDGED:
        return {
            "success": True, "alert_id": str(alert.id), "status": alert.status,
            "acknowledged_at": alert.acknowledged_at.isoformat() if alert.acknowledged_at else None,
        }
    alert.status = IncidentAlert.Status.ACKNOWLEDGED
    alert.acknowledged_at = timezone.now()
    if user and getattr(user, "is_authenticated", False):
        alert.acknowledged_by = user
    alert.save()

    return {
        "success": True,
        "alert_id": str(alert.id),
        "status": alert.status,
        "acknowledged_at": alert.acknowledged_at.isoformat(),
    }


def simulate_latency_drill(duration_spike_ms: float = 480.0) -> dict[str, Any]:
    t = uuid.uuid4().hex[:16]
    s = uuid.uuid4().hex[:12]
    DistributedTraceRecord.objects.create(
        trace_id=t,
        span_id=s,
        parent_span_id=None,
        service_name="web-gateway",
        operation_name="SIMULATED LATENCY PROBE /api/drills/probe/",
        duration_ms=duration_spike_ms,
        status="WARNING",
        http_method="POST",
        http_status=200,
        metadata={"drill": True, "target": "monitoring-alerting-pipeline"},
    )

    alert = IncidentAlert.objects.create(
        title="Simulated Latency Threshold Exceeded",
        title_fa="مانور آزمایشی تاخیر فراتر از آستانه هشدار",
        severity=IncidentAlert.Severity.MEDIUM,
        component=IncidentAlert.Component.API,
        status=IncidentAlert.Status.ACTIVE,
        details=f"Operator drill only. Simulated response time {duration_spike_ms} ms.",
        threshold_breach="Simulation only",
    )

    return {
        "success": True,
        "drill_trace_id": t,
        "simulated_duration_ms": duration_spike_ms,
        "generated_alert_id": str(alert.id),
        "message": "مانور شبیه‌سازی تاخیر با موفقیت ثبت شد و هشدار ایجاد گردید.",
    }
