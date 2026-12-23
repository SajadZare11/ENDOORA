from __future__ import annotations

import json
import logging
import os
import time
import urllib.error
import urllib.request
from datetime import timedelta
from decimal import Decimal
from typing import Any
from uuid import UUID

import jwt
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from live_classes.models import (
    AttendanceRecord,
    AttendanceStatus,
    CohortStatus,
    LiveClassCohort,
    LiveClassRecording,
    LiveSessionDispute,
    RecordingStatus,
    SessionDisputeStatus,
    SessionDisputeType,
)
from live_classes.services import finalize_session_attendance
from teachers.models import (
    ClassSession,
    LedgerStatus,
    SessionStatus,
    TeachingHourAuditLog,
    TeachingHourLedger,
)

logger = logging.getLogger(__name__)
User = get_user_model()


def _get_livekit_config() -> dict[str, str]:
    api_key = (os.getenv("LIVEKIT_API_KEY") or "").strip()
    api_secret = (os.getenv("LIVEKIT_API_SECRET") or "").strip()
    ws_url = (os.getenv("LIVEKIT_URL") or os.getenv("NEXT_PUBLIC_LIVEKIT_URL") or "").strip()
    http_url = (os.getenv("LIVEKIT_HTTP_URL") or "").strip()
    if not http_url and ws_url:
        if ws_url.startswith("wss://"):
            http_url = "https://" + ws_url[len("wss://"):]
        elif ws_url.startswith("ws://"):
            http_url = "http://" + ws_url[len("ws://"):]
        else:
            http_url = ws_url
    return {
        "api_key": api_key,
        "api_secret": api_secret,
        "ws_url": ws_url,
        "http_url": http_url.rstrip("/"),
    }


def _mint_livekit_server_jwt(video_grants: dict[str, Any], ttl_seconds: int = 120) -> str:
    cfg = _get_livekit_config()
    if not cfg["api_key"] or not cfg["api_secret"]:
        raise RuntimeError("LiveKit API credentials are not configured.")
    now = int(time.time())
    payload = {
        "iss": cfg["api_key"],
        "sub": "endoora-admin-dispatcher",
        "nbf": now - 5,
        "exp": now + ttl_seconds,
        "video": video_grants,
    }
    return jwt.encode(payload, cfg["api_secret"], algorithm="HS256")


def _livekit_twirp_call(
    service_path: str,
    body: dict[str, Any],
    video_grants: dict[str, Any],
    timeout_seconds: float = 3.0,
) -> tuple[bool, dict[str, Any], str]:
    """
    Calls a self-hosted LiveKit Twirp RPC endpoint (RoomService / EgressService).
    Returns (ok, response_json, error_message). Never raises on network unavailability.
    """
    cfg = _get_livekit_config()
    if not cfg["http_url"] or not cfg["api_key"] or not cfg["api_secret"]:
        return False, {}, "LiveKit server environment variables are not configured."

    try:
        token = _mint_livekit_server_jwt(video_grants)
        url = f"{cfg['http_url']}/twirp/{service_path.lstrip('/')}"
        raw_body = json.dumps(body).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=raw_body,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=timeout_seconds) as resp:
            text = resp.read().decode("utf-8") or "{}"
            return True, json.loads(text), ""
    except urllib.error.HTTPError as exc:
        err_body = ""
        try:
            err_body = exc.read().decode("utf-8")[:300]
        except Exception:
            pass
        return False, {}, f"LiveKit HTTP {exc.code}: {err_body or exc.reason}"
    except Exception as exc:
        return False, {}, f"LiveKit unreachable: {exc}"


def create_supervisor_token(
    room_name: str,
    user: Any,
    mode: str = "silent",
) -> dict[str, Any]:
    """
    Mints a short-lived LiveKit supervisor JWT:
    - mode="silent": hidden=True, canSubscribe=True, canPublish=False, canPublishData=False
      (completely invisible to teacher and students).
    - mode="takeover": hidden=False, canSubscribe=True, canPublish=True, canPublishData=True
      (visible supervisor intervention).
    """
    if mode not in ("silent", "takeover"):
        raise ValueError("Supervisor mode must be 'silent' or 'takeover'.")

    cfg = _get_livekit_config()
    api_key = cfg["api_key"]
    api_secret = cfg["api_secret"]
    livekit_url = cfg["ws_url"]

    if not api_key or not api_secret or not livekit_url:
        if getattr(settings, "TESTING", False) or getattr(settings, "DEBUG", False):
            api_key = api_key or "local-development-livekit-key"
            api_secret = api_secret or "local-development-only-livekit-secret-change-me"
            livekit_url = livekit_url or "ws://127.0.0.1:7880"
        else:
            raise RuntimeError("LiveKit server credentials are not configured.")

    is_silent = mode == "silent"
    identity = f"supervisor-{user.id}"
    display_name = (
        getattr(user, "get_full_name", lambda: "")() or getattr(user, "email", "ناظر سیستم")
    )
    meta = {
        "user_id": str(user.id),
        "email": getattr(user, "email", ""),
        "name": display_name,
        "role": "supervisor_silent" if is_silent else "supervisor_active",
        "hidden": is_silent,
        "exclude_from_attendance": True,
    }

    now = int(time.time())
    payload = {
        "iss": api_key,
        "sub": identity,
        "name": display_name,
        "nbf": now - 5,
        "exp": now + 3600,  # 1-hour short-lived supervisor token
        "video": {
            "room": str(room_name),
            "roomJoin": True,
            "roomAdmin": True,
            "hidden": is_silent,
            "canSubscribe": True,
            "canPublish": not is_silent,
            "canPublishData": not is_silent,
        },
        "metadata": json.dumps(meta, ensure_ascii=False),
    }

    token = jwt.encode(payload, api_secret, algorithm="HS256")
    return {
        "token": token,
        "server_url": livekit_url,
        "room_name": str(room_name),
        "identity": identity,
        "display_name": display_name,
        "mode": mode,
        "hidden": is_silent,
        "is_teacher": not is_silent,
        "classroom_url": f"/classroom/{room_name}?mode={'supervisor_takeover' if not is_silent else 'supervisor'}",
    }


def _resolve_session_and_cohort(session_id: str) -> tuple[ClassSession | None, LiveClassCohort | None]:
    class_session = None
    cohort = None
    try:
        parsed_uuid = UUID(str(session_id))
    except (ValueError, TypeError):
        return None, None

    class_session = (
        ClassSession.objects.select_related("teacher_class", "teacher_class__teacher", "learner")
        .filter(pk=parsed_uuid)
        .first()
    )
    if not class_session:
        cohort = (
            LiveClassCohort.objects.select_related("teacher", "book")
            .prefetch_related("students")
            .filter(pk=parsed_uuid)
            .first()
        )
    return class_session, cohort


def list_live_dispatcher_overview() -> dict[str, Any]:
    """
    Aggregates live LiveKit room state (with safe offline fallback), Django classroom
    sessions/cohorts, recordings, attendance sheets, and disputes into a single admin snapshot.
    """
    cfg = _get_livekit_config()
    lk_ok, lk_rooms_resp, lk_err = _livekit_twirp_call(
        "livekit.RoomService/ListRooms",
        {},
        {"roomList": True},
    )

    livekit_rooms_by_name: dict[str, dict[str, Any]] = {}
    if lk_ok:
        for room in lk_rooms_resp.get("rooms", []) or []:
            rname = str(room.get("name") or "")
            if not rname:
                continue
            p_ok, p_resp, _ = _livekit_twirp_call(
                "livekit.RoomService/ListParticipants",
                {"room": rname},
                {"roomAdmin": True, "room": rname},
            )
            participants = []
            if p_ok:
                for p in p_resp.get("participants", []) or []:
                    meta = {}
                    try:
                        meta = json.loads(p.get("metadata") or "{}")
                    except Exception:
                        meta = {}
                    tracks = p.get("tracks", []) or []
                    audio_track = next((t for t in tracks if t.get("type") in (0, "AUDIO")), None)
                    video_track = next((t for t in tracks if t.get("type") in (1, "VIDEO")), None)
                    participants.append(
                        {
                            "identity": p.get("identity", ""),
                            "name": p.get("name") or meta.get("name") or p.get("identity", ""),
                            "role": meta.get("role", "student"),
                            "hidden": bool(meta.get("hidden", False)),
                            "joined_at": p.get("joined_at") or p.get("joinedAt"),
                            "audio_track_sid": audio_track.get("sid") if audio_track else None,
                            "audio_muted": bool(audio_track.get("muted", False)) if audio_track else True,
                            "video_muted": bool(video_track.get("muted", False)) if video_track else True,
                        }
                    )
            livekit_rooms_by_name[rname] = {
                "room_name": rname,
                "sid": room.get("sid", ""),
                "num_participants": int(room.get("num_participants") or room.get("numParticipants") or len(participants)),
                "active_recording": bool(room.get("active_recording") or room.get("activeRecording") or False),
                "creation_time": room.get("creation_time") or room.get("creationTime"),
                "participants": participants,
            }

    # Build enriched room inventory from active LiveKit rooms + Django ClassSession & LiveClassCohort
    rooms_out: list[dict[str, Any]] = []
    seen_room_ids: set[str] = set()

    # 1. Start with live LiveKit rooms
    for rname, lk_room in livekit_rooms_by_name.items():
        seen_room_ids.add(rname)
        cs, cohort = _resolve_session_and_cohort(rname)
        active_rec = (
            LiveClassRecording.objects.filter(room_name=rname)
            .order_by("-started_at")
            .first()
        )
        open_disputes = LiveSessionDispute.objects.filter(
            session_id=rname,
            status__in=[SessionDisputeStatus.OPEN, SessionDisputeStatus.INVESTIGATING],
        ).count()
        title = (
            cs.title
            if cs
            else (cohort.title if cohort else f"اتاق زنده {rname[:12]}")
        )
        teacher_name = (
            (cs.teacher_class.teacher.get_full_name() or cs.teacher_class.teacher.email)
            if cs
            else ((cohort.teacher.get_full_name() or cohort.teacher.email) if cohort else "نامشخص")
        )
        rooms_out.append(
            {
                "room_name": rname,
                "session_id": rname,
                "title": title,
                "teacher_name": teacher_name,
                "source": "livekit_live",
                "is_live": True,
                "status": "live",
                "num_participants": lk_room["num_participants"],
                "participants": lk_room["participants"],
                "active_recording": lk_room["active_recording"] or (
                    active_rec is not None and active_rec.status == RecordingStatus.RECORDING
                ),
                "latest_recording_id": str(active_rec.id) if active_rec else None,
                "latest_recording_status": active_rec.status if active_rec else RecordingStatus.IDLE,
                "open_disputes_count": open_disputes,
                "scheduled_start": cs.scheduled_start.isoformat() if cs and cs.scheduled_start else None,
                "duration_minutes": cs.duration_minutes if cs else 60,
            }
        )

    # 2. Include recent/active Django ClassSessions not yet in LiveKit rooms
    recent_sessions = (
        ClassSession.objects.select_related("teacher_class", "teacher_class__teacher", "learner")
        .exclude(status=SessionStatus.CANCELLED)
        .order_by("-scheduled_start")[:20]
    )
    for cs in recent_sessions:
        rid = str(cs.id)
        if rid in seen_room_ids:
            continue
        seen_room_ids.add(rid)
        active_rec = LiveClassRecording.objects.filter(session_id=rid).order_by("-started_at").first()
        open_disputes = LiveSessionDispute.objects.filter(
            session_id=rid,
            status__in=[SessionDisputeStatus.OPEN, SessionDisputeStatus.INVESTIGATING],
        ).count()
        att_count = AttendanceRecord.objects.filter(session_id=rid).count()
        now_ts = timezone.now()
        is_window_live = (
            cs.status == SessionStatus.SCHEDULED
            and cs.scheduled_start is not None
            and cs.scheduled_end is not None
            and cs.scheduled_start <= now_ts <= cs.scheduled_end
        )
        rooms_out.append(
            {
                "room_name": rid,
                "session_id": rid,
                "title": f"{cs.title} — {cs.teacher_class.title}",
                "teacher_name": cs.teacher_class.teacher.get_full_name() or cs.teacher_class.teacher.email,
                "source": "django_session",
                "is_live": is_window_live,
                "status": cs.status,
                "num_participants": att_count,
                "participants": [],
                "active_recording": active_rec is not None and active_rec.status == RecordingStatus.RECORDING,
                "latest_recording_id": str(active_rec.id) if active_rec else None,
                "latest_recording_status": active_rec.status if active_rec else RecordingStatus.IDLE,
                "open_disputes_count": open_disputes,
                "scheduled_start": cs.scheduled_start.isoformat() if cs.scheduled_start else None,
                "duration_minutes": cs.duration_minutes,
            }
        )

    # 3. Include active LiveClassCohorts not yet represented
    active_cohorts = (
        LiveClassCohort.objects.select_related("teacher", "book")
        .prefetch_related("students")
        .filter(status=CohortStatus.ACTIVE)
        .order_by("-updated_at")[:15]
    )
    for cohort in active_cohorts:
        rid = str(cohort.id)
        if rid in seen_room_ids:
            continue
        seen_room_ids.add(rid)
        active_rec = LiveClassRecording.objects.filter(session_id=rid).order_by("-started_at").first()
        open_disputes = LiveSessionDispute.objects.filter(
            session_id=rid,
            status__in=[SessionDisputeStatus.OPEN, SessionDisputeStatus.INVESTIGATING],
        ).count()
        rooms_out.append(
            {
                "room_name": rid,
                "session_id": rid,
                "title": cohort.title,
                "teacher_name": cohort.teacher.get_full_name() or cohort.teacher.email,
                "source": "live_cohort",
                "is_live": False,
                "status": cohort.status,
                "num_participants": cohort.students.count(),
                "participants": [],
                "active_recording": active_rec is not None and active_rec.status == RecordingStatus.RECORDING,
                "latest_recording_id": str(active_rec.id) if active_rec else None,
                "latest_recording_status": active_rec.status if active_rec else RecordingStatus.IDLE,
                "open_disputes_count": open_disputes,
                "scheduled_start": cohort.next_session_at.isoformat() if cohort.next_session_at else None,
                "duration_minutes": 60,
            }
        )

    # Recordings list
    recordings = [
        {
            "id": str(rec.id),
            "session_id": rec.session_id,
            "room_name": rec.room_name,
            "egress_id": rec.egress_id,
            "status": rec.status,
            "status_display": rec.get_status_display(),
            "storage_path": rec.storage_path,
            "duration_seconds": rec.duration_seconds,
            "file_size_bytes": rec.file_size_bytes,
            "consent_verified": rec.consent_verified,
            "retention_until": rec.retention_until.isoformat() if rec.retention_until else None,
            "started_by": rec.started_by.email if rec.started_by else None,
            "stopped_by": rec.stopped_by.email if rec.stopped_by else None,
            "error_message": rec.error_message,
            "started_at": rec.started_at.isoformat(),
            "ended_at": rec.ended_at.isoformat() if rec.ended_at else None,
        }
        for rec in LiveClassRecording.objects.select_related("started_by", "stopped_by").all()[:40]
    ]

    # Attendance records list
    attendance_records = [
        {
            "id": str(att.id),
            "session_id": att.session_id,
            "student_id": str(att.student_id),
            "student_name": att.student.get_full_name() or att.student.email,
            "student_email": att.student.email,
            "total_connected_seconds": att.total_connected_seconds,
            "total_connected_minutes": round(att.total_connected_seconds / 60, 1),
            "attendance_percentage": float(att.attendance_percentage),
            "status": att.status,
            "status_display": att.get_status_display(),
            "is_auto_verified": att.is_auto_verified,
            "teacher_override": att.teacher_override,
            "teacher_override_reason": att.teacher_override_reason,
            "first_joined_at": att.first_joined_at.isoformat() if att.first_joined_at else None,
            "last_left_at": att.last_left_at.isoformat() if att.last_left_at else None,
        }
        for att in AttendanceRecord.objects.select_related("student").order_by("-updated_at")[:60]
    ]

    # Disputes list
    disputes = [
        {
            "id": str(d.id),
            "session_id": d.session_id,
            "dispute_type": d.dispute_type,
            "dispute_type_display": d.get_dispute_type_display(),
            "status": d.status,
            "status_display": d.get_status_display(),
            "summary": d.summary,
            "resolution_notes": d.resolution_notes,
            "ledger_adjustment_minutes": d.ledger_adjustment_minutes,
            "makeup_credit_granted": d.makeup_credit_granted,
            "reported_by": d.reported_by.email if d.reported_by else None,
            "resolved_by": d.resolved_by.email if d.resolved_by else None,
            "created_at": d.created_at.isoformat(),
            "resolved_at": d.resolved_at.isoformat() if d.resolved_at else None,
        }
        for d in LiveSessionDispute.objects.select_related("reported_by", "resolved_by").all()[:40]
    ]

    kpis = {
        "livekit_connected": lk_ok,
        "live_rooms_count": sum(1 for r in rooms_out if r["is_live"]),
        "total_tracked_rooms": len(rooms_out),
        "active_recordings_count": LiveClassRecording.objects.filter(
            status__in=[RecordingStatus.STARTING, RecordingStatus.RECORDING]
        ).count(),
        "open_disputes_count": LiveSessionDispute.objects.filter(
            status__in=[SessionDisputeStatus.OPEN, SessionDisputeStatus.INVESTIGATING]
        ).count(),
        "attendance_overrides_count": AttendanceRecord.objects.filter(teacher_override=True).count(),
    }

    return {
        "livekit": {
            "connected": lk_ok,
            "ws_url": cfg["ws_url"] or "not_configured",
            "http_url": cfg["http_url"] or "not_configured",
            "error": lk_err,
        },
        "kpis": kpis,
        "rooms": rooms_out,
        "recordings": recordings,
        "attendance_records": attendance_records,
        "disputes": disputes,
    }


def mute_room_participant(
    room_name: str,
    identity: str,
    track_sid: str = "",
    muted: bool = True,
) -> dict[str, Any]:
    ok, resp, err = _livekit_twirp_call(
        "livekit.RoomService/MutePublishedTrack",
        {
            "room": str(room_name),
            "identity": str(identity),
            "track_sid": str(track_sid),
            "muted": bool(muted),
        },
        {"roomAdmin": True, "room": str(room_name)},
    )
    return {
        "livekit_dispatched": ok,
        "room_name": room_name,
        "identity": identity,
        "muted": muted,
        "detail": err if not ok else "Participant track mute command dispatched.",
        "response": resp,
    }


def kick_room_participant(room_name: str, identity: str) -> dict[str, Any]:
    ok, resp, err = _livekit_twirp_call(
        "livekit.RoomService/RemoveParticipant",
        {
            "room": str(room_name),
            "identity": str(identity),
        },
        {"roomAdmin": True, "room": str(room_name)},
    )
    return {
        "livekit_dispatched": ok,
        "room_name": room_name,
        "identity": identity,
        "detail": err if not ok else "Participant removed from live room.",
        "response": resp,
    }


@transaction.atomic
def force_close_room(room_name: str, reason: str, actor: Any) -> dict[str, Any]:
    ok, resp, err = _livekit_twirp_call(
        "livekit.RoomService/DeleteRoom",
        {"room": str(room_name)},
        {"roomCreate": True, "roomAdmin": True, "room": str(room_name)},
    )

    # Finalize attendance & stop active recordings in Django regardless of LiveKit reachability
    finalized_attendance = finalize_session_attendance(room_name)

    now = timezone.now()
    stopped_recordings = 0
    for rec in LiveClassRecording.objects.filter(
        room_name=str(room_name),
        status__in=[RecordingStatus.STARTING, RecordingStatus.RECORDING],
    ):
        rec.status = RecordingStatus.READY
        rec.ended_at = now
        rec.stopped_by = actor
        rec.duration_seconds = max(0, int((now - rec.started_at).total_seconds()))
        rec.save(update_fields=["status", "ended_at", "stopped_by", "duration_seconds"])
        stopped_recordings += 1

    cs, _ = _resolve_session_and_cohort(room_name)
    if cs and cs.status == SessionStatus.SCHEDULED:
        cs.status = SessionStatus.COMPLETED
        cs.completed_at = now
        cs.session_notes = (cs.session_notes + f"\n[Force-closed by {actor.email}: {reason}]").strip()
        cs.save(update_fields=["status", "completed_at", "session_notes", "updated_at"])

    return {
        "livekit_dispatched": ok,
        "room_name": room_name,
        "finalized_attendance_count": len(finalized_attendance),
        "stopped_recordings_count": stopped_recordings,
        "detail": err if not ok else "LiveKit room terminated and attendance finalized.",
        "response": resp,
    }


def start_room_recording(
    session_id: str,
    room_name: str,
    actor: Any,
    consent_verified: bool = True,
    retention_days: int = 90,
) -> tuple[LiveClassRecording, bool, str]:
    cs, cohort = _resolve_session_and_cohort(session_id)
    timestamp = timezone.now().strftime("%Y%m%d-%H%M%S")
    storage_key = f"recordings/{room_name}/{timestamp}.mp4"

    egress_payload: dict[str, Any] = {
        "room_name": str(room_name),
        "file_outputs": [
            {
                "filepath": storage_key,
            }
        ],
    }
    ok, resp, err = _livekit_twirp_call(
        "livekit.Egress/StartRoomCompositeEgress",
        egress_payload,
        {"roomRecord": True, "roomAdmin": True, "room": str(room_name)},
    )

    egress_id = str(resp.get("egress_id") or resp.get("egressId") or "")
    rec = LiveClassRecording.objects.create(
        session_id=str(session_id),
        room_name=str(room_name),
        class_session=cs,
        cohort=cohort,
        egress_id=egress_id,
        status=RecordingStatus.RECORDING,
        storage_path=storage_key,
        consent_verified=bool(consent_verified),
        retention_until=timezone.now() + timedelta(days=max(1, int(retention_days))),
        started_by=actor,
        error_message="" if ok else f"Egress worker offline (tracked locally): {err}",
    )
    return rec, ok, err


def stop_room_recording(recording_id: str, actor: Any) -> tuple[LiveClassRecording, bool, str]:
    rec = LiveClassRecording.objects.get(pk=recording_id)
    ok = False
    err = ""
    if rec.egress_id:
        ok, _, err = _livekit_twirp_call(
            "livekit.Egress/StopEgress",
            {"egress_id": rec.egress_id},
            {"roomRecord": True, "roomAdmin": True, "room": rec.room_name},
        )
    now = timezone.now()
    rec.status = RecordingStatus.READY
    rec.ended_at = now
    rec.stopped_by = actor
    rec.duration_seconds = max(1, int((now - rec.started_at).total_seconds()))
    if rec.egress_id and not ok:
        rec.error_message = f"StopEgress fallback: {err}"
    rec.save(update_fields=["status", "ended_at", "stopped_by", "duration_seconds", "error_message"])
    return rec, ok, err


@transaction.atomic
def admin_override_attendance(
    session_id: str,
    student_id: str,
    new_status: str,
    reason: str,
    actor: Any,
    attendance_percentage: float | None = None,
) -> AttendanceRecord:
    if new_status not in AttendanceStatus.values:
        raise ValueError(f"Invalid attendance status: {new_status}")
    if not reason or not reason.strip():
        raise ValueError("An explicit reason is required for admin attendance override.")

    student = User.objects.get(pk=student_id)
    cs, cohort = _resolve_session_and_cohort(session_id)
    record, _ = AttendanceRecord.objects.select_for_update().get_or_create(
        session_id=str(session_id),
        student=student,
        defaults={
            "class_session": cs,
            "cohort": cohort,
            "status": new_status,
            "attendance_percentage": Decimal("100.00") if new_status == AttendanceStatus.PRESENT else Decimal("0.00"),
            "is_auto_verified": False,
        },
    )
    record.status = new_status
    if attendance_percentage is not None:
        clamped = max(0.0, min(100.0, float(attendance_percentage)))
        record.attendance_percentage = Decimal(str(round(clamped, 2)))
    record.teacher_override = True
    record.teacher_override_reason = f"[Admin {actor.email}] {reason.strip()}"[:255]
    record.is_auto_verified = False
    record.save(
        update_fields=[
            "status",
            "attendance_percentage",
            "teacher_override",
            "teacher_override_reason",
            "is_auto_verified",
            "updated_at",
        ]
    )
    return record


def create_session_dispute(
    session_id: str,
    dispute_type: str,
    summary: str,
    reported_by: Any,
) -> LiveSessionDispute:
    if dispute_type not in SessionDisputeType.values:
        raise ValueError(f"Invalid dispute type: {dispute_type}")
    cs, cohort = _resolve_session_and_cohort(session_id)
    return LiveSessionDispute.objects.create(
        session_id=str(session_id),
        class_session=cs,
        cohort=cohort,
        reported_by=reported_by,
        dispute_type=dispute_type,
        status=SessionDisputeStatus.OPEN,
        summary=summary.strip(),
    )


@transaction.atomic
def resolve_session_dispute(
    dispute_id: str,
    new_status: str,
    resolution_notes: str,
    actor: Any,
    ledger_adjustment_minutes: int = 0,
    makeup_credit_granted: bool = False,
) -> dict[str, Any]:
    if new_status not in SessionDisputeStatus.values:
        raise ValueError(f"Invalid dispute status: {new_status}")

    dispute = LiveSessionDispute.objects.select_for_update().get(pk=dispute_id)
    dispute.status = new_status
    dispute.resolution_notes = resolution_notes.strip()
    dispute.ledger_adjustment_minutes = int(ledger_adjustment_minutes)
    dispute.makeup_credit_granted = bool(makeup_credit_granted)
    dispute.resolved_by = actor
    dispute.resolved_at = timezone.now()
    dispute.save(
        update_fields=[
            "status",
            "resolution_notes",
            "ledger_adjustment_minutes",
            "makeup_credit_granted",
            "resolved_by",
            "resolved_at",
        ]
    )

    ledger_updated = False
    ledger_new_hours = None

    if dispute.class_session and int(ledger_adjustment_minutes) != 0:
        cs = dispute.class_session
        delta_hours = (Decimal(int(ledger_adjustment_minutes)) / Decimal(60)).quantize(Decimal("0.01"))
        ledger_entry, created = TeachingHourLedger.objects.select_for_update().get_or_create(
            session=cs,
            defaults={
                "teacher": cs.teacher_class.teacher,
                "hours": max(Decimal("0.00"), (Decimal(cs.duration_minutes) / Decimal(60)).quantize(Decimal("0.01"))),
                "status": LedgerStatus.CONFIRMED,
                "is_verified": True,
            },
        )
        previous_hours = ledger_entry.hours
        new_hours = max(Decimal("0.00"), (previous_hours + delta_hours).quantize(Decimal("0.01")))
        ledger_entry.hours = new_hours
        if new_status == SessionDisputeStatus.RESOLVED_REFUND and new_hours == Decimal("0.00"):
            ledger_entry.status = LedgerStatus.REVISED
        else:
            ledger_entry.status = LedgerStatus.DISPUTED if delta_hours < 0 else LedgerStatus.REVISED
        ledger_entry.save(update_fields=["hours", "status", "updated_at"])

        TeachingHourAuditLog.objects.create(
            ledger_entry=ledger_entry,
            actor=actor,
            action="dispute_adjustment",
            previous_hours=previous_hours,
            new_hours=new_hours,
            reason=f"Live dispute #{dispute.id} ({new_status}): {resolution_notes.strip()}",
        )
        ledger_updated = True
        ledger_new_hours = float(new_hours)

    return {
        "dispute_id": str(dispute.id),
        "status": dispute.status,
        "status_display": dispute.get_status_display(),
        "ledger_updated": ledger_updated,
        "ledger_new_hours": ledger_new_hours,
        "makeup_credit_granted": dispute.makeup_credit_granted,
        "resolved_at": dispute.resolved_at.isoformat() if dispute.resolved_at else None,
    }
