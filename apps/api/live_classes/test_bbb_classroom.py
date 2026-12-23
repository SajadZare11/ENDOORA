import hashlib
import hmac
import json
import os
import time
import urllib.parse
import xml.etree.ElementTree as ET
from decimal import Decimal
from unittest.mock import patch

import jwt
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from live_classes.bbb import (
    build_bbb_signed_url,
    normalize_bbb_api_base,
    sign_bbb_checksum,
)
from live_classes.models import (
    AttendanceRecord,
    AttendanceStatus,
    BigBlueButtonPresenceSpan,
    LiveClassCohort,
)

User = get_user_model()

BBB_CREATE_OK_XML = b"""<?xml version="1.0"?>
<response>
  <returncode>SUCCESS</returncode>
  <meetingID>test-room</meetingID>
  <createTime>1700000000000</createTime>
</response>"""

BBB_END_OK_XML = b"""<?xml version="1.0"?>
<response>
  <returncode>SUCCESS</returncode>
  <messageKey>sentEndMeetingRequest</messageKey>
</response>"""

BBB_RECORDINGS_XML = b"""<?xml version="1.0"?>
<response>
  <returncode>SUCCESS</returncode>
  <recordings>
    <recording>
      <recordID>rec-published-1</recordID>
      <meetingID>room-1</meetingID>
      <name>IELTS Speaking Session 1</name>
      <published>true</published>
      <state>published</state>
      <startTime>1700000000000</startTime>
      <endTime>1700003600000</endTime>
      <participants>3</participants>
      <playback>
        <format>
          <type>presentation</type>
          <url>https://bbb.endoora.ir/playback/presentation/2.3/rec-published-1</url>
          <length>60</length>
        </format>
      </playback>
    </recording>
    <recording>
      <recordID>rec-unpublished-2</recordID>
      <meetingID>room-1</meetingID>
      <name>Draft Session</name>
      <published>false</published>
      <state>unpublished</state>
      <startTime>1700010000000</startTime>
      <endTime>1700011800000</endTime>
      <participants>2</participants>
      <playback>
        <format>
          <type>presentation</type>
          <url>https://bbb.endoora.ir/playback/presentation/2.3/rec-unpublished-2</url>
          <length>30</length>
        </format>
      </playback>
    </recording>
  </recordings>
</response>"""


class BigBlueButtonClassroomTests(TestCase):
    def setUp(self):
        self.secret = "bbb-local-development-test-secret-placeholder-123456"
        self.env_patch = patch.dict(
            os.environ,
            {
                "BBB_SERVER_URL": "https://bbb.endoora.ir/bigbluebutton/api",
                "BBB_SHARED_SECRET": self.secret,
                "ENDOORA_PUBLIC_ORIGIN": "https://endoora.ir",
            },
        )
        self.env_patch.start()
        self.addCleanup(self.env_patch.stop)

        self.client = APIClient()
        self.teacher = User.objects.create_user(
            email="bbb-teacher@endoora.ir",
            password="password123",
            role=User.Role.TEACHER,
            is_teacher_verified=True,
            first_name="استاد",
            last_name="بیگ‌بلو",
        )
        self.student = User.objects.create_user(
            email="bbb-student@endoora.ir",
            password="password123",
            first_name="مینا",
            last_name="کریمی",
        )
        self.outsider = User.objects.create_user(
            email="outsider@endoora.ir",
            password="password123",
            first_name="ناشناس",
            last_name="کاربر",
        )
        self.cohort = LiveClassCohort.objects.create(
            teacher=self.teacher,
            title="IELTS Academic Speaking",
            classroom_provider="bigbluebutton",
            bbb_record_enabled=True,
        )
        self.cohort.students.add(self.student)
        self.session_id = str(self.cohort.pk)

    def test_url_normalization_and_sha256_signing(self):
        self.assertEqual(
            normalize_bbb_api_base("https://bbb.endoora.ir"),
            "https://bbb.endoora.ir/bigbluebutton/api",
        )
        self.assertEqual(
            normalize_bbb_api_base("https://bbb.endoora.ir/bigbluebutton/"),
            "https://bbb.endoora.ir/bigbluebutton/api",
        )
        self.assertEqual(
            normalize_bbb_api_base("https://bbb.endoora.ir/bigbluebutton/api/"),
            "https://bbb.endoora.ir/bigbluebutton/api",
        )
        url = build_bbb_signed_url(
            "join",
            {"meetingID": "abc", "fullName": "Ali Rezaei"},
            api_base="https://bbb.endoora.ir/bigbluebutton/api",
            secret="mysecret",
        )
        parsed = urllib.parse.urlsplit(url)
        qs = urllib.parse.parse_qs(parsed.query)
        expected_qs = "meetingID=abc&fullName=Ali%20Rezaei"
        expected_checksum = sign_bbb_checksum("join", expected_qs, "mysecret")
        self.assertEqual(qs["checksum"][0], expected_checksum)

    def test_providers_status_endpoint(self):
        self.client.force_authenticate(user=self.teacher)
        res = self.client.get("/api/live-classes/providers/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["bbb_configured"])

        with patch.dict(os.environ, {"BBB_SERVER_URL": "", "BBB_SHARED_SECRET": ""}):
            res2 = self.client.get("/api/live-classes/providers/")
            self.assertEqual(res2.status_code, status.HTTP_200_OK)
            self.assertFalse(res2.data["bbb_configured"])

    def test_bbb_join_unconfigured_returns_503(self):
        self.client.force_authenticate(user=self.teacher)
        with patch.dict(os.environ, {"BBB_SERVER_URL": "", "BBB_SHARED_SECRET": ""}):
            res = self.client.post("/api/live-classes/bbb/join/", {"session_id": self.session_id})
            self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
            self.assertEqual(res.data["code"], "bbb_unconfigured")

    @patch("live_classes.bbb._call_bbb_xml")
    def test_bbb_join_roles_flexible_entry_and_recording_override(self, mock_bbb_call):
        mock_bbb_call.return_value = ET.fromstring(BBB_CREATE_OK_XML)

        # Outsider is blocked
        self.client.force_authenticate(user=self.outsider)
        denied = self.client.post("/api/live-classes/bbb/join/", {"session_id": self.session_id})
        self.assertEqual(denied.status_code, status.HTTP_404_NOT_FOUND)

        # Enrolled student can enter flexibly even before teacher, gets VIEWER, cannot disable record
        self.client.force_authenticate(user=self.student)
        stu_res = self.client.post(
            "/api/live-classes/bbb/join/",
            {"session_id": self.session_id, "record": False},
        )
        self.assertEqual(stu_res.status_code, status.HTTP_200_OK)
        self.assertFalse(stu_res.data["is_teacher"])
        self.assertTrue(stu_res.data["record_enabled"])
        stu_qs = urllib.parse.parse_qs(urllib.parse.urlsplit(stu_res.data["join_url"]).query)
        self.assertEqual(stu_qs["role"][0], "VIEWER")
        self.assertEqual(stu_qs["userID"][0], str(self.student.pk))
        self.assertEqual(stu_qs["userdata-bbb_override_default_locale"][0], "fa_IR")

        # Verify flexible room creation parameters
        call_name, create_params = mock_bbb_call.call_args[0]
        self.assertEqual(call_name, "create")
        self.assertEqual(create_params["endWhenNoModerator"], "false")
        self.assertEqual(create_params["record"], "true")

        # Verified teacher gets MODERATOR and CAN override recording flag
        self.client.force_authenticate(user=self.teacher)
        tch_res = self.client.post(
            "/api/live-classes/bbb/join/",
            {"session_id": self.session_id, "record": False},
        )
        self.assertEqual(tch_res.status_code, status.HTTP_200_OK)
        self.assertTrue(tch_res.data["is_teacher"])
        self.assertFalse(tch_res.data["record_enabled"])
        tch_qs = urllib.parse.parse_qs(urllib.parse.urlsplit(tch_res.data["join_url"]).query)
        self.assertEqual(tch_qs["role"][0], "MODERATOR")
        _, create_params2 = mock_bbb_call.call_args[0]
        self.assertEqual(create_params2["record"], "false")

    @patch("live_classes.bbb._call_bbb_xml")
    def test_bbb_end_teacher_only_and_finalizes_attendance(self, mock_bbb_call):
        mock_bbb_call.return_value = ET.fromstring(BBB_END_OK_XML)

        self.client.force_authenticate(user=self.student)
        forbidden = self.client.post("/api/live-classes/bbb/end/", {"session_id": self.session_id})
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.teacher)
        ok = self.client.post("/api/live-classes/bbb/end/", {"session_id": self.session_id})
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertTrue(ok.data["success"])
        self.assertTrue(ok.data["ended_remote"])

    @patch("live_classes.bbb._call_bbb_xml")
    def test_bbb_recordings_visibility_by_role(self, mock_bbb_call):
        mock_bbb_call.return_value = ET.fromstring(BBB_RECORDINGS_XML)

        # Outsider blocked
        self.client.force_authenticate(user=self.outsider)
        self.assertEqual(
            self.client.get(f"/api/live-classes/{self.session_id}/bbb/recordings/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Student sees only published recording
        self.client.force_authenticate(user=self.student)
        stu_res = self.client.get(f"/api/live-classes/{self.session_id}/bbb/recordings/")
        self.assertEqual(stu_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(stu_res.data["recordings"]), 1)
        self.assertEqual(stu_res.data["recordings"][0]["record_id"], "rec-published-1")

        # Teacher sees both published and unpublished
        self.client.force_authenticate(user=self.teacher)
        tch_res = self.client.get(f"/api/live-classes/{self.session_id}/bbb/recordings/")
        self.assertEqual(tch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(tch_res.data["recordings"]), 2)

    def _bbb_event(self, event_name: str, ts_ms: int, user=None, internal_id: str = "w_1"):
        attrs = {"meeting": {"external-meeting-id": self.session_id}}
        if user is not None:
            attrs["user"] = {
                "external-user-id": str(user.pk),
                "internal-user-id": internal_id,
            }
        return {
            "data": {
                "type": "event",
                "id": event_name,
                "attributes": attrs,
                "event": {"ts": ts_ms},
            },
            "event": {"ts": ts_ms},
        }

    def test_bbb_webhook_signature_and_70_percent_attendance(self):
        base_ts = 1_800_000_000_000  # ms

        # Unsigned request rejected
        payload = json.dumps([self._bbb_event("user-joined", base_ts, self.student)]).encode()
        unauth = self.client.generic(
            "POST",
            "/api/live-classes/webhooks/bbb/",
            data=payload,
            content_type="application/json",
        )
        self.assertEqual(unauth.status_code, status.HTTP_403_FORBIDDEN)

        # Signed with HS256 Bearer JWT (user joins at t=0)
        token = jwt.encode({"exp": int(time.time()) + 120}, self.secret, algorithm="HS256")
        join_res = self.client.generic(
            "POST",
            "/api/live-classes/webhooks/bbb/",
            data=payload,
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(join_res.status_code, status.HTTP_200_OK)
        self.assertEqual(join_res.data["processed"], 1)
        self.assertEqual(BigBlueButtonPresenceSpan.objects.count(), 1)

        # Duplicate join event is ignored idempotently
        dup_res = self.client.generic(
            "POST",
            "/api/live-classes/webhooks/bbb/",
            data=payload,
            content_type="application/json",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(dup_res.data["processed"], 0)
        self.assertEqual(dup_res.data["ignored"], 1)

        # Student leaves after 45 minutes (2700s -> 75% of 60m -> PRESENT), signed via HMAC header
        leave_payload = json.dumps(
            [self._bbb_event("user-left", base_ts + 2700 * 1000, self.student)]
        ).encode()
        sig = hmac.new(self.secret.encode(), leave_payload, hashlib.sha256).hexdigest()
        leave_res = self.client.generic(
            "POST",
            "/api/live-classes/webhooks/bbb/",
            data=leave_payload,
            content_type="application/json",
            HTTP_X_BBB_SIGNATURE=f"sha256={sig}",
        )
        self.assertEqual(leave_res.status_code, status.HTTP_200_OK)
        self.assertEqual(leave_res.data["processed"], 1)

        # Meeting ends -> attendance finalized
        end_payload = json.dumps([self._bbb_event("meeting-ended", base_ts + 3600 * 1000)]).encode()
        end_sig = hmac.new(self.secret.encode(), end_payload, hashlib.sha256).hexdigest()
        end_res = self.client.generic(
            "POST",
            "/api/live-classes/webhooks/bbb/",
            data=end_payload,
            content_type="application/json",
            HTTP_X_BBB_SIGNATURE=end_sig,
        )
        self.assertEqual(end_res.status_code, status.HTTP_200_OK)

        record = AttendanceRecord.objects.get(session_id=self.session_id, student=self.student)
        self.assertEqual(record.total_connected_seconds, 2700)
        self.assertEqual(record.attendance_percentage, Decimal("75.00"))
        self.assertEqual(record.status, AttendanceStatus.PRESENT)
