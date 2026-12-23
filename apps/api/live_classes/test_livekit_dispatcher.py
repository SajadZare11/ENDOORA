from datetime import timedelta
from decimal import Decimal

import jwt
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from admin_dashboard.models import AdminSecurityConfig
from audit.models import AuditEvent
from live_classes.models import (
    AttendanceRecord,
    AttendanceStatus,
    LiveClassRecording,
    LiveSessionDispute,
    RecordingStatus,
    SessionDisputeStatus,
)
from teachers.models import ClassSession, SessionStatus, TeacherClass, TeachingHourAuditLog, TeachingHourLedger

User = get_user_model()


class LiveKitDispatcherAdminTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="ops-admin@endoora.test",
            password="StrongPassword!123",
            role="administrator",
            is_staff=True,
            is_superuser=True,
        )
        self.teacher = User.objects.create_user(
            email="teacher-lk@endoora.test",
            password="StrongPassword!123",
            role="teacher",
            is_teacher_verified=True,
        )
        self.student = User.objects.create_user(
            email="student-lk@endoora.test",
            password="StrongPassword!123",
            role="learner",
        )
        self.pin = "654321"
        cfg = AdminSecurityConfig.get_instance()
        cfg.set_pin(self.pin)

        self.teacher_class = TeacherClass.objects.create(
            teacher=self.teacher,
            title="کلاس آیلتس پیشرفته",
            subject="IELTS",
        )
        now = timezone.now()
        self.session = ClassSession.objects.create(
            teacher_class=self.teacher_class,
            learner=self.student,
            title="جلسه سوم رایتینگ",
            scheduled_start=now - timedelta(minutes=20),
            scheduled_end=now + timedelta(minutes=40),
            duration_minutes=60,
            status=SessionStatus.SCHEDULED,
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)

    def test_non_admin_forbidden(self):
        non_admin_client = APIClient()
        non_admin_client.force_authenticate(user=self.student)
        resp = non_admin_client.get("/api/admin/live-dispatcher/overview/")
        self.assertEqual(resp.status_code, 403)

    def test_overview_includes_django_session_even_when_livekit_offline(self):
        resp = self.client.get("/api/admin/live-dispatcher/overview/")
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertTrue(body["success"])
        room_ids = [r["session_id"] for r in body["data"]["rooms"]]
        self.assertIn(str(self.session.id), room_ids)

    def test_silent_and_pin_gated_takeover_supervisor_tokens(self):
        room_name = str(self.session.id)
        # 1. Silent observer token (no PIN required)
        resp_silent = self.client.post(
            f"/api/admin/live-dispatcher/rooms/{room_name}/supervisor-token/",
            {"mode": "silent", "reason": "QA observation"},
            format="json",
        )
        self.assertEqual(resp_silent.status_code, 200)
        token_data = resp_silent.json()["data"]
        self.assertTrue(token_data["hidden"])
        decoded = jwt.decode(token_data["token"], options={"verify_signature": False})
        self.assertTrue(decoded["video"]["hidden"])
        self.assertFalse(decoded["video"]["canPublish"])
        self.assertTrue(decoded["video"]["canSubscribe"])

        # 2. Takeover token rejected without PIN
        resp_no_pin = self.client.post(
            f"/api/admin/live-dispatcher/rooms/{room_name}/supervisor-token/",
            {"mode": "takeover"},
            format="json",
        )
        self.assertEqual(resp_no_pin.status_code, 403)

        # 3. Takeover token succeeds with valid PIN
        resp_takeover = self.client.post(
            f"/api/admin/live-dispatcher/rooms/{room_name}/supervisor-token/",
            {"mode": "takeover", "pin": self.pin, "reason": "Direct incident intervention"},
            format="json",
        )
        self.assertEqual(resp_takeover.status_code, 200)
        decoded_takeover = jwt.decode(resp_takeover.json()["data"]["token"], options={"verify_signature": False})
        self.assertFalse(decoded_takeover["video"]["hidden"])
        self.assertTrue(decoded_takeover["video"]["canPublish"])
        self.assertTrue(AuditEvent.objects.filter(target_model="LiveKitSupervisorSession", target_pk=room_name).exists())

    def test_recording_lifecycle_and_force_close(self):
        room_name = str(self.session.id)
        start_resp = self.client.post(
            "/api/admin/live-dispatcher/recordings/start/",
            {"session_id": room_name, "room_name": room_name, "consent_verified": True},
            format="json",
        )
        self.assertEqual(start_resp.status_code, 201)
        rec_id = start_resp.json()["data"]["id"]
        self.assertTrue(LiveClassRecording.objects.filter(pk=rec_id, status=RecordingStatus.RECORDING).exists())

        # Force close requires PIN
        bad_close = self.client.post(
            f"/api/admin/live-dispatcher/rooms/{room_name}/action/",
            {"action": "force_close", "reason": "Emergency"},
            format="json",
        )
        self.assertEqual(bad_close.status_code, 403)

        ok_close = self.client.post(
            f"/api/admin/live-dispatcher/rooms/{room_name}/action/",
            {"action": "force_close", "pin": self.pin, "reason": "Emergency close"},
            format="json",
        )
        self.assertEqual(ok_close.status_code, 200)
        self.assertEqual(ok_close.json()["data"]["stopped_recordings_count"], 1)
        rec = LiveClassRecording.objects.get(pk=rec_id)
        self.assertEqual(rec.status, RecordingStatus.READY)
        self.session.refresh_from_db()
        self.assertEqual(self.session.status, SessionStatus.COMPLETED)

    def test_attendance_override_and_dispute_ledger_adjustment(self):
        room_name = str(self.session.id)
        att_resp = self.client.post(
            "/api/admin/live-dispatcher/attendance/override/",
            {
                "session_id": room_name,
                "student_id": str(self.student.id),
                "status": AttendanceStatus.EXCUSED,
                "attendance_percentage": 85,
                "reason": "تایید مشکل شبکه توسط ناظر",
            },
            format="json",
        )
        self.assertEqual(att_resp.status_code, 200)
        rec = AttendanceRecord.objects.get(session_id=room_name, student=self.student)
        self.assertEqual(rec.status, AttendanceStatus.EXCUSED)
        self.assertTrue(rec.teacher_override)

        # Create dispute
        create_resp = self.client.post(
            "/api/admin/live-dispatcher/disputes/",
            {
                "session_id": room_name,
                "dispute_type": "teacher_no_show",
                "summary": "مدرس ۲۵ دقیقه تاخیر داشت.",
            },
            format="json",
        )
        self.assertEqual(create_resp.status_code, 201)
        dispute_id = create_resp.json()["data"]["id"]

        # Resolve dispute with -30 min adjustment on TeachingHourLedger + makeup credit
        resolve_resp = self.client.post(
            f"/api/admin/live-dispatcher/disputes/{dispute_id}/resolve/",
            {
                "status": SessionDisputeStatus.RESOLVED_MAKEUP_CREDIT,
                "resolution_notes": "کسر ۳۰ دقیقه از دفتر ساعت مدرس و اعطای جلسه جبرانی",
                "ledger_adjustment_minutes": -30,
                "makeup_credit_granted": True,
            },
            format="json",
        )
        self.assertEqual(resolve_resp.status_code, 200)
        data = resolve_resp.json()["data"]
        self.assertTrue(data["ledger_updated"])
        self.assertEqual(data["ledger_new_hours"], 0.5)
        self.assertTrue(data["makeup_credit_granted"])

        ledger = TeachingHourLedger.objects.get(session=self.session)
        self.assertEqual(ledger.hours, Decimal("0.50"))
        self.assertTrue(TeachingHourAuditLog.objects.filter(ledger_entry=ledger, action="dispute_adjustment").exists())
        self.assertTrue(LiveSessionDispute.objects.filter(pk=dispute_id, status=SessionDisputeStatus.RESOLVED_MAKEUP_CREDIT).exists())
