from __future__ import annotations

from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from audit.models import AuditEvent

from .media_drm_service import (
    get_media_drm_overview,
    launch_live_sync_job,
    run_dry_run_sync_job,
    run_streaming_health_probe,
    serialize_drm_policy,
    sign_stream_url,
    update_drm_policy,
)
from .models import AdminSecurityConfig, MediaDrmPolicy
from .permissions import IsOperationsAdmin
from .views_godmode import _require_configured_pin


def _audit(
    request,
    *,
    action: str,
    target_model: str,
    target_pk: str,
    before_summary: dict | None = None,
    after_summary: dict | None = None,
    reason: str = "",
) -> None:
    AuditEvent.objects.create(
        actor=request.user if getattr(request.user, "is_authenticated", False) else None,
        action=action,
        target_app="admin_dashboard",
        target_model=target_model,
        target_pk=str(target_pk)[:160],
        before_summary=before_summary or {},
        after_summary=after_summary or {},
        reason=(reason or "")[:500],
        request_method=request.method,
        request_path=request.path[:500],
        environment=getattr(settings, "ENVIRONMENT", "development"),
    )


class AdminMediaDrmOverviewView(APIView):
    """
    GET /api/admin/media-drm/overview/
    Returns S3 configuration status, allowlisted presets inventory, sync jobs history, and DRM policy.
    """
    permission_classes = [IsOperationsAdmin]

    def get(self, request):
        data = get_media_drm_overview()
        return Response({"success": True, "data": data}, status=status.HTTP_200_OK)


class AdminMediaSyncDryRunView(APIView):
    """
    POST /api/admin/media-drm/sync/dry-run/
    Performs a read-only diff scan on an allowlisted media preset and logs a dry-run MediaSyncJob.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request):
        preset = str(request.data.get("preset") or "").strip()
        acl = request.data.get("acl")
        custom_prefix = request.data.get("prefix")

        if not preset:
            return Response({"success": False, "error": "انتخاب پریست رسانه الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            job, scan = run_dry_run_sync_job(
                preset_key=preset,
                actor=request.user,
                acl=acl,
                custom_prefix=custom_prefix,
            )
        except ValueError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        _audit(
            request,
            action=AuditEvent.Action.CREATE,
            target_model="MediaSyncJob",
            target_pk=str(job.id),
            after_summary={"preset": preset, "dry_run": True, "total_files": job.total_files, "total_bytes": job.total_bytes},
            reason=f"اسکن آزمایشی (Dry-Run) همگام‌سازی S3 برای {preset}",
        )
        return Response(
            {
                "success": True,
                "data": {
                    "job_id": str(job.id),
                    "status": job.status,
                    "scan": scan,
                    "log_lines": job.log_lines,
                },
            },
            status=status.HTTP_200_OK,
        )


class AdminMediaSyncExecuteView(APIView):
    """
    POST /api/admin/media-drm/sync/execute/
    PIN-gated live S3 upload job executing scripts/sync-media-to-s3.mjs on an allowlisted preset.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request):
        pin = request.data.get("pin") or request.headers.get("X-Admin-Pin")
        pin_error = _require_configured_pin(AdminSecurityConfig.get_instance(), pin)
        if pin_error is not None:
            return pin_error

        preset = str(request.data.get("preset") or "").strip()
        acl = request.data.get("acl")
        custom_prefix = request.data.get("prefix")

        if not preset:
            return Response({"success": False, "error": "انتخاب پریست رسانه الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            job = launch_live_sync_job(
                preset_key=preset,
                actor=request.user,
                acl=acl,
                custom_prefix=custom_prefix,
            )
        except ValueError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        _audit(
            request,
            action=AuditEvent.Action.CREATE,
            target_model="MediaSyncJob",
            target_pk=str(job.id),
            after_summary={
                "preset": preset,
                "dry_run": False,
                "status": job.status,
                "s3_prefix": job.s3_prefix,
                "acl": job.acl,
                "total_files": job.total_files,
            },
            reason=f"اجرای همگام‌سازی زنده S3 برای {preset}",
        )
        return Response(
            {
                "success": True,
                "data": {
                    "job_id": str(job.id),
                    "status": job.status,
                    "total_files": job.total_files,
                    "error_message": job.error_message,
                    "log_lines": job.log_lines,
                },
            },
            status=status.HTTP_202_ACCEPTED if job.status in ("queued", "running") else status.HTTP_200_OK,
        )


class AdminMediaHealthProbeView(APIView):
    """
    POST /api/admin/media-drm/health-probe/
    Runs a live multi-tier streaming health probe across S3/CDN, Nginx X-Accel, and local Range 206 storage.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request):
        result = run_streaming_health_probe()
        return Response({"success": True, "data": result}, status=status.HTTP_200_OK)


class AdminMediaDrmPolicyView(APIView):
    """
    GET / POST /api/admin/media-drm/policy/
    Reads or updates the singleton Anti-Piracy DRM & Dynamic Learner Watermark policy.
    Toggling drm_kill_switch or signed_urls_required requires Master Admin PIN.
    """
    permission_classes = [IsOperationsAdmin]

    def get(self, request):
        policy = MediaDrmPolicy.get_instance()
        return Response({"success": True, "data": serialize_drm_policy(policy)}, status=status.HTTP_200_OK)

    def post(self, request):
        current = MediaDrmPolicy.get_instance()
        changing_kill_switch = (
            "drm_kill_switch" in request.data
            and bool(request.data.get("drm_kill_switch")) != bool(current.drm_kill_switch)
        )
        changing_signed_urls = (
            "signed_urls_required" in request.data
            and bool(request.data.get("signed_urls_required")) != bool(current.signed_urls_required)
        )
        if changing_kill_switch or changing_signed_urls:
            pin = request.data.get("pin") or request.headers.get("X-Admin-Pin")
            pin_error = _require_configured_pin(AdminSecurityConfig.get_instance(), pin)
            if pin_error is not None:
                return pin_error

        try:
            updated, before = update_drm_policy(request.data, actor=request.user)
        except ValueError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        after = serialize_drm_policy(updated)
        _audit(
            request,
            action=AuditEvent.Action.UPDATE,
            target_model="MediaDrmPolicy",
            target_pk="1",
            before_summary=before,
            after_summary=after,
            reason=str(request.data.get("reason") or "به‌روزرسانی سیاست ضدسرقت DRM و واترمارک پویا"),
        )
        return Response({"success": True, "data": after}, status=status.HTTP_200_OK)


class PublicMediaDrmPolicyView(APIView):
    """
    GET /api/admin/media-drm/policy/public/
    Lightweight read-only DRM policy consumed by VideoLessonPlayer, BookReader, and /api/videos/stream.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        policy = MediaDrmPolicy.get_instance()
        return Response({"success": True, "data": serialize_drm_policy(policy, public_only=True)}, status=status.HTTP_200_OK)


class AdminMediaSignUrlView(APIView):
    """
    POST /api/admin/media-drm/sign-url/
    Mints a short-lived HMAC-SHA256 signed /api/videos/stream playback URL for an authenticated user.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        series = str(request.data.get("series") or "speakout").strip()
        level = str(request.data.get("level") or "").strip()
        file_name = str(request.data.get("file") or "").strip()
        ttl_seconds = request.data.get("ttl_seconds")

        if not level or not file_name:
            return Response(
                {"success": False, "error": "فیلدهای level و file الزامی هستند."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        signed = sign_stream_url(
            series=series,
            level=level,
            file_name=file_name,
            user_id=str(request.user.id),
            ttl_seconds=int(ttl_seconds) if ttl_seconds else None,
        )
        return Response({"success": True, "data": signed}, status=status.HTTP_200_OK)
