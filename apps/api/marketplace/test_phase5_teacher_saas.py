from datetime import timedelta
from decimal import Decimal

from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIClient

from accounts.models import User
from marketplace.entitlements import (
    SCOPE_INSTITUTE_PRO,
    SCOPE_TEACHER_PRO,
    grant_admin_entitlement,
)
from marketplace.models import PaymentGatewayProvider, PaymentOrderType
from marketplace.phase5_teacher_saas import (
    FREE_TEACHER_ACTIVE_EXAMS_LIMIT,
    FREE_TEACHER_ACTIVE_STUDENTS_LIMIT,
    TEACHER_PRO_ACTIVE_STUDENTS_LIMIT,
    build_monthly_parent_progress_report,
    enforce_teacher_exam_limit,
    enforce_teacher_student_limit,
    get_teacher_saas_quota,
)
from marketplace.services import (
    deposit_to_wallet,
    get_active_pricing_plans,
    initiate_checkout,
)
from online_exams.models import OnlineExam
from teachers.models import (
    ClassSession,
    ClassStatus,
    LinkStatus,
    SessionStatus,
    TeacherClass,
    TeacherLearnerLink,
)
from teachers.services import TeacherClassService


@override_settings(ENDOORA_ENFORCE_TEACHER_SAAS_LIMITS=True)
class Phase5TeacherSaasAndReportsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.teacher = User.objects.create_user(
            email="p5_teacher@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Mehdi",
            last_name="Bahrami",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.teacher_class = TeacherClass.objects.create(
            teacher=self.teacher,
            title="کلاس زبان دوازدهم (گروه الف)",
            subject="زبان دوازدهم",
            level="B1",
            status=ClassStatus.ACTIVE,
            max_capacity=50,
        )

    def _create_learner(self, idx: int) -> User:
        return User.objects.create_user(
            email=f"p5_student_{idx}@endoora.com",
            password="StudentPassword123!",
            role=User.Role.LEARNER,
            first_name=f"دانش‌آموز {idx}",
            last_name="تست",
        )

    def test_teacher_pro_and_institute_plans_seeded_and_purchasable(self):
        plans = {p.code: p for p in get_active_pricing_plans()}
        self.assertIn("teacher_pro_1m", plans)
        self.assertIn("institute_pro_1m", plans)
        self.assertEqual(plans["teacher_pro_1m"].price_toman, Decimal("290000"))
        self.assertEqual(plans["institute_pro_1m"].price_toman, Decimal("990000"))

        # Free teacher initially
        q_free = get_teacher_saas_quota(self.teacher)
        self.assertEqual(q_free["tier"], "free")
        self.assertEqual(q_free["active_students_limit"], FREE_TEACHER_ACTIVE_STUDENTS_LIMIT)
        self.assertEqual(q_free["active_exams_limit"], FREE_TEACHER_ACTIVE_EXAMS_LIMIT)

        # Purchase Teacher Pro via unified wallet checkout
        deposit_to_wallet(self.teacher, Decimal("300000"), reference_id="TOPUP-TPRO-1")
        res = initiate_checkout(
            user=self.teacher,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            order_id="teacher_pro_1m",
            amount_toman=Decimal("290000"),
            gateway_provider=PaymentGatewayProvider.WALLET,
        )
        self.assertTrue(res["paid_via_wallet"])

        q_pro = get_teacher_saas_quota(self.teacher)
        self.assertEqual(q_pro["tier"], "teacher_pro")
        self.assertEqual(q_pro["active_students_limit"], TEACHER_PRO_ACTIVE_STUDENTS_LIMIT)
        self.assertIsNone(q_pro["active_exams_limit"])
        self.assertTrue(q_pro["can_export_parent_reports"])

    def test_free_teacher_student_cap_5_and_upgrade_unlocks_30_and_unlimited(self):
        learners = [self._create_learner(i) for i in range(1, 8)]
        # Join first 5 learners successfully
        for i in range(5):
            TeacherClassService.join_class_by_code(learners[i], self.teacher_class.code)

        # 6th learner blocked on free plan
        with self.assertRaises(ValidationError):
            TeacherClassService.join_class_by_code(learners[5], self.teacher_class.code)

        # Existing active student joining a second class of same teacher is allowed
        class2 = TeacherClass.objects.create(
            teacher=self.teacher,
            title="کلاس مکالمه",
            subject="مکالمه",
            level="B1",
            status=ClassStatus.ACTIVE,
            max_capacity=20,
        )
        TeacherClassService.join_class_by_code(learners[0], class2.code)

        # Grant Teacher Pro -> 6th learner now joins cleanly
        grant_admin_entitlement(self.teacher, scopes=[SCOPE_TEACHER_PRO], duration_days=30)
        TeacherClassService.join_class_by_code(learners[5], self.teacher_class.code)

        # Grant Institute Pro -> completely unlimited
        grant_admin_entitlement(self.teacher, scopes=[SCOPE_INSTITUTE_PRO], duration_days=30)
        q_inst = get_teacher_saas_quota(self.teacher)
        self.assertEqual(q_inst["tier"], "institute_pro")
        self.assertIsNone(q_inst["active_students_limit"])
        self.assertTrue(q_inst["can_use_institute_branding"])

    def test_free_teacher_exam_cap_2_closed_exams_exempt_and_pro_unlimited(self):
        # Create 2 active exams (1 draft, 1 published)
        e1 = OnlineExam.objects.create(
            teacher=self.teacher,
            teacher_class=self.teacher_class,
            title="آزمون اول",
            status=OnlineExam.ExamStatus.DRAFT,
        )
        OnlineExam.objects.create(
            teacher=self.teacher,
            teacher_class=self.teacher_class,
            title="آزمون دوم",
            status=OnlineExam.ExamStatus.PUBLISHED,
        )

        # 3rd active exam blocked on free plan
        with self.assertRaises(ValidationError):
            enforce_teacher_exam_limit(self.teacher)

        # Closing exam 1 frees up a slot
        e1.status = OnlineExam.ExamStatus.CLOSED
        e1.save(update_fields=["status"])
        enforce_teacher_exam_limit(self.teacher)

        # Re-open exam 1, then upgrade to Teacher Pro -> unlimited exams
        e1.status = OnlineExam.ExamStatus.PUBLISHED
        e1.save(update_fields=["status"])
        grant_admin_entitlement(self.teacher, scopes=[SCOPE_TEACHER_PRO], duration_days=30)
        enforce_teacher_exam_limit(self.teacher)

    def test_monthly_parent_progress_report_api_and_data(self):
        learner = self._create_learner(99)
        TeacherLearnerLink.objects.create(
            teacher=self.teacher,
            teacher_class=self.teacher_class,
            learner=learner,
            status=LinkStatus.ACTIVE,
        )
        now = timezone.now()
        ClassSession.objects.create(
            teacher_class=self.teacher_class,
            title="جلسه ۱ گرامر",
            scheduled_start=now - timedelta(days=3),
            scheduled_end=now - timedelta(days=3) + timedelta(minutes=60),
            status=SessionStatus.COMPLETED,
        )

        report = build_monthly_parent_progress_report(self.teacher, days=30)
        self.assertEqual(report["summary"]["total_students"], 1)
        self.assertEqual(report["summary"]["total_sessions_completed"], 1)
        self.assertIn(learner.first_name, report["students"][0]["parent_message_fa"])

        # Verify HTTP endpoints
        self.client.force_authenticate(user=self.teacher)
        r_status = self.client.get("/api/marketplace/teacher/saas-status/")
        self.assertEqual(r_status.status_code, 200)
        self.assertEqual(r_status.data["active_students_count"], 1)

        r_rep = self.client.get("/api/marketplace/teacher/monthly-progress-report/?days=30")
        self.assertEqual(r_rep.status_code, 200)
        self.assertEqual(r_rep.data["summary"]["total_students"], 1)
