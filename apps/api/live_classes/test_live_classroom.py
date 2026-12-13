import json
import base64
import hashlib
import os
import time
from unittest.mock import patch

import jwt
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from .models import (
    LiveClassCohort,
    AttendanceRecord,
    AttendanceStatus,
    LiveClassQuiz,
    LiveClassQuizResponse,
    SessionAiRecap,
)
from .services import (
    create_livekit_token,
    finalize_session_attendance,
    get_quiz_summary,
    launch_in_class_quiz,
    publish_quiz_results,
    record_livekit_attendance_event,
    submit_in_class_quiz_response,
    teacher_override_attendance,
)

User = get_user_model()


class LiveClassroomBackendTests(TestCase):
    def setUp(self):
        provider = patch.dict(os.environ, LIVEKIT_API_KEY="fixture", LIVEKIT_API_SECRET="x" * 32, LIVEKIT_URL="wss://fixture.invalid")
        provider.start()
        self.addCleanup(provider.stop)
        self.client = APIClient()
        self.teacher = User.objects.create_user(
            email="teacher@endoora.ir",
            password="password123",
            role=User.Role.TEACHER,
            is_teacher_verified=True,
            first_name="دبیر",
            last_name="شایسته",
        )
        self.student1 = User.objects.create_user(
            email="student1@endoora.ir",
            password="password123",
            first_name="علی",
            last_name="رضایی",
        )
        self.student2 = User.objects.create_user(
            email="student2@endoora.ir",
            password="password123",
            first_name="سارا",
            last_name="محمدی",
        )
        self.cohort = LiveClassCohort.objects.create(teacher=self.teacher, title="Language practice")
        self.cohort.students.add(self.student1)
        self.session_id = str(self.cohort.pk)

    def test_livekit_token_generation(self):
        token_info = create_livekit_token(
            room_name=self.session_id,
            user=self.teacher,
            is_teacher=True,
        )
        self.assertIn("token", token_info)
        self.assertEqual(token_info["room_name"], self.session_id)
        self.assertTrue(token_info["is_teacher"])
        self.assertEqual(token_info["identity"], str(self.teacher.id))

    def test_attendance_tracking_and_70_percent_threshold(self):
        # Student 1 attended 45 minutes (2700 seconds) out of 60 minutes session -> 75% -> PRESENT
        record_livekit_attendance_event(
            session_id=self.session_id,
            user_identity=str(self.student1.id),
            event_type="participant_joined",
        )
        record_livekit_attendance_event(
            session_id=self.session_id,
            user_identity=str(self.student1.id),
            event_type="participant_left",
            duration_seconds=2700,
        )

        # Student 2 attended 20 minutes (1200 seconds) out of 60 minutes -> 33.3% -> TARDY
        record_livekit_attendance_event(
            session_id=self.session_id,
            user_identity=str(self.student2.id),
            event_type="participant_joined",
        )
        record_livekit_attendance_event(
            session_id=self.session_id,
            user_identity=str(self.student2.id),
            event_type="participant_left",
            duration_seconds=1200,
        )

        # Finalize
        summary = finalize_session_attendance(self.session_id, session_duration_minutes=60)
        self.assertEqual(len(summary), 2)

        rec1 = AttendanceRecord.objects.get(session_id=self.session_id, student=self.student1)
        self.assertEqual(rec1.status, AttendanceStatus.PRESENT)
        self.assertEqual(rec1.attendance_percentage, Decimal("75.00"))

        rec2 = AttendanceRecord.objects.get(session_id=self.session_id, student=self.student2)
        self.assertEqual(rec2.status, AttendanceStatus.TARDY)
        self.assertEqual(rec2.attendance_percentage, Decimal("33.33"))

        # Teacher override
        teacher_override_attendance(
            session_id=self.session_id,
            student_id=str(self.student2.id),
            new_status=AttendanceStatus.EXCUSED,
            reason="قطعی موقت اینترانت",
        )
        rec2.refresh_from_db()
        self.assertEqual(rec2.status, AttendanceStatus.EXCUSED)
        self.assertTrue(rec2.teacher_override)

    def test_in_class_realtime_quiz(self):
        # Teacher launches quiz
        quiz = launch_in_class_quiz(
            session_id=self.session_id,
            prompt="پاسخ معادله دیفرانسیل روی تخته کدام است؟",
            options=["گزینه الف", "گزینه ب", "گزینه ج", "گزینه د"],
            correct_option_index=1,
            duration_seconds=30,
        )
        self.assertTrue(quiz.is_active)

        # Students respond
        submit_in_class_quiz_response(str(quiz.id), self.student1, selected_option_index=1, time_to_respond_seconds=5.2)
        submit_in_class_quiz_response(str(quiz.id), self.student2, selected_option_index=0, time_to_respond_seconds=8.4)

        # Get summary
        summary = get_quiz_summary(str(quiz.id))
        self.assertEqual(summary["total_responses"], 2)
        self.assertEqual(summary["distribution"][1]["count"], 1)
        self.assertEqual(summary["distribution"][1]["percentage"], 50.0)
        self.assertTrue(summary["distribution"][1]["is_correct"])

        # Publish results
        closed_quiz = publish_quiz_results(str(quiz.id))
        self.assertFalse(closed_quiz.is_active)
        self.assertTrue(closed_quiz.is_results_published)

    def test_api_endpoints(self):
        self.client.force_authenticate(user=self.teacher)
        # Token endpoint
        res = self.client.post("/api/live-classes/token/", {"session_id": self.session_id, "role": "student"})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("token", res.data)

        # Quiz Launch endpoint
        res = self.client.post("/api/live-classes/quizzes/launch/", {
            "session_id": self.session_id,
            "prompt": "کدام گزینه صحیح است؟",
            "options": ["الف", "ب"],
            "correct_option_index": 0,
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        quiz_id = res.data["quiz_id"]

        # Student respond endpoint
        self.client.force_authenticate(user=self.student1)
        res = self.client.post(f"/api/live-classes/quizzes/{quiz_id}/respond/", {
            "selected_option_index": 0,
            "time_to_respond_seconds": 3.1,
        })
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        self.client.force_authenticate(user=self.teacher)
        # Analytics endpoint
        res = self.client.get(f"/api/live-classes/quizzes/{quiz_id}/analytics/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["total_responses"], 1)

        # Attendance summary endpoint
        res = self.client.get(f"/api/live-classes/{self.session_id}/attendance/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)


    def test_room_membership_and_role_from_enrollment(self):
        self.client.force_authenticate(user=self.student1)
        response = self.client.post("/api/live-classes/token/", {"session_id": self.session_id, "role": "teacher"})
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["is_teacher"])
        self.client.force_authenticate(user=self.student2)
        self.assertEqual(self.client.get(f"/api/live-classes/{self.session_id}/attendance/").status_code, 404)

    def _event(self, event_id, kind, room, user, **values):
        payload = json.dumps({
            "id": event_id, "event": kind, "room": {"name": room},
            "participant": {"identity": str(user.pk), **values}, "createdAt": "1800000000",
        }).encode()
        token = jwt.encode({"iss": "fixture", "exp": int(time.time()) + 60,
                            "sha256": base64.b64encode(hashlib.sha256(payload).digest()).decode()},
                           os.environ["LIVEKIT_API_SECRET"], algorithm="HS256")
        return self.client.generic("POST", "/api/live-classes/webhooks/livekit/", data=payload,
                                   content_type="application/webhook+json", HTTP_AUTHORIZATION=token)

    def test_scheduled_attendance_reconnect_late_leave_and_override(self):
        from datetime import timedelta
        from django.utils import timezone
        from teachers.models import ClassSession, TeacherClass

        group = TeacherClass.objects.create(teacher=self.teacher, title="Reading", subject="English")
        start = timezone.now()
        session = ClassSession.objects.create(
            teacher_class=group, learner=self.student1, title="Reading", scheduled_start=start,
            scheduled_end=start + timedelta(minutes=30), duration_minutes=30,
        )
        room = str(session.pk)
        post = "/api/live-classes/" + room + "/attendance/"
        for user in (self.teacher, self.student2):
            event = self._event(str(user.pk), "participant_joined", room, user)
            self.assertEqual(event.data["status"], "ignored")
        self.assertFalse(AttendanceRecord.objects.exists())
        self.assertEqual(self._event("bad", "participant_left", room, self.student1, duration="-1").status_code, 400)
        for _ in range(2):
            event = self._event("leave-a", "participant_left", room, self.student1, duration="540")
            self.assertEqual(event.status_code, 200)
        self.assertEqual(AttendanceRecord.objects.get().status, AttendanceStatus.TARDY)
        self._event("end", "room_finished", room, self.teacher)
        self._event("leave-b", "participant_left", room, self.student1, joinedAt="1799999280")
        record = AttendanceRecord.objects.get()
        self.assertEqual(record.total_connected_seconds, 1260)
        self.assertEqual(record.status, AttendanceStatus.PRESENT)
        self.assertEqual(record.attendance_percentage, Decimal("70.00"))
        self.client.force_authenticate(user=self.teacher)
        row = self.client.post(post, {"action": "finalize", "duration_minutes": 60}).data["attendance"][0]
        self.assertEqual(row["attendance_percentage"], 70)
        request = {"action": "override", "student_id": str(self.student2.pk), "status": "excused"}
        self.assertEqual(self.client.post(post, request).status_code, 404)
        request["student_id"] = str(self.student1.pk)
        response = self.client.post(post, request)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["status_display"])
        self._event("leave-c", "participant_left", room, self.student1, duration=90)
        record.refresh_from_db()
        self.assertEqual(record.status, AttendanceStatus.EXCUSED)
        self.assertFalse(record.is_auto_verified)
        self.assertEqual(record.attendance_percentage, Decimal("75.00"))

    def test_private_multipage_handout(self):
        from io import BytesIO
        from tempfile import TemporaryDirectory
        from django.core.files.uploadedfile import SimpleUploadedFile
        from PIL import Image
        from .models import SessionWhiteboardExport

        def slide(color):
            data = BytesIO()
            Image.new("RGB", (220, 110), color).save(data, format="JPEG")
            return SimpleUploadedFile("slide.jpg", data.getvalue(), content_type="image/jpeg")

        path = f"/api/live-classes/{self.session_id}/whiteboard-pdf/"
        with TemporaryDirectory() as media, self.settings(MEDIA_ROOT=media):
            self.client.force_authenticate(user=self.student1)
            self.assertEqual(self.client.post(path, {"slides": [slide("green")]}, format="multipart").status_code, 403)
            self.client.force_authenticate(user=self.teacher)
            result = self.client.post(path, {"slides": [slide("red"), slide("blue")],
                                             "page_count": 99}, format="multipart")
            self.assertEqual(result.status_code, 201, result.data)
            self.assertEqual(result.data["page_count"], 2)
            invalid = SimpleUploadedFile("bad.jpg", b"bad slide", content_type="image/jpeg")
            self.assertEqual(self.client.post(path, {"slides": [invalid]}, format="multipart").status_code, 400)
            self.client.force_authenticate(user=self.student1)
            url = self.client.get(path).data["pdf_url"]
            download = self.client.get(url)
            self.assertEqual(download["Cache-Control"], "private, no-store")
            self.assertEqual(download["Content-Type"], "application/pdf")
            content = b"".join(download.streaming_content)
            # Django's test client closes the response when the stream is consumed.
            self.assertTrue(download.closed)
            self.assertTrue(content.startswith(b"%PDF-"))
            self.assertIn(b"/Count 2", content)
            self.client.force_authenticate(user=self.student2)
            self.assertEqual(self.client.get(url).status_code, 404)
            self.client.force_authenticate(user=self.teacher)
            SessionWhiteboardExport.objects.get().pdf_file.delete(save=False)
            self.assertEqual(self.client.get(url).status_code, 404)

    def test_signed_room_finished_event(self):
        payload = json.dumps({"id": "evt-fixture", "event": "room_finished", "room": {"name": self.session_id}}).encode()
        token = jwt.encode({"iss": "fixture", "exp": int(time.time()) + 60,
                            "sha256": base64.b64encode(hashlib.sha256(payload).digest()).decode()},
                           os.environ["LIVEKIT_API_SECRET"], algorithm="HS256")
        with patch("live_classes.views.finalize_session_attendance") as finalize:
            res = self.client.generic("POST", "/api/live-classes/webhooks/livekit/", data=payload,
                                      content_type="application/webhook+json", HTTP_AUTHORIZATION=token)
            self.assertEqual(res.status_code, 200)
            repeated = self.client.generic("POST", "/api/live-classes/webhooks/livekit/", data=payload,
                                           content_type="application/webhook+json", HTTP_AUTHORIZATION=token)
            self.assertEqual(repeated.status_code, 200)
            finalize.assert_called_once_with(session_id=self.session_id)
