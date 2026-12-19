import json
from datetime import timedelta

from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase

from accounts.models import AccountDeletionRequest, User
from analytics.services.event_service import ingest_event
from data_protection.models import DataPurgeLog, PrivacyConsentPreference
from data_protection.services.retention_service import run_retention_purge
from profiles.models import DataExportRequest, TeacherProfile
from support.models import SupportTicket, TicketMessage


class LaunchPrivacyTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner@example.invalid")
        self.peer = User.objects.create_user("peer@example.invalid")
        self.client.force_login(self.owner)

    @override_settings(ENDOORA_TERMS_VERSION="t2", ENDOORA_PRIVACY_VERSION="p2",
                       ENDOORA_ACCOUNT_DELETE_DELAY_DAYS=10, ENDOORA_APPROVED_POLICY_VERSIONS="")
    def test_policy_manifest_tracks_registration_gate_and_preference_version(self):
        url = reverse("privacy-policy-manifest")
        pending = self.client.get(url).data
        self.assertIsNone(pending["active_policy_version"])
        self.assertEqual(pending["retention_schedules"]["deletion_grace_period"], "10_days")
        self.assertNotIn("compliance", pending)
        with self.settings(ENDOORA_APPROVED_POLICY_VERSIONS="t2,p2"):
            self.assertEqual(self.client.get(url).data["active_policy_version"], "p2")
        self.assertEqual(self.client.get(reverse("privacy-preferences")).data["policy_version"], "p2")

    def test_no_implicit_live_purge_and_staff_isolation(self):
        purge = reverse("privacy-ops-trigger-purge")
        telemetry = reverse("privacy-ops-telemetry")
        for role in ("support", "editor", "teacher"):
            self.client.force_login(User.objects.create_user(f"{role}@example.invalid", role=role, is_staff=True))
            self.assertEqual(self.client.get(telemetry).status_code, 403)
            self.assertEqual(self.client.post(purge, {"dry_run": False}, format="json").status_code, 403)
        admin = User.objects.create_user("admin@example.invalid", role="administrator", is_staff=True)
        self.client.force_login(admin)
        for payload in ({}, {"dry_run": "false"}, {"dry_run": None}, {"dry_run": 0}, []):
            self.assertEqual(self.client.post(purge, payload, format="json").status_code, 400)
        preview = self.client.post(purge, {"dry_run": True}, format="json")
        self.assertEqual(preview.data["status"], "dry_run")
        self.assertFalse(DataPurgeLog.objects.exists())
        self.client.post(purge, {"dry_run": False}, format="json")
        self.assertEqual(DataPurgeLog.objects.get().operator, admin)
        self.assertEqual(self.client.get(telemetry).data["recent_purge_logs"][0]["operator_email"], admin.email)

    def test_refusal_persists_and_blocks_account_analytics(self):
        PrivacyConsentPreference.objects.create(user=self.owner, analytics_processing=True,
            marketing_communications=True, ai_model_training_telemetry=True)
        preferences = reverse("privacy-preferences")
        refused = dict(analytics_processing=False, marketing_communications=False, ai_model_training_telemetry=False)
        self.assertEqual(self.client.put(preferences, refused, format="json").status_code, 200)
        saved = self.client.get(preferences)
        self.assertIn("no-store", saved["Cache-Control"])
        for key in refused:
            self.assertIs(saved.data[key], False)
        self.assertIsNone(ingest_event("mission_started", user=User.objects.get(pk=self.owner.pk)))

    def test_export_history_and_invalid_completion_time(self):
        ticket = SupportTicket.objects.create(user=self.owner, title="Test", category="payments")
        TicketMessage.objects.create(ticket=ticket, body="Visible answer", sender_type="staff")
        TicketMessage.objects.create(ticket=ticket, body="Private note", is_internal=True)
        SupportTicket.objects.create(user=self.peer, title="Other account", category="payments")
        export_id = self.client.post(reverse("privacy-export-trigger")).data["export_id"]
        url = reverse("privacy-export-download", kwargs={"export_id": export_id})
        response = self.client.get(url)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertEqual(json.loads(response.content)["data"]["support"][0]["messages"][0]["body"], "Visible answer")
        self.assertNotContains(response, "Private note")
        self.assertNotContains(response, "Other account")
        DataExportRequest.objects.filter(pk=export_id).update(completed_at=None)
        self.assertEqual(self.client.get(url).status_code, 410)

    def test_cancel_duplicates_then_schedule_once_and_revoke_both_sessions(self):
        second = APIClient()
        second.force_login(self.owner)
        schedule = "/api/auth/deletion-request/"
        self.assertEqual(self.client.post(schedule, {"confirm": "DELETE"}).status_code, 201)
        AccountDeletionRequest.objects.create(user=self.owner, scheduled_for=timezone.now())
        self.assertEqual(second.post(schedule + "cancel/", {"confirm": "KEEP"}).status_code, 200)
        self.assertFalse(self.owner.deletion_requests.filter(status="pending").exists())
        self.assertEqual(run_retention_purge()["accounts_erased"], 0)
        teacher = TeacherProfile.objects.create(user=self.owner, public_name="Private", city="Test",
                                                education=["Private"], certifications=["Private"])
        self.client.post(reverse("privacy-export-trigger"))
        self.client.post(schedule, {"confirm": "DELETE"})
        self.assertEqual(run_retention_purge()["accounts_erased"], 0)
        self.owner.deletion_requests.filter(status="pending").update(scheduled_for=timezone.now()-timedelta(hours=1))
        self.assertEqual(run_retention_purge(dry_run=True)["accounts_erased"], 1)
        self.assertEqual(second.get("/api/auth/me/").status_code, 200)
        self.assertEqual(run_retention_purge()["accounts_erased"], 1)
        self.assertEqual(run_retention_purge()["accounts_erased"], 0)
        teacher.refresh_from_db()
        self.assertEqual((teacher.public_name, teacher.city, teacher.education, teacher.certifications), ("", "", [], []))
        self.assertFalse(DataExportRequest.objects.filter(user=self.owner).exists())
        for client in (self.client, second):
            self.assertIn(client.get(reverse("privacy-preferences")).status_code, (401, 403))
