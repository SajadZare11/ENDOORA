from __future__ import annotations

from django.conf import settings
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from audit.models import AuditEvent
from live_classes.livekit_admin_service import (
    admin_override_attendance,
    create_session_dispute,
    create_supervisor_token,
    force_close_room,
    kick_room_participant,
    list_live_dispatcher_overview,
    mute_room_participant,
    resolve_session_dispute,
    start_room_recording,
    stop_room_recording,
)
from live_classes.models import LiveClassRecording, LiveSessionDispute

from .models import AdminSecurityConfig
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
        target_app="live_classes",
        target_model=target_model,
        target_pk=str(target_pk)[:160],
        before_summary=before_summary or {},
        after_summary=after_summary or {},
        reason=(reason or "")[:500],
        request_method=request.method,
        request_path=request.path[:500],
        environment=getattr(settings, "ENVIRONMENT", "development"),
    )


class AdminLiveDispatcherOverviewView(APIView):
    """
    GET /api/admin/live-dispatcher/overview/
    Returns LiveKit server status, active rooms, recordings, attendance sheets, disputes, and KPIs.
    """
    permission_classes = [IsOperationsAdmin]

    def get(self, request):
        data = list_live_dispatcher_overview()
        return Response({"success": True, "data": data}, status=status.HTTP_200_OK)


class AdminLiveSupervisorTokenView(APIView):
    """
    POST /api/admin/live-dispatcher/rooms/<str:room_name>/supervisor-token/
    Issues a silent observer LiveKit JWT (hidden=true, listen-only) or PIN-gated active takeover token.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request, room_name: str):
        mode = str(request.data.get("mode") or "silent").strip().lower()
        reason = str(request.data.get("reason") or f"Supervisor {mode} join").strip()

        if mode == "takeover":
            pin = request.data.get("pin") or request.headers.get("X-Admin-Pin")
            pin_error = _require_configured_pin(AdminSecurityConfig.get_instance(), pin)
            if pin_error is not None:
                return pin_error

        try:
            token_data = create_supervisor_token(room_name=room_name, user=request.user, mode=mode)
        except ValueError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RuntimeError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        _audit(
            request,
            action=AuditEvent.Action.CREATE,
            target_model="LiveKitSupervisorSession",
            target_pk=room_name,
            after_summary={"mode": mode, "hidden": token_data["hidden"], "identity": token_data["identity"]},
            reason=reason,
        )
        return Response({"success": True, "data": token_data}, status=status.HTTP_200_OK)


class AdminLiveRoomActionView(APIView):
    """
    POST /api/admin/live-dispatcher/rooms/<str:room_name>/action/
    Executes real-time room controls: mute, kick, or PIN-gated force_close.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request, room_name: str):
        action_type = str(request.data.get("action") or "").strip().lower()
        identity = str(request.data.get("identity") or "").strip()
        track_sid = str(request.data.get("track_sid") or "").strip()
        reason = str(request.data.get("reason") or "").strip()

        if action_type == "mute":
            if not identity:
                return Response({"success": False, "error": "شناسه شرکت‌کننده الزامی است."}, status=status.HTTP_400_BAD_REQUEST)
            muted = bool(request.data.get("muted", True))
            res = mute_room_participant(room_name=room_name, identity=identity, track_sid=track_sid, muted=muted)
            _audit(
                request,
                action=AuditEvent.Action.UPDATE,
                target_model="LiveKitRoom",
                target_pk=room_name,
                after_summary={"action": "mute", "identity": identity, "muted": muted},
                reason=reason or f"Admin mute ({muted}) on {identity}",
            )
            return Response({"success": True, "data": res}, status=status.HTTP_200_OK)

        if action_type == "kick":
            if not identity:
                return Response({"success": False, "error": "شناسه شرکت‌کننده الزامی است."}, status=status.HTTP_400_BAD_REQUEST)
            res = kick_room_participant(room_name=room_name, identity=identity)
            _audit(
                request,
                action=AuditEvent.Action.UPDATE,
                target_model="LiveKitRoom",
                target_pk=room_name,
                after_summary={"action": "kick", "identity": identity},
                reason=reason or f"Admin kicked {identity}",
            )
            return Response({"success": True, "data": res}, status=status.HTTP_200_OK)

        if action_type == "force_close":
            pin = request.data.get("pin") or request.headers.get("X-Admin-Pin")
            pin_error = _require_configured_pin(AdminSecurityConfig.get_instance(), pin)
            if pin_error is not None:
                return pin_error

            close_reason = reason or "بستن اضطراری اتاق توسط ناظر ارشد"
            res = force_close_room(room_name=room_name, reason=close_reason, actor=request.user)
            _audit(
                request,
                action=AuditEvent.Action.DELETE,
                target_model="LiveKitRoom",
                target_pk=room_name,
                after_summary={
                    "action": "force_close",
                    "finalized_attendance_count": res["finalized_attendance_count"],
                    "stopped_recordings_count": res["stopped_recordings_count"],
                },
                reason=close_reason,
            )
            return Response({"success": True, "data": res}, status=status.HTTP_200_OK)

        return Response(
            {"success": False, "error": f"عملیات نامعتبر برای اتاق زنده: {action_type}"},
            status=status.HTTP_400_BAD_REQUEST,
        )


class AdminLiveRecordingStartView(APIView):
    """
    POST /api/admin/live-dispatcher/recordings/start/
    Starts LiveKit RoomComposite Egress recording (with graceful local tracking fallback).
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request):
        session_id = str(request.data.get("session_id") or "").strip()
        room_name = str(request.data.get("room_name") or session_id).strip()
        if not room_name:
            return Response({"success": False, "error": "شناسه اتاق یا جلسه الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

        consent_verified = bool(request.data.get("consent_verified", True))
        retention_days = int(request.data.get("retention_days") or 90)
        rec, egress_ok, err = start_room_recording(
            session_id=session_id or room_name,
            room_name=room_name,
            actor=request.user,
            consent_verified=consent_verified,
            retention_days=retention_days,
        )
        _audit(
            request,
            action=AuditEvent.Action.CREATE,
            target_model="LiveClassRecording",
            target_pk=str(rec.id),
            after_summary={"room_name": rec.room_name, "egress_dispatched": egress_ok, "storage_path": rec.storage_path},
            reason=f"شروع ضبط ابری کلاس {rec.room_name}",
        )
        return Response(
            {
                "success": True,
                "data": {
                    "id": str(rec.id),
                    "session_id": rec.session_id,
                    "room_name": rec.room_name,
                    "status": rec.status,
                    "storage_path": rec.storage_path,
                    "egress_dispatched": egress_ok,
                    "egress_note": err,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class AdminLiveRecordingStopView(APIView):
    """
    POST /api/admin/live-dispatcher/recordings/<uuid:recording_id>/stop/
    Stops an active cloud recording and marks it ready.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request, recording_id):
        try:
            rec, egress_ok, err = stop_room_recording(str(recording_id), actor=request.user)
        except LiveClassRecording.DoesNotExist:
            return Response({"success": False, "error": "رکورد ضبط یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        _audit(
            request,
            action=AuditEvent.Action.UPDATE,
            target_model="LiveClassRecording",
            target_pk=str(rec.id),
            after_summary={"status": rec.status, "duration_seconds": rec.duration_seconds},
            reason=f"توقف ضبط ابری کلاس {rec.room_name}",
        )
        return Response(
            {
                "success": True,
                "data": {
                    "id": str(rec.id),
                    "status": rec.status,
                    "duration_seconds": rec.duration_seconds,
                    "egress_dispatched": egress_ok,
                    "egress_note": err,
                },
            },
            status=status.HTTP_200_OK,
        )


class AdminLiveAttendanceOverrideView(APIView):
    """
    POST /api/admin/live-dispatcher/attendance/override/
    Overrides a learner's AttendanceRecord status/percentage with mandatory audit reason.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request):
        session_id = str(request.data.get("session_id") or "").strip()
        student_id = str(request.data.get("student_id") or "").strip()
        new_status = str(request.data.get("status") or "").strip()
        reason = str(request.data.get("reason") or "").strip()
        pct = request.data.get("attendance_percentage")

        if not session_id or not student_id or not new_status or not reason:
            return Response(
                {"success": False, "error": "شناسه جلسه، زبان‌آموز، وضعیت جدید و دلیل تغییر الزامی هستند."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            record = admin_override_attendance(
                session_id=session_id,
                student_id=student_id,
                new_status=new_status,
                reason=reason,
                actor=request.user,
                attendance_percentage=float(pct) if pct is not None and pct != "" else None,
            )
        except Exception as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        _audit(
            request,
            action=AuditEvent.Action.UPDATE,
            target_model="AttendanceRecord",
            target_pk=str(record.id),
            after_summary={
                "session_id": record.session_id,
                "student_id": str(record.student_id),
                "status": record.status,
                "attendance_percentage": float(record.attendance_percentage),
            },
            reason=reason,
        )
        return Response(
            {
                "success": True,
                "data": {
                    "id": str(record.id),
                    "status": record.status,
                    "attendance_percentage": float(record.attendance_percentage),
                    "teacher_override_reason": record.teacher_override_reason,
                },
            },
            status=status.HTTP_200_OK,
        )


class AdminLiveDisputesView(APIView):
    """
    POST /api/admin/live-dispatcher/disputes/
    Logs a new session dispute (teacher no-show, tech outage, quality complaint, etc.).
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request):
        session_id = str(request.data.get("session_id") or "").strip()
        dispute_type = str(request.data.get("dispute_type") or "tech_outage").strip()
        summary = str(request.data.get("summary") or "").strip()

        if not session_id or not summary:
            return Response(
                {"success": False, "error": "شناسه جلسه و شرح اختلاف الزامی هستند."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            dispute = create_session_dispute(
                session_id=session_id,
                dispute_type=dispute_type,
                summary=summary,
                reported_by=request.user,
            )
        except ValueError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        _audit(
            request,
            action=AuditEvent.Action.CREATE,
            target_model="LiveSessionDispute",
            target_pk=str(dispute.id),
            after_summary={"session_id": dispute.session_id, "dispute_type": dispute.dispute_type},
            reason=summary[:300],
        )
        return Response(
            {
                "success": True,
                "data": {
                    "id": str(dispute.id),
                    "session_id": dispute.session_id,
                    "dispute_type": dispute.dispute_type,
                    "status": dispute.status,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class AdminLiveDisputeResolveView(APIView):
    """
    POST /api/admin/live-dispatcher/disputes/<uuid:dispute_id>/resolve/
    Resolves a session dispute with optional TeachingHourLedger adjustment and make-up session credit.
    """
    permission_classes = [IsOperationsAdmin]

    def post(self, request, dispute_id):
        new_status = str(request.data.get("status") or "").strip()
        resolution_notes = str(request.data.get("resolution_notes") or "").strip()
        ledger_adjustment_minutes = int(request.data.get("ledger_adjustment_minutes") or 0)
        makeup_credit_granted = bool(request.data.get("makeup_credit_granted", False))

        if not new_status or not resolution_notes:
            return Response(
                {"success": False, "error": "وضعیت نهایی و توضیحات رای داوری الزامی هستند."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = resolve_session_dispute(
                dispute_id=str(dispute_id),
                new_status=new_status,
                resolution_notes=resolution_notes,
                actor=request.user,
                ledger_adjustment_minutes=ledger_adjustment_minutes,
                makeup_credit_granted=makeup_credit_granted,
            )
        except LiveSessionDispute.DoesNotExist:
            return Response({"success": False, "error": "پرونده اختلاف یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
        except ValueError as exc:
            return Response({"success": False, "error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        _audit(
            request,
            action=AuditEvent.Action.UPDATE,
            target_model="LiveSessionDispute",
            target_pk=str(dispute_id),
            after_summary=result,
            reason=resolution_notes,
        )
        return Response({"success": True, "data": result}, status=status.HTTP_200_OK)
