import json
from datetime import timedelta
from io import StringIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.management import call_command, CommandError
from django.test import TestCase
from django.utils import timezone

from marketplace.models import BookingStatus, PaymentTransaction, SessionBooking


class PaymentReviewTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user("review@example.invalid", "example")
        self.teacher = get_user_model().objects.create_user("teacher@example.invalid", "example", role="teacher")

    def payment(self, authority, **values):
        return PaymentTransaction.objects.create(
            user=self.user, authority=authority, amount_toman=50000, amount_rial=500000,
            status=values.pop("status", "pending"), is_sandbox=values.pop("is_sandbox", False),
            order_type=values.pop("order_type", "wallet_topup"), **values,
        )

    def review(self, *args, statement=None):
        out = StringIO()
        if statement is not None:
            args = (*args, "--statement")
        with patch("sys.stdin", StringIO(statement or "")):
            call_command("review_payments", *args, stdout=out)
        return [json.loads(line) for line in out.getvalue().splitlines()]

    def test_late_booking_review_and_age_threshold(self):
        start = timezone.now() + timedelta(days=2)
        booking = SessionBooking.objects.create(
            learner=self.user, teacher=self.teacher, scheduled_start=start,
            scheduled_end=start + timedelta(hours=1), rate_toman=50000,
        )
        payment = self.payment("private-authority", booking=booking, order_type="booking_session")
        self.assertEqual(self.review()[0]["findings"], 0)
        for fields, reason in (
            ({"rate_toman": 60000}, "booking_changed"),
            ({"status": BookingStatus.CANCELLED_BY_LEARNER}, "booking_closed"),
            ({"is_paid": True}, "booking_already_paid"),
        ):
            SessionBooking.objects.filter(pk=booking.pk).update(**fields)
            result, summary = self.review()
            self.assertEqual(result["reason"], reason)
            self.assertEqual(result["payment_id"], str(payment.pk))
            self.assertEqual(summary["findings"], 1)
        SessionBooking.objects.filter(pk=booking.pk).delete()
        self.assertEqual(self.review()[0]["reason"], "booking_missing")
        payment.refresh_from_db()
        self.assertEqual(payment.status, "pending")

    def test_overdue_scope_and_nonzero_check(self):
        old = self.payment("stale")
        self.payment("recent")
        self.payment("test", is_sandbox=True)
        self.payment("settled", status="paid")
        PaymentTransaction.objects.filter(pk=old.pk).update(created_at=timezone.now() - timedelta(hours=1))
        row, summary = self.review()
        self.assertEqual(row["reason"], "overdue")
        self.assertEqual(row["payment_id"], str(old.pk))
        self.assertEqual(summary["findings"], 1)
        self.assertEqual(self.review("--sandbox", "--minutes", "0")[-1]["findings"], 1)
        with self.assertRaises(CommandError):
            self.review("--check")
        with self.assertRaises(CommandError):
            self.review("--minutes", "-1")

    def test_statement_is_read_only_redacted_and_scoped(self):
        self.payment("A1", status="paid", ref_id="original", card_pan="private-card")
        self.payment("A2", status="failed")
        self.payment("A3", status="refunded", ref_id="original")
        self.payment("A4", status="paid", ref_id="original")
        self.payment("A5", is_sandbox=True, status="paid", ref_id="original")
        self.payment("A6", status="paid", ref_id="original")
        statement = ("authority,ref_id,amount_rial\nA1,wrong,500000\nA2,original,500000\n"
                     "A3,original,500000\nA4,original,50000\nA5,original,500000\nA6,original,500000\n")
        before = list(PaymentTransaction.objects.values())
        rows = self.review(statement=statement)
        self.assertEqual([(r["statement_row"], r["reason"]) for r in rows[:-1]], [
            (2, "reference_mismatch"), (3, "settlement_unconfirmed_locally"),
            (5, "amount_mismatch"), (6, "unknown_settlement"),
        ])
        self.assertEqual(rows[-1]["statement_rows"], 6)
        for secret in ("original", "wrong", "private-card", self.user.email, "A1"):
            self.assertNotIn(secret, json.dumps(rows))
        self.assertEqual(list(PaymentTransaction.objects.values()), before)

    def test_invalid_or_duplicate_input_never_produces_a_clean_report(self):
        header = "authority,ref_id,amount_rial\n"
        for data in ("", header, header + "A,B,5.5", header + "A,B,0",
                     header + "A,B,100\nA,C,100", header + "A,B,100,extra"):
            with self.subTest(data=data), self.assertRaises(CommandError):
                self.review(statement=data)
