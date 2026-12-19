import hashlib
from io import StringIO
from django.core.management import call_command, CommandError
import json
import tempfile
from datetime import timedelta
from pathlib import Path

from django.conf import settings
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from marketplace.models import UserWallet
from .evidence_fields import report_fields
from .services.candidate_evidence import required_checks, runtime_scope
from .models import ProductionLaunchSignoff


@override_settings(
    ENDOORA_REGISTRATION_MODE="public",
    ENDOORA_CANDIDATE={"git_sha": "a" * 40, "api_digest": "sha256:" + "b" * 64,
                       "web_digest": "sha256:" + "c" * 64, "config_sha256": "d" * 64, "assets_sha256": "e" * 64},
    ENDOORA_SUPPORT_HOURS="Sat 09–12 Asia/Tehran", ENDOORA_SUPPORT_ESCALATION_EMAIL="team@example.invalid",
    ENDOORA_TERMS_VERSION="t", ENDOORA_PRIVACY_VERSION="p", ENDOORA_APPROVED_POLICY_VERSIONS="t,p",
)
class CandidateTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user("lead@example.invalid", role="administrator", is_staff=True)
        self.client.force_login(self.admin)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        now = timezone.now()
        common = {"environment": "staging", "candidate": settings.ENDOORA_CANDIDATE}
        reports = {}
        for name in required_checks():
            report = dict(common, check=name, result="PASS", observations="test fixture", owner="QA",
                          tested_at=now.isoformat())
            report.update({k: "fixture" for k in report_fields(name)})
            if name == "capacity":
                report.update(forecast_concurrent=8, buffer_concurrent=2, peak_concurrent=10,
                              requests=500, errors=1, duration_seconds=30, p50_ms=40, p95_ms=90,
                              max_p95_ms=100, max_error_percent=0.2)
            reports[name] = self.write(name, report)
        self.index = dict(common, reviewer="Lead", blockers=[], scope=runtime_scope(), reports=reports,
                          built_at=now.isoformat(), reviewed_at=now.isoformat(),
                          expires_at=(now + timedelta(hours=1)).isoformat())

    def write(self, name, value):
        data = json.dumps(value).encode()
        (self.folder / (name + ".json")).write_bytes(data)
        return hashlib.sha256(data).hexdigest()

    def pin(self):
        self.digest = self.write("index", self.index)
        return self.settings(ENDOORA_RELEASE_EVIDENCE_DIR=self.folder, ENDOORA_RELEASE_INDEX_SHA256=self.digest)

    def sign(self, digest):
        return self.client.post("/api/launch/signoff/", {"engineer_name": "Lead", "confirmation_hash": digest},
                                format="json")

    def test_recheck_index_reports_scope_and_display_only_current_signoff(self):
        with self.pin():
            self.assertEqual(self.sign("0" * 64).status_code, 409)
            signed = self.sign(self.digest)
            self.assertEqual(signed.status_code, 201, signed.data)
            self.assertEqual(signed.data["status"], "CONDITIONAL")
            self.assertEqual(self.client.get("/api/launch/signoff/").status_code, 200)
            for key in settings.ENDOORA_CANDIDATE:
                with self.settings(ENDOORA_CANDIDATE={**settings.ENDOORA_CANDIDATE, key: "other"}):
                    self.assertEqual(self.sign(self.digest).status_code, 409)
            for change in ({"ENDOORA_REGISTRATION_MODE": "closed"}, {"ENDOORA_PILOT_ID": "another"},
                           {"ENDOORA_PILOT_LIMIT": 30}):
                with self.settings(**change):
                    self.assertEqual(self.sign(self.digest).status_code, 409)
            with self.settings(ENDOORA_SUPPORT_HOURS="Changed"):
                self.assertEqual(self.sign(self.digest).status_code, 409)
            with self.settings(ENDOORA_RELEASE_INDEX_SHA256="1" * 64):
                self.assertEqual(self.sign("1" * 64).status_code, 409)
            self.write("capacity", {"result": "PASS"})
            self.assertEqual(self.sign(self.digest).status_code, 409)
            self.assertEqual(self.client.get("/api/launch/signoff/").status_code, 404)
            self.assertEqual(ProductionLaunchSignoff.objects.count(), 1)

    def test_expired_incomplete_or_replayed_evidence(self):
        original = self.index.copy()
        for change in ({"expires_at": timezone.now().isoformat()}, {"environment": "local"},
                       {"blockers": ["open"]}, {"reports": {}}, {"reviewed_at": "invalid"}):
            self.index = {**original, **change}
            with self.pin():
                self.assertEqual(self.sign(self.digest).status_code, 409)
        self.index = original
        report = json.loads((self.folder / "devices.json").read_text())
        report["candidate"]["git_sha"] = "f" * 40
        self.index["reports"]["devices"] = self.write("devices", report)
        with self.pin():
            self.assertEqual(self.sign(self.digest).status_code, 409)

    def test_scope_and_measurement_failures_block_signoff_even_with_a_matching_hash(self):
        for name, changes in (
            ("devices", {"ios_safari": " "}), ("restore", {"off_host_receipt": ""}),
            ("alert_delivery", {"responder_receipt": None}), ("accessibility", {"focus_order": False}),
            ("capacity", {"peak_concurrent": 9}), ("capacity", {"p95_ms": 101}),
            ("capacity", {"errors": 2}), ("capacity", {"requests": True}),
            ("capacity", {"p95_ms": float("nan")}), ("pilot_cycle", {"support_resolution": ""}),
        ):
            original = json.loads((self.folder / (name + ".json")).read_text())
            with self.subTest(check=name, change=changes):
                self.index["reports"][name] = self.write(name, {**original, **changes})
                with self.pin():
                    self.assertEqual(self.sign(self.digest).status_code, 409)
                self.index["reports"][name] = self.write(name, original)
        del self.index["reports"]["pilot_cycle"]
        with self.pin():
            self.assertEqual(self.sign(self.digest).status_code, 409)
        with self.settings(ENDOORA_REGISTRATION_MODE="invite", ENDOORA_PILOT_ID="cohort", ENDOORA_PILOT_LIMIT=3):
            self.index["scope"] = runtime_scope()
            with self.pin():
                self.assertEqual(self.sign(self.digest).status_code, 201)

    def preflight(self, *changes, passes=False):
        output = StringIO()
        args = ["check_cutover", "--mode", "public", "--index-sha256", self.digest,
                "--archive-sha256", "d" * 64, "--max-backup-age-minutes", "60",
                "--window-minutes", "5", *changes]
        if passes:
            call_command(*args, stdout=output)
        else:
            with self.assertRaises(CommandError):
                call_command(*args, stdout=output)
        payload = json.loads(output.getvalue())
        self.assertEqual(payload["result"], "CHECKS_PASSED" if passes else "HOLD")
        self.assertNotIn(self.admin.email, output.getvalue())
        return payload

    def test_unfinished_full_mock_blocks_cutover_until_finalized(self):
        from ielts.models import FullMock
        from ielts.test_full_mock import create_fixture

        with self.pin():
            mock = FullMock.objects.create(learner=self.admin, test=create_fixture(),
                                           deadline=timezone.now() + timedelta(minutes=5))
            self.assertIn("ielts_full_mocks", self.preflight()["blockers"])
            FullMock.objects.filter(pk=mock.pk).update(deadline=timezone.now()-timedelta(minutes=1))
            self.assertEqual(self.preflight()["work"]["ielts_full_mocks"], 1)
            FullMock.objects.filter(pk=mock.pk).update(finished_at=timezone.now())
            self.assertNotIn("ielts_full_mocks", self.preflight()["blockers"])

    def test_cutover_requires_current_authorization_and_verified_backup(self):
        from disaster_recovery.models import DatabaseBackupSnapshot
        from marketplace.models import PaymentTransaction
        from placement.models import PlacementSession
        from profiles.models import DataExportRequest

        with self.pin():
            blockers = self.preflight()["blockers"]
            self.assertIn("missing_backup", blockers)
            self.assertIn("missing_or_revoked_signoff", blockers)
            self.assertEqual(self.sign(self.digest).status_code, 201)
            backup = DatabaseBackupSnapshot.objects.create(
                status="verified", encryption_algorithm="restic", storage_location="restic:" + "f" * 64,
                file_size_bytes=2048, checksum_sha256="d" * 64)
            backup.verified_at = timezone.now()
            backup.save()
            self.preflight(passes=True)
            for flag, value, reason in (
                ("--mode", "invite", "registration_scope"),
                ("--index-sha256", "e" * 64, "candidate_or_evidence"),
                ("--archive-sha256", "f" * 64, "unverified_or_mismatched_latest_backup"),
                ("--window-minutes", "75", "evidence_expires_during_change"),
            ):
                with self.subTest(flag=flag):
                    self.assertIn(reason, self.preflight(flag, value)["blockers"])
            PaymentTransaction.objects.create(user=self.admin, order_type="wallet_topup",
                                               amount_toman=1200, amount_rial=12000, status="pending")
            PlacementSession.objects.create(user=self.admin, expires_at=timezone.now()+timedelta(minutes=20))
            DataExportRequest.objects.create(user=self.admin)
            pending = self.preflight()
            for key in ("payments", "placements", "exports"):
                self.assertIn(key, pending["blockers"])
                self.assertEqual(pending["work"][key], 1)
            self.assertEqual(PaymentTransaction.objects.get().status, "pending")
            DatabaseBackupSnapshot.objects.update(created_at=timezone.now()-timedelta(hours=2))
            self.assertIn("stale_backup", self.preflight()["blockers"])
            DatabaseBackupSnapshot.objects.create(status="failed", encryption_algorithm="restic")
            self.assertIn("unverified_or_mismatched_latest_backup", self.preflight()["blockers"])
            User.objects.filter(pk=self.admin.pk).update(is_staff=False)
            self.assertIn("signoff_not_current", self.preflight()["blockers"])
            ProductionLaunchSignoff.objects.update(status=ProductionLaunchSignoff.Status.REVOKED)
            self.assertIn("missing_or_revoked_signoff", self.preflight()["blockers"])

    def test_support_contact_and_operator_boundaries(self):
        self.assertEqual(self.client.get("/api/support/coverage/").data["email"], "team@example.invalid")
        with self.settings(ENDOORA_SUPPORT_ESCALATION_EMAIL="bad"):
            self.assertIsNone(self.client.get("/api/support/coverage/").data)
        self.assertEqual(self.client.get("/api/admin-ops/users/").status_code, 200)
        self.assertFalse(UserWallet.objects.exists())
        for role in ("support", "teacher", "editor", "learner"):
            operator = User.objects.create_user(role + "@example.invalid", role=role, is_staff=True)
            self.client.force_login(operator)
            for route in ("admin-ops/users/", "admin-ops/server-ops/tables/", "launch/status/", "admin/forms",
                          "security/audit/", "dr/backups/", "observability/logs/", "notifications/ops/telemetry/",
                          "analytics/ops/events/", "drafts/ops/telemetry/", "incidents/", "ai/ops/logs/"):
                self.assertEqual(self.client.get("/api/" + route).status_code, 403, route)
            self.assertEqual(self.client.get("/api/admin-ops/cms/").status_code, 200 if role == "editor" else 403)
            self.assertEqual(self.client.post("/api/admin-ops/users/action/",
                {"userId": str(self.admin.pk), "action": "toggle_active"}).status_code, 403)
            self.assertEqual(self.sign("a" * 64).status_code, 403)
