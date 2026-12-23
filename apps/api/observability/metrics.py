from __future__ import annotations

import collections
import threading
from typing import Any

from django.conf import settings
from django.core.cache import cache
from django.db import connection

_LOCK = threading.Lock()
_LATENCY_BUCKETS = (0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0)

_HTTP_REQUESTS: collections.Counter[tuple[str, str, str]] = collections.Counter()
_HTTP_LATENCY_BUCKETS: dict[str, list[int]] = {}
_HTTP_LATENCY_SUM: collections.defaultdict[str, float] = collections.defaultdict(float)
_HTTP_LATENCY_COUNT: collections.Counter[str] = collections.Counter()
_IN_FLIGHT = 0

_POW_OUTCOMES: collections.Counter[str] = collections.Counter()
_UPLOAD_SCANS: collections.Counter[str] = collections.Counter()
_RATE_LIMIT_BLOCKS = 0


def classify_route(path: str) -> str:
    if path.startswith("/api/auth/"):
        return "auth"
    if path.startswith("/api/waitlist/"):
        return "waitlist"
    if path.startswith("/api/online-exams/"):
        return "online_exams"
    if path.startswith("/api/ielts/"):
        return "ielts"
    if path.startswith("/api/courses/"):
        return "courses"
    if path.startswith("/api/speech/") or path.startswith("/api/voice/"):
        return "speech"
    if path.startswith("/api/marketplace/"):
        return "marketplace"
    if path.startswith("/api/security/"):
        return "security"
    if path.startswith("/api/observability/"):
        return "observability"
    if path.startswith("/api/health"):
        return "health"
    if path.startswith("/admin/"):
        return "admin"
    if path.startswith("/api/"):
        return "api_other"
    return "other"


def inc_in_flight() -> None:
    global _IN_FLIGHT
    with _LOCK:
        _IN_FLIGHT += 1


def dec_in_flight() -> None:
    global _IN_FLIGHT
    with _LOCK:
        _IN_FLIGHT = max(0, _IN_FLIGHT - 1)


def record_http_request(method: str, path: str, status_code: int, duration_seconds: float) -> None:
    route_group = classify_route(path)
    status_class = f"{int(status_code) // 100}xx"
    safe_method = method.upper() if method.upper() in {"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"} else "OTHER"

    with _LOCK:
        _HTTP_REQUESTS[(safe_method, route_group, status_class)] += 1
        buckets = _HTTP_LATENCY_BUCKETS.setdefault(route_group, [0] * (len(_LATENCY_BUCKETS) + 1))
        for idx, upper in enumerate(_LATENCY_BUCKETS):
            if duration_seconds <= upper:
                buckets[idx] += 1
        buckets[-1] += 1  # +Inf
        _HTTP_LATENCY_SUM[route_group] += max(0.0, duration_seconds)
        _HTTP_LATENCY_COUNT[route_group] += 1


def record_pow_outcome(outcome: str) -> None:
    with _LOCK:
        _POW_OUTCOMES[outcome] += 1


def record_upload_scan(outcome: str) -> None:
    with _LOCK:
        _UPLOAD_SCANS[outcome] += 1


def record_rate_limit_block() -> None:
    global _RATE_LIMIT_BLOCKS
    with _LOCK:
        _RATE_LIMIT_BLOCKS += 1


def _probe_db_up() -> int:
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return 1
    except Exception:
        return 0


def _probe_redis_up() -> int:
    try:
        cache.set("endoora:metrics:ping", "1", timeout=30)
        return 1 if cache.get("endoora:metrics:ping") == "1" else 0
    except Exception:
        return 0


def _probe_celery_queues() -> dict[str, int]:
    queues = ("default", "emails", "notifications", "exports", "security")
    depths: dict[str, int] = {}
    broker_url = getattr(settings, "CELERY_BROKER_URL", "")
    if not broker_url.startswith("redis://"):
        return depths
    try:
        import redis
        client = redis.Redis.from_url(broker_url, socket_connect_timeout=1, socket_timeout=1)
        for q in queues:
            depths[q] = int(client.llen(q))
    except Exception:
        pass
    return depths


def render_prometheus_metrics() -> str:
    """Render Prometheus / OpenMetrics 0.0.4 text format without external dependencies."""
    lines: list[str] = []

    with _LOCK:
        req_snapshot = dict(_HTTP_REQUESTS)
        bucket_snapshot = {k: list(v) for k, v in _HTTP_LATENCY_BUCKETS.items()}
        sum_snapshot = dict(_HTTP_LATENCY_SUM)
        count_snapshot = dict(_HTTP_LATENCY_COUNT)
        in_flight = _IN_FLIGHT
        pow_snapshot = dict(_POW_OUTCOMES)
        upload_snapshot = dict(_UPLOAD_SCANS)
        rl_blocks = _RATE_LIMIT_BLOCKS

    lines.append("# HELP endoora_http_requests_total Total HTTP requests handled by Django API.")
    lines.append("# TYPE endoora_http_requests_total counter")
    for (method, route_group, status_class), count in sorted(req_snapshot.items()):
        lines.append(
            f'endoora_http_requests_total{{method="{method}",route_group="{route_group}",status_class="{status_class}"}} {count}'
        )

    lines.append("# HELP endoora_http_in_flight_requests Currently executing Django HTTP requests.")
    lines.append("# TYPE endoora_http_in_flight_requests gauge")
    lines.append(f"endoora_http_in_flight_requests {in_flight}")

    lines.append("# HELP endoora_http_request_duration_seconds HTTP request duration histogram.")
    lines.append("# TYPE endoora_http_request_duration_seconds histogram")
    for route_group, buckets in sorted(bucket_snapshot.items()):
        for idx, upper in enumerate(_LATENCY_BUCKETS):
            lines.append(
                f'endoora_http_request_duration_seconds_bucket{{route_group="{route_group}",le="{upper}"}} {buckets[idx]}'
            )
        lines.append(
            f'endoora_http_request_duration_seconds_bucket{{route_group="{route_group}",le="+Inf"}} {buckets[-1]}'
        )
        lines.append(
            f'endoora_http_request_duration_seconds_sum{{route_group="{route_group}"}} {sum_snapshot[route_group]:.6f}'
        )
        lines.append(
            f'endoora_http_request_duration_seconds_count{{route_group="{route_group}"}} {count_snapshot[route_group]}'
        )

    lines.append("# HELP endoora_pow_verifications_total ALTCHA Proof-of-Work verification outcomes.")
    lines.append("# TYPE endoora_pow_verifications_total counter")
    for outcome, count in sorted(pow_snapshot.items()):
        lines.append(f'endoora_pow_verifications_total{{outcome="{outcome}"}} {count}')

    lines.append("# HELP endoora_upload_scans_total File upload security & ClamAV scan outcomes.")
    lines.append("# TYPE endoora_upload_scans_total counter")
    for outcome, count in sorted(upload_snapshot.items()):
        lines.append(f'endoora_upload_scans_total{{outcome="{outcome}"}} {count}')

    lines.append("# HELP endoora_rate_limit_blocks_total App-layer IP rate-limit 429 blocks.")
    lines.append("# TYPE endoora_rate_limit_blocks_total counter")
    lines.append(f"endoora_rate_limit_blocks_total {rl_blocks}")

    lines.append("# HELP endoora_db_up Database connectivity health gauge (1=up, 0=down).")
    lines.append("# TYPE endoora_db_up gauge")
    lines.append(f"endoora_db_up {_probe_db_up()}")

    if "replica" in getattr(settings, "DATABASES", {}):
        from core.db_router import probe_replica_health
        lines.append("# HELP endoora_db_replica_up Read replica connectivity health gauge (1=up, 0=down).")
        lines.append("# TYPE endoora_db_replica_up gauge")
        lines.append(f"endoora_db_replica_up {1 if probe_replica_health() else 0}")

    lines.append("# HELP endoora_redis_up Redis cache connectivity health gauge (1=up, 0=down).")
    lines.append("# TYPE endoora_redis_up gauge")
    lines.append(f"endoora_redis_up {_probe_redis_up()}")

    if getattr(settings, "ENDOORA_CLAMAV_ENABLED", False):
        from security.malware import ping_clamd
        lines.append("# HELP endoora_clamav_up ClamAV daemon health gauge (1=up, 0=down).")
        lines.append("# TYPE endoora_clamav_up gauge")
        lines.append(f"endoora_clamav_up {1 if ping_clamd() else 0}")

    queue_depths = _probe_celery_queues()
    if queue_depths:
        lines.append("# HELP endoora_celery_queue_depth Pending messages in Celery Redis queues.")
        lines.append("# TYPE endoora_celery_queue_depth gauge")
        for queue_name, depth in sorted(queue_depths.items()):
            lines.append(f'endoora_celery_queue_depth{{queue="{queue_name}"}} {depth}')

    return "\n".join(lines) + "\n"
