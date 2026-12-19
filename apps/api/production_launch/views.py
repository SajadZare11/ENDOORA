from __future__ import annotations

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from admin_dashboard.permissions import IsOperationsAdmin
from .models import GoldenFlowVerificationLog, ProductionLaunchSignoff
from .serializers import (
    GoldenFlowVerificationLogSerializer,
    ProductionLaunchSignoffSerializer,
    ProductionSignoffCreateSerializer,
)
from .services.golden_flow_runner import GoldenFlowVerificationRunner
from .services.launch_gate_checklist import LaunchGateChecklistEvaluator


class LaunchView(APIView):
    permission_classes = [IsOperationsAdmin]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response["Cache-Control"] = "private, no-store"
        return response


class LaunchStatusView(LaunchView):
    """Returns the comprehensive 10-Point Master Launch Readiness Matrix and status."""

    def get(self, request):
        scorecard = LaunchGateChecklistEvaluator.evaluate_readiness()
        return Response(scorecard, status=status.HTTP_200_OK)


class GoldenFlowRehearsalView(LaunchView):
    """Record service diagnostics only."""

    def post(self, request):
        result = GoldenFlowVerificationRunner.run_rehearsal(operator=request.user)
        return Response(result, status=status.HTTP_201_CREATED)


class ProductionSignoffView(LaunchView):
    """Retrieves or executes the formal production launch authorization sign-off."""

    def get(self, request):
        current = LaunchGateChecklistEvaluator.evaluate_readiness()["latest_signoff"]
        latest = ProductionLaunchSignoff.objects.filter(pk=current["id"]).first() if current else None
        if not latest:
            return Response({"detail": "هیچ امضای تاییدیه‌ای هنوز ثبت نشده است."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ProductionLaunchSignoffSerializer(latest).data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = ProductionSignoffCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        scorecard = LaunchGateChecklistEvaluator.evaluate_readiness()
        confirmation_hash = scorecard.get("confirmation_hash", "")
        if (not scorecard["release_eligible"] or not confirmation_hash
                or serializer.validated_data.get("confirmation_hash") != confirmation_hash):
            return Response({"detail": "Launch evidence is incomplete."}, status=status.HTTP_409_CONFLICT)

        signoff = ProductionLaunchSignoff.objects.create(
            authorized_by=request.user if request.user.is_authenticated else None,
            engineer_name=serializer.validated_data["engineer_name"],
            role=serializer.validated_data.get("role", "Principal Launch Architect"),
            checklist_version="candidate-v2",
            status=ProductionLaunchSignoff.Status.CONDITIONAL,
            verification_score=scorecard["score"],
            confirmation_hash=confirmation_hash,
            notes=serializer.validated_data.get("notes", ""),
        )

        return Response(ProductionLaunchSignoffSerializer(signoff).data, status=status.HTTP_201_CREATED)


class GoldenFlowHistoryView(LaunchView):
    """Returns historical Golden Flow rehearsal audit logs."""

    def get(self, request):
        logs = GoldenFlowVerificationLog.objects.order_by("-rehearsed_at")[:20]
        return Response(GoldenFlowVerificationLogSerializer(logs, many=True).data, status=status.HTTP_200_OK)
