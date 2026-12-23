"""
Self-Hosted BigBlueButton (BBB) API Client & Webhook Processor.

100% open-source integration using BigBlueButton's official REST API with
SHA-256 request signing — zero paid cloud dependencies, compatible with
dedicated Ubuntu servers inside Iran's National Network (Net Melli).
"""

from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone as dt_timezone
from typing import Any
from uuid import UUID

import jwt
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied

from .access import classroom_role
from .models import (
    BigBlueButtonEventReceipt,
    BigBlueButtonPresenceSpan,
    LiveClassCohort,
)
from .services import finalize_session_attendance, record_livekit_attendance_event

logger = logging.getLogger(__name__)
User = get_user_model()


class BigBlueButtonConfigError(RuntimeError):
    """Raised when BigBlueButton server credentials are not configured."""


class BigBlueButtonApiError(RuntimeError):
    """Raised when the BigBlueButton server returns an error or cannot be reached."""


def normalize_bbb_api_base(raw_url: str) -> str:
    """Normalize BBB_SERVER_URL into https://host/bigbluebutton/api (no trailing slash)."""
    clean = (raw_url or "").strip().rstrip("/")
    if not clean:
        return ""
    if clean.endswith("/api"):
        return clean
    if clean.endswith("/bigbluebutton"):
        return f"{clean}/api"
    return f"{clean}/bigbluebutton/api"


def get_bbb_config() -> tuple[str, str]:
    """Return (api_base_url, shared_secret) or raise BigBlueButtonConfigError."""
    api_base = normalize_bbb_api_base(os.getenv("BBB_SERVER_URL", ""))
    secret = (os.getenv("BBB_SHARED_SECRET") or "").strip()
    if not api_base or not secret:
        raise BigBlueButtonConfigError(
            "سرور BigBlueButton هنوز در تنظیمات سرور پیکربندی نشده است."
        )
    return api_base, secret


def is_bbb_configured() -> bool:
    return bool(
        normalize_bbb_api_base(os.getenv("BBB_SERVER_URL", ""))
        and (os.getenv("BBB_SHARED_SECRET") or "").strip()
    )


def sign_bbb_checksum(call_name: str, query_string: str, secret: str) -> str:
    """Compute official BigBlueButton SHA-256 checksum: sha256(callName + query + secret)."""
    payload = f"{call_name}{query_string}{secret}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def build_bbb_signed_url(
    call_name: str,
    params: dict[str, Any] | None = None,
    *,
    api_base: str | None = None,
    secret: str | None = None,
) -> str:
    """Build a fully signed BigBlueButton API URL."""
    if api_base is None or secret is None:
        api_base, secret = get_bbb_config()
    clean_params = [
        (str(k), str(v))
        for k, v in (params or {}).items()
        if v is not None and str(v) != ""
    ]
    query_string = urllib.parse.urlencode(clean_params, quote_via=urllib.parse.quote)
    checksum = sign_bbb_checksum(call_name, query_string, secret)
    if query_string:
        return f"{api_base}/{call_name}?{query_string}&checksum={checksum}"
    return f"{api_base}/{call_name}?checksum={checksum}"


def _derive_room_passwords(meeting_id: str, secret: str) -> tuple[str, str]:
    """Derive deterministic, non-reversible moderator and attendee passwords per meeting."""
    mod_pw = hmac.new(
        secret.encode("utf-8"),
        f"endoora:bbb:mod:{meeting_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()[:24]
    att_pw = hmac.new(
        secret.encode("utf-8"),
        f"endoora:bbb:att:{meeting_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()[:24]
    return mod_pw, att_pw


def _call_bbb_xml(call_name: str, params: dict[str, Any] | None = None, timeout: int = 12) -> ET.Element:
    """Execute a signed GET request to the BigBlueButton API and parse its XML response."""
    url = build_bbb_signed_url(call_name, params)
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "Endoora-BBB-Client/1.0", "Accept": "application/xml"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw_xml = response.read()
    except urllib.error.URLError as exc:
        logger.warning("BigBlueButton API %s request failed: %s", call_name, exc)
        raise BigBlueButtonApiError("ارتباط با سرور BigBlueButton برقرار نشد.") from exc

    try:
        root = ET.fromstring(raw_xml)
    except ET.ParseError as exc:
        logger.warning("BigBlueButton API %s returned malformed XML", call_name)
        raise BigBlueButtonApiError("پاسخ نامعتبر از سرور BigBlueButton دریافت شد.") from exc

    returncode = (root.findtext("returncode") or "").strip().upper()
    if returncode != "SUCCESS":
        message_key = (root.findtext("messageKey") or "").strip()
        message = (root.findtext("message") or "BigBlueButton API error").strip()
        # 'idNotUnique' on create is idempotent when passwords match, and 'noRecordings' is empty list
        if call_name == "getRecordings" and message_key == "noRecordings":
            return root
        raise BigBlueButtonApiError(f"{message_key or 'BBB_ERROR'}: {message}")
    return root


def resolve_classroom_metadata(session_id: str) -> dict[str, Any]:
    """Resolve human-readable title, recording flag, and duration for any valid classroom UUID."""
    from teachers.models import ClassSession, TeacherClass

    try:
        room_uuid = UUID(str(session_id))
    except ValueError:
        return {"title": "کلاس آنلاین اندورا", "record": True, "duration_minutes": 60}

    session = ClassSession.objects.select_related("teacher_class").filter(pk=room_uuid).first()
    if session:
        tc = session.teacher_class
        return {
            "title": session.title or tc.title or "کلاس آنلاین اندورا",
            "record": bool(tc.bbb_record_enabled),
            "duration_minutes": int(session.duration_minutes or tc.default_duration or 60),
        }

    tc = TeacherClass.objects.filter(pk=room_uuid).first()
    if tc:
        return {
            "title": tc.title or "کلاس آنلاین اندورا",
            "record": bool(tc.bbb_record_enabled),
            "duration_minutes": int(tc.default_duration or 60),
        }

    cohort = LiveClassCohort.objects.filter(pk=room_uuid).first()
    if cohort:
        return {
            "title": cohort.title or "کلاس آنلاین اندورا",
            "record": bool(cohort.bbb_record_enabled),
            "duration_minutes": 60,
        }

    return {"title": "کلاس آنلاین اندورا", "record": True, "duration_minutes": 60}


def create_and_join_bbb_room(
    *,
    session_id: str,
    user: Any,
    is_teacher: bool,
    record_override: bool | None = None,
) -> dict[str, Any]:
    """
    Idempotently ensure the BigBlueButton room exists (flexible enrolled access:
    any verified enrolled member can start/join during the class window) and
    return a signed one-click join URL with MODERATOR (teacher) or VIEWER (student) role.
    """
    api_base, secret = get_bbb_config()
    meeting_id = str(session_id)
    meta = resolve_classroom_metadata(meeting_id)
    record_enabled = meta["record"] if record_override is None else bool(record_override)
    mod_pw, att_pw = _derive_room_passwords(meeting_id, secret)

    public_origin = (
        os.getenv("ENDOORA_PUBLIC_ORIGIN")
        or os.getenv("ENDOORA_PUBLIC_URL")
        or "https://endoora.ir"
    ).rstrip("/")
    logout_url = f"{public_origin}/teacher/classes" if is_teacher else f"{public_origin}/dashboard/classes"

    create_params = {
        "meetingID": meeting_id,
        "name": meta["title"][:128],
        "attendeePW": att_pw,
        "moderatorPW": mod_pw,
        "record": "true" if record_enabled else "false",
        "autoStartRecording": "false",
        "allowStartStopRecording": "true",
        "endWhenNoModerator": "false",
        "meetingExpireWhenLastUserLeftInMinutes": "15",
        "logoutURL": logout_url,
        "welcome": f"خوش آمدید به {meta['title']} — کلاس آنلاین اندورا",
        "meta_endoora-session-id": meeting_id,
        "meta_endoora-origin": public_origin,
    }
    _call_bbb_xml("create", create_params)

    display_name = (
        getattr(user, "get_full_name", lambda: "")()
        or getattr(user, "email", "کاربر اندورا")
    )
    join_params = {
        "meetingID": meeting_id,
        "fullName": display_name,
        "password": mod_pw if is_teacher else att_pw,
        "role": "MODERATOR" if is_teacher else "VIEWER",
        "userID": str(user.pk),
        "redirect": "true",
        "userdata-bbb_override_default_locale": "fa_IR",
    }
    join_url = build_bbb_signed_url("join", join_params, api_base=api_base, secret=secret)

    return {
        "provider": "bigbluebutton",
        "join_url": join_url,
        "meeting_id": meeting_id,
        "room_title": meta["title"],
        "is_teacher": is_teacher,
        "record_enabled": record_enabled,
        "display_name": display_name,
    }


def end_bbb_room(session_id: str) -> dict[str, Any]:
    """End an active BigBlueButton meeting (teacher only) and finalize attendance."""
    _, secret = get_bbb_config()
    meeting_id = str(session_id)
    mod_pw, _ = _derive_room_passwords(meeting_id, secret)
    try:
        _call_bbb_xml("end", {"meetingID": meeting_id, "password": mod_pw})
        ended_remote = True
    except BigBlueButtonApiError as exc:
        if "notFound" in str(exc):
            ended_remote = False
        else:
            raise
    _close_open_bbb_spans(meeting_id, timezone.now())
    attendance = finalize_session_attendance(meeting_id)
    return {
        "success": True,
        "meeting_id": meeting_id,
        "ended_remote": ended_remote,
        "attendance": attendance,
    }


def list_bbb_recordings(session_id: str, *, include_unpublished: bool = False) -> list[dict[str, Any]]:
    """Fetch published recordings for a specific Endoora classroom from BigBlueButton."""
    root = _call_bbb_xml("getRecordings", {"meetingID": str(session_id)})
    recordings_el = root.find("recordings")
    if recordings_el is None:
        return []

    results: list[dict[str, Any]] = []
    for rec in recordings_el.findall("recording"):
        published = (rec.findtext("published") or "").strip().lower() == "true"
        if not published and not include_unpublished:
            continue

        start_ms = _safe_int(rec.findtext("startTime"))
        end_ms = _safe_int(rec.findtext("endTime"))
        duration_seconds = max(0, (end_ms - start_ms) // 1000) if start_ms and end_ms and end_ms >= start_ms else 0

        playback_formats: list[dict[str, Any]] = []
        playback_el = rec.find("playback")
        if playback_el is not None:
            for fmt in playback_el.findall("format"):
                fmt_url = (fmt.findtext("url") or "").strip()
                if not fmt_url:
                    continue
                playback_formats.append({
                    "type": (fmt.findtext("type") or "presentation").strip(),
                    "url": fmt_url,
                    "length_minutes": _safe_int(fmt.findtext("length")),
                })

        results.append({
            "record_id": (rec.findtext("recordID") or "").strip(),
            "meeting_id": (rec.findtext("meetingID") or str(session_id)).strip(),
            "name": (rec.findtext("name") or "").strip(),
            "state": (rec.findtext("state") or "published").strip(),
            "published": published,
            "participants": _safe_int(rec.findtext("participants")),
            "start_time": datetime.fromtimestamp(start_ms / 1000, tz=dt_timezone.utc).isoformat() if start_ms else None,
            "end_time": datetime.fromtimestamp(end_ms / 1000, tz=dt_timezone.utc).isoformat() if end_ms else None,
            "duration_seconds": duration_seconds,
            "playback_formats": playback_formats,
            "primary_playback_url": playback_formats[0]["url"] if playback_formats else "",
        })

    results.sort(key=lambda item: item.get("start_time") or "", reverse=True)
    return results


def _safe_int(value: str | None) -> int:
    try:
        return int(str(value or "").strip())
    except (TypeError, ValueError):
        return 0


def verify_bbb_webhook_request(request: Any, secret: str) -> None:
    """
    Verify incoming bbb-webhooks request authenticity.
    Supports:
    1) Authorization: Bearer <HS256 JWT signed with BBB_SHARED_SECRET> (bbb-webhooks v2/v3 auth)
    2) X-BBB-Signature / checksum HMAC-SHA256 or SHA-256 over callback URL + raw body + secret.
    """
    auth_header = (request.headers.get("Authorization") or "").strip()
    if auth_header.startswith("Bearer "):
        token = auth_header[len("Bearer "):].strip()
        try:
            jwt.decode(token, secret, algorithms=["HS256"], options={"verify_aud": False})
            return
        except jwt.InvalidTokenError as exc:
            raise PermissionDenied("Invalid BigBlueButton webhook JWT.") from exc

    sig_header = (
        request.headers.get("X-BBB-Signature")
        or request.headers.get("X-BigBlueButton-Signature")
        or ""
    ).strip()
    if sig_header:
        expected_hmac = hmac.new(secret.encode("utf-8"), request.body, hashlib.sha256).hexdigest()
        normalized_sig = sig_header.removeprefix("sha256=")
        if hmac.compare_digest(normalized_sig.lower(), expected_hmac.lower()):
            return
        raise PermissionDenied("Invalid BigBlueButton webhook HMAC signature.")

    provided_checksum = (request.query_params.get("checksum") or "").strip()
    if provided_checksum:
        # Classic bbb-webhooks checksum: sha256(callback_url_without_checksum + body + secret)
        raw_body = request.body.decode("utf-8", errors="replace")
        full_url = request.build_absolute_uri()
        parsed = urllib.parse.urlsplit(full_url)
        filtered_qs = urllib.parse.urlencode(
            [(k, v) for k, v in urllib.parse.parse_qsl(parsed.query, keep_blank_values=True) if k != "checksum"]
        )
        base_url = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, parsed.path, filtered_qs, ""))
        candidates = {
            hashlib.sha256(f"{base_url}{raw_body}{secret}".encode("utf-8")).hexdigest(),
            hashlib.sha256(f"{raw_body}{secret}".encode("utf-8")).hexdigest(),
        }
        if any(hmac.compare_digest(provided_checksum.lower(), c.lower()) for c in candidates):
            return
        raise PermissionDenied("Invalid BigBlueButton webhook checksum.")

    raise PermissionDenied("Missing BigBlueButton webhook signature.")


def extract_bbb_webhook_events(request: Any) -> list[dict[str, Any]]:
    """Parse bbb-webhooks event batch from form-encoded ('event=[...]') or JSON payloads."""
    raw_event = None
    if hasattr(request, "data"):
        data = request.data
        if isinstance(data, list):
            return [item for item in data if isinstance(item, dict)]
        if isinstance(data, dict):
            raw_event = data.get("event")
            if raw_event is None and ("data" in data or "id" in data):
                return [data]

    if isinstance(raw_event, str):
        parsed = json.loads(raw_event)
        if isinstance(parsed, list):
            return [item for item in parsed if isinstance(item, dict)]
        if isinstance(parsed, dict):
            return [parsed]
    elif isinstance(raw_event, list):
        return [item for item in raw_event if isinstance(item, dict)]
    elif isinstance(raw_event, dict):
        return [raw_event]

    return []


def _parse_bbb_timestamp(ev: dict[str, Any]) -> datetime:
    ts = (ev.get("event") or {}).get("ts")
    if ts is None:
        ts = ev.get("timestamp")
    try:
        ts_val = int(ts)
        # bbb-webhooks emits millisecond epoch timestamps
        if ts_val > 10_000_000_000:
            ts_val = ts_val / 1000.0
        return datetime.fromtimestamp(ts_val, tz=dt_timezone.utc)
    except (TypeError, ValueError, OSError, OverflowError):
        return timezone.now()


def _close_open_bbb_spans(session_id: str, ended_at: datetime) -> None:
    open_spans = BigBlueButtonPresenceSpan.objects.select_for_update().filter(
        session_id=str(session_id),
        left_at__isnull=True,
    )
    for span in open_spans:
        span.left_at = max(ended_at, span.joined_at)
        span.save(update_fields=["left_at"])
        duration = max(0, int((span.left_at - span.joined_at).total_seconds()))
        record_livekit_attendance_event(
            session_id=str(session_id),
            user_identity=str(span.student_id),
            event_type="participant_left",
            event_time=span.left_at,
            duration_seconds=duration,
        )


@transaction.atomic
def process_bbb_webhook_events(events: list[dict[str, Any]]) -> dict[str, Any]:
    """
    Process bbb-webhooks attendance & lifecycle events idempotently into AttendanceRecord.
    Supports: user-joined, user-left, meeting-ended.
    """
    processed = 0
    ignored = 0

    for idx, ev in enumerate(events):
        data = ev.get("data") if isinstance(ev.get("data"), dict) else {}
        event_name = str(data.get("id") or ev.get("event_type") or "").strip().lower()
        attrs = data.get("attributes") if isinstance(data.get("attributes"), dict) else {}
        meeting = attrs.get("meeting") if isinstance(attrs.get("meeting"), dict) else {}
        user_info = attrs.get("user") if isinstance(attrs.get("user"), dict) else {}

        raw_room = str(
            meeting.get("external-meeting-id")
            or meeting.get("external_meeting_id")
            or ""
        ).strip()
        if not raw_room:
            ignored += 1
            continue
        try:
            room_name = str(UUID(raw_room))
        except ValueError:
            ignored += 1
            continue

        occurred = _parse_bbb_timestamp(ev)
        internal_user_id = str(
            user_info.get("internal-user-id")
            or user_info.get("internal_user_id")
            or ""
        ).strip()
        external_user_id = str(
            user_info.get("external-user-id")
            or user_info.get("external_user_id")
            or ""
        ).strip()

        raw_event_id = str(
            ev.get("id")
            or f"bbb:{event_name}:{room_name}:{internal_user_id or external_user_id or 'room'}:{int(occurred.timestamp() * 1000)}:{idx}"
        )[:192]
        _, created = BigBlueButtonEventReceipt.objects.get_or_create(event_id=raw_event_id)
        if not created:
            ignored += 1
            continue

        if event_name == "meeting-ended":
            _close_open_bbb_spans(room_name, occurred)
            finalize_session_attendance(session_id=room_name)
            processed += 1
            continue

        if event_name not in ("user-joined", "user-left"):
            ignored += 1
            continue

        if not external_user_id:
            ignored += 1
            continue
        try:
            member = User.objects.get(pk=UUID(external_user_id))
            if classroom_role(member, room_name) != "student":
                ignored += 1
                continue
        except (ValueError, User.DoesNotExist, NotFound):
            ignored += 1
            continue

        if event_name == "user-joined":
            BigBlueButtonPresenceSpan.objects.create(
                session_id=room_name,
                student=member,
                internal_user_id=internal_user_id or str(member.pk),
                joined_at=occurred,
            )
            record_livekit_attendance_event(
                session_id=room_name,
                user_identity=str(member.pk),
                event_type="participant_joined",
                event_time=occurred,
            )
            processed += 1
        elif event_name == "user-left":
            span = (
                BigBlueButtonPresenceSpan.objects.select_for_update()
                .filter(
                    session_id=room_name,
                    student=member,
                    left_at__isnull=True,
                )
                .order_by("-joined_at")
                .first()
            )
            duration = 0
            if span:
                span.left_at = max(occurred, span.joined_at)
                span.save(update_fields=["left_at"])
                duration = max(0, int((span.left_at - span.joined_at).total_seconds()))
            record_livekit_attendance_event(
                session_id=room_name,
                user_identity=str(member.pk),
                event_type="participant_left",
                event_time=occurred,
                duration_seconds=duration,
            )
            processed += 1

    return {"status": "ok", "processed": processed, "ignored": ignored}
