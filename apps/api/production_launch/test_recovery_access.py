import hashlib
import json
from datetime import timedelta
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from django.core.management import call_command, CommandError
from django.test import TestCase, override_settings
from django.utils import timezone

from accounts.models import AccountDeletionRequest, PilotInvitation, User


@override_settings(ENDOORA_REGISTRATION_MODE="closed")
class RecoveryAccessTests(TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "register.json"
        self.data = {"archive_sha256": "e" * 64, "pending_schedules": [], "closed_users": [], "cancelled_requests": [],
                     "withdrawn_codes": [], "redeemed_codes": []}

    def check_register(self, *, passes=False, digest=None):
        data = json.dumps(self.data).encode()
        self.path.write_bytes(data)
        args = ["verify_restored_access", "--register", str(self.path),
                "--register-sha256", digest or hashlib.sha256(data).hexdigest(), "--archive-sha256", "e" * 64]
        out = StringIO()
        if passes:
            call_command(*args, stdout=out)
        else:
            with self.assertRaises(CommandError):
                call_command(*args, stdout=out)
        return out.getvalue()

    def test_restore_requires_matching_register_and_closed_admission(self):
        self.check_register(passes=True)
        self.check_register(digest="a" * 64)
        with self.settings(ENDOORA_REGISTRATION_MODE="public"):
            self.assertIn("HOLD", self.check_register())
        for key, value in (("archive_sha256", "a" * 64), ("closed_users", ["invalid"]),
                           ("redeemed_codes", ["b" * 64] * 2), ("closed_users", [str(uuid4())])):
            previous = self.data[key]
            self.data[key] = value
            self.check_register()
            self.data[key] = previous

    def test_capture_binds_verified_archive_and_never_replaces_a_register(self):
        from disaster_recovery.models import DatabaseBackupSnapshot
        user = User.objects.create_user("capture@example.invalid", role="learner")
        now = timezone.now()
        cancelled = AccountDeletionRequest.objects.create(user=user, status="cancelled",
            cancelled_at=now, scheduled_for=now+timedelta(days=2))
        digest = self.data["archive_sha256"]
        args = ["export_recovery_register", "--archive-sha256", digest, "--output", str(self.path)]
        with self.assertRaises(CommandError):
            call_command(*args)
        self.assertFalse(self.path.exists())
        DatabaseBackupSnapshot.objects.create(checksum_sha256=digest, encryption_algorithm="restic",
                                              verified_at=now, status="verified")
        out = StringIO()
        call_command(*args, stdout=out)
        register = self.path.read_bytes()
        receipt = json.loads(out.getvalue())
        self.assertEqual(receipt["register_sha256"], hashlib.sha256(register).hexdigest())
        self.assertEqual(json.loads(register)["cancelled_requests"], [str(cancelled.pk)])
        self.assertNotIn(user.email, register.decode())
        self.assertNotIn(str(cancelled.pk), out.getvalue())
        with self.assertRaises(CommandError):
            call_command(*args)
        self.assertEqual(register, self.path.read_bytes())

    def test_missing_shifted_or_extra_pending_deletion_holds_recovery(self):
        from .management.commands.verify_restored_access import pending_schedules
        user = User.objects.create_user("scheduled@example.invalid", role="learner")
        due = timezone.now() + timedelta(days=10)
        request = AccountDeletionRequest.objects.create(user=user, scheduled_for=due)
        self.assertEqual(json.loads(self.check_register())["issues"]["unexpected_deletion_schedules"], 1)
        self.data["pending_schedules"] = pending_schedules()
        self.check_register(passes=True)
        request.scheduled_for = due - timedelta(days=1)
        request.save()
        issues = json.loads(self.check_register())["issues"]
        self.assertEqual(issues["missing_deletion_schedules"], 1)
        self.assertEqual(issues["unexpected_deletion_schedules"], 1)
        request.delete()
        self.assertEqual(json.loads(self.check_register())["issues"]["missing_deletion_schedules"], 1)

    def test_unreconciled_cancellation_and_invitation_remain_untouched(self):
        user = User.objects.create_user("test@example.invalid", role="learner")
        now = timezone.now()
        request = AccountDeletionRequest.objects.create(user=user, scheduled_for=now+timedelta(days=1))
        invite = PilotInvitation.objects.create(cohort="test", seat=1, recipient_digest="c" * 64,
            role="learner", code_digest="d" * 64, expires_at=now+timedelta(hours=1))
        self.data.update(cancelled_requests=[str(request.id)], withdrawn_codes=[invite.code_digest])
        result = self.check_register()
        for item in (user.email, str(request.id), invite.code_digest):
            self.assertNotIn(item, result)
        self.assertEqual(json.loads(result)["issues"]["unresolved_cancellations"], 1)
        request.refresh_from_db()
        invite.refresh_from_db()
        self.assertEqual(request.status, "pending")
        self.assertIsNone(invite.revoked_at)
        request.status = "cancelled"
        request.cancelled_at = now
        request.save()
        invite.revoked_at = now
        invite.save()
        self.check_register(passes=True)
