from datetime import timedelta
from io import StringIO
import json

from django.conf import settings
from django.core.management import call_command, CommandError
from django.test import TestCase, override_settings
from django.utils import timezone

from accounts.models import ConsentRecord, User
from core.maintenance import set_maintenance
from disaster_recovery.models import DatabaseBackupSnapshot
from marketplace.models import PaymentTransaction, SessionBooking, WalletTransaction, UserSubscription
from marketplace.services import deposit_to_wallet, create_booking_escrow
from marketplace.subscriptions import grant_purchase
from production_launch.models import ProductionLaunchSignoff


PIN = "a" * 64


@override_settings(ENDOORA_REGISTRATION_MODE="public", ENDOORA_RELEASE_INDEX_SHA256=PIN)
class LaunchWindowTests(TestCase):
    def setUp(self):
        self.start = timezone.now() - timedelta(hours=73)
        self.admin = User.objects.create_user("operator@example.invalid", is_staff=True, role="administrator")
        self.user = User.objects.create_user("learner@example.invalid")
        self.sign = ProductionLaunchSignoff.objects.create(
            authorized_by=self.admin, status="CONDITIONAL", checklist_version="candidate-v2", confirmation_hash=PIN)
        ProductionLaunchSignoff.objects.update(signed_at=self.start - timedelta(minutes=5))
        self.backup = DatabaseBackupSnapshot.objects.create(
            metadata={"notes": "Scheduled worker backup"}, status="verified", file_size_bytes=100,
            checksum_sha256="b" * 64, encryption_algorithm="restic", storage_location="restic:" + "c"*64)
        self.backup.verified_at = timezone.now()
        self.backup.save()

    def report(self, hold=False, **kwargs):
        options = dict(started_at=self.start.isoformat(), checkpoint_hours=1, max_backup_age_minutes=1500,
                       index_sha256=PIN, stdout=StringIO())
        options.update(kwargs)
        if hold:
            with self.assertRaises(CommandError):
                call_command("review_launch_window", **options)
        else:
            call_command("review_launch_window", **options)
        raw = options["stdout"].getvalue()
        self.assertNotIn(self.user.email, raw)
        self.assertNotIn("sensitive-ref", raw)
        doc = json.loads(raw)
        self.assertEqual(doc["result"], "HOLD" if hold else "REVIEW_REQUIRED")
        return doc

    def payment(self, **kwargs):
        data = dict(user=self.user, status="paid", amount_toman=300, amount_rial=3000,
                    verified_at=timezone.now(), ref_id="sensitive-ref", authority="test", is_sandbox=False,
                    order_type="wallet_topup")
        data.update(kwargs)
        return PaymentTransaction.objects.create(**data)

    def test_checkpoints_cannot_run_early_or_approve_expansion(self):
        for hours in (1, 24, 72):
            self.assertIn("alert_receipt", self.report(checkpoint_hours=hours)["external_checks"])
        for invalid in (dict(started_at=timezone.now().isoformat()), dict(index_sha256="f"*64),
                        dict(started_at="2026-01-01"), dict(max_backup_age_minutes=0)):
            with self.assertRaises(CommandError):
                self.report(**invalid)

    def test_newer_failure_stale_receipt_or_revoked_approval_blocks(self):
        DatabaseBackupSnapshot.objects.update(created_at=timezone.now()-timedelta(days=2))
        self.report(hold=True)
        DatabaseBackupSnapshot.objects.create(metadata=self.backup.metadata, status="failed", encryption_algorithm="restic")
        self.assertEqual(self.report(hold=True)["counts"]["failed_scheduled_backups"], 1)
        ProductionLaunchSignoff.objects.update(status="REVOKED")
        self.assertIn("missing_or_changed_authorization", self.report(hold=True)["blockers"])

    def test_consent_pair_and_paused_admission(self):
        ConsentRecord.objects.create(user=self.user, source="registration", consent_type="terms",
                                     version=settings.ENDOORA_TERMS_VERSION)
        self.assertIn("registration_consent_mismatch", self.report(hold=True)["blockers"])
        ConsentRecord.objects.create(user=self.user, source="registration", consent_type="privacy",
                                     version=settings.ENDOORA_PRIVACY_VERSION)
        self.assertEqual(self.report()["counts"]["registrations_with_records"], 1)
        set_maintenance(True, reason="Rehearsal")
        self.assertIn("admission_paused", self.report(hold=True)["blockers"])

    def test_deposit_wrong_owner_missing_and_duplicate(self):
        payment = self.payment()
        self.assertIn("unmatched_wallet_deposit", self.report(hold=True)["blockers"])
        self.assertFalse(WalletTransaction.objects.exists())
        deposit_to_wallet(user=self.user, amount_toman=300, reference_id=payment.ref_id)
        self.assertEqual(self.report()["counts"]["live_paid"], 1)
        deposit_to_wallet(user=self.admin, amount_toman=300, reference_id=payment.ref_id)
        self.assertIn("unmatched_wallet_deposit", self.report(hold=True)["blockers"])
        self.payment(authority="other", amount_rial=4)
        findings = self.report(hold=True)["discrepancies"]
        self.assertEqual(findings["invalid_paid_receipt"], 1)
        self.assertEqual(findings["duplicate_payment_reference"], 2)

    def test_subscription_and_refund(self):
        sub = UserSubscription.objects.create(user=self.user, expires_at=timezone.now()+timedelta(days=30))
        pay = self.payment(order_type="subscription_plan", subscription_days=30, subscription=sub)
        self.assertIn("unmatched_subscription", self.report(hold=True)["blockers"])
        grant_purchase(pay)
        self.report()
        PaymentTransaction.objects.update(status="refunded")
        self.assertIn("unmatched_subscription_refund", self.report(hold=True)["blockers"])

    def test_booking_and_sandbox(self):
        self.payment(is_sandbox=True, authority="demo")
        self.assertEqual(self.report()["counts"]["sandbox_changed"], 1)
        booking = SessionBooking.objects.create(learner=self.user, teacher=self.admin,
            rate_toman=300, scheduled_start=timezone.now(), scheduled_end=timezone.now()+timedelta(hours=1),
            is_paid=True)
        self.payment(order_type="booking_session", booking=booking)
        self.assertIn("unmatched_booking", self.report(hold=True)["blockers"])
        create_booking_escrow(booking)
        self.report()
