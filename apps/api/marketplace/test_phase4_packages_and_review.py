from datetime import timedelta
from decimal import Decimal

from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from ledger.models import LedgerEntryType, TeacherPayableLedgerEntry
from ledger.payouts import claim_teacher_invite_attribution, get_or_create_teacher_invite_code
from marketplace.entitlements import (
    SCOPE_ACTIVE_CLASS_PERK,
    SCOPE_SELF_STUDY,
    get_user_entitlement_snapshot,
    grant_admin_entitlement,
    user_has_scope,
)
from marketplace.models import (
    BookingStatus,
    HumanReviewSkill,
    HumanReviewStatus,
    PaymentGatewayProvider,
    PaymentOrderType,
    RequestSkill,
    SessionFormat,
    SessionPackageStatus,
)
from marketplace.phase4_services import (
    calculate_session_package_quote,
    complete_ielts_human_review,
    create_ielts_human_review_order,
    create_session_package_order,
    get_ielts_human_review_availability,
)
from marketplace.services import (
    complete_session_booking,
    create_session_booking,
    deposit_to_wallet,
    initiate_checkout,
)
from profiles.models import TeacherProfile


class Phase4PackagesAndHumanReviewTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email="p4_admin@endoora.com",
            password="AdminPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="Admin",
            last_name="Boss",
        )
        self.teacher = User.objects.create_user(
            email="p4_pkg_teacher@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Kaveh",
            last_name="Teacher",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        TeacherProfile.objects.update_or_create(
            user=self.teacher,
            defaults={"hourly_rate_toman": Decimal("400000")},
        )
        self.learner = User.objects.create_user(
            email="p4_pkg_learner@endoora.com",
            password="LearnerPassword123!",
            role=User.Role.LEARNER,
            first_name="Arman",
            last_name="Student",
        )

    def test_package_quotes_4_8_12_and_subscriber_bonus(self):
        # 45 min at 400,000/hr => 300,000/session
        q4 = calculate_session_package_quote(self.teacher, self.learner, total_sessions=4, duration_minutes=45)
        self.assertEqual(q4["unit_price_toman"], 300000)
        self.assertEqual(q4["volume_discount_percent"], 5)
        self.assertEqual(q4["subscriber_bonus_discount_percent"], 0)
        self.assertEqual(q4["total_price_toman"], 1140000)  # 1,200,000 * 0.95

        q8 = calculate_session_package_quote(self.teacher, self.learner, total_sessions=8, duration_minutes=45)
        self.assertEqual(q8["volume_discount_percent"], 10)
        self.assertEqual(q8["total_price_toman"], 2160000)  # 2,400,000 * 0.90

        q12 = calculate_session_package_quote(self.teacher, self.learner, total_sessions=12, duration_minutes=45)
        self.assertEqual(q12["volume_discount_percent"], 15)
        self.assertEqual(q12["total_price_toman"], 3060000)  # 3,600,000 * 0.85

        # Grant active General English subscription -> +5% first-package bonus!
        grant_admin_entitlement(self.learner, scopes=[SCOPE_SELF_STUDY], duration_days=30)
        q4_sub = calculate_session_package_quote(self.teacher, self.learner, total_sessions=4, duration_minutes=45)
        self.assertEqual(q4_sub["subscriber_bonus_discount_percent"], 5)
        self.assertEqual(q4_sub["total_discount_percent"], 10)
        self.assertEqual(q4_sub["total_price_toman"], 1080000)  # 1,200,000 * 0.90

    def test_package_checkout_activates_escrow_perk_and_settles_session_by_session(self):
        # Invited learner -> 3% flat commission on each completed session from the package
        inv = get_or_create_teacher_invite_code(self.teacher)
        claim_teacher_invite_attribution(self.learner, inv.code)

        self.assertFalse(user_has_scope(self.learner, SCOPE_ACTIVE_CLASS_PERK))
        pkg = create_session_package_order(self.learner, self.teacher, total_sessions=4, duration_minutes=45)
        self.assertEqual(pkg.status, SessionPackageStatus.PENDING_PAYMENT)
        self.assertFalse(pkg.is_active)

        # Fund wallet & pay for the package via unified checkout
        deposit_to_wallet(self.learner, pkg.total_price_toman, reference_id="TOPUP-PKG-1")
        checkout_res = initiate_checkout(
            user=self.learner,
            order_type=PaymentOrderType.SESSION_PACKAGE,
            order_id=str(pkg.id),
            amount_toman=pkg.total_price_toman,
            gateway_provider=PaymentGatewayProvider.WALLET,
        )
        self.assertTrue(checkout_res["paid_via_wallet"])

        pkg.refresh_from_db()
        self.assertEqual(pkg.status, SessionPackageStatus.ACTIVE)
        self.assertTrue(pkg.is_active)
        self.assertEqual(pkg.remaining_sessions, 4)

        # Active package automatically unlocks unlimited Leitner via active_class_perk!
        self.assertTrue(user_has_scope(self.learner, SCOPE_ACTIVE_CLASS_PERK))
        snap = get_user_entitlement_snapshot(self.learner)
        self.assertIsNone(snap["limits"]["leitner_card_limit"])

        # Book session #1 using the package -> rate_toman is 0 for learner, remaining_sessions = 3
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill=RequestSkill.SPEAKING,
            scheduled_start=timezone.now() + timedelta(hours=2),
            duration_minutes=45,
            online_format=SessionFormat.VIDEO,
            package=pkg,
        )
        self.assertEqual(booking.rate_toman, Decimal("0"))
        pkg.refresh_from_db()
        self.assertEqual(pkg.remaining_sessions, 3)

        # Complete session #1 -> teacher ledger credited with 1/4 package value minus 3% invite commission!
        complete_session_booking(user=self.teacher, booking_id=str(booking.id))
        led = TeacherPayableLedgerEntry.objects.get(
            booking=booking,
            entry_type=LedgerEntryType.EARNING_PENDING,
        )
        expected_gross = pkg.per_session_settled_toman  # 285,000
        expected_comm = (expected_gross * Decimal("3") / Decimal("100")).quantize(Decimal("1"))  # 8,550
        self.assertEqual(led.gross_amount_toman, expected_gross)
        self.assertEqual(led.commission_amount_toman, expected_comm)
        self.assertEqual(led.net_amount_toman, expected_gross - expected_comm)

    @override_settings(ENDOORA_IELTS_HUMAN_REVIEW_ENABLED=False)
    def test_human_review_blocked_when_feature_flag_off(self):
        avail = get_ielts_human_review_availability()
        self.assertFalse(avail["enabled"])
        self.assertFalse(avail["can_order"])
        with self.assertRaises(Exception):
            create_ielts_human_review_order(
                self.learner,
                skill=HumanReviewSkill.WRITING_TASK2,
                submission_text="This is a sample IELTS essay discussing technology and education in modern society.",
            )

    @override_settings(ENDOORA_IELTS_HUMAN_REVIEW_ENABLED=True, ENDOORA_IELTS_HUMAN_REVIEW_WEEKLY_CAP=1)
    def test_human_review_e2e_checkout_weekly_cap_and_65_percent_examiner_ledger(self):
        avail = get_ielts_human_review_availability()
        self.assertTrue(avail["can_order"])
        self.assertEqual(avail["remaining_this_week"], 1)

        order = create_ielts_human_review_order(
            self.learner,
            skill=HumanReviewSkill.WRITING_TASK2,
            prompt_text="Some people think remote learning is better...",
            submission_text="In contemporary society, remote learning has transformed access to global education significantly.",
        )
        self.assertEqual(order.status, HumanReviewStatus.PENDING_PAYMENT)
        self.assertEqual(order.price_toman, Decimal("190000"))
        self.assertEqual(order.examiner_net_toman, Decimal("123500"))  # 65%
        self.assertEqual(order.platform_commission_toman, Decimal("66500"))  # 35%

        # Pay via wallet -> moves to QUEUED and consumes the weekly cap (1/1)
        deposit_to_wallet(self.learner, Decimal("200000"), reference_id="TOPUP-HREV-1")
        initiate_checkout(
            user=self.learner,
            order_type=PaymentOrderType.IELTS_HUMAN_REVIEW,
            order_id=str(order.id),
            amount_toman=order.price_toman,
            gateway_provider=PaymentGatewayProvider.WALLET,
        )
        order.refresh_from_db()
        self.assertEqual(order.status, HumanReviewStatus.QUEUED)

        # Weekly cap (1) is now full -> second order blocked
        avail_after = get_ielts_human_review_availability()
        self.assertFalse(avail_after["can_order"])
        self.assertEqual(avail_after["remaining_this_week"], 0)

        # Examiner completes review -> 123,500 Toman credited to examiner's payable ledger
        res = complete_ielts_human_review(
            examiner=self.teacher,
            order_id=str(order.id),
            band_score=Decimal("7.5"),
            rubric_scores={"task_response": 7.5, "coherence": 7.5, "lexical": 7.0, "grammar": 7.5},
            feedback_fa="ساختار پاراگراف‌بندی عالی است؛ روی تنوع واژگان آکادمیک در بدنه دوم بیشتر کار کنید.",
        )
        self.assertEqual(res["examiner_net_toman"], 123500)
        self.assertEqual(res["platform_commission_toman"], 66500)
        led = TeacherPayableLedgerEntry.objects.get(reference_code=res["ledger_reference_code"])
        self.assertEqual(led.teacher_id, self.teacher.id)
        self.assertEqual(led.amount_toman, Decimal("123500"))
