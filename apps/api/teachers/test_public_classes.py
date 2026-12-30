from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from marketplace.models import (
    PaymentTransaction,
    PaymentTransactionStatus,
    TeacherOnboardingApplication,
    TeacherOnboardingStatus,
    VerificationStageStatus,
)
from marketplace.services import deposit_to_wallet, get_or_create_wallet
from placement.models import PlacementResult, PlacementSession
from profiles.models import TeacherProfile
from teachers.models import (
    LinkStatus,
    PublicClassEnrollment,
    PublicClassWaitlist,
    PublicEnrollmentStatus,
    PublicReviewStatus,
    TeacherClass,
    TeacherLearnerLink,
)

User = get_user_model()


@override_settings(ZARINPAL_SANDBOX=True, DEBUG=True)
class PublicClassesLifecycleTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="admin_pub@endoora.test",
            password="StrongPassword123!",
            role=User.Role.ADMINISTRATOR,
            is_staff=True,
            is_superuser=True,
        )
        self.verified_teacher = User.objects.create_user(
            email="teacher_verified@endoora.test",
            password="StrongPassword123!",
            first_name="کاوه",
            last_name="رضایی",
            role=User.Role.TEACHER,
            is_teacher_verified=True,
            marketplace_eligible=True,
            paid_class_eligible=True,
        )
        TeacherProfile.objects.create(
            user=self.verified_teacher,
            public_name="کاوه رضایی",
            headline="دارنده مدرک DELTA کمبریج و اگزمینر ماک‌تست آیلتس",
            experience_years=12,
        )
        TeacherOnboardingApplication.objects.create(
            teacher=self.verified_teacher,
            status=TeacherOnboardingStatus.APPROVED,
            current_stage=4,
            stage_1_status=VerificationStageStatus.APPROVED,
            stage_2_status=VerificationStageStatus.APPROVED,
            stage_3_status=VerificationStageStatus.APPROVED,
            approved_levels=["B1", "B2", "C1"],
            approved_age_groups=["adults"],
            commission_rate_percent=10,
        )

        self.unverified_teacher = User.objects.create_user(
            email="teacher_unverified@endoora.test",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            is_teacher_verified=False,
        )

        self.learner_b2 = User.objects.create_user(
            email="learner_b2@endoora.test",
            password="StrongPassword123!",
            first_name="سارا",
            last_name="احمدی",
            role=User.Role.LEARNER,
        )
        self.learner_a2 = User.objects.create_user(
            email="learner_a2@endoora.test",
            password="StrongPassword123!",
            first_name="علی",
            last_name="کریمی",
            role=User.Role.LEARNER,
        )
        self.learner_unplaced = User.objects.create_user(
            email="learner_unplaced@endoora.test",
            password="StrongPassword123!",
            first_name="رضا",
            last_name="نوری",
            role=User.Role.LEARNER,
        )

        # Create placement results for learner_b2 (B2) and learner_a2 (A2)
        sess_b2 = PlacementSession.objects.create(
            user=self.learner_b2,
            status=PlacementSession.Status.SUBMITTED,
            expires_at=timezone.now(),
        )
        PlacementResult.objects.create(
            session=sess_b2,
            user=self.learner_b2,
            endoora_index=74,
            cefr_level="B2",
        )
        sess_a2 = PlacementSession.objects.create(
            user=self.learner_a2,
            status=PlacementSession.Status.SUBMITTED,
            expires_at=timezone.now(),
        )
        PlacementResult.objects.create(
            session=sess_a2,
            user=self.learner_a2,
            endoora_index=35,
            cefr_level="A2",
        )

    def _client_for(self, user=None):
        client = APIClient()
        if user is not None:
            client.force_authenticate(user=user)
        return client

    def _public_course_payload(self, **overrides):
        base = {
            "title": "مسترکلاس اسپیکینگ آیلتس (هدف: نمره ۷.۵ و ۸)",
            "description": "تمرین فشرده پارت‌های ۱ تا ۳ با فرمول زمانی PPF و شبیه‌سازی اتاق اگزمینر.",
            "subject": "IELTS Speaking",
            "level": "B2",
            "age_group": "adult",
            "max_capacity": 2,
            "default_duration": 90,
            "schedule_days": ["دوشنبه", "چهارشنبه"],
            "schedule_time_start": "19:00",
            "schedule_time_end": "20:30",
            "is_public": True,
            "public_category": "ielts",
            "public_format": "group",
            "total_sessions": 12,
            "start_date_label": "شنبه آینده",
            "price_toman": 1850000,
            "require_placement": True,
            "prerequisite_note": "نیازمند سطح B2 به بالا",
        }
        base.update(overrides)
        return base

    def test_unverified_teacher_cannot_create_public_course(self):
        client = self._client_for(self.unverified_teacher)
        resp = client.post("/api/teachers/classes/", self._public_course_payload(), format="json")
        self.assertEqual(resp.status_code, 403)

    def test_verified_teacher_scope_and_validation_enforced(self):
        client = self._client_for(self.verified_teacher)
        # Out-of-scope level (A1 not in [B1, B2, C1])
        resp_level = client.post(
            "/api/teachers/classes/",
            self._public_course_payload(level="A1"),
            format="json",
        )
        self.assertIn(resp_level.status_code, (400, 403))

        # Invalid group capacity (>30)
        resp_cap = client.post(
            "/api/teachers/classes/",
            self._public_course_payload(max_capacity=35),
            format="json",
        )
        self.assertEqual(resp_cap.status_code, 400)

        # Invalid paid price (< 10000)
        resp_price = client.post(
            "/api/teachers/classes/",
            self._public_course_payload(price_toman=5000),
            format="json",
        )
        self.assertEqual(resp_price.status_code, 400)

    def test_full_admin_review_publish_placement_payment_lock_and_waitlist_flow(self):
        t_client = self._client_for(self.verified_teacher)
        a_client = self._client_for(self.admin)
        guest_client = self._client_for(None)

        # 1. Teacher creates public course -> pending_review (hidden from /classes)
        create_resp = t_client.post("/api/teachers/classes/", self._public_course_payload(), format="json")
        self.assertEqual(create_resp.status_code, 201)
        course_id = create_resp.data["id"]
        self.assertTrue(create_resp.data["is_public"])
        self.assertEqual(create_resp.data["public_status"], PublicReviewStatus.PENDING_REVIEW)

        catalog_before = guest_client.get("/api/teachers/public-classes/")
        self.assertEqual(catalog_before.status_code, 200)
        self.assertEqual(catalog_before.data["total"], 0)

        # 2. Non-admin cannot review
        non_admin_resp = t_client.post(
            f"/api/teachers/admin/public-classes/{course_id}/review/",
            {"action": "approve"},
            format="json",
        )
        self.assertEqual(non_admin_resp.status_code, 403)

        # 3. Admin requests changes (feedback required)
        rc_resp = a_client.post(
            f"/api/teachers/admin/public-classes/{course_id}/review/",
            {"action": "request_changes", "feedback": "لطفاً سرفصل را شفاف‌تر بنویسید."},
            format="json",
        )
        self.assertEqual(rc_resp.status_code, 200)
        self.assertEqual(rc_resp.data["course"]["public_status"], PublicReviewStatus.CHANGES_REQUESTED)

        # Teacher updates description -> automatically returns to pending_review
        edit_resp = t_client.patch(
            f"/api/teachers/classes/{course_id}/",
            {"description": "تمرین فشرده پارت‌های ۱ تا ۳ + تحلیل خطاهای صوتی و شبیه‌سازی کامل آزمون."},
            format="json",
        )
        self.assertEqual(edit_resp.status_code, 200)
        self.assertEqual(edit_resp.data["public_status"], PublicReviewStatus.PENDING_REVIEW)

        # 4. Admin approves -> now published on /classes with TeacherProfile metadata
        approve_resp = a_client.post(
            f"/api/teachers/admin/public-classes/{course_id}/review/",
            {"action": "approve"},
            format="json",
        )
        self.assertEqual(approve_resp.status_code, 200)
        self.assertEqual(approve_resp.data["course"]["public_status"], PublicReviewStatus.PUBLISHED)

        catalog_after = guest_client.get("/api/teachers/public-classes/")
        self.assertEqual(catalog_after.data["total"], 1)
        card = catalog_after.data["courses"][0]
        self.assertEqual(card["teacher"]["name_fa"], "استاد کاوه رضایی")
        self.assertEqual(card["teacher"]["experience_years"], 12)
        self.assertTrue(card["teacher"]["verified"])
        self.assertEqual(card["price_toman"], 1850000)

        # 5. Editing public field before 1st enrollment resets to pending_review
        pre_enroll_edit = t_client.patch(
            f"/api/teachers/classes/{course_id}/",
            {"price_toman": 1900000},
            format="json",
        )
        self.assertEqual(pre_enroll_edit.status_code, 200)
        self.assertEqual(pre_enroll_edit.data["public_status"], PublicReviewStatus.PENDING_REVIEW)

        # Re-approve
        a_client.post(
            f"/api/teachers/admin/public-classes/{course_id}/review/",
            {"action": "approve"},
            format="json",
        )

        # 6. Placement gate: unplaced and A2 learners blocked
        unplaced_client = self._client_for(self.learner_unplaced)
        res_unplaced = unplaced_client.post(
            f"/api/teachers/public-classes/{course_id}/enroll/",
            {"gateway_provider": "wallet"},
            format="json",
        )
        self.assertEqual(res_unplaced.status_code, 400)

        a2_client = self._client_for(self.learner_a2)
        res_a2 = a2_client.post(
            f"/api/teachers/public-classes/{course_id}/enroll/",
            {"gateway_provider": "wallet"},
            format="json",
        )
        self.assertEqual(res_a2.status_code, 400)

        # 7. Paid enrollment via Wallet 1-Click for learner_b2
        deposit_to_wallet(
            user=self.learner_b2,
            amount_toman=Decimal("2500000"),
            reference_id="TEST-TOPUP",
            description="شارژ تستی",
        )
        b2_client = self._client_for(self.learner_b2)
        enroll_wallet_resp = b2_client.post(
            f"/api/teachers/public-classes/{course_id}/enroll/",
            {"student_notes": "هدف نمره ۸", "gateway_provider": "wallet"},
            format="json",
        )
        self.assertEqual(enroll_wallet_resp.status_code, 200)
        self.assertTrue(enroll_wallet_resp.data["enrolled"])
        self.assertTrue(enroll_wallet_resp.data["paid_via_wallet"])

        # Verify TeacherLearnerLink activated + commission split credited to teacher wallet
        link = TeacherLearnerLink.objects.get(teacher_class_id=course_id, learner=self.learner_b2)
        self.assertEqual(link.status, LinkStatus.ACTIVE)
        enrollment = PublicClassEnrollment.objects.get(teacher_class_id=course_id, learner=self.learner_b2)
        self.assertEqual(enrollment.status, PublicEnrollmentStatus.ENROLLED)
        self.assertEqual(enrollment.commission_rate_percent, 10)
        self.assertEqual(enrollment.platform_commission_toman, 190000)
        self.assertEqual(enrollment.teacher_net_toman, 1710000)
        teacher_wallet = get_or_create_wallet(self.verified_teacher)
        self.assertEqual(teacher_wallet.balance_toman, Decimal("1710000"))

        # Verify my-enrollments banner API returns this course
        my_enr_resp = b2_client.get("/api/teachers/public-classes/my-enrollments/")
        self.assertEqual(my_enr_resp.status_code, 200)
        self.assertEqual(len(my_enr_resp.data["enrollments"]), 1)

        # 8. Post-enrollment contractual field locking enforced
        locked_edit = t_client.patch(
            f"/api/teachers/classes/{course_id}/",
            {"price_toman": 1200000},
            format="json",
        )
        self.assertEqual(locked_edit.status_code, 400)

        # Operational edit + increasing capacity still allowed!
        ok_edit = t_client.patch(
            f"/api/teachers/classes/{course_id}/",
            {"coursebook": "Cambridge IELTS 19", "max_capacity": 2},
            format="json",
        )
        self.assertEqual(ok_edit.status_code, 200)
        self.assertTrue(ok_edit.data["contractual_fields_locked"])

        # 9. Second learner enrolls via Sandbox Gateway -> fills capacity (2/2)
        learner_c1 = User.objects.create_user(
            email="learner_c1@endoora.test",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
        )
        sess_c1 = PlacementSession.objects.create(
            user=learner_c1,
            status=PlacementSession.Status.SUBMITTED,
            expires_at=timezone.now(),
        )
        PlacementResult.objects.create(session=sess_c1, user=learner_c1, endoora_index=88, cefr_level="C1")
        c1_client = self._client_for(learner_c1)

        gw_resp = c1_client.post(
            f"/api/teachers/public-classes/{course_id}/enroll/",
            {"gateway_provider": "sandbox"},
            format="json",
        )
        self.assertEqual(gw_resp.status_code, 200)
        self.assertTrue(gw_resp.data["requires_payment"])
        authority = gw_resp.data["authority"]
        self.assertTrue(authority)

        verify_resp = c1_client.post(
            "/api/marketplace/checkout/verify/",
            {"authority": authority, "status": "OK"},
            format="json",
        )
        self.assertEqual(verify_resp.status_code, 200)
        self.assertEqual(verify_resp.data["result"]["status"], PaymentTransactionStatus.PAID)
        self.assertEqual(verify_resp.data["result"]["public_class_id"], course_id)
        self.assertTrue(
            TeacherLearnerLink.objects.filter(
                teacher_class_id=course_id,
                learner=learner_c1,
                status=LinkStatus.ACTIVE,
            ).exists()
        )

        # 10. Capacity now full (2/2): third learner blocked from enrolling, joins waitlist, teacher sees waitlist
        learner_wait = User.objects.create_user(
            email="learner_wait@endoora.test",
            password="StrongPassword123!",
            first_name="مهسا",
            last_name="راد",
            role=User.Role.LEARNER,
        )
        sess_w = PlacementSession.objects.create(
            user=learner_wait,
            status=PlacementSession.Status.SUBMITTED,
            expires_at=timezone.now(),
        )
        PlacementResult.objects.create(session=sess_w, user=learner_wait, endoora_index=78, cefr_level="B2")
        w_client = self._client_for(learner_wait)

        full_resp = w_client.post(
            f"/api/teachers/public-classes/{course_id}/enroll/",
            {"gateway_provider": "sandbox"},
            format="json",
        )
        self.assertEqual(full_resp.status_code, 400)

        wl_join = w_client.post(
            f"/api/teachers/public-classes/{course_id}/waitlist/",
            {"student_notes": "در صورت باز شدن صندلی خبر دهید"},
            format="json",
        )
        self.assertEqual(wl_join.status_code, 201)
        self.assertEqual(PublicClassWaitlist.objects.filter(teacher_class_id=course_id).count(), 1)

        t_wl = t_client.get(f"/api/teachers/classes/{course_id}/waitlist/")
        self.assertEqual(t_wl.status_code, 200)
        self.assertEqual(t_wl.data["count"], 1)
        self.assertEqual(t_wl.data["waitlist"][0]["learner_email"], "learner_wait@endoora.test")

        # 11. Teacher closes registration -> removed from public catalog; reopens -> visible again
        close_resp = t_client.post(
            f"/api/teachers/classes/{course_id}/public-action/",
            {"action": "close"},
            format="json",
        )
        self.assertEqual(close_resp.status_code, 200)
        self.assertEqual(close_resp.data["public_status"], PublicReviewStatus.CLOSED)
        self.assertEqual(guest_client.get("/api/teachers/public-classes/").data["total"], 0)

        reopen_resp = t_client.post(
            f"/api/teachers/classes/{course_id}/public-action/",
            {"action": "reopen"},
            format="json",
        )
        self.assertEqual(reopen_resp.status_code, 200)
        self.assertEqual(reopen_resp.data["public_status"], PublicReviewStatus.PUBLISHED)
        self.assertEqual(guest_client.get("/api/teachers/public-classes/").data["total"], 1)

    def test_free_course_enrolls_immediately_without_payment(self):
        t_client = self._client_for(self.verified_teacher)
        a_client = self._client_for(self.admin)
        l_client = self._client_for(self.learner_unplaced)

        create_resp = t_client.post(
            "/api/teachers/classes/",
            self._public_course_payload(
                title="کارگاه رایگان رفع اشکال گرامر B1",
                level="B1",
                price_toman=0,
                require_placement=False,
                max_capacity=20,
            ),
            format="json",
        )
        self.assertEqual(create_resp.status_code, 201)
        cid = create_resp.data["id"]

        a_client.post(f"/api/teachers/admin/public-classes/{cid}/review/", {"action": "approve"}, format="json")

        enroll_resp = l_client.post(f"/api/teachers/public-classes/{cid}/enroll/", {}, format="json")
        self.assertEqual(enroll_resp.status_code, 200)
        self.assertTrue(enroll_resp.data["enrolled"])
        self.assertFalse(enroll_resp.data["requires_payment"])
        self.assertTrue(
            TeacherLearnerLink.objects.filter(
                teacher_class_id=cid,
                learner=self.learner_unplaced,
                status=LinkStatus.ACTIVE,
            ).exists()
        )
