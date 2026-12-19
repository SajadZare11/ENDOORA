from __future__ import annotations
import json
from django.conf import settings
from django.utils import timezone
from accounts.services import policy_versions_approved
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, BasePermission
from rest_framework import status
from django.shortcuts import get_object_or_404

from data_protection.models import PrivacyConsentPreference, DataPurgeLog
from data_protection.serializers import PrivacyConsentPreferenceSerializer, DataPurgeLogSerializer
from data_protection.services.export_service import compile_full_user_data_export, process_data_export_request
from data_protection.services.retention_service import run_retention_purge
from profiles.models import DataExportRequest
from accounts.models import AccountDeletionRequest


class PrivacyAdmin(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and user.is_active and (
            user.is_superuser or (user.is_staff and user.role == "administrator")
        )


class PrivateView(APIView):
    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response["Cache-Control"] = "private, no-store"
        return response


class PrivacyPreferencesView(PrivateView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        prefs, _ = PrivacyConsentPreference.objects.get_or_create(
            user=request.user, defaults={"policy_version": settings.ENDOORA_PRIVACY_VERSION},
        )
        serializer = PrivacyConsentPreferenceSerializer(prefs)
        return Response(serializer.data)

    def post(self, request):
        return self.put(request)
        
    def put(self, request):
        prefs, _ = PrivacyConsentPreference.objects.get_or_create(user=request.user)
        serializer = PrivacyConsentPreferenceSerializer(prefs, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(
                policy_version=settings.ENDOORA_PRIVACY_VERSION,
                client_ip=request.META.get("REMOTE_ADDR", ""),
                user_agent=request.META.get("HTTP_USER_AGENT", "")[:255]
            )
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PrivacyPolicyManifestView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            "active_policy_version": settings.ENDOORA_PRIVACY_VERSION if policy_versions_approved() else None,
            "configured_privacy_version": settings.ENDOORA_PRIVACY_VERSION,
            "configured_terms_version": settings.ENDOORA_TERMS_VERSION,
            "retention_schedules": {
                "voice_recordings": "immediate/7_days/30_days/keep",
                "deletion_grace_period": f"{settings.ENDOORA_ACCOUNT_DELETE_DELAY_DAYS}_days",
                "financial_records": "pending_review",
                "stale_otps": "30_days_or_7_days_after_use",
                "export_links": "48_hours",
            },
        })


class DataExportTriggerView(PrivateView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Create or fetch pending DataExportRequest
        export_request, created = DataExportRequest.objects.get_or_create(
            user=request.user,
            status=DataExportRequest.Status.PENDING
        )
        
        # immediately execute process_data_export_request
        payload = process_data_export_request(export_request)
        
        return Response({
            "export_id": str(export_request.id),
            "status": "completed",
            "checksum": payload.get("integrity_checksum_sha256")
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class DataExportDownloadView(PrivateView):
    permission_classes = [IsAuthenticated]

    def get(self, request, export_id):
        export_request = get_object_or_404(DataExportRequest, id=export_id, user=request.user)
        if export_request.status != DataExportRequest.Status.COMPLETED:
            return Response({"error": "Export is not completed yet."}, status=status.HTTP_400_BAD_REQUEST)

        # Enforce 48-hour temporary link expiry (F24)
        from datetime import timedelta
        if not export_request.completed_at or timezone.now() >= export_request.completed_at + timedelta(hours=48):
            return Response(
                {"error": "لینک دانلود منقضی شده است. لطفاً مجدداً درخواست استخراج ارسال کنید.", "code": "EXPORT_EXPIRED"},
                status=status.HTTP_410_GONE,
            )

        payload = compile_full_user_data_export(request.user)
        
        response = HttpResponse(
            json.dumps(payload, indent=2),
            content_type="application/json"
        )
        response["Content-Disposition"] = f'attachment; filename="endoora_export_{request.user.id}.json"'
        return response


class AdminPrivacyTelemetryView(PrivateView):
    permission_classes = [PrivacyAdmin]

    def get(self, request):
        deletion_pending = AccountDeletionRequest.objects.filter(status=AccountDeletionRequest.Status.PENDING).count()
        deletion_completed = AccountDeletionRequest.objects.filter(status=AccountDeletionRequest.Status.COMPLETED).count()
        deletion_cancelled = AccountDeletionRequest.objects.filter(status=AccountDeletionRequest.Status.CANCELLED).count()
        
        export_total = DataExportRequest.objects.count()
        export_completed = DataExportRequest.objects.filter(status=DataExportRequest.Status.COMPLETED).count()
        
        recent_logs = DataPurgeLog.objects.all()[:10]
        
        data = {
            "deletion_stats": {
                "pending": deletion_pending,
                "completed": deletion_completed,
                "cancelled": deletion_cancelled
            },
            "export_stats": {
                "total_requests": export_total,
                "completed_count": export_completed
            },
            "retention_schedules": [
                {"category": "Voice Recordings", "period": "Immediate, 7 days, 30 days or keep"},
                {"category": "Account Deletion Grace", "period": f"{settings.ENDOORA_ACCOUNT_DELETE_DELAY_DAYS} days"},
                {"category": "Financial Ledgers", "period": "Pending review"},
                {"category": "Stale OTPs", "period": "30 days or 7 days after use"},
                {"category": "Export Links", "period": "48 Hours"},
            ],
            "recent_purge_logs": DataPurgeLogSerializer(recent_logs, many=True).data,
            "compliance_scorecard": {}
        }
        
        return Response(data)


class AdminTriggerPurgeView(PrivateView):
    permission_classes = [PrivacyAdmin]

    def post(self, request):
        dry_run = request.data.get("dry_run") if isinstance(request.data, dict) else None
        if not isinstance(dry_run, bool):
            return Response({"dry_run": "Provide an explicit JSON boolean."}, status=400)
        result = run_retention_purge(dry_run=dry_run, operator=request.user, trigger="manual_operator")
        return Response(result)
