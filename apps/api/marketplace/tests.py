from marketplace.models import (
    TeacherAvailabilitySlot,
    TeacherTimeOff,
    TeacherAvailabilitySetting,
    DayOfWeek,
)
from marketplace.services import (
    get_teacher_weekly_schedule,
    save_teacher_weekly_schedule,
    list_teacher_time_off,
    add_teacher_time_off,
    delete_teacher_time_off,
    get_or_create_availability_settings,
    update_availability_settings,
    generate_teacher_available_slots,
)
from datetime import time, date, datetime
import zoneinfo

from decimal import Decimal
from datetime import timedelta
from django.test import TestCase, override_settings
from django.core.exceptions import PermissionDenied, ValidationError
from rest_framework.exceptions import PermissionDenied as DRFPermissionDenied, ValidationError as DRFValidationError
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase
from accounts.models import User
from marketplace.models import (
    MarketplaceRequest,
    TeacherOffer,
    SessionBooking,
    RequestSkill,
    CEFRLevel,
    SessionFormat,
    RequestStatus,
    OfferStatus,
    BookingStatus,
    TeacherPayoutStatus,
)
from profiles.models import TeacherProfile
from marketplace.services import (
    create_learn_now_request,
    list_teacher_feed,
    submit_teacher_offer,
    withdraw_teacher_offer,
    accept_teacher_offer,
    cancel_learner_request,
    create_session_booking,
    check_schedule_conflict,
    request_booking_reschedule,
    respond_booking_reschedule,
    cancel_session_booking,
    start_session_booking,
    complete_session_booking,
)


class MarketplaceDay37Tests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.learner = User.objects.create_user(
            email="learner_day38@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Sara",
            last_name="Mohammadi",
            phone="09121112233",
        )
        self.verified_teacher = User.objects.create_user(
            email="teacher_verified_day38@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Reza",
            last_name="Karimi",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.unverified_teacher = User.objects.create_user(
            email="teacher_unverified_day38@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Ali",
            last_name="Rostami",
            is_teacher_verified=False,
            marketplace_eligible=False,
        )

    def test_teacher_eligibility_endpoint(self):
        self.client.force_authenticate(user=self.verified_teacher)
        res = self.client.get("/api/marketplace/eligibility/")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data["can_access_feed"])
        self.assertTrue(res.data["is_teacher_verified"])
        self.assertTrue(res.data["marketplace_eligible"])

        self.client.force_authenticate(user=self.unverified_teacher)
        res = self.client.get("/api/marketplace/eligibility/")
        self.assertEqual(res.status_code, 200)
        self.assertFalse(res.data["can_access_feed"])

    def test_unverified_teacher_forbidden_from_feed(self):
        self.client.force_authenticate(user=self.unverified_teacher)
        res = self.client.get("/api/marketplace/requests/")
        self.assertEqual(res.status_code, 403)

    def test_learner_create_request(self):
        self.client.force_authenticate(user=self.learner)
        payload = {
            "target_skill": "speaking",
            "target_subskill": "IELTS Part 2 Cue Card",
            "target_cefr_level": "B2",
            "short_description": "نیاز به تقویت لغات سطح پیشرفته و روانی گفتار برای آزمون آیلتس ماه آینده.",
            "preferred_time_window": "today_evening",
            "duration_minutes": 45,
            "online_format": "video",
            "budget_max_toman": 350000,
        }
        res = self.client.post("/api/marketplace/requests/", data=payload, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "open")
        self.assertEqual(res.data["target_skill"], "speaking")
        self.assertEqual(MarketplaceRequest.objects.count(), 1)

    def test_learner_privacy_masked_in_teacher_feed(self):
        req = create_learn_now_request(
            learner=self.learner,
            target_skill=RequestSkill.SPEAKING,
            short_description="تمرین مکالمه انگلیسی برای مصاحبه کاری",
            target_cefr_level=CEFRLevel.B2,
        )

        self.client.force_authenticate(user=self.verified_teacher)
        res = self.client.get("/api/marketplace/requests/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 1)
        feed_item = res.data["requests"][0]

        self.assertNotIn("email", feed_item)
        self.assertNotIn("phone", feed_item)
        self.assertNotIn(self.learner.email, str(res.content))
        self.assertNotIn(self.learner.phone, str(res.content))
        self.assertEqual(feed_item["learner_display_name"], "Sara M.")

    def test_teacher_offer_flow_and_acceptance_creates_booking(self):
        req = create_learn_now_request(
            learner=self.learner,
            target_skill=RequestSkill.WRITING,
            short_description="تصحیح رایتینگ تسک ۲ آیلتس",
            target_cefr_level=CEFRLevel.B2,
        )

        self.client.force_authenticate(user=self.verified_teacher)
        future_start = timezone.now() + timedelta(days=2)
        offer_payload = {
            "rate_toman": 320000,
            "intro_note": "سلام سارا عزیز، با سابقه ۸ سال تصحیح و تدریس تخصصی آیلتس، در ۴۵ دقیقه مقاله شما را تحلیل می‌کنیم.",
            "proposed_start_time": future_start.isoformat(),
            "duration_minutes": 45,
            "online_format": "video",
        }
        res = self.client.post(f"/api/marketplace/requests/{req.id}/offers/", data=offer_payload, format="json")
        self.assertEqual(res.status_code, 201)
        offer_id = res.data["id"]

        req.refresh_from_db()
        self.assertEqual(req.status, RequestStatus.MATCHED)

        # Learner accepts offer -> creates SessionBooking
        self.client.force_authenticate(user=self.learner)
        accept_res = self.client.post(f"/api/marketplace/offers/{offer_id}/accept/")
        self.assertEqual(accept_res.status_code, 200)
        self.assertEqual(accept_res.data["status"], "booked")
        self.assertTrue("booking_id" in accept_res.data)

        booking_id = accept_res.data["booking_id"]
        booking = SessionBooking.objects.get(id=booking_id)
        self.assertEqual(booking.status, BookingStatus.CONFIRMED)
        self.assertEqual(booking.learner, self.learner)
        self.assertEqual(booking.teacher, self.verified_teacher)
        self.assertEqual(booking.rate_toman, Decimal("320000"))

    def test_booking_conflict_prevention(self):
        # Create confirmed booking for teacher
        start1 = timezone.now() + timedelta(days=1, hours=10)
        b1 = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("300000"),
            scheduled_start=start1,
            duration_minutes=60,
        )
        self.assertEqual(b1.status, BookingStatus.CONFIRMED)

        # Attempt to create conflicting booking for same teacher overlapping by 30 mins
        overlap_start = start1 + timedelta(minutes=30)
        other_learner = User.objects.create_user(
            email="other_learner@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
        )

        with self.assertRaises(Exception) as ctx:
            create_session_booking(
                learner=other_learner,
                teacher=self.verified_teacher,
                target_skill="grammar",
                rate_toman=Decimal("250000"),
                scheduled_start=overlap_start,
                duration_minutes=45,
            )
        self.assertIn("مدرس در بازه زمانی درخواستی دارای جلسه دیگری است", str(ctx.exception))

    def test_booking_reschedule_negotiation_flow(self):
        start = timezone.now() + timedelta(days=3, hours=14)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("280000"),
            scheduled_start=start,
            duration_minutes=45,
        )
        booking.status = BookingStatus.CONFIRMED
        booking.is_paid = True
        booking.save(update_fields=["status", "is_paid"])

        # 1. Learner requests reschedule
        self.client.force_authenticate(user=self.learner)
        new_start = timezone.now() + timedelta(days=4, hours=16)
        reschedule_payload = {
            "new_start_time": new_start.isoformat(),
            "note": "امکان دارد جلسه را یک روز بعدتر برگزار کنیم؟",
        }
        res = self.client.post(f"/api/marketplace/bookings/{booking.id}/reschedule/", data=reschedule_payload, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "reschedule_requested")

        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.RESCHEDULE_REQUESTED)

        # 2. Teacher responds and accepts
        self.client.force_authenticate(user=self.verified_teacher)
        accept_res = self.client.post(f"/api/marketplace/bookings/{booking.id}/reschedule/respond/", data={"accept": True}, format="json")
        self.assertEqual(accept_res.status_code, 200)
        self.assertEqual(accept_res.data["status"], "confirmed")

        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.CONFIRMED)
        self.assertEqual(booking.scheduled_start, new_start)

    def test_booking_cancellation_with_reason(self):
        start = timezone.now() + timedelta(days=2, hours=11)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="ielts_prep",
            rate_toman=Decimal("400000"),
            scheduled_start=start,
        )

        self.client.force_authenticate(user=self.learner)
        cancel_payload = {"reason": "متاسفانه به دلیل سفر کاری امکان حضور ندارم."}
        res = self.client.post(f"/api/marketplace/bookings/{booking.id}/cancel/", data=cancel_payload, format="json")
        self.assertEqual(res.status_code, 200)

        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.CANCELLED_BY_LEARNER)
        self.assertEqual(booking.cancellation_reason, cancel_payload["reason"])

    def test_booking_session_lifecycle_start_and_complete(self):
        # Start time inside current window
        now = timezone.now()
        start = now - timedelta(minutes=5)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("350000"),
            scheduled_start=start,
            duration_minutes=45,
        )
        booking.status = BookingStatus.CONFIRMED
        booking.is_paid = True
        booking.save(update_fields=["status", "is_paid"])

        self.client.force_authenticate(user=self.verified_teacher)
        # Start session
        start_res = self.client.post(f"/api/marketplace/bookings/{booking.id}/start/")
        self.assertEqual(start_res.status_code, 200)
        self.assertEqual(start_res.data["status"], "in_progress")

        # Complete session
        complete_res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/complete/",
            data={"session_notes": "تمرین عالی روی بخش سوالات تافل و تلفظ صحیح فونتیک."},
            format="json",
        )
        self.assertEqual(complete_res.status_code, 200)
        self.assertEqual(complete_res.data["status"], "completed")

        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.COMPLETED)
        self.assertIn("تمرین عالی", booking.session_notes)

    def test_teacher_offer_withdrawal(self):
        req = create_learn_now_request(
            learner=self.learner,
            target_skill="speaking",
            short_description="مکالمه روزمره",
            duration_minutes=45,
            online_format="video",
        )
        offer = submit_teacher_offer(
            request_id=req.id,
            teacher=self.verified_teacher,
            rate_toman=Decimal("250000"),
            intro_note="آماده برگزاری جلسه فشرده هستم.",
        )
        self.client.force_authenticate(user=self.verified_teacher)
        res = self.client.post(f"/api/marketplace/offers/{offer.id}/withdraw/")
        self.assertEqual(res.status_code, 200)
        offer.refresh_from_db()
        self.assertEqual(offer.status, OfferStatus.WITHDRAWN)

    def test_learner_request_cancellation(self):
        req = create_learn_now_request(
            learner=self.learner,
            target_skill="writing",
            short_description="تصحیح رایتینگ تسک ۲",
            duration_minutes=60,
            online_format="async_review",
        )
        offer = submit_teacher_offer(
            request_id=req.id,
            teacher=self.verified_teacher,
            rate_toman=Decimal("200000"),
            intro_note="بررسی دقیق رایتینگ ظرف ۲ ساعت.",
        )
        self.client.force_authenticate(user=self.learner)
        res = self.client.post(f"/api/marketplace/requests/{req.id}/cancel/")
        self.assertEqual(res.status_code, 200)
        req.refresh_from_db()
        offer.refresh_from_db()
        self.assertEqual(req.status, RequestStatus.CANCELLED)
        self.assertEqual(offer.status, OfferStatus.DECLINED)



    def test_public_teacher_directory_filtering_and_search(self):
        # Configure verified teacher profile
        prof, _ = TeacherProfile.objects.get_or_create(user=self.verified_teacher)
        prof.headline = "مدرس برتر آیلتس و دارنده مدرک بین‌المللی CELTA"
        prof.specialties = ["speaking", "ielts_prep"]
        prof.hourly_rate_toman = Decimal("350000")
        prof.save()

        # 1. Anonymous user can access public directory
        anon_client = APIClient()
        res = anon_client.get("/api/marketplace/teachers/")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(res.data["count"], 1)

        # Unverified teacher should not appear
        teacher_ids = [t["id"] for t in res.data["teachers"]]
        self.assertIn(str(self.verified_teacher.id), teacher_ids)
        self.assertNotIn(str(self.unverified_teacher.id), teacher_ids)

        # 2. Filter by skill
        skill_res = anon_client.get("/api/marketplace/teachers/?skill=speaking")
        self.assertEqual(skill_res.status_code, 200)
        self.assertGreaterEqual(len(skill_res.data["teachers"]), 1)

        # 3. Search query
        search_res = anon_client.get("/api/marketplace/teachers/?search=CELTA")
        self.assertEqual(search_res.status_code, 200)
        self.assertGreaterEqual(len(search_res.data["teachers"]), 1)

    def test_teacher_public_profile_social_proof_aggregation(self):
        anon_client = APIClient()
        res = anon_client.get(f"/api/marketplace/teachers/{self.verified_teacher.id}/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["id"], str(self.verified_teacher.id))
        self.assertIn("social_proof", res.data)
        self.assertIn("average_rating", res.data["social_proof"])
        self.assertIn("rating_breakdown", res.data["social_proof"])

    def test_verified_learner_review_submission_on_completed_session(self):
        # Create completed booking
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("300000"),
            scheduled_start=start,
            duration_minutes=45,
        )
        # Transition to completed
        booking.status = BookingStatus.COMPLETED
        booking.save()

        self.client.force_authenticate(user=self.learner)
        review_payload = {
            "overall_rating": 5,
            "rating_teaching": 5,
            "rating_punctuality": 4,
            "rating_communication": 5,
            "comment": "استاد فوق‌العاده صبور و دقیق بودند و ایرادات لهجه را با تمرین اصلاح کردند.",
            "is_anonymous": False,
        }
        res = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data=review_payload, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "success")
        self.assertEqual(res.data["review"]["overall_rating"], 5)
        self.assertEqual(res.data["review"]["masked_display_name"], "Sara M.")

        # Check public profile reviews list
        anon_client = APIClient()
        rev_res = anon_client.get(f"/api/marketplace/teachers/{self.verified_teacher.id}/reviews/")
        self.assertEqual(rev_res.status_code, 200)
        self.assertGreaterEqual(rev_res.data["count"], 1)

    def test_uncompleted_session_review_blocked(self):
        start = timezone.now() + timedelta(days=2)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="writing",
            rate_toman=Decimal("250000"),
            scheduled_start=start,
        )
        # Session is CONFIRMED, not completed
        self.assertEqual(booking.status, BookingStatus.CONFIRMED)

        self.client.force_authenticate(user=self.learner)
        payload = {
            "overall_rating": 5,
            "comment": "جلسه هنوز شروع نشده اما می‌خواهم نظر بدهم.",
        }
        res = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data=payload, format="json")
        self.assertEqual(res.status_code, 400)

    def test_non_participant_review_forbidden(self):
        other_learner = User.objects.create_user(
            email="intruder@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
        )
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="grammar",
            rate_toman=Decimal("200000"),
            scheduled_start=start,
        )
        booking.status = BookingStatus.COMPLETED
        booking.save()

        self.client.force_authenticate(user=other_learner)
        payload = {
            "overall_rating": 1,
            "comment": "من اصلاً در این کلاس نبودم ولی نقد می‌نویسم.",
        }
        res = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data=payload, format="json")
        self.assertEqual(res.status_code, 403)

    def test_duplicate_review_on_same_session_blocked(self):
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("280000"),
            scheduled_start=start,
        )
        booking.status = BookingStatus.COMPLETED
        booking.save()

        self.client.force_authenticate(user=self.learner)
        payload = {
            "overall_rating": 5,
            "comment": "نظر اولیه با کیفیت عالی و رضایت کامل.",
        }
        res1 = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data=payload, format="json")
        self.assertEqual(res1.status_code, 201)

        # Duplicate submit
        res2 = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data=payload, format="json")
        self.assertEqual(res2.status_code, 400)

    def test_teacher_reply_to_review(self):
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("300000"),
            scheduled_start=start,
        )
        booking.status = BookingStatus.COMPLETED
        booking.save()

        self.client.force_authenticate(user=self.learner)
        rev_res = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data={
            "overall_rating": 5,
            "comment": "تدریس بسیار اصولی و کاربردی بود. سپاسگزارم.",
        }, format="json")
        review_id = rev_res.data["review"]["id"]

        # Teacher posts reply
        self.client.force_authenticate(user=self.verified_teacher)
        reply_res = self.client.post(f"/api/marketplace/reviews/{review_id}/reply/", data={
            "reply_text": "سپاس از شما سارای گرامی، پیشرفت شما در تسک‌های اسپیکینگ بسیار چشمگیر بود.",
        }, format="json")
        self.assertEqual(reply_res.status_code, 200)
        self.assertEqual(reply_res.data["status"], "success")
        self.assertIn("پیشرفت شما", reply_res.data["review"]["teacher_reply"])

    def test_review_moderation_pii_detection(self):
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("300000"),
            scheduled_start=start,
        )
        booking.status = BookingStatus.COMPLETED
        booking.save()

        self.client.force_authenticate(user=self.learner)
        # Contains Iranian phone number
        pii_payload = {
            "overall_rating": 4,
            "comment": "استاد عالی بودند. شماره تماس من 09121234567 است لطفاً در واتساپ پیام دهید.",
        }
        res = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data=pii_payload, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["review"]["status"], "pending_moderation")

    def test_review_flagging_workflow(self):
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("300000"),
            scheduled_start=start,
        )
        booking.status = BookingStatus.COMPLETED
        booking.save()

        self.client.force_authenticate(user=self.learner)
        rev_res = self.client.post(f"/api/marketplace/bookings/{booking.id}/review/", data={
            "overall_rating": 5,
            "comment": "کلاس فوق‌العاده موثر و مفید برای آزمون تافل بود.",
        }, format="json")
        review_id = rev_res.data["review"]["id"]

        # Flag review
        flag_res = self.client.post(f"/api/marketplace/reviews/{review_id}/flag/", data={
            "reason": "محتوای اسپم یا مشکوک به تخلف تبلیغاتی.",
        }, format="json")
        self.assertEqual(flag_res.status_code, 200)
        self.assertEqual(flag_res.data["status"], "success")


# Aliases for contract test runners
MarketplaceDay38Tests = MarketplaceDay37Tests
MarketplaceDay39Tests = MarketplaceDay37Tests



class MarketplaceDay40Tests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.learner = User.objects.create_user(
            email="learner_day40@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Maryam",
            last_name="Rad",
            phone="09123334455",
        )
        self.verified_teacher = User.objects.create_user(
            email="teacher_day40_v@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Farhad",
            last_name="Alavi",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.unverified_teacher = User.objects.create_user(
            email="teacher_day40_uv@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Nima",
            last_name="Shams",
            is_teacher_verified=False,
            marketplace_eligible=False,
        )

    def test_save_and_get_weekly_schedule(self):
        self.client.force_authenticate(user=self.verified_teacher)
        payload = {
            "schedule": [
                {
                    "day_of_week": DayOfWeek.SATURDAY,
                    "start_time": "09:00:00",
                    "end_time": "13:00:00",
                    "is_active": True,
                },
                {
                    "day_of_week": DayOfWeek.MONDAY,
                    "start_time": "14:00:00",
                    "end_time": "18:00:00",
                    "is_active": True,
                },
            ]
        }
        res = self.client.put("/api/marketplace/teacher/availability/", data=payload, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data["schedule"]), 2)

        # Retrieve schedule
        get_res = self.client.get("/api/marketplace/teacher/availability/")
        self.assertEqual(get_res.status_code, 200)
        self.assertEqual(len(get_res.data["schedule"]), 2)

    def test_unverified_teacher_cannot_manage_availability(self):
        self.client.force_authenticate(user=self.unverified_teacher)
        res = self.client.get("/api/marketplace/teacher/availability/")
        self.assertEqual(res.status_code, 403)

    def test_time_off_creation_and_conflict_detection(self):
        self.client.force_authenticate(user=self.verified_teacher)
        tz = zoneinfo.ZoneInfo("Asia/Tehran")
        now_tehran = timezone.now().astimezone(tz)
        target_day = now_tehran + timedelta(days=5)
        booking_start = target_day.replace(hour=10, minute=0, second=0, microsecond=0)
        booking_end = booking_start + timedelta(hours=1)

        # Create active booking
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("350000"),
            scheduled_start=booking_start,
            duration_minutes=60,
        )

        # Attempt to create overlapping time off
        time_off_payload = {
            "start_time": (booking_start - timedelta(minutes=30)).isoformat(),
            "end_time": (booking_end + timedelta(minutes=30)).isoformat(),
            "reason": "مرخصی شخصی",
        }
        res = self.client.post("/api/marketplace/teacher/availability/time-off/", data=time_off_payload, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("conflicts", res.data)

        # Create non-conflicting time off
        safe_start = target_day + timedelta(days=2)
        safe_payload = {
            "start_time": safe_start.isoformat(),
            "end_time": (safe_start + timedelta(hours=4)).isoformat(),
            "reason": "جلسه کاری خارج از پلتفرم",
        }
        safe_res = self.client.post("/api/marketplace/teacher/availability/time-off/", data=safe_payload, format="json")
        self.assertEqual(safe_res.status_code, 201)
        time_off_id = safe_res.data["id"]

        # Delete time off
        del_res = self.client.delete(f"/api/marketplace/teacher/availability/time-off/{time_off_id}/")
        self.assertEqual(del_res.status_code, 204)

    def test_availability_settings_management(self):
        self.client.force_authenticate(user=self.verified_teacher)
        get_res = self.client.get("/api/marketplace/teacher/availability/settings/")
        self.assertEqual(get_res.status_code, 200)
        self.assertEqual(get_res.data["notice_lead_time_hours"], 12)

        patch_res = self.client.patch(
            "/api/marketplace/teacher/availability/settings/",
            data={"notice_lead_time_hours": 24, "buffer_minutes": 20},
            format="json",
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data["notice_lead_time_hours"], 24)
        self.assertEqual(patch_res.data["buffer_minutes"], 20)

    def test_public_available_slots_generation(self):
        # Configure weekly schedule for teacher: Sunday 10:00 - 14:00
        TeacherAvailabilitySlot.objects.create(
            teacher=self.verified_teacher,
            day_of_week=DayOfWeek.SUNDAY,
            start_time=time(10, 0),
            end_time=time(14, 0),
            is_active=True,
        )
        # Fetch available slots as public user
        self.client.logout()
        res = self.client.get(f"/api/marketplace/teachers/{self.verified_teacher.id}/available-slots/?days=14")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data["success"])
        slots = res.data["slots"]
        self.assertIsInstance(slots, list)
        if len(slots) > 0:
            first_slot = slots[0]
            self.assertIn("start_utc", first_slot)
            self.assertIn("start_tehran", first_slot)
            self.assertIn("jalali_date", first_slot)
            self.assertIn("day_name_fa", first_slot)


# Set alias
MarketplaceDay40TestsClass = MarketplaceDay40Tests


class MarketplaceDay41Tests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.learner = User.objects.create_user(
            email="learner_day41@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Zahra",
            last_name="Ebadi",
            phone="09129998877",
        )
        self.verified_teacher = User.objects.create_user(
            email="teacher_day41_v@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Mehdi",
            last_name="Rostami",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.unverified_teacher = User.objects.create_user(
            email="teacher_day41_uv@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Soheila",
            last_name="Ansari",
            is_teacher_verified=False,
            marketplace_eligible=False,
        )
        self.admin_user = User.objects.create_user(
            email="admin_day41@endoora.com",
            password="StrongPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="Admin",
            last_name="Endoora",
            is_staff=True,
        )
        self.stranger = User.objects.create_user(
            email="stranger_day41@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Ali",
            last_name="Gharibe",
        )

    def test_dispute_creation_and_status_transition(self):
        start = timezone.now() + timedelta(days=2)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("400000"),
            scheduled_start=start,
            duration_minutes=60,
        )

        # Stranger cannot dispute
        self.client.force_authenticate(user=self.stranger)
        bad_res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/dispute/",
            data={"reason_category": "teacher_absent", "description": "این جلسه متعلق به من نیست اما اعتراض دارم."},
            format="json",
        )
        self.assertEqual(bad_res.status_code, 403)

        # Learner files dispute
        self.client.force_authenticate(user=self.learner)
        dispute_payload = {
            "reason_category": "teacher_absent",
            "description": "مدرس محترم در اتاق آنلاین حاضر نشدند و پاسخی نیز به پیام‌ها ندادند.",
            "evidence_notes": "عکس از ساعت حضور در اتاق جلسه و اسکرین‌شات تماس بی‌پاسخ.",
        }
        res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/dispute/",
            data=dispute_payload,
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertIn("dispute", res.data)
        dispute_id = res.data["dispute"]["id"]

        # Verify booking transitioned to disputed
        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.DISPUTED)

        # Duplicate dispute fails
        dup_res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/dispute/",
            data=dispute_payload,
            format="json",
        )
        self.assertEqual(dup_res.status_code, 400)

        # Admin resolves dispute with full refund
        self.client.force_authenticate(user=self.admin_user)
        resolve_res = self.client.post(
            f"/api/marketplace/admin/disputes/{dispute_id}/resolve/",
            data={
                "resolution_status": "resolved_full_refund",
                "resolution_notes": "بررسی گزارش سرور نشان داد مدرس در اتاق حضور نداشته است. استرداد ۱۰۰٪ وجه تایید شد.",
                "refund_percentage": 100,
            },
            format="json",
        )
        self.assertEqual(resolve_res.status_code, 200)
        self.assertEqual(resolve_res.data["dispute"]["status"], "resolved_full_refund")
        self.assertEqual(resolve_res.data["dispute"]["refund_percentage"], 100)

    def test_teacher_onboarding_application_and_approval_flow(self):
        # Teacher submits onboarding application
        self.client.force_authenticate(user=self.unverified_teacher)
        get_res = self.client.get("/api/marketplace/teacher/onboarding/")
        self.assertEqual(get_res.status_code, 200)

        submit_res = self.client.post(
            "/api/marketplace/teacher/onboarding/",
            data={
                "national_id_number": "0012345678",
                "id_document_url": "https://storage.endoora.ir/docs/id.jpg",
                "degree_document_url": "https://storage.endoora.ir/docs/degree.pdf",
                "celta_tesol_document_url": "https://storage.endoora.ir/docs/celta.pdf",
                "sample_teaching_url": "https://aparat.com/v/sample123",
            },
            format="json",
        )
        self.assertEqual(submit_res.status_code, 200)
        app_id = submit_res.data["application"]["id"]
        self.assertEqual(submit_res.data["application"]["status"], "pending")

        # Admin reviews queue
        self.client.force_authenticate(user=self.admin_user)
        list_res = self.client.get("/api/marketplace/admin/teachers/?status=pending")
        self.assertEqual(list_res.status_code, 200)
        self.assertGreaterEqual(list_res.data["count"], 1)

        # Admin approves
        review_res = self.client.post(
            f"/api/marketplace/admin/teachers/{app_id}/review/",
            data={
                "action": "approve",
                "admin_notes": "مدارک تحصیلی و گواهینامه سلتا استعلام و تأیید گردید.",
            },
            format="json",
        )
        self.assertEqual(review_res.status_code, 200)
        self.assertEqual(review_res.data["application"]["status"], "approved")

        # Verify teacher status updated on user model
        self.unverified_teacher.refresh_from_db()
        self.assertTrue(self.unverified_teacher.is_teacher_verified)
        self.assertTrue(self.unverified_teacher.marketplace_eligible)

    def test_admin_review_moderation(self):
        start = timezone.now() - timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.verified_teacher,
            target_skill="speaking",
            rate_toman=Decimal("300000"),
            scheduled_start=start,
        )
        booking.status = BookingStatus.COMPLETED
        booking.save()

        # Learner submits review with PII (auto-flagged)
        self.client.force_authenticate(user=self.learner)
        rev_res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/review/",
            data={
                "overall_rating": 5,
                "comment": "استاد عالی بودند. شماره من 09121112233 است لطفاً تماس بگیرید.",
            },
            format="json",
        )
        self.assertEqual(rev_res.status_code, 201)
        review_id = rev_res.data["review"]["id"]
        self.assertEqual(rev_res.data["review"]["status"], "pending_moderation")

        # Admin moderates review -> approve
        self.client.force_authenticate(user=self.admin_user)
        mod_res = self.client.post(
            f"/api/marketplace/admin/reviews/{review_id}/moderate/",
            data={"action": "approve", "notes": "بررسی شد و تایید شد."},
            format="json",
        )
        self.assertEqual(mod_res.status_code, 200)
        self.assertEqual(mod_res.data["review"]["status"], "published")

    def test_platform_pricing_plans_api(self):
        # Public gets pricing plans seeded
        self.client.logout()
        res = self.client.get("/api/marketplace/plans/")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(res.data["count"], 1)
        plan = next(plan for plan in res.data["plans"] if plan["code"] == "golden_1m")
        self.assertEqual(plan["price_toman_number"], 299000)

        # Admin updates pricing plan
        self.client.force_authenticate(user=self.admin_user)
        patch_res = self.client.patch(
            f"/api/marketplace/admin/plans/{plan['id']}/",
            data={"price_toman": 350000},
            format="json",
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data["plan"]["price_toman_number"], 350000)

class MarketplaceDay42Tests(APITestCase):
    def setUp(self):
        self.learner = User.objects.create_user(
            email="learner42@endoora.ir",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="علی",
            last_name="رضایی",
        )
        self.teacher = User.objects.create_user(
            email="teacher42@endoora.ir",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="مریم",
            last_name="احمدی",
        )
        self.teacher.is_teacher_verified = True
        self.teacher.marketplace_eligible = True
        self.teacher.save()

        self.admin_user = User.objects.create_superuser(
            email="admin42@endoora.ir",
            password="StrongAdminPassword123!",
            role="administrator",
        )

    def test_user_wallet_deposit_pay_and_refund(self):
        from marketplace.services import get_or_create_wallet, deposit_to_wallet, pay_from_wallet, refund_to_wallet

        wallet = get_or_create_wallet(self.learner)
        self.assertEqual(wallet.balance_toman, 0)

        # Deposit
        tx_dep = deposit_to_wallet(self.learner, amount_toman=100000, description="تست شارژ حساب")
        self.assertEqual(tx_dep.amount_toman, 100000)
        wallet.refresh_from_db()
        self.assertEqual(wallet.balance_toman, 100000)

        # Insufficient pay fails
        with self.assertRaises(Exception):
            pay_from_wallet(self.learner, amount_toman=150000)

        # Successful pay
        tx_pay = pay_from_wallet(self.learner, amount_toman=40000, description="پرداخت تست")
        self.assertEqual(tx_pay.amount_toman, 40000)
        wallet.refresh_from_db()
        self.assertEqual(wallet.balance_toman, 60000)

        # Refund
        tx_ref = refund_to_wallet(self.learner, amount_toman=15000, description="استرداد تست")
        wallet.refresh_from_db()
        self.assertEqual(wallet.balance_toman, 75000)

        # API check
        self.client.force_authenticate(user=self.learner)
        res = self.client.get("/api/marketplace/wallet/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["wallet"]["balance_toman"], 75000)

        tx_res = self.client.get("/api/marketplace/wallet/transactions/")
        self.assertEqual(tx_res.status_code, 200)
        self.assertEqual(tx_res.data["count"], 3)

    def test_sales_controls_and_cancelled_booking(self):
        from marketplace.models import PaymentTransaction
        from marketplace.services import cancel_session_booking
        self.client.force_authenticate(user=self.learner)
        start = timezone.now() + timedelta(days=3)
        booking = create_session_booking(self.learner, self.teacher, "speaking", Decimal("50000"), start)
        order = {"order_type": "booking_session", "order_id": str(booking.pk), "gateway_provider": "sandbox"}
        topup = {"order_type": "wallet_topup", "amount_toman": 50000, "gateway_provider": "sandbox"}
        url = "/api/marketplace/checkout/initiate/"
        with override_settings(ENDOORA_BOOKING_SALES_OPEN=False, ENDOORA_WALLET_TOPUPS_OPEN=False):
            flags = self.client.get("/api/marketplace/wallet/").data
            self.assertFalse(flags["booking_sales_open"])
            self.assertFalse(flags["wallet_topups_open"])
            for data in (order, topup):
                self.assertEqual(self.client.post(url, data, format="json").status_code, 400)
            with self.assertRaises((ValidationError, DRFValidationError)):
                create_session_booking(self.learner, self.teacher, "reading", Decimal("20000"), start + timedelta(days=1))
            free = create_session_booking(self.learner, self.teacher, "reading", Decimal("0"), start + timedelta(days=1))
            self.assertTrue(free.is_paid)
        cancel_session_booking(self.learner, str(booking.pk))
        self.assertEqual(self.client.post(url, order, format="json").status_code, 400)
        self.assertFalse(PaymentTransaction.objects.filter(user=self.learner).exists())

    def test_cancel_while_at_gateway_does_not_fund_a_closed_session(self):
        from unittest.mock import patch
        from marketplace.models import BookingEscrow, PaymentTransaction
        from marketplace.services import cancel_session_booking, initiate_checkout, verify_checkout_payment
        booking = create_session_booking(
            self.learner, self.teacher, "speaking", Decimal("50000"), timezone.now() + timedelta(days=2),
        )
        args = (self.learner, "booking_session", str(booking.pk), 50000, "sandbox")
        first = initiate_checkout(*args, idempotency_key="first")
        resumed = initiate_checkout(*args, idempotency_key="reloaded")
        self.assertEqual(first["authority"], resumed["authority"])
        self.assertEqual(PaymentTransaction.objects.filter(booking=booking).count(), 1)
        cancel_session_booking(self.learner, str(booking.pk))
        with self.assertRaises(DRFValidationError):
            initiate_checkout(*args, idempotency_key="first")
        with patch("marketplace.services.ZarinPalGateway.verify_payment") as gateway:
            with self.assertRaises(DRFValidationError):
                verify_checkout_payment(first["authority"])
            gateway.assert_not_called()
        booking.refresh_from_db()
        self.assertFalse(booking.is_paid)
        self.assertFalse(BookingEscrow.objects.filter(booking=booking).exists())
        self.assertEqual(PaymentTransaction.objects.get(booking=booking).status, "pending")

    def test_checkout_initiate_and_sandbox_verify_for_booking(self):
        from marketplace.models import BookingEscrow, EscrowStatus, PaymentTransactionStatus
        start = timezone.now() + timedelta(days=2)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=Decimal("200000"),
            scheduled_start=start,
        )
        self.assertFalse(booking.is_paid)

        # Initiate checkout
        self.client.force_authenticate(user=self.learner)
        init_res = self.client.post(
            "/api/marketplace/checkout/initiate/",
            data={
                "order_type": "booking_session",
                "order_id": str(booking.id),
                "gateway_provider": "sandbox",
            },
            format="json",
        )
        self.assertEqual(init_res.status_code, 201)
        checkout_data = init_res.data["checkout"]
        authority = checkout_data["authority"]
        self.assertTrue(authority.startswith("A0000"))
        self.assertEqual(checkout_data["amount_toman"], 200000)
        self.assertEqual(checkout_data["amount_rial"], 2000000)

        # Verify payment
        verify_res = self.client.post(
            "/api/marketplace/checkout/verify/",
            data={"authority": authority, "status": "OK"},
            format="json",
        )
        self.assertEqual(verify_res.status_code, 200)
        res_data = verify_res.data["result"]
        self.assertEqual(res_data["status"], PaymentTransactionStatus.PAID)
        self.assertTrue(res_data["ref_id"])

        # Booking is marked as paid
        booking.refresh_from_db()
        self.assertTrue(booking.is_paid)

        # Escrow is created in held status (0% on first session between this teacher-learner pair)
        escrow = BookingEscrow.objects.get(booking=booking)
        self.assertEqual(escrow.status, EscrowStatus.HELD)
        self.assertEqual(escrow.total_amount_toman, 200000)
        self.assertTrue(escrow.is_first_session_waiver)
        self.assertEqual(escrow.platform_commission_toman, 0)  # 0% first-session waiver
        self.assertEqual(escrow.teacher_net_toman, 200000)  # 100% first-session net

        # User billing invoices
        inv_res = self.client.get("/api/marketplace/billing/invoices/")
        self.assertEqual(inv_res.status_code, 200)
        self.assertEqual(inv_res.data["count"], 1)

    def test_checkout_with_wallet_balance(self):
        from marketplace.services import deposit_to_wallet
        from marketplace.models import BookingEscrow, EscrowStatus

        # Deposit funds to learner wallet
        deposit_to_wallet(self.learner, amount_toman=500000)

        start = timezone.now() + timedelta(days=3)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=Decimal("150000"),
            scheduled_start=start,
        )

        # 1-Click Pay with wallet
        self.client.force_authenticate(user=self.learner)
        url = "/api/marketplace/checkout/initiate/"
        order = {"order_type": "booking_session", "order_id": str(booking.id),
                 "gateway_provider": "wallet", "idempotency_key": "session-retry"}
        changed = self.client.post(url, {**order, "amount_toman": 100000}, format="json")
        self.assertEqual(changed.status_code, 400)
        init_res = self.client.post(url, order, format="json")
        self.assertEqual(init_res.status_code, 201)
        self.assertTrue(init_res.data["checkout"]["paid_via_wallet"])
        repeated = self.client.post(url, order, format="json")
        self.assertEqual(repeated.status_code, 201)
        self.assertEqual(repeated.data["checkout"]["transaction_id"], init_res.data["checkout"]["transaction_id"])

        booking.refresh_from_db()
        self.assertTrue(booking.is_paid)

        # Wallet balance deducted
        self.learner.wallet.refresh_from_db()
        self.assertEqual(self.learner.wallet.balance_toman, 350000)

        # Escrow held
        escrow = BookingEscrow.objects.get(booking=booking)
        self.assertEqual(escrow.status, EscrowStatus.HELD)

        from unittest.mock import patch
        from marketplace.services import cancel_session_booking
        with patch("marketplace.services.refund_to_wallet", side_effect=RuntimeError("offline")):
            with self.assertRaises(RuntimeError):
                cancel_session_booking(self.learner, str(booking.pk))
        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.CONFIRMED)
        cancel_session_booking(self.learner, str(booking.pk))
        self.learner.wallet.refresh_from_db()
        self.assertEqual(self.learner.wallet.balance_toman, 500000)
        escrow.refresh_from_db()
        self.assertEqual(escrow.status, EscrowStatus.REFUNDED_TO_LEARNER)

    def test_escrow_release_on_session_completion(self):
        from marketplace.services import deposit_to_wallet, create_booking_escrow, complete_session_booking
        from marketplace.models import EscrowStatus

        start = timezone.now() - timedelta(hours=2)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=Decimal("100000"),
            scheduled_start=start,
        )
        booking.is_paid = True
        booking.save()
        escrow = create_booking_escrow(booking)
        self.assertEqual(escrow.status, EscrowStatus.HELD)

        # Complete session
        complete_session_booking(user=self.teacher, booking_id=str(booking.id), session_notes="کلاس با کیفیت عالی به پایان رسید.")

        escrow.refresh_from_db()
        self.assertEqual(escrow.status, EscrowStatus.RELEASED_TO_TEACHER)

        # Teacher wallet credited with 100,000 Toman (0% first-session waiver)
        self.teacher.wallet.refresh_from_db()
        self.assertEqual(self.teacher.wallet.balance_toman, 100000)

        # Second session with same pair uses 5% default commission (95,000 net)
        booking2 = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=Decimal("100000"),
            scheduled_start=start + timedelta(hours=3),
        )
        booking2.is_paid = True
        booking2.save()
        escrow2 = create_booking_escrow(booking2)
        self.assertFalse(escrow2.is_first_session_waiver)
        self.assertEqual(escrow2.platform_commission_toman, 5000)
        self.assertEqual(escrow2.teacher_net_toman, 95000)
        complete_session_booking(user=self.teacher, booking_id=str(booking2.id), session_notes="جلسه دوم")
        self.teacher.wallet.refresh_from_db()
        self.assertEqual(self.teacher.wallet.balance_toman, 195000)

    def test_escrow_refund_on_cancellation(self):
        from marketplace.services import create_booking_escrow, cancel_session_booking
        from marketplace.models import EscrowStatus

        start = timezone.now() + timedelta(days=1)
        booking = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=Decimal("120000"),
            scheduled_start=start,
        )
        booking.is_paid = True
        booking.save()
        escrow = create_booking_escrow(booking)

        # Cancel session by learner
        cancel_session_booking(user=self.learner, booking_id=str(booking.id), reason="مشغله کاری پیش‌بینی‌نشده")

        escrow.refresh_from_db()
        self.assertEqual(escrow.status, EscrowStatus.REFUNDED_TO_LEARNER)
        self.assertEqual(escrow.refund_amount_toman, 120000)

        # Learner wallet credited with full refund
        self.learner.wallet.refresh_from_db()
        self.assertEqual(self.learner.wallet.balance_toman, 120000)

    def test_teacher_earnings_summary_and_payout_pipeline(self):
        from marketplace.services import deposit_to_wallet
        from marketplace.models import TeacherPayoutStatus

        # Credit teacher wallet
        deposit_to_wallet(self.teacher, amount_toman=300000)

        self.client.force_authenticate(user=self.teacher)
        summary_res = self.client.get("/api/marketplace/teacher/earnings/")
        self.assertEqual(summary_res.status_code, 200)
        self.assertEqual(summary_res.data["earnings"]["wallet_balance_toman"], 300000)

        # Invalid Sheba fails
        bad_payout_res = self.client.post(
            "/api/marketplace/teacher/payouts/",
            data={
                "amount_toman": 100000,
                "bank_shaba_number": "123456",
            },
            format="json",
        )
        self.assertEqual(bad_payout_res.status_code, 400)

        # Valid Sheba succeeds
        valid_payout_res = self.client.post(
            "/api/marketplace/teacher/payouts/",
            data={
                "amount_toman": 100000,
                "bank_shaba_number": "IR120170000000109876543210",
                "bank_name": "بانک ملی",
                "account_holder_name": "مریم احمدی",
            },
            format="json",
        )
        self.assertEqual(valid_payout_res.status_code, 201)
        payout_id = valid_payout_res.data["payout"]["id"]

        # Teacher balance deducted immediately
        self.teacher.wallet.refresh_from_db()
        self.assertEqual(self.teacher.wallet.balance_toman, 200000)

        # Admin reviews payouts
        self.client.force_authenticate(user=self.admin_user)
        admin_list = self.client.get("/api/marketplace/admin/payouts/")
        self.assertEqual(admin_list.status_code, 200)
        self.assertEqual(admin_list.data["count"], 1)

        # Admin rejects -> funds refunded back to teacher wallet!
        reject_res = self.client.post(
            f"/api/marketplace/admin/payouts/{payout_id}/process/",
            data={
                "action": "reject",
                "rejection_reason": "شماره شبا با نام دارنده حساب تطابق ندارد.",
            },
            format="json",
        )
        self.assertEqual(reject_res.status_code, 200)
        self.assertEqual(reject_res.data["payout"]["status"], TeacherPayoutStatus.REJECTED)

        # Wallet balance refunded back
        self.teacher.wallet.refresh_from_db()
        self.assertEqual(self.teacher.wallet.balance_toman, 300000)



class SandboxPaymentSecurityTests(APITestCase):
    def setUp(self):
        from accounts.models import User
        from marketplace.models import (
            PaymentGatewayProvider,
            PaymentOrderType,
            PaymentTransaction,
            PaymentTransactionStatus,
            SessionBooking,
            UserWallet,
        )
        self.learner = User.objects.create_user(
            email="learner_sec@example.com",
            password="StrongPass-123!",
            role=User.Role.LEARNER,
        )
        self.teacher = User.objects.create_user(
            email="teacher_sec@example.com",
            password="StrongPass-123!",
            role=User.Role.TEACHER,
        )
        self.wallet, _ = UserWallet.objects.get_or_create(user=self.learner, defaults={"balance_toman": 0})
        self.client.force_authenticate(user=self.learner)

    @override_settings(ZARINPAL_SANDBOX=False, DEBUG=False, TESTING=False)
    def test_sandbox_rejected_under_production_settings(self):
        res = self.client.post(
            "/api/marketplace/checkout/initiate/",
            data={
                "order_type": "wallet_topup",
                "amount_toman": 50000,
                "gateway_provider": "sandbox",
            },
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("gateway_provider", res.data)

    @override_settings(ZARINPAL_SANDBOX=False, DEBUG=False, TESTING=False)
    def test_sandbox_simulate_endpoint_forbidden_under_production(self):
        res = self.client.post(
            "/api/marketplace/checkout/sandbox/simulate/",
            data={"authority": "A0000000000000000000000000000123456", "status": "OK"},
            format="json",
        )
        self.assertEqual(res.status_code, 403)

    @override_settings(ZARINPAL_SANDBOX=False, DEBUG=False, TESTING=False)
    def test_sandbox_callback_rejected_under_production(self):
        from marketplace.models import PaymentTransaction, PaymentTransactionStatus
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type="wallet_topup",
            amount_toman=50000,
            amount_rial=500000,
            authority="A0000000000000000000000000000999999",
            status=PaymentTransactionStatus.PENDING,
            is_sandbox=True,
        )
        res = self.client.post(
            "/api/marketplace/checkout/verify/",
            data={"authority": tx.authority, "status": "OK"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.wallet.refresh_from_db()
        self.assertEqual(self.wallet.balance_toman, 0)

    @override_settings(ZARINPAL_SANDBOX=True, DEBUG=True)
    def test_sandbox_callback_cannot_credit_real_wallet(self):
        from marketplace.models import PaymentTransaction, PaymentTransactionStatus
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type="wallet_topup",
            amount_toman=50000,
            amount_rial=500000,
            authority="A0000000000000000000000000000888888",
            status=PaymentTransactionStatus.PENDING,
            is_sandbox=True,
        )
        initial_balance = self.wallet.balance_toman
        res = self.client.post(
            "/api/marketplace/checkout/verify/",
            data={"authority": tx.authority, "status": "OK"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.wallet.refresh_from_db()
        # Synthetic sandbox payment must NEVER credit real wallet
        self.assertEqual(self.wallet.balance_toman, initial_balance)

    @override_settings(ZARINPAL_SANDBOX=True, DEBUG=True)
    def test_failed_verification_leaves_financial_state_unchanged(self):
        from datetime import timedelta
        from django.utils import timezone
        from marketplace.models import BookingEscrow, PaymentTransaction, PaymentTransactionStatus, SessionBooking
        start = timezone.now() + timedelta(days=2)
        end = start + timedelta(minutes=60)
        booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=100000,
            scheduled_start=start,
            scheduled_end=end,
            duration_minutes=60,
        )
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type="booking_session",
            booking=booking,
            amount_toman=100000,
            amount_rial=1000000,
            authority="A0000000000000000000000000000777777",
            status=PaymentTransactionStatus.PENDING,
            is_sandbox=True,
        )
        res = self.client.post(
            "/api/marketplace/checkout/verify/",
            data={"authority": tx.authority, "status": "NOK"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["result"]["status"], PaymentTransactionStatus.FAILED)
        late = self.client.post("/api/marketplace/checkout/verify/",
                                {"authority": tx.authority, "status": "OK"}, format="json")
        self.assertEqual(late.status_code, 400)
        booking.refresh_from_db()
        self.assertFalse(booking.is_paid)
        self.assertFalse(BookingEscrow.objects.filter(booking=booking).exists())

    @override_settings(ZARINPAL_SANDBOX=True, DEBUG=True)
    def test_duplicate_valid_callbacks_fulfill_order_exactly_once(self):
        from datetime import timedelta
        from django.utils import timezone
        from marketplace.models import BookingEscrow, PaymentTransaction, PaymentTransactionStatus, SessionBooking
        start = timezone.now() + timedelta(days=2)
        end = start + timedelta(minutes=60)
        booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            rate_toman=100000,
            scheduled_start=start,
            scheduled_end=end,
            duration_minutes=60,
        )
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type="booking_session",
            booking=booking,
            amount_toman=100000,
            amount_rial=1000000,
            authority="A0000000000000000000000000000666666",
            status=PaymentTransactionStatus.PENDING,
            is_sandbox=True,
        )
        # First verification
        res1 = self.client.post(
            "/api/marketplace/checkout/verify/",
            data={"authority": tx.authority, "status": "OK"},
            format="json",
        )
        self.assertEqual(res1.status_code, 200)
        self.assertEqual(res1.data["result"]["status"], PaymentTransactionStatus.PAID)
        self.assertEqual(BookingEscrow.objects.filter(booking=booking).count(), 1)

        # Duplicate callback
        res2 = self.client.post(
            "/api/marketplace/checkout/verify/",
            data={"authority": tx.authority, "status": "OK"},
            format="json",
        )
        self.assertEqual(res2.status_code, 200)
        self.assertTrue(res2.data["result"]["already_verified"])
        # Still exactly 1 escrow
        self.assertEqual(BookingEscrow.objects.filter(booking=booking).count(), 1)


class ServerSideBookingPricingSecurityTests(APITestCase):
    """
    Acceptance tests for F07: Authoritative server-side booking and order price calculations.
    Ensures client-supplied rates, discounts, and prices are ignored, offers use snapshots,
    packages verify/decrement balances, and splits equal total price with Decimal precision.
    """

    def setUp(self):
        self.learner = User.objects.create_user(
            email="learner_f07@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Ali",
            last_name="Rezaei",
        )
        self.teacher = User.objects.create_user(
            email="teacher_f07@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Hassan",
            last_name="Moradi",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        from profiles.models import TeacherProfile
        self.profile = TeacherProfile.objects.create(
            user=self.teacher,
            public_name="Hassan Moradi",
            hourly_rate_toman=Decimal("240000"),
        )
        self.client.force_authenticate(user=self.learner)

    def test_client_modified_rate_toman_ignored_in_direct_booking(self):
        """Client attempting to tamper with rate_toman is charged the authoritative server rate."""
        start_time = timezone.now() + timedelta(days=2, hours=10)
        # Client tries to pass 1,000 Toman instead of 240,000 / 2 = 120,000 for 30 minutes
        payload = {
            "teacher_id": str(self.teacher.id),
            "target_skill": "speaking",
            "scheduled_start": start_time.isoformat(),
            "duration_minutes": 30,
            "rate_toman": 1000,
            "price": 500,
            "discount": 50000,
            "total": 500,
        }
        res = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res.status_code, 201)
        booking = SessionBooking.objects.get(id=res.data["id"])
        # Authoritative: 240,000 * 30 / 60 = 120,000
        self.assertEqual(booking.rate_toman, Decimal("120000"))
        self.assertEqual(Decimal(str(res.data["rate_toman"])), Decimal("120000"))

    def test_offer_based_booking_uses_snapshot_offer_price(self):
        """Offer bookings use the agreed offer snapshot price, rejecting client overrides."""
        req = create_learn_now_request(
            learner=self.learner,
            target_skill=RequestSkill.SPEAKING,
            short_description="تمرین مکالمه فشرده",
        )
        offer = TeacherOffer.objects.create(
            request=req,
            teacher=self.teacher,
            rate_toman=Decimal("350000"),
            duration_minutes=60,
            status=OfferStatus.PENDING,
        )
        start_time = timezone.now() + timedelta(days=2, hours=14)
        payload = {
            "teacher_id": str(self.teacher.id),
            "target_skill": "speaking",
            "scheduled_start": start_time.isoformat(),
            "duration_minutes": 60,
            "offer_id": str(offer.id),
            "rate_toman": 20000,  # Attacker tries to override offer price
        }
        res = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res.status_code, 201)
        booking = SessionBooking.objects.get(id=res.data["id"])
        self.assertEqual(booking.rate_toman, Decimal("350000"))

    def test_package_booking_verifies_and_decrements_sessions(self):
        """Package bookings decrement session balance and charge 0 additional money."""
        from marketplace.models import LearnerSessionPackage
        pkg = LearnerSessionPackage.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            total_sessions=5,
            remaining_sessions=3,
            is_active=True,
        )
        start_time = timezone.now() + timedelta(days=3, hours=10)
        payload = {
            "teacher_id": str(self.teacher.id),
            "target_skill": "speaking",
            "scheduled_start": start_time.isoformat(),
            "duration_minutes": 45,
            "package_id": str(pkg.id),
            "rate_toman": 999999,
        }
        res = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res.status_code, 201)
        booking = SessionBooking.objects.get(id=res.data["id"])
        self.assertEqual(booking.rate_toman, Decimal("0"))
        self.assertTrue(booking.is_paid)
        pkg.refresh_from_db()
        self.assertEqual(pkg.remaining_sessions, 2)
        self.assertTrue(pkg.is_active)

    def test_exhausted_or_expired_package_rejected(self):
        """Booking with exhausted or expired package fails with 400 Bad Request."""
        from marketplace.models import LearnerSessionPackage
        exhausted = LearnerSessionPackage.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            total_sessions=5,
            remaining_sessions=0,
            is_active=False,
        )
        start_time = timezone.now() + timedelta(days=3, hours=12)
        payload = {
            "teacher_id": str(self.teacher.id),
            "target_skill": "speaking",
            "scheduled_start": start_time.isoformat(),
            "duration_minutes": 45,
            "package_id": str(exhausted.id),
        }
        res = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res.status_code, 400)

        # Expired package
        expired = LearnerSessionPackage.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            total_sessions=5,
            remaining_sessions=2,
            is_active=True,
            expires_at=timezone.now() - timedelta(days=1),
        )
        payload["package_id"] = str(expired.id)
        res_expired = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res_expired.status_code, 400)

    def test_commission_and_payout_splits_equal_total_booking_price(self):
        """Platform commission + teacher net exactly equals total booking price."""
        from marketplace.services import create_booking_escrow
        from ledger.payouts import process_session_completion_ledger

        start_time = timezone.now() + timedelta(days=4)
        booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            scheduled_start=start_time,
            scheduled_end=start_time + timedelta(minutes=45),
            rate_toman=Decimal("333333"),
            status=BookingStatus.COMPLETED,
            is_paid=True,
        )

        escrow = create_booking_escrow(booking, commission_rate=Decimal("0.15"))
        self.assertEqual(
            escrow.platform_commission_toman + escrow.teacher_net_toman,
            escrow.total_amount_toman,
        )
        self.assertEqual(escrow.total_amount_toman, Decimal("333333"))

        # In ledger entry
        ledger_entry = process_session_completion_ledger(booking)
        self.assertEqual(
            ledger_entry.commission_amount_toman + ledger_entry.net_amount_toman,
            ledger_entry.gross_amount_toman,
        )
        self.assertEqual(ledger_entry.gross_amount_toman, Decimal("333333"))


class BookingStateTransitionsSecurityTests(APITestCase):
    """
    Acceptance tests for F08: Enforce booking and payment state transitions.
    Tests:
    - Unpaid bookings cannot be started, joined, or completed.
    - Rescheduling requires mutual confirmation and actor rules.
    - Cancelled/completed bookings cannot transition to active states.
    - Concurrent requests for the same slot produce at most one booking.
    - State machine violations return clear 400 errors without corrupting state.
    """

    def setUp(self):
        self.learner = User.objects.create_user(
            email="learner_f08@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Babak",
            last_name="Khorrami",
        )
        self.teacher = User.objects.create_user(
            email="teacher_f08@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Maryam",
            last_name="Mirzakhani",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.other_learner = User.objects.create_user(
            email="other_learner_f08@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Sina",
            last_name="Afshar",
        )
        from profiles.models import TeacherProfile
        TeacherProfile.objects.create(
            user=self.teacher,
            public_name="Maryam Mirzakhani",
            hourly_rate_toman=Decimal("200000"),
        )
        self.client.force_authenticate(user=self.learner)

    def test_unpaid_booking_cannot_be_started_joined_or_completed(self):
        """Unpaid booking cannot be started, completed, or rescheduled, and meeting url is masked."""
        start = timezone.now() + timedelta(days=1)
        booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            scheduled_start=start,
            scheduled_end=start + timedelta(minutes=45),
            rate_toman=Decimal("150000"),
            status=BookingStatus.PENDING_PAYMENT,
            is_paid=False,
            meeting_url="/room/secret-room-123",
        )

        # Serializer masks meeting_url when unpaid
        detail_res = self.client.get(f"/api/marketplace/bookings/{booking.id}/")
        self.assertEqual(detail_res.status_code, 200)
        self.assertEqual(detail_res.data["meeting_url"], "")
        self.assertEqual(detail_res.data["meeting_room_url"], "")
        self.assertFalse(detail_res.data["can_start"])
        self.assertFalse(detail_res.data["can_complete"])
        self.assertFalse(detail_res.data["can_reschedule"])

        # Attempt to start unpaid booking -> 400
        start_res = self.client.post(f"/api/marketplace/bookings/{booking.id}/start/")
        self.assertEqual(start_res.status_code, 400)
        self.assertIn("پرداخت", str(start_res.data["detail"]))

        # Attempt to complete unpaid booking -> 400
        complete_res = self.client.post(f"/api/marketplace/bookings/{booking.id}/complete/", data={"session_notes": "test"})
        self.assertEqual(complete_res.status_code, 400)

        # Attempt to reschedule unpaid booking -> 400
        reschedule_res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/reschedule/",
            data={"new_start_time": (start + timedelta(days=1)).isoformat()},
        )
        self.assertEqual(reschedule_res.status_code, 400)

    def test_rescheduling_requires_mutual_confirmation(self):
        """Rescheduling requires counterparty confirmation; requester cannot accept own request."""
        start = timezone.now() + timedelta(days=2)
        booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            scheduled_start=start,
            scheduled_end=start + timedelta(minutes=45),
            rate_toman=Decimal("150000"),
            status=BookingStatus.CONFIRMED,
            is_paid=True,
        )

        # Learner requests reschedule
        new_start = start + timedelta(days=1)
        res = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/reschedule/",
            data={"new_start_time": new_start.isoformat(), "note": "جلسه هماهنگ شود"},
        )
        self.assertEqual(res.status_code, 200)
        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.RESCHEDULE_REQUESTED)

        # Learner attempts to accept their own reschedule -> 400
        self_accept = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/reschedule/respond/",
            data={"accept": True},
        )
        self.assertEqual(self_accept.status_code, 400)

        # Teacher accepts reschedule
        self.client.force_authenticate(user=self.teacher)
        teacher_accept = self.client.post(
            f"/api/marketplace/bookings/{booking.id}/reschedule/respond/",
            data={"accept": True},
        )
        self.assertEqual(teacher_accept.status_code, 200)
        booking.refresh_from_db()
        self.assertEqual(booking.status, BookingStatus.CONFIRMED)
        self.assertEqual(booking.scheduled_start, new_start)

    def test_cancelled_and_completed_bookings_cannot_transition_to_active(self):
        """Completed cannot be cancelled; cancelled cannot be completed or started."""
        start = timezone.now() + timedelta(days=1)
        completed_booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            scheduled_start=start,
            scheduled_end=start + timedelta(minutes=45),
            rate_toman=Decimal("150000"),
            status=BookingStatus.COMPLETED,
            is_paid=True,
            completed_at=timezone.now(),
        )

        # Attempt to cancel completed booking -> 400
        res_cancel = self.client.post(
            f"/api/marketplace/bookings/{completed_booking.id}/cancel/",
            data={"reason": "نمی‌خواهم"},
        )
        self.assertEqual(res_cancel.status_code, 400)
        completed_booking.refresh_from_db()
        self.assertEqual(completed_booking.status, BookingStatus.COMPLETED)

        # Cancelled booking cannot be completed
        cancelled_booking = SessionBooking.objects.create(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            scheduled_start=start + timedelta(days=2),
            scheduled_end=start + timedelta(days=2, minutes=45),
            rate_toman=Decimal("150000"),
            status=BookingStatus.CANCELLED_BY_LEARNER,
            is_paid=True,
            cancelled_at=timezone.now(),
        )
        res_comp = self.client.post(
            f"/api/marketplace/bookings/{cancelled_booking.id}/complete/",
            data={"session_notes": "تمام"},
        )
        self.assertEqual(res_comp.status_code, 400)

        # Cancelled booking cannot be started
        res_start = self.client.post(f"/api/marketplace/bookings/{cancelled_booking.id}/start/")
        self.assertEqual(res_start.status_code, 400)

        # Cancelled booking cannot be cancelled again
        res_double_cancel = self.client.post(
            f"/api/marketplace/bookings/{cancelled_booking.id}/cancel/",
            data={"reason": "لغو دوباره"},
        )
        self.assertEqual(res_double_cancel.status_code, 400)

    def test_concurrent_booking_requests_for_same_teacher_slot(self):
        """Row-level locks and schedule conflict checks guarantee at most one booking created for overlapping slot."""
        start = timezone.now() + timedelta(days=5, hours=10)

        # First booking succeeds
        b1 = create_session_booking(
            learner=self.learner,
            teacher=self.teacher,
            target_skill="speaking",
            scheduled_start=start,
            duration_minutes=45,
        )
        self.assertIsNotNone(b1.id)

        # Immediate overlapping booking for same teacher must be rejected
        with self.assertRaises(Exception) as ctx:
            create_session_booking(
                learner=self.other_learner,
                teacher=self.teacher,
                target_skill="speaking",
                scheduled_start=start + timedelta(minutes=15),
                duration_minutes=45,
            )
        self.assertIn("مدرس در بازه زمانی درخواستی دارای جلسه دیگری است", str(ctx.exception))

        # Partial overlap on boundary also rejected
        with self.assertRaises(Exception) as ctx2:
            create_session_booking(
                learner=self.other_learner,
                teacher=self.teacher,
                target_skill="speaking",
                scheduled_start=start - timedelta(minutes=15),
                duration_minutes=45,
            )
        self.assertIn("مدرس در بازه زمانی درخواستی دارای جلسه دیگری است", str(ctx2.exception))

        overlapping_count = SessionBooking.objects.filter(
            teacher=self.teacher,
            scheduled_start__lt=start + timedelta(minutes=45),
            scheduled_end__gt=start,
        ).count()
        self.assertEqual(overlapping_count, 1)


class ScopedIdempotencySecurityTests(APITestCase):
    """
    Acceptance tests for F09: Scoped Idempotency Key Validation.
    Ensures:
    - Same key + different user -> separate operations.
    - Same key + same user + identical payload -> idempotent cached response.
    - Same key + same user + different payload -> rejected with 409 Conflict.
    - Concurrent requests with same key execute once.
    """

    def setUp(self):
        self.learner_a = User.objects.create_user(
            email="learner_a_f09@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Arman",
            last_name="Naderi",
        )
        self.learner_b = User.objects.create_user(
            email="learner_b_f09@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Behdad",
            last_name="Salimi",
        )
        self.teacher_1 = User.objects.create_user(
            email="teacher_1_f09@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Kaveh",
            last_name="Ahangar",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        self.teacher_2 = User.objects.create_user(
            email="teacher_2_f09@endoora.com",
            password="StrongPassword123!",
            role=User.Role.TEACHER,
            first_name="Rostam",
            last_name="Dastan",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
        from profiles.models import TeacherProfile
        TeacherProfile.objects.create(user=self.teacher_1, public_name="Kaveh", hourly_rate_toman=Decimal("180000"))
        TeacherProfile.objects.create(user=self.teacher_2, public_name="Rostam", hourly_rate_toman=Decimal("220000"))

    def test_same_key_different_user_creates_separate_operations(self):
        """Two users using the identical idempotency key produce separate bookings without collision."""
        key = "shared-client-uuid-111"
        start_a = timezone.now() + timedelta(days=2, hours=10)
        start_b = timezone.now() + timedelta(days=2, hours=14)

        # User A makes booking
        self.client.force_authenticate(user=self.learner_a)
        res_a = self.client.post("/api/marketplace/bookings/", data={
            "teacher_id": str(self.teacher_1.id),
            "target_skill": "speaking",
            "scheduled_start": start_a.isoformat(),
            "duration_minutes": 45,
            "idempotency_key": key,
        }, format="json")
        self.assertEqual(res_a.status_code, 201)
        booking_a_id = res_a.data["id"]

        # User B makes booking with identical key
        self.client.force_authenticate(user=self.learner_b)
        res_b = self.client.post("/api/marketplace/bookings/", data={
            "teacher_id": str(self.teacher_2.id),
            "target_skill": "writing",
            "scheduled_start": start_b.isoformat(),
            "duration_minutes": 45,
            "idempotency_key": key,
        }, format="json")
        self.assertEqual(res_b.status_code, 201)
        booking_b_id = res_b.data["id"]

        # Bookings must be separate and owned by respective learners
        self.assertNotEqual(booking_a_id, booking_b_id)
        booking_a = SessionBooking.objects.get(id=booking_a_id)
        booking_b = SessionBooking.objects.get(id=booking_b_id)
        self.assertEqual(booking_a.learner, self.learner_a)
        self.assertEqual(booking_b.learner, self.learner_b)
        self.assertEqual(booking_a.idempotency_key, key)
        self.assertEqual(booking_b.idempotency_key, key)

    def test_same_key_same_user_identical_payload_returns_cached_response(self):
        """Same user replaying identical request with same key returns identical booking."""
        self.client.force_authenticate(user=self.learner_a)
        key = "replay-uuid-222"
        start = timezone.now() + timedelta(days=3, hours=11)
        payload = {
            "teacher_id": str(self.teacher_1.id),
            "target_skill": "speaking",
            "scheduled_start": start.isoformat(),
            "duration_minutes": 45,
            "idempotency_key": key,
        }

        # First request
        res1 = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res1.status_code, 201)
        b1_id = res1.data["id"]

        # Duplicate identical request
        res2 = self.client.post("/api/marketplace/bookings/", data=payload, format="json")
        self.assertEqual(res2.status_code, 201)
        b2_id = res2.data["id"]

        # Returns same booking and exactly 1 created
        self.assertEqual(b1_id, b2_id)
        self.assertEqual(SessionBooking.objects.filter(learner=self.learner_a, idempotency_key=key).count(), 1)

    def test_same_key_same_user_different_payload_rejected_with_conflict(self):
        """Reusing same key with changed payload parameters returns 409 Conflict."""
        self.client.force_authenticate(user=self.learner_a)
        key = "conflict-uuid-333"
        start = timezone.now() + timedelta(days=4, hours=10)
        payload1 = {
            "teacher_id": str(self.teacher_1.id),
            "target_skill": "speaking",
            "scheduled_start": start.isoformat(),
            "duration_minutes": 45,
            "idempotency_key": key,
        }

        res1 = self.client.post("/api/marketplace/bookings/", data=payload1, format="json")
        self.assertEqual(res1.status_code, 201)

        # Attacker / client reuses key with different parameters (different teacher, different skill)
        payload2 = {
            "teacher_id": str(self.teacher_2.id),
            "target_skill": "writing",
            "scheduled_start": (start + timedelta(days=1)).isoformat(),
            "duration_minutes": 60,
            "idempotency_key": key,
        }

        res2 = self.client.post("/api/marketplace/bookings/", data=payload2, format="json")
        self.assertEqual(res2.status_code, 409)
        self.assertIn("detail", res2.data)

        # Exactly 1 booking in database
        self.assertEqual(SessionBooking.objects.filter(learner=self.learner_a, idempotency_key=key).count(), 1)

    def test_topup_retries_resume_one_payment_and_disallow_self_funding(self):
        self.client.force_authenticate(user=self.learner_a)
        url = "/api/marketplace/checkout/initiate/"
        data = {"order_type": "wallet_topup", "amount_toman": 50000,
                "gateway_provider": "sandbox", "idempotency_key": "topup-retry"}
        first = self.client.post(url, data, format="json")
        self.assertEqual(first.status_code, 201)
        second = self.client.post(url, data, format="json")
        self.assertEqual(second.status_code, 201)
        tx = first.data["checkout"]
        self.assertTrue(tx["payment_url"])
        for field in ("transaction_id", "payment_url", "amount_toman"):
            self.assertEqual(second.data["checkout"][field], tx[field])
        data.update(gateway_provider="wallet", idempotency_key="wallet-self")
        self.assertEqual(self.client.post(url, data, format="json").status_code, 400)

    def test_checkout_initiate_idempotency_conflict_rejection(self):
        """Checkout initiation rejects idempotency key reuse with different order amounts."""
        self.client.force_authenticate(user=self.learner_a)
        key = "checkout-idem-444"

        # First checkout topup: 50,000 Toman
        res1 = self.client.post("/api/marketplace/checkout/initiate/", data={
            "order_type": "wallet_topup",
            "amount_toman": 50000,
            "gateway_provider": "sandbox",
            "idempotency_key": key,
        }, format="json")
        self.assertEqual(res1.status_code, 201)

        # Same user reuses key for 100,000 Toman -> 409 Conflict
        res2 = self.client.post("/api/marketplace/checkout/initiate/", data={
            "order_type": "wallet_topup",
            "amount_toman": 100000,
            "gateway_provider": "sandbox",
            "idempotency_key": key,
        }, format="json")
        self.assertEqual(res2.status_code, 409)


class ExpiringSubscriptionSecurityTests(APITestCase):
    """
    Acceptance tests for F18: Expiring subscription entitlements.
    Ensures:
    - is_premium is True only within the active window.
    - Expired subscriptions immediately lose premium access.
    - Renewal extends active period from expires_at if currently active, or now if expired.
    - Duplicate payment callbacks do not multiply subscription periods.
    """

    def setUp(self):
        from marketplace.models import PlatformPricingPlan
        self.learner = User.objects.create_user(
            email="learner_f18@endoora.com",
            password="StrongPassword123!",
            role=User.Role.LEARNER,
            first_name="Soheil",
            last_name="Ghasemi",
        )
        self.plan = PlatformPricingPlan.objects.create(
            code="test_premium_30d",
            name_fa="اشتراک طلایی ۳۰ روزه",
            name_en="Golden 30-Day",
            duration_days=30,
            price_toman=Decimal("150000"),
            is_active=True,
        )

    def test_is_premium_active_window(self):
        """is_premium is True only within active subscription window."""
        from marketplace.models import SubscriptionGrant, PaymentTransaction, PaymentOrderType, PaymentTransactionStatus
        self.assertFalse(self.learner.is_premium)

        now = timezone.now()
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now - timedelta(days=2),
            subscription_days=30,
            idempotency_key="active_win_tx",
        )
        SubscriptionGrant.objects.create(
            payment=tx,
            paid_at=tx.verified_at,
            days=30,
            starts_at=now - timedelta(days=2),
            ends_at=now + timedelta(days=28),
        )
        self.assertTrue(self.learner.is_premium)
        self.assertTrue(self.learner.capabilities["is_premium"])

    def test_expired_subscription_immediately_loses_premium(self):
        """Expired subscriptions immediately return is_premium=False."""
        from marketplace.models import SubscriptionGrant, PaymentTransaction, PaymentOrderType, PaymentTransactionStatus
        now = timezone.now()
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now - timedelta(days=31),
            subscription_days=30,
            idempotency_key="expired_tx",
        )
        SubscriptionGrant.objects.create(
            payment=tx,
            paid_at=tx.verified_at,
            days=30,
            starts_at=now - timedelta(days=31),
            ends_at=now - timedelta(hours=1),
        )
        self.assertFalse(self.learner.is_premium)
        self.assertFalse(self.learner.capabilities["is_premium"])

    def test_renewal_extends_from_current_expiration_if_active(self):
        """Renewing while currently active extends expiration by plan duration."""
        from marketplace.models import SubscriptionGrant, PaymentTransaction, PaymentOrderType, PaymentTransactionStatus
        from marketplace.subscriptions import grant_purchase

        now = timezone.now()
        tx1 = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now - timedelta(days=20),
            subscription_days=30,
            idempotency_key="renewal_tx_0",
        )
        grant_purchase(tx1)

        # Renewal payment
        tx2 = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now,
            subscription_days=30,
            idempotency_key="renewal_tx_1",
        )
        grant_purchase(tx2)
        grants = list(SubscriptionGrant.objects.filter(payment__user=self.learner).order_by("starts_at"))
        self.assertEqual(len(grants), 2)
        self.assertEqual(grants[0].ends_at, grants[1].starts_at)
        self.assertEqual(grants[1].ends_at.date(), (now + timedelta(days=40)).date())
        self.assertTrue(self.learner.is_premium)

    def test_renewal_starts_from_now_if_expired(self):
        """Renewing after expiration sets active window from now, not old expiry."""
        from marketplace.models import SubscriptionGrant, PaymentTransaction, PaymentOrderType, PaymentTransactionStatus
        from marketplace.subscriptions import grant_purchase

        now = timezone.now()
        tx1 = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now - timedelta(days=40),
            subscription_days=30,
            idempotency_key="old_tx_0",
        )
        grant_purchase(tx1)

        tx2 = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now,
            subscription_days=30,
            idempotency_key="renewal_tx_2",
        )
        grant_purchase(tx2)
        grant2 = SubscriptionGrant.objects.get(payment=tx2)
        self.assertEqual(grant2.starts_at.date(), now.date())
        self.assertEqual(grant2.ends_at.date(), (now + timedelta(days=30)).date())
        self.assertTrue(self.learner.is_premium)

    def test_duplicate_payment_callback_does_not_multiply_subscription(self):
        """Duplicate callback/webhook invocations for same tx do not extend subscription multiple times."""
        from marketplace.models import SubscriptionGrant, PaymentTransaction, PaymentOrderType, PaymentTransactionStatus
        from marketplace.subscriptions import grant_purchase

        now = timezone.now()
        tx = PaymentTransaction.objects.create(
            user=self.learner,
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN,
            plan=self.plan,
            amount_toman=self.plan.price_toman,
            amount_rial=self.plan.price_toman * 10,
            status=PaymentTransactionStatus.PAID,
            verified_at=now,
            subscription_days=30,
            idempotency_key="single_callback_tx",
        )

        # First fulfillment
        grant_purchase(tx)
        count_before = SubscriptionGrant.objects.filter(payment=tx).count()

        # Duplicate delivery of same tx
        grant_purchase(tx)
        count_after = SubscriptionGrant.objects.filter(payment=tx).count()
        self.assertEqual(count_before, 1)
        self.assertEqual(count_after, 1)



class TwoPersonPayoutApprovalSecurityTests(TestCase):
    """
    F20 Security Tests:
    - Teacher-admin cannot approve or pay their own payout request.
    - Approving admin cannot mark payout disbursed (segregation of duties).
    - Disbursement fails without prior approval.
    - Two distinct administrators successfully approve and settle payout.
    - Audit trail records both administrators and their respective actions.
    - State transitions require valid prerequisite states.
    """

    def setUp(self):
        self.client = APIClient()

        # Admin 1 (Approver)
        self.admin1 = User.objects.create_superuser(
            email="approver_admin@endoora.com",
            password="AdminPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="First",
            last_name="Approver",
        )

        # Admin 2 (Disburser / Settler)
        self.admin2 = User.objects.create_superuser(
            email="settler_admin@endoora.com",
            password="AdminPassword123!",
            role=User.Role.ADMINISTRATOR,
            first_name="Second",
            last_name="Disburser",
        )

        # Teacher who also has staff / admin privileges
        self.teacher_admin = User.objects.create_user(
            email="teacher_admin@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Dual",
            last_name="RoleUser",
            is_staff=True,
            is_teacher_verified=True,
            marketplace_eligible=True,
        )

        # Regular teacher
        self.teacher = User.objects.create_user(
            email="standard_teacher@endoora.com",
            password="TeacherPassword123!",
            role=User.Role.TEACHER,
            first_name="Standard",
            last_name="Teacher",
            is_teacher_verified=True,
            marketplace_eligible=True,
        )

        # Fund teacher wallets
        from marketplace.services import deposit_to_wallet
        deposit_to_wallet(self.teacher, amount_toman=500000)
        deposit_to_wallet(self.teacher_admin, amount_toman=500000)

    def test_teacher_admin_cannot_approve_or_pay_own_payout(self):
        """A teacher with admin permissions cannot self-approve or disburse their own payout."""
        from marketplace.services import request_teacher_payout, process_teacher_payout_request
        from ledger.payouts import process_admin_payout_dual_control

        payout = request_teacher_payout(
            teacher=self.teacher_admin,
            amount_toman=100000,
            bank_shaba_number="IR120170000000109876543210",
        )

        # 1. Direct service self-approval fails
        with self.assertRaises((PermissionDenied, DRFPermissionDenied)):
            process_teacher_payout_request(
                admin_user=self.teacher_admin,
                payout_id=str(payout.id),
                action="approve",
            )

        with self.assertRaises((PermissionDenied, DRFPermissionDenied)):
            process_admin_payout_dual_control(
                admin_user=self.teacher_admin,
                payout_id=str(payout.id),
                action="approve",
            )

        # 2. REST API self-approval fails
        self.client.force_authenticate(user=self.teacher_admin)
        res = self.client.post(
            f"/api/marketplace/admin/payouts/{payout.id}/process/",
            data={"action": "approve"},
            format="json",
        )
        self.assertIn(res.status_code, [403, 400])

    def test_approving_admin_cannot_disburse_payout(self):
        """The administrator who approves a payout cannot be the one who marks it disbursed."""
        from marketplace.services import request_teacher_payout, process_teacher_payout_request
        from ledger.payouts import process_admin_payout_dual_control

        payout = request_teacher_payout(
            teacher=self.teacher,
            amount_toman=100000,
            bank_shaba_number="IR120170000000109876543210",
        )

        # Admin 1 approves
        process_teacher_payout_request(
            admin_user=self.admin1,
            payout_id=str(payout.id),
            action="approve",
        )
        payout.refresh_from_db()
        self.assertEqual(payout.status, TeacherPayoutStatus.APPROVED)
        self.assertEqual(payout.approved_by, self.admin1)

        # Admin 1 attempts to pay -> blocked by segregation of duties
        with self.assertRaises((PermissionDenied, DRFPermissionDenied)):
            process_teacher_payout_request(
                admin_user=self.admin1,
                payout_id=str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-111222333",
            )

        # Same block applies via ledger dual control
        with self.assertRaises((PermissionDenied, DRFPermissionDenied)):
            process_admin_payout_dual_control(
                admin_user=self.admin1,
                payout_id=str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-111222333",
            )

    def test_disbursement_fails_without_prior_approval(self):
        """Disbursement fails if the payout was not previously approved."""
        from marketplace.services import request_teacher_payout, process_teacher_payout_request
        from ledger.payouts import process_admin_payout_dual_control

        payout = request_teacher_payout(
            teacher=self.teacher,
            amount_toman=100000,
            bank_shaba_number="IR120170000000109876543210",
        )
        self.assertEqual(payout.status, TeacherPayoutStatus.PENDING)

        # Direct payment attempt by Admin 2 on pending payout fails
        with self.assertRaises((ValidationError, DRFValidationError)):
            process_teacher_payout_request(
                admin_user=self.admin2,
                payout_id=str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-UNAPPROVED",
            )

        with self.assertRaises((ValidationError, DRFValidationError)):
            process_admin_payout_dual_control(
                admin_user=self.admin2,
                payout_id=str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-UNAPPROVED",
            )

    def test_two_distinct_admins_successful_approval_and_disbursement(self):
        """Two distinct administrators successfully approve and settle a payout request."""
        from marketplace.services import request_teacher_payout, process_teacher_payout_request

        payout = request_teacher_payout(
            teacher=self.teacher,
            amount_toman=120000,
            bank_shaba_number="IR120170000000109876543210",
        )

        # Step 1: Admin 1 approves
        self.client.force_authenticate(user=self.admin1)
        res_approve = self.client.post(
            f"/api/marketplace/admin/payouts/{payout.id}/process/",
            data={"action": "approve", "admin_notes": "مدارک هویتی تایید شد."},
            format="json",
        )
        self.assertEqual(res_approve.status_code, 200)
        payout.refresh_from_db()
        self.assertEqual(payout.status, TeacherPayoutStatus.APPROVED)
        self.assertEqual(payout.approved_by, self.admin1)
        self.assertIsNotNone(payout.approved_at)

        # Step 2: Admin 2 disburses
        self.client.force_authenticate(user=self.admin2)
        res_pay = self.client.post(
            f"/api/marketplace/admin/payouts/{payout.id}/process/",
            data={
                "action": "pay",
                "bank_transfer_reference": "PAYA-888999111",
                "admin_notes": "حواله پایا ارسال شد.",
            },
            format="json",
        )
        self.assertEqual(res_pay.status_code, 200)
        payout.refresh_from_db()
        self.assertEqual(payout.status, TeacherPayoutStatus.PAID)
        self.assertEqual(payout.processed_by, self.admin2)
        self.assertIsNotNone(payout.processed_at)

    def test_audit_trail_records_both_administrators_and_actions(self):
        """Audit trail records both administrators and their respective actions with timestamps."""
        from marketplace.services import request_teacher_payout, process_teacher_payout_request
        from ledger.models import PayoutAuditLog, PayoutAuditAction

        payout = request_teacher_payout(
            teacher=self.teacher,
            amount_toman=150000,
            bank_shaba_number="IR120170000000109876543210",
        )

        # Admin 1 approves
        process_teacher_payout_request(
            admin_user=self.admin1,
            payout_id=str(payout.id),
            action="approve",
            admin_notes="بررسی مدارک حساب",
        )

        # Admin 2 pays
        process_teacher_payout_request(
            admin_user=self.admin2,
            payout_id=str(payout.id),
            action="pay",
            bank_transfer_reference="SATNA-555666777",
            admin_notes="حواله ساتنا انجام شد",
        )

        logs = PayoutAuditLog.objects.filter(payout_request=payout).order_by("created_at")
        actions = [(log.action, log.performed_by.id) for log in logs]
        self.assertIn((PayoutAuditAction.APPROVED, self.admin1.id), actions)
        self.assertIn((PayoutAuditAction.PAID, self.admin2.id), actions)

        pay_log = logs.filter(action=PayoutAuditAction.PAID).first()
        self.assertEqual(pay_log.bank_transfer_reference, "SATNA-555666777")
        self.assertEqual(pay_log.performed_by, self.admin2)

    def test_invalid_state_transitions_fail(self):
        """Finalized payouts cannot be approved, paid again, or rejected."""
        from marketplace.services import request_teacher_payout, process_teacher_payout_request

        payout = request_teacher_payout(
            teacher=self.teacher,
            amount_toman=100000,
            bank_shaba_number="IR120170000000109876543210",
        )

        process_teacher_payout_request(self.admin1, str(payout.id), action="approve")
        process_teacher_payout_request(
            self.admin2,
            str(payout.id),
            action="pay",
            bank_transfer_reference="PAYA-000111222",
        )
        payout.refresh_from_db()
        self.assertEqual(payout.status, TeacherPayoutStatus.PAID)

        # Cannot pay again
        with self.assertRaises((ValidationError, DRFValidationError)):
            process_teacher_payout_request(
                self.admin1,
                str(payout.id),
                action="pay",
                bank_transfer_reference="PAYA-DUPLICATE",
            )

        # Cannot reject after paid
        with self.assertRaises((ValidationError, DRFValidationError)):
            process_teacher_payout_request(
                self.admin1,
                str(payout.id),
                action="reject",
                rejection_reason="دیرهنگام",
            )
