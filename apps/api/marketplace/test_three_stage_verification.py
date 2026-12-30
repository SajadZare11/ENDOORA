from __future__ import annotations

import tempfile
from datetime import timedelta

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from marketplace.models import (
    ScopeUpgradeStatus,
    TeacherOnboardingApplication,
    TeacherOnboardingStatus,
    VerificationStageStatus,
)


class TeacherThreeStageVerificationTests(TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmpdir.cleanup)

        self.override = override_settings(ENDOORA_PRIVATE_VERIFICATION_ROOT=self.tmpdir.name)
        self.override.enable()
        self.addCleanup(self.override.disable)

        self.teacher = User.objects.create_user(
            email="candidate@endoora.test",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="سارا",
            last_name="محمدی",
        )
        self.other_teacher = User.objects.create_user(
            email="other.teacher@endoora.test",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
        )
        self.learner = User.objects.create_user(
            email="learner@endoora.test",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
        )
        self.admin = User.objects.create_user(
            email="admin@endoora.test",
            password="StrongPassword123!",
            role=User.Role.ADMINISTRATOR,
            is_staff=True,
            is_superuser=True,
            first_name="مدیر",
            last_name="سیستم",
        )

        self.teacher_client = APIClient()
        self.other_teacher_client = APIClient()
        self.learner_client = APIClient()
        self.admin_client = APIClient()

        self.teacher_client.force_login(self.teacher)
        self.other_teacher_client.force_login(self.other_teacher)
        self.learner_client.force_login(self.learner)
        self.admin_client.force_login(self.admin)

    def _sample_video(self) -> SimpleUploadedFile:
        return SimpleUploadedFile(
            "intro_english.mp4",
            b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom" + b"\x00" * 1024,
            content_type="video/mp4",
        )

    def _sample_id_card(self) -> SimpleUploadedFile:
        return SimpleUploadedFile(
            "national_card.jpg",
            b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00" + b"\x00" * 512,
            content_type="image/jpeg",
        )

    def test_unverified_teacher_cannot_create_class_or_open_learning_hub(self):
        # Unverified teacher cannot access learner dashboard / learning hub
        learn_res = self.teacher_client.get("/api/dashboard/home/")
        self.assertEqual(learn_res.status_code, 403)

        # Unverified teacher cannot create managed class
        cls_res = self.teacher_client.post(
            "/api/teachers/classes/",
            {
                "title": "کلاس آزمایشی",
                "subject": "Speaking",
                "level": "A1",
                "age_group": "adult",
            },
            format="json",
        )
        self.assertEqual(cls_res.status_code, 403)

    def test_stage_ordering_enforced_cannot_skip_to_stage_2_or_3(self):
        # Cannot submit stage 2 (national ID) before stage 1 (video) is approved
        res2 = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-2/",
            {
                "national_id_number": "0012345678",
                "id_card_file": self._sample_id_card(),
            },
            format="multipart",
        )
        self.assertEqual(res2.status_code, 400)

        # Cannot submit stage 3 slots before stage 2 is approved
        res3 = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-3/slots/",
            {"preferred_interview_slots": ["شنبه ۱۸:۰۰ تا ۲۰:۰۰"]},
            format="json",
        )
        self.assertEqual(res3.status_code, 400)

    def test_full_three_stage_flow_private_media_class_scope_and_learning_unlock(self):
        # 1. Stage 1: Teacher uploads English video
        s1_res = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-1/",
            {
                "video_file": self._sample_video(),
                "video_notes": "۵ سال سابقه تدریس کودکان و نوجوانان",
            },
            format="multipart",
        )
        self.assertEqual(s1_res.status_code, 200)
        app_data = s1_res.data["application"]
        app_id = app_data["id"]
        self.assertEqual(app_data["stage_1_status"], VerificationStageStatus.SUBMITTED)
        self.assertEqual(app_data["stage_2_status"], VerificationStageStatus.LOCKED)
        self.assertTrue(app_data["has_uploaded_video"])

        # Admin sees it in stage_1 queue
        q1 = self.admin_client.get("/api/marketplace/admin/teachers/?queue=stage_1")
        self.assertEqual(q1.status_code, 200)
        self.assertEqual(q1.data["count"], 1)
        self.assertEqual(q1.data["stats"]["stage_1_pending"], 1)

        # Admin requests revision on stage 1, then approves after resubmit
        rev1 = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review-stage-1/",
            {"decision": "request_revision", "feedback": "صدای ویدیو کمی ضعیف است."},
            format="json",
        )
        self.assertEqual(rev1.status_code, 200)
        self.assertEqual(rev1.data["application"]["stage_1_status"], VerificationStageStatus.REVISION_REQUESTED)

        s1_resubmit = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-1/",
            {"video_file": self._sample_video()},
            format="multipart",
        )
        self.assertEqual(s1_resubmit.status_code, 200)

        appr1 = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review-stage-1/",
            {"decision": "approve", "feedback": "تسلط زبانی عالی بود."},
            format="json",
        )
        self.assertEqual(appr1.status_code, 200)
        self.assertEqual(appr1.data["application"]["stage_1_status"], VerificationStageStatus.APPROVED)
        self.assertEqual(appr1.data["application"]["stage_2_status"], VerificationStageStatus.NOT_STARTED)

        # 2. Stage 2: Teacher uploads National ID + photo
        s2_res = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-2/",
            {
                "national_id_number": "۰۰۱۲۳۴۵۶۷۸",  # Persian digits should normalize!
                "id_card_file": self._sample_id_card(),
            },
            format="multipart",
        )
        self.assertEqual(s2_res.status_code, 200)
        self.assertEqual(s2_res.data["application"]["national_id_number"], "0012345678")
        self.assertEqual(s2_res.data["application"]["stage_2_status"], VerificationStageStatus.SUBMITTED)
        self.assertTrue(s2_res.data["application"]["has_uploaded_id_card"])

        # Private media security check: owner and admin allowed; other teacher & learner forbidden!
        media_url = f"/api/marketplace/verification/media/{app_id}/id-card/"
        self.assertEqual(self.teacher_client.get(media_url).status_code, 200)
        self.assertEqual(self.admin_client.get(media_url).status_code, 200)
        self.assertEqual(self.other_teacher_client.get(media_url).status_code, 403)
        self.assertEqual(self.learner_client.get(media_url).status_code, 403)

        # Admin approves stage 2 -> stage 3 unlocks
        appr2 = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review-stage-2/",
            {"decision": "approve"},
            format="json",
        )
        self.assertEqual(appr2.status_code, 200)
        self.assertEqual(appr2.data["application"]["stage_2_status"], VerificationStageStatus.APPROVED)
        self.assertEqual(appr2.data["application"]["stage_3_status"], VerificationStageStatus.NOT_STARTED)

        # 3. Stage 3: Teacher proposes slots, Admin schedules online interview, then approves with A1/A2 + kids/teens
        slots_res = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-3/slots/",
            {"preferred_interview_slots": ["دوشنبه ۱۸:۰۰ تا ۲۰:۰۰", "چهارشنبه ۱۶:۰۰ تا ۱۸:۰۰"]},
            format="json",
        )
        self.assertEqual(slots_res.status_code, 200)

        interview_time = (timezone.now() + timedelta(days=2)).isoformat()
        sched_res = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/schedule-interview/",
            {
                "interview_scheduled_at": interview_time,
                "interview_meeting_url": "https://meet.google.com/abc-defg-hij",
                "admin_notes": "جلسه آنلاین ۲۰ دقیقه‌ای",
            },
            format="json",
        )
        self.assertEqual(sched_res.status_code, 200)
        self.assertEqual(sched_res.data["application"]["interview_meeting_url"], "https://meet.google.com/abc-defg-hij")

        # Approving stage 3 without levels or age groups must fail validation
        bad_appr3 = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review-stage-3/",
            {"decision": "approve", "approved_levels": [], "approved_age_groups": []},
            format="json",
        )
        self.assertEqual(bad_appr3.status_code, 400)

        # Proper Stage 3 approval
        appr3 = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review-stage-3/",
            {
                "decision": "approve",
                "approved_levels": ["A1", "A2", "B1"],
                "approved_age_groups": ["kids", "teens"],
                "interview_notes": "انرژی و روش تدریس فوق‌العاده برای کودکان و نوجوانان",
                "feedback": "خوش آمدید! مجوز سطوح A1 تا B1 برای کودکان و نوجوانان فعال شد.",
            },
            format="json",
        )
        self.assertEqual(appr3.status_code, 200)
        self.assertEqual(appr3.data["application"]["status"], TeacherOnboardingStatus.APPROVED)
        self.assertEqual(appr3.data["application"]["current_stage"], 4)
        self.assertEqual(appr3.data["application"]["approved_levels"], ["A1", "A2", "B1"])
        self.assertEqual(appr3.data["application"]["approved_age_groups"], ["kids", "teens"])

        self.teacher.refresh_from_db()
        self.assertTrue(self.teacher.is_teacher_verified)
        self.assertTrue(self.teacher.paid_class_eligible)
        self.assertTrue(self.teacher.marketplace_eligible)

        # 4. Learning hub is now unlocked for this 3-stage verified teacher!
        learn_res = self.teacher_client.get("/api/dashboard/home/")
        self.assertEqual(learn_res.status_code, 200)
        self.assertEqual(learn_res.data["viewer_role"], "teacher")
        self.assertTrue(learn_res.data["is_verified_teacher"])

        # Teacher dashboard exposes approved_levels & approved_age_groups
        tdash = self.teacher_client.get("/api/teachers/dashboard/")
        self.assertEqual(tdash.status_code, 200)
        self.assertEqual(tdash.data["verification_status"], "verified")
        self.assertEqual(tdash.data["approved_levels"], ["A1", "A2", "B1"])
        self.assertEqual(tdash.data["approved_age_groups"], ["kids", "teens"])

        # 5. Class creation enforces approved levels AND age groups!
        ok_cls = self.teacher_client.post(
            "/api/teachers/classes/",
            {"title": "مکالمه کودکان A2", "subject": "Speaking", "level": "A2", "age_group": "yl"},
            format="json",
        )
        self.assertEqual(ok_cls.status_code, 201)
        class_id = ok_cls.data["id"]

        bad_level_cls = self.teacher_client.post(
            "/api/teachers/classes/",
            {"title": "آیلتس پیشرفته C1", "subject": "IELTS", "level": "C1", "age_group": "teen"},
            format="json",
        )
        self.assertEqual(bad_level_cls.status_code, 400)
        self.assertIn("level", bad_level_cls.data)

        bad_age_cls = self.teacher_client.post(
            "/api/teachers/classes/",
            {"title": "مکالمه بزرگسالان B1", "subject": "General", "level": "B1", "age_group": "adult"},
            format="json",
        )
        self.assertEqual(bad_age_cls.status_code, 400)
        self.assertIn("age_group", bad_age_cls.data)

        # Updating existing class to unapproved level must also fail
        bad_patch = self.teacher_client.patch(
            f"/api/teachers/classes/{class_id}/",
            {"level": "C2"},
            format="json",
        )
        self.assertEqual(bad_patch.status_code, 400)

        # 6. Scope upgrade request unlocks new level & age group
        upg = self.teacher_client.post(
            "/api/marketplace/teacher/verification/upgrade-request/",
            {
                "requested_levels": ["B2"],
                "requested_age_groups": ["adults"],
                "reason": "دریافت مدرک CELTA و سابقه تدریس بزرگسالان",
            },
            format="json",
        )
        self.assertEqual(upg.status_code, 201)
        upgrade_id = upg.data["upgrade_request"]["id"]

        appr_upg = self.admin_client.post(
            f"/api/marketplace/admin/teacher-upgrades/{upgrade_id}/review/",
            {"decision": "approve", "admin_notes": "تأیید پس از ارزیابی مجدد"},
            format="json",
        )
        self.assertEqual(appr_upg.status_code, 200)
        self.assertEqual(appr_upg.data["upgrade_request"]["status"], ScopeUpgradeStatus.APPROVED)
        self.assertIn("B2", appr_upg.data["application"]["approved_levels"])
        self.assertIn("adults", appr_upg.data["application"]["approved_age_groups"])

        # Now B2 + adult class creation succeeds!
        ok_cls2 = self.teacher_client.post(
            "/api/teachers/classes/",
            {"title": "بزرگسالان B2", "subject": "General", "level": "B2", "age_group": "adult"},
            format="json",
        )
        self.assertEqual(ok_cls2.status_code, 201)

        # 7. Suspension revokes class creation & learning hub access
        susp = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/privileges/",
            {"suspend": True, "reason": "بررسی انضباطی"},
            format="json",
        )
        self.assertEqual(susp.status_code, 200)
        self.assertEqual(self.teacher_client.get("/api/dashboard/home/").status_code, 403)
        self.assertEqual(
            self.teacher_client.post(
                "/api/teachers/classes/",
                {"title": "کلاس بعد از تعلیق", "subject": "General", "level": "A1", "age_group": "yl"},
                format="json",
            ).status_code,
            403,
        )

    def test_rejection_enforces_cooldown_before_resubmission(self):
        res1 = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-1/",
            {"sample_teaching_url": "https://example.com/english-intro.mp4"},
            format="json",
        )
        self.assertEqual(res1.status_code, 200)
        app_id = res1.data["application"]["id"]

        rej = self.admin_client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review-stage-1/",
            {"decision": "reject", "feedback": "نیاز به تقویت تلفظ", "cooldown_days": 30},
            format="json",
        )
        self.assertEqual(rej.status_code, 200)
        self.assertIsNotNone(rej.data["application"]["reapply_available_at"])

        # Immediate resubmit must be blocked by cooldown
        retry = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-1/",
            {"sample_teaching_url": "https://example.com/english-intro-2.mp4"},
            format="json",
        )
        self.assertEqual(retry.status_code, 400)

    def test_progressive_four_tier_permissions_across_stages(self):
        # --- TIER 0: Unverified fresh teacher ---
        dash0 = self.teacher_client.get("/api/teachers/dashboard/")
        self.assertEqual(dash0.status_code, 200)
        self.assertEqual(dash0.data["stage_permissions"]["tier"], 0)
        self.assertEqual(dash0.data["stage_permissions"]["ai_daily_limit"], 2)

        usage0 = self.teacher_client.get("/api/teachers/usage/")
        self.assertEqual(usage0.status_code, 200)
        self.assertEqual(usage0.data["daily_limit"], 2)

        # Tier 0 cannot create online exams, save custom materials, open grading queue, or set availability
        self.assertEqual(
            self.teacher_client.post(
                "/api/online-exams/",
                {"title": "Draft Exam Tier 0", "exam_type": "quiz"},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.teacher_client.post(
                "/api/teachers/materials/",
                {"title": "Sample Lesson", "material_type": "lesson"},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(self.teacher_client.get("/api/teachers/submissions/queue/").status_code, 403)
        self.assertEqual(self.teacher_client.get("/api/marketplace/teacher/availability/").status_code, 403)

        # --- TIER 1: Stage 1 (English video) approved ---
        s1 = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-1/",
            {"sample_teaching_url": "https://example.com/video-stage1.mp4"},
            format="json",
        )
        self.assertEqual(s1.status_code, 200)
        app_id = s1.data["application"]["id"]
        self.assertEqual(
            self.admin_client.post(
                f"/api/marketplace/admin/teachers/{app_id}/review-stage-1/",
                {"decision": "approve"},
                format="json",
            ).status_code,
            200,
        )

        usage1 = self.teacher_client.get("/api/teachers/usage/")
        self.assertEqual(usage1.data["daily_limit"], 10)
        self.assertEqual(usage1.data["stage_tier"], 1)

        # Tier 1 CAN create draft online exam & save draft material, CANNOT publish exam or download PDF/DOCX or set availability
        exam_res = self.teacher_client.post(
            "/api/online-exams/",
            {"title": "Draft Exam Tier 1", "exam_type": "quiz"},
            format="json",
        )
        self.assertEqual(exam_res.status_code, 201)
        exam_id = exam_res.data["id"]
        self.assertEqual(
            self.teacher_client.post(f"/api/online-exams/{exam_id}/publish/").status_code,
            403,
        )

        mat_res = self.teacher_client.post(
            "/api/teachers/materials/",
            {"title": "Draft Lesson Tier 1", "material_type": "lesson", "raw_markdown": "# Intro"},
            format="json",
        )
        self.assertEqual(mat_res.status_code, 201)
        mat_id = mat_res.data["id"]
        self.assertEqual(
            self.teacher_client.get(f"/api/teachers/materials/{mat_id}/export/pdf/").status_code,
            403,
        )
        self.assertEqual(self.teacher_client.get("/api/marketplace/teacher/availability/").status_code, 403)

        # --- TIER 2: Stage 2 (National ID) approved ---
        s2 = self.teacher_client.post(
            "/api/marketplace/teacher/verification/stage-2/",
            {"national_id_number": "0012345678", "id_card_file": self._sample_id_card()},
            format="multipart",
        )
        self.assertEqual(s2.status_code, 200)
        self.assertEqual(
            self.admin_client.post(
                f"/api/marketplace/admin/teachers/{app_id}/review-stage-2/",
                {"decision": "approve"},
                format="json",
            ).status_code,
            200,
        )

        usage2 = self.teacher_client.get("/api/teachers/usage/")
        self.assertEqual(usage2.data["daily_limit"], 15)
        self.assertEqual(usage2.data["stage_tier"], 2)

        # Tier 2 CAN prepare draft availability schedule, STILL blocked from grading queue & PDF export
        avail2 = self.teacher_client.get("/api/marketplace/teacher/availability/")
        self.assertEqual(avail2.status_code, 200)
        self.assertEqual(avail2.data["availability_mode"], "draft")
        self.assertEqual(
            self.teacher_client.put(
                "/api/marketplace/teacher/availability/",
                {"slots": [{"day_of_week": 0, "start_time": "10:00", "end_time": "12:00"}]},
                format="json",
            ).status_code,
            200,
        )
        self.assertEqual(self.teacher_client.get("/api/teachers/submissions/queue/").status_code, 403)

        # --- TIER 3: Stage 3 (Online interview + scope) approved ---
        self.assertEqual(
            self.admin_client.post(
                f"/api/marketplace/admin/teachers/{app_id}/review-stage-3/",
                {
                    "decision": "approve",
                    "approved_levels": ["A1", "A2"],
                    "approved_age_groups": ["kids"],
                },
                format="json",
            ).status_code,
            200,
        )

        usage3 = self.teacher_client.get("/api/teachers/usage/")
        self.assertEqual(usage3.data["daily_limit"], 30)
        self.assertEqual(usage3.data["stage_tier"], 3)

        avail3 = self.teacher_client.get("/api/marketplace/teacher/availability/")
        self.assertEqual(avail3.status_code, 200)
        self.assertEqual(avail3.data["availability_mode"], "published")
        self.assertEqual(self.teacher_client.get("/api/teachers/submissions/queue/").status_code, 200)
        self.assertEqual(self.teacher_client.get(f"/api/teachers/materials/{mat_id}/export/pdf/").status_code, 200)
