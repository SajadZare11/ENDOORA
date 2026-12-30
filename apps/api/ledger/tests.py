from datetime import timedelta
from decimal import Decimal
import uuid
from django.core.exceptions import PermissionDenied, ValidationError
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from ledger.models import (
    CommissionProductType,
    CommissionRule,
    LedgerEntryType,
    PayoutAuditAction,
    PayoutAuditLog,
    TeacherPayableLedgerEntry,
    TeacherTaxIdentity,
)
from ledger.payouts import (
    compute_teacher_ledger_balances,
    generate_reconciliation_report,
    generate_teacher_statement,
    mature_pending_ledger_entries,
    process_admin_payout_dual_control,
    process_refund_allocation,
    process_session_completion_ledger,
    request_payout_with_ledger,
)
from marketplace.models import (
    BookingEscrow,
    BookingStatus,
    EscrowStatus,
    RequestSkill,
    SessionBooking,
    SessionFormat,
    TeacherPayoutRequest,
    TeacherPayoutStatus,
    UserWallet,
    WalletTransaction,
    WalletTransactionType,
)


class LedgerFinancialOperationsTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.admin = User.objects.create_superuser(
            email="finance_admin@endoora.com",
            password="AdminPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="Finance",
            last_name="Director",
        )
        self.admin2 = User.objects.create_superuser(
            email="disbursement_admin@endoora.com",
            password="AdminPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="Disbursement",
            last_name="Officer",
        )
        self.teacher = User.objects.create_user(
            email="reza_teacher@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Reza",
            last_name="Ghasemi",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.learner = User.objects.create_user(
            email="sara_learner@endoora.com",
            password="LearnerPassword123!",
            role=User.Role.LEARNER,
            first_name="Sara",
            last_name="Najafi",
        )

        # Create standard 15% commission rule for 1on1 sessions
        self.rule_1on1 = CommissionRule.objects.create(
            name="کارمزد استاندارد جلسات خصوصی",
            product_type=CommissionProductType.SESSION_1ON1,
            rate_percentage=Decimal("15.00"),
            fixed_fee_toman=Decimal("0"),
            priority=10,
            is_active=True,
            effective_from=timezone.now() - timedelta(days=10),
        )

        # Create completed booking and escrow
        now = timezone.now()
        self.booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill=RequestSkill.IELTS_PREP,
            online_format=SessionFormat.VIDEO,
            scheduled_start=now - timedelta(hours=3),
            scheduled_end=now - timedelta(hours=2),
            rate_toman=Decimal("200000"),
            status=BookingStatus.COMPLETED,
            is_paid=True,
            completed_at=now - timedelta(hours=2),
        )
        self.escrow = BookingEscrow.objects.create(
            booking=self.booking,
            total_amount_toman=Decimal("200000"),
            platform_commission_rate=Decimal("0.15"),
            platform_commission_toman=Decimal("30000"),
            teacher_net_toman=Decimal("170000"),
            status=EscrowStatus.HELD,
        )

    def test_commission_calculation_and_pending_ledger_entry(self):
        """Verify credit teacher only after completed session into pending dispute window."""
        entry = process_session_completion_ledger(self.booking, dispute_window_hours=24)
        self.assertEqual(entry.entry_type, LedgerEntryType.EARNING_PENDING)
        self.assertEqual(entry.gross_amount_toman, Decimal("200000"))
        self.assertEqual(entry.commission_amount_toman, Decimal("30000"))
        self.assertEqual(entry.net_amount_toman, Decimal("170000"))
        self.assertFalse(entry.is_matured)

        # Balances: pending=170,000, available=0 (dispute window active)
        balances = compute_teacher_ledger_balances(self.teacher)
        self.assertEqual(balances["pending_toman"], 170000)
        self.assertEqual(balances["available_toman"], 0)

    def test_dispute_window_maturation(self):
        """Funds transition from pending to available only after dispute window elapses."""
        entry = process_session_completion_ledger(self.booking, dispute_window_hours=24)

        # Simulate time passing past dispute window
        entry.dispute_window_ends_at = timezone.now() - timedelta(minutes=5)
        entry.save(update_fields=["dispute_window_ends_at"])

        matured_count = mature_pending_ledger_entries()
        self.assertEqual(matured_count, 1)

        balances = compute_teacher_ledger_balances(self.teacher)
        self.assertEqual(balances["pending_toman"], 0)
        self.assertEqual(balances["available_toman"], 170000)
        self.assertTrue(balances["can_request_payout"])

    def test_available_balance_cannot_go_negative(self):
        """Verify available balance is strictly floored and cannot go negative."""
        # Teacher has 0 balance
        balances = compute_teacher_ledger_balances(self.teacher)
        self.assertEqual(balances["available_toman"], 0)

        # Attempting payout above balance raises ValidationError
        with self.assertRaises(ValidationError):
            request_payout_with_ledger(
                teacher=self.teacher,
                amount_toman=Decimal("50000"),
                bank_shaba_number="IR120000000000000000000034",
            )

        # Even with artificial debit entry, compute_teacher_ledger_balances clamps to >= 0
        TeacherPayableLedgerEntry.objects.create(
            teacher=self.teacher,
            entry_type=LedgerEntryType.REFUND_REVERSAL,
            amount_toman=Decimal("-100000"),
            net_amount_toman=Decimal("-100000"),
            is_matured=True,
            reference_code="TEST-FORCE-DEBIT",
        )
        balances = compute_teacher_ledger_balances(self.teacher)
        self.assertEqual(balances["available_toman"], 0)

    def test_refund_allocation_reverses_correct_entries(self):
        """Refunded class allocates reversal pro-rata across teacher payable and platform commission."""
        entry = process_session_completion_ledger(self.booking, dispute_window_hours=24)
        entry.is_matured = True
        entry.save(update_fields=["is_matured"])

        # 100% full refund
        res = process_refund_allocation(self.booking, refund_percentage=100, reason="غیبت استاد")
        self.assertEqual(res["refund_percentage"], 100)
        self.assertEqual(res["learner_refunded_toman"], 200000)
        self.assertEqual(res["teacher_deducted_net_toman"], 170000)
        self.assertEqual(res["platform_commission_reversed_toman"], 30000)

        # Teacher available balance should now be 0 after reversal
        balances = compute_teacher_ledger_balances(self.teacher)
        self.assertEqual(balances["available_toman"], 0)
        self.assertEqual(balances["reversed_toman"], 170000)

        # Escrow status updated to refunded
        self.escrow.refresh_from_db()
        self.assertEqual(self.escrow.status, EscrowStatus.REFUNDED_TO_LEARNER)

    def test_partial_refund_allocation_50_percent(self):
        """Partial refund (e.g. 50% dispute) reverses half of commission and teacher earning."""
        process_session_completion_ledger(self.booking, dispute_window_hours=24)
        res = process_refund_allocation(self.booking, refund_percentage=50, reason="توافق داوری")
        self.assertEqual(res["learner_refunded_toman"], 100000)
        self.assertEqual(res["teacher_deducted_net_toman"], 85000)
        self.assertEqual(res["platform_commission_reversed_toman"], 15000)

    def test_payout_cannot_pay_twice(self):
        """Payout approval and disbursement is atomic and cannot pay twice."""
        # Mature the booking earnings
        entry = process_session_completion_ledger(self.booking)
        entry.is_matured = True
        entry.save(update_fields=["is_matured"])

        payout = request_payout_with_ledger(
            teacher=self.teacher,
            amount_toman=Decimal("100000"),
            bank_shaba_number="IR120000000000000000000034",
            bank_name="بانک سامان",
            account_holder_name="رضا قاسمی",
        )
        self.assertEqual(payout.status, TeacherPayoutStatus.PENDING)

        # Admin approve (Step 1 dual-control)
        process_admin_payout_dual_control(self.admin, str(payout.id), action="approve")
        payout.refresh_from_db()
        self.assertEqual(payout.status, TeacherPayoutStatus.APPROVED)

        # Approving admin cannot disburse (enforce segregation of duties)
        with self.assertRaises(PermissionDenied):
            process_admin_payout_dual_control(
                self.admin,
                str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-987654321",
            )

        # Distinct second admin disburses (Step 2 disbursement)
        process_admin_payout_dual_control(
            self.admin2,
            str(payout.id),
            action="pay",
            bank_transfer_reference="PAYA-987654321",
        )
        payout.refresh_from_db()
        self.assertEqual(payout.status, TeacherPayoutStatus.PAID)
        self.assertIn("PAYA-987654321", payout.admin_notes)

        # Attempting to pay again must raise ValidationError
        with self.assertRaises(ValidationError):
            process_admin_payout_dual_control(
                self.admin2,
                str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-DUPLICATE",
            )

    def test_teacher_statement_masks_sensitive_internal_fields(self):
        """Teacher statement contains financial items but restricts internal admin fields."""
        entry = process_session_completion_ledger(self.booking)
        TeacherTaxIdentity.objects.create(
            teacher=self.teacher,
            national_id_masked="001****345",
            bank_shaba_number="IR120000000000000000000034",
            is_verified=True,
        )

        statement = generate_teacher_statement(self.teacher)
        self.assertEqual(statement["teacher_email"], self.teacher.email)
        self.assertIn("balances", statement)
        self.assertIn("items", statement)
        self.assertEqual(len(statement["items"]), 1)

        first_item = statement["items"][0]
        self.assertEqual(first_item["gross_amount_toman"], 200000)
        self.assertEqual(first_item["commission_amount_toman"], 30000)
        self.assertEqual(first_item["net_amount_toman"], 170000)

        # Verify no staff user or merchant IDs are leaked
        self.assertNotIn("admin_notes", first_item)
        self.assertNotIn("performed_by", first_item)
        self.assertEqual(statement["tax_identity"]["national_id_masked"], "001****345")
        self.assertEqual(statement["tax_identity"]["sheba_masked"], "IR12******************0034")

    def test_rest_api_endpoints_permissions_and_workflows(self):
        """Test API endpoints for balances, statements, payout requests, and tax identity."""
        # 1. Teacher Balance
        self.client.force_authenticate(user=self.teacher)
        res = self.client.get("/api/ledger/teacher/balance/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("available_toman", res.data)
        self.assertIn("pending_toman", res.data)

        # Learner cannot access teacher balance
        self.client.force_authenticate(user=self.learner)
        res = self.client.get("/api/ledger/teacher/balance/")
        self.assertEqual(res.status_code, 403)

        # 2. Tax identity update and masking
        self.client.force_authenticate(user=self.teacher)
        res = self.client.put(
            "/api/ledger/teacher/tax-identity/",
            data={
                "national_id": "0012345678",
                "tax_file_number": "TAX-1403-9988",
                "bank_shaba_number": "IR980120000000001234567890",
                "bank_name": "بانک ملت",
                "account_holder_name": "رضا قاسمی",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["national_id_masked"], "001****678")
        self.assertEqual(res.data["bank_shaba_masked"], "IR98******************7890")

        # 3. Admin reconciliation
        self.client.force_authenticate(user=self.admin)
        res = self.client.get("/api/ledger/admin/reconciliation/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["reconciliation_status"], "BALANCED")
        self.assertIn("escrow_metrics", res.data)
        self.assertIn("ledger_metrics", res.data)


class DynamicCommissionAndWaiverTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email="comm_admin@endoora.com",
            password="AdminPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="Admin",
            last_name="Commission",
        )
        self.teacher = User.objects.create_user(
            email="comm_teacher@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Nima",
            last_name="Teacher",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.learner1 = User.objects.create_user(
            email="comm_learner1@endoora.com",
            password="LearnerPassword123!",
            role=User.Role.LEARNER,
            first_name="Ali",
            last_name="Learner1",
        )
        self.learner2 = User.objects.create_user(
            email="comm_learner2@endoora.com",
            password="LearnerPassword123!",
            role=User.Role.LEARNER,
            first_name="Mina",
            last_name="Learner2",
        )
        # Configure legacy flat-5% + 0% first-session waiver mode explicitly for this suite
        from ledger.models import PlatformCommissionConfig
        cfg = PlatformCommissionConfig.get_solo()
        cfg.tiered_commission_enabled = False
        cfg.default_commission_rate_percent = Decimal("5.00")
        cfg.first_session_waiver_enabled = True
        cfg.save(update_fields=[
            "tiered_commission_enabled",
            "default_commission_rate_percent",
            "first_session_waiver_enabled",
            "updated_at",
        ])

    def _make_paid_booking(self, learner, rate_toman=Decimal("500000"), hours_ahead=2):
        now = timezone.now()
        return SessionBooking.objects.create(
            learner=learner,
            teacher=self.teacher,
            target_skill=RequestSkill.SPEAKING,
            online_format=SessionFormat.VIDEO,
            scheduled_start=now + timedelta(hours=hours_ahead),
            scheduled_end=now + timedelta(hours=hours_ahead + 1),
            rate_toman=rate_toman,
            status=BookingStatus.CONFIRMED,
            is_paid=True,
        )

    def test_first_session_0_percent_waiver_and_second_session_5_percent(self):
        """First session for (teacher, learner1) is 0%; second is 5%; new learner2 also gets 0%."""
        from marketplace.services import create_booking_escrow, complete_session_booking
        from ledger.models import FirstSessionCommissionWaiver, FirstSessionWaiverStatus

        # 1st session with learner1 -> 0% commission
        b1 = self._make_paid_booking(self.learner1, Decimal("500000"))
        e1 = create_booking_escrow(b1)
        self.assertTrue(e1.is_first_session_waiver)
        self.assertEqual(e1.commission_source, "first_session_waiver")
        self.assertEqual(e1.platform_commission_toman, Decimal("0"))
        self.assertEqual(e1.teacher_net_toman, Decimal("500000"))

        # Complete b1 -> waiver marked CONSUMED & ledger entry created with 0 commission
        complete_session_booking(user=self.teacher, booking_id=str(b1.id))
        w1 = FirstSessionCommissionWaiver.objects.get(booking=b1)
        self.assertEqual(w1.status, FirstSessionWaiverStatus.CONSUMED)
        self.assertEqual(w1.waived_commission_toman, Decimal("25000"))  # 5% of 500,000 saved

        led1 = TeacherPayableLedgerEntry.objects.get(booking=b1, entry_type=LedgerEntryType.EARNING_PENDING)
        self.assertEqual(led1.commission_amount_toman, Decimal("0"))
        self.assertEqual(led1.net_amount_toman, Decimal("500000"))

        # 2nd session with SAME learner1 -> 5% default commission (25,000 Toman)
        b2 = self._make_paid_booking(self.learner1, Decimal("500000"), hours_ahead=5)
        e2 = create_booking_escrow(b2)
        self.assertFalse(e2.is_first_session_waiver)
        self.assertEqual(e2.platform_commission_toman, Decimal("25000"))
        self.assertEqual(e2.teacher_net_toman, Decimal("475000"))

        # 1st session with DIFFERENT learner2 -> 0% commission again
        b3 = self._make_paid_booking(self.learner2, Decimal("400000"), hours_ahead=6)
        e3 = create_booking_escrow(b3)
        self.assertTrue(e3.is_first_session_waiver)
        self.assertEqual(e3.platform_commission_toman, Decimal("0"))
        self.assertEqual(e3.teacher_net_toman, Decimal("400000"))

    def test_anti_abuse_cancellation_rules_for_first_session_waiver(self):
        """
        - Learner cancelling first 0% session consumes the waiver (cannot rebook for 0%).
        - Teacher cancelling before start releases waiver up to max_teacher_cancel_waiver_releases (1).
        """
        from marketplace.services import create_booking_escrow, cancel_session_booking
        from ledger.models import FirstSessionCommissionWaiver, FirstSessionWaiverStatus

        # Case A: Learner cancels -> waiver consumed
        b_l = self._make_paid_booking(self.learner1, Decimal("500000"))
        e_l = create_booking_escrow(b_l)
        self.assertTrue(e_l.is_first_session_waiver)
        cancel_session_booking(user=self.learner1, booking_id=str(b_l.id), reason="تغییر برنامه")
        w_l = FirstSessionCommissionWaiver.objects.get(booking=b_l)
        self.assertEqual(w_l.status, FirstSessionWaiverStatus.CONSUMED)

        # Next booking by learner1 does NOT get 0% -> gets 5%
        b_l2 = self._make_paid_booking(self.learner1, Decimal("500000"), hours_ahead=4)
        e_l2 = create_booking_escrow(b_l2)
        self.assertFalse(e_l2.is_first_session_waiver)
        self.assertEqual(e_l2.platform_commission_toman, Decimal("25000"))

        # Case B: Teacher cancels before start -> waiver released once for learner2
        b_t1 = self._make_paid_booking(self.learner2, Decimal("500000"))
        e_t1 = create_booking_escrow(b_t1)
        self.assertTrue(e_t1.is_first_session_waiver)
        cancel_session_booking(user=self.teacher, booking_id=str(b_t1.id), reason="مشکل شخصی مدرس")
        w_t1 = FirstSessionCommissionWaiver.objects.get(booking=b_t1)
        self.assertEqual(w_t1.status, FirstSessionWaiverStatus.RELEASED_BY_TEACHER_CANCEL)

        # Learner2 rebooks -> still eligible for 0%
        b_t2 = self._make_paid_booking(self.learner2, Decimal("500000"), hours_ahead=6)
        e_t2 = create_booking_escrow(b_t2)
        self.assertTrue(e_t2.is_first_session_waiver)

        # Teacher cancels a 2nd time -> exceeds cap (1), so waiver is CONSUMED (anti-collusion)
        cancel_session_booking(user=self.teacher, booking_id=str(b_t2.id), reason="لغو دوم")
        w_t2 = FirstSessionCommissionWaiver.objects.get(booking=b_t2)
        self.assertEqual(w_t2.status, FirstSessionWaiverStatus.CONSUMED)

        b_t3 = self._make_paid_booking(self.learner2, Decimal("500000"), hours_ahead=8)
        e_t3 = create_booking_escrow(b_t3)
        self.assertFalse(e_t3.is_first_session_waiver)
        self.assertEqual(e_t3.platform_commission_toman, Decimal("25000"))

    def test_rate_locking_priority_and_configurable_dispute_window(self):
        """
        - Rate locked at booking/escrow creation is NOT affected by later admin rate changes.
        - Per-teacher override beats product rules; dispute_window_hours=0 matures immediately.
        """
        from marketplace.services import create_booking_escrow, complete_session_booking
        from ledger.models import PlatformCommissionConfig, TeacherCommissionOverride

        cfg = PlatformCommissionConfig.get_solo()
        cfg.first_session_waiver_enabled = False
        cfg.dispute_window_hours = 0  # instant maturity
        cfg.save()

        # Product rule: 8%, Teacher override: 3% -> Teacher override wins
        CommissionRule.objects.create(
            name="قانون ویژه ۸ درصد",
            product_type=CommissionProductType.SESSION_1ON1,
            rate_percentage=Decimal("8.00"),
            priority=20,
            is_active=True,
        )
        TeacherCommissionOverride.objects.create(
            teacher=self.teacher,
            rate_percentage=Decimal("3.00"),
            is_active=True,
            reason="استاد ویژه",
        )

        booking = self._make_paid_booking(self.learner1, Decimal("1000000"))
        escrow = create_booking_escrow(booking)
        self.assertEqual(escrow.commission_source, "teacher_override")
        self.assertEqual(escrow.platform_commission_toman, Decimal("30000"))  # 3% locked
        self.assertEqual(escrow.teacher_net_toman, Decimal("970000"))

        # Now admin changes platform default & disables teacher override -> should NOT affect locked booking!
        TeacherCommissionOverride.objects.filter(teacher=self.teacher).update(is_active=False)
        cfg.default_commission_rate_percent = Decimal("12.00")
        cfg.save()

        complete_session_booking(user=self.teacher, booking_id=str(booking.id))
        entry = TeacherPayableLedgerEntry.objects.get(booking=booking, entry_type=LedgerEntryType.EARNING_PENDING)
        self.assertEqual(entry.commission_amount_toman, Decimal("30000"))  # Still 3%!
        self.assertEqual(entry.net_amount_toman, Decimal("970000"))
        self.assertTrue(entry.is_matured)  # dispute_window_hours=0 -> immediately available!

        balances = compute_teacher_ledger_balances(self.teacher)
        self.assertEqual(balances["available_toman"], 970000)

    def test_admin_commission_apis_audit_logs_and_teacher_preview(self):
        """Verify admin config, quick-adjust (+/-), teacher overrides, waivers, audit log, and teacher preview API."""
        from ledger.models import CommissionAuditLog

        self.client.force_authenticate(user=self.admin)

        # 1. Default config is 5% with first-session waiver ON
        res = self.client.get("/api/ledger/admin/config/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Decimal(str(res.data["default_commission_rate_percent"])), Decimal("5.00"))
        self.assertTrue(res.data["first_session_waiver_enabled"])

        # 2. Quick adjust +1.5% -> 6.5%
        res = self.client.post(
            "/api/ledger/admin/config/quick-adjust/",
            data={"delta": 1.5, "reason": "تست افزایش"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Decimal(str(res.data["default_commission_rate_percent"])), Decimal("6.50"))

        # 3. Quick adjust back to exact 5%
        res = self.client.post(
            "/api/ledger/admin/config/quick-adjust/",
            data={"rate_percentage": 5, "reason": "بازگشت به ۵ درصد"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(Decimal(str(res.data["default_commission_rate_percent"])), Decimal("5.00"))

        # 4. Audit logs recorded both changes
        logs_res = self.client.get("/api/ledger/admin/audit-logs/")
        self.assertEqual(logs_res.status_code, 200)
        self.assertGreaterEqual(len(logs_res.data), 2)
        self.assertEqual(CommissionAuditLog.objects.count(), len(logs_res.data))

        # 5. Waivers report endpoint
        waivers_res = self.client.get("/api/ledger/admin/waivers/")
        self.assertEqual(waivers_res.status_code, 200)
        self.assertIn("summary", waivers_res.data)
        self.assertIn("items", waivers_res.data)

        # 6. Teacher preview API shows 0% for new learner1 and 5% standard
        self.client.force_authenticate(user=self.teacher)
        prev_new = self.client.get(
            f"/api/ledger/teacher/commission-preview/?gross_toman=500000&learner_id={self.learner1.id}"
        )
        self.assertEqual(prev_new.status_code, 200)
        self.assertTrue(prev_new.data["is_first_session_waiver"])
        self.assertEqual(prev_new.data["rate_percentage"], 0.0)
        self.assertEqual(prev_new.data["teacher_net_toman"], 500000)
        self.assertEqual(prev_new.data["standard_rate_percentage"], 5.0)
        self.assertIn("split_payment_metadata", prev_new.data)

        prev_std = self.client.get("/api/ledger/teacher/commission-preview/?gross_toman=500000")
        self.assertEqual(prev_std.status_code, 200)
        self.assertFalse(prev_std.data["is_first_session_waiver"])
        self.assertEqual(prev_std.data["rate_percentage"], 5.0)
        self.assertEqual(prev_std.data["commission_toman"], 25000)
        self.assertEqual(prev_std.data["teacher_net_toman"], 475000)
