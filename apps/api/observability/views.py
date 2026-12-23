from __future__ import annotations

import hmac
import ipaddress

from django.conf import settings
from django.http import HttpResponse
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from admin_dashboard.permissions import IsOperationsAdmin
from .metrics import render_prometheus_metrics
from .services import telemetry_service


class ObservabilityOverviewView(APIView):
    permission_classes = [IsOperationsAdmin]

    def get(self, request: Request) -> Response:
        overview = telemetry_service.get_observability_overview()
        return Response(overview)


class DistributedTraceListView(APIView):
    permission_classes = [IsOperationsAdmin]

    def get(self, request: Request) -> Response:
        limit = int(request.query_params.get("limit", 20))
        traces = telemetry_service.get_recent_traces(limit=limit)
        return Response({"traces": traces, "count": len(traces)})


class StructuredLogListView(APIView):
    permission_classes = [IsOperationsAdmin]

    def get(self, request: Request) -> Response:
        limit = int(request.query_params.get("limit", 50))
        level = request.query_params.get("level")
        search = request.query_params.get("search")
        logs = telemetry_service.get_structured_logs(limit=limit, level=level, search=search)
        return Response({"logs": logs, "count": len(logs)})


class IncidentAlertAcknowledgeView(APIView):
    permission_classes = [IsOperationsAdmin]

    def post(self, request: Request, pk: str) -> Response:
        result = telemetry_service.acknowledge_alert(alert_id=pk, user=request.user)
        if not result.get("success"):
            return Response(result, status=status.HTTP_404_NOT_FOUND)
        return Response(result)


class SimulateLatencyDrillView(APIView):
    permission_classes = [IsOperationsAdmin]

    def post(self, request: Request) -> Response:
        duration = float(request.data.get("duration_ms", 480.0))
        result = telemetry_service.simulate_latency_drill(duration_spike_ms=duration)
        return Response(result)


def _is_internal_scraper(request: Request) -> bool:
    remote_addr = (request.META.get("REMOTE_ADDR") or "").strip()
    try:
        ip_obj = ipaddress.ip_address(remote_addr)
        return ip_obj.is_loopback or ip_obj.is_private
    except ValueError:
        return False


class PrometheusMetricsView(APIView):
    """Internal-only Prometheus / OpenMetrics scrape endpoint."""

    permission_classes = [AllowAny]

    def get(self, request: Request) -> HttpResponse:
        expected_token = (getattr(settings, "ENDOORA_METRICS_SCRAPE_TOKEN", "") or "").strip()
        auth_header = (request.META.get("HTTP_AUTHORIZATION") or "").strip()

        authorized = False
        if expected_token and auth_header.startswith("Bearer "):
            supplied = auth_header[7:].strip()
            if hmac.compare_digest(supplied, expected_token):
                authorized = True
        elif request.user and request.user.is_authenticated and (
            getattr(request.user, "role", "") == "administrator" or request.user.is_staff
        ):
            authorized = True
        elif not expected_token and _is_internal_scraper(request) and not request.META.get("HTTP_X_FORWARDED_FOR"):
            authorized = True

        if not authorized:
            return Response({"detail": "Metrics access forbidden."}, status=status.HTTP_403_FORBIDDEN)

        body = render_prometheus_metrics()
        return HttpResponse(body, content_type="text/plain; version=0.0.4; charset=utf-8")
