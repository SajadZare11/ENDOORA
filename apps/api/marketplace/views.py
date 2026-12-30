from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from accounts.models import User
from .services import (
    get_teacher_eligibility_status,
    list_teacher_feed,
    create_learn_now_request,
    submit_teacher_offer,
    withdraw_teacher_offer,
    accept_teacher_offer,
    cancel_learner_request,
    list_teacher_offers,
    create_session_booking,
    list_user_bookings,
    request_booking_reschedule,
    respond_booking_reschedule,
    cancel_session_booking,
    start_session_booking,
    complete_session_booking,
    IdempotencyConflictError,
)
from .serializers import (
    TeacherFeedRequestSerializer,
    LearnerRequestDetailSerializer,
    TeacherOfferSerializer,
    TeacherWorkspaceOfferSerializer,
    CreateMarketplaceRequestSerializer,
    SubmitTeacherOfferSerializer,
    SessionBookingSerializer,
    DirectCreateBookingSerializer,
    RescheduleBookingSerializer,
    RespondRescheduleSerializer,
    CancelBookingSerializer,
    CompleteBookingSerializer,
)
from .models import MarketplaceRequest, TeacherOffer, SessionBooking


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def teacher_eligibility_view(request):
    """Checks whether the logged in teacher is verified and marketplace eligible."""
    status_data = get_teacher_eligibility_status(request.user)
    return Response(status_data)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def marketplace_requests_view(request):
    if request.method == "GET":
        view_mode = request.query_params.get("view")
        if request.user.role == User.Role.TEACHER and view_mode != "mine":
            skill = request.query_params.get("skill")
            cefr_level = request.query_params.get("cefr_level")
            online_format = request.query_params.get("format")
            time_window = request.query_params.get("timing")
            status_filter = request.query_params.get("status")
            has_offered_param = request.query_params.get("offered")
            has_offered = None
            if has_offered_param == "true":
                has_offered = True
            elif has_offered_param == "false":
                has_offered = False

            feed_qs = list_teacher_feed(
                teacher=request.user,
                skill=skill,
                cefr_level=cefr_level,
                online_format=online_format,
                time_window=time_window,
                status_filter=status_filter,
                has_offered=has_offered,
            )
            serializer = TeacherFeedRequestSerializer(feed_qs, many=True, context={"request": request})
            return Response({"requests": serializer.data, "count": len(serializer.data)})
        else:
            qs = MarketplaceRequest.objects.filter(learner=request.user).order_by("-created_at")
            serializer = LearnerRequestDetailSerializer(qs, many=True, context={"request": request})
            return Response({"requests": serializer.data, "count": len(serializer.data)})

    elif request.method == "POST":
        serializer = CreateMarketplaceRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        req = create_learn_now_request(
            learner=request.user,
            target_skill=data["target_skill"],
            short_description=data["short_description"],
            target_subskill=data.get("target_subskill", ""),
            target_cefr_level=data.get("target_cefr_level", "unspecified"),
            preferred_time_window=data.get("preferred_time_window", "flexible"),
            duration_minutes=data.get("duration_minutes", 45),
            online_format=data.get("online_format", "video"),
            budget_max_toman=data.get("budget_max_toman"),
            preferred_teacher_id=str(data["preferred_teacher_id"]) if data.get("preferred_teacher_id") else None,
            expire_hours=data.get("expire_hours", 24),
        )
        return Response(
            LearnerRequestDetailSerializer(req, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


@api_view(["GET", "DELETE"])
@permission_classes([IsAuthenticated])
def marketplace_request_detail_view(request, request_id):
    if request.method == "GET":
        if request.user.role == User.Role.TEACHER:
            try:
                req = MarketplaceRequest.objects.get(id=request_id)
            except MarketplaceRequest.DoesNotExist:
                return Response({"detail": "درخواست یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
            serializer = TeacherFeedRequestSerializer(req, context={"request": request})
            return Response(serializer.data)
        else:
            try:
                req = MarketplaceRequest.objects.get(id=request_id, learner=request.user)
            except MarketplaceRequest.DoesNotExist:
                return Response({"detail": "درخواست یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
            serializer = LearnerRequestDetailSerializer(req, context={"request": request})
            return Response(serializer.data)

    elif request.method == "DELETE":
        cancelled = cancel_learner_request(request.user, request_id)
        return Response({"status": "cancelled", "id": str(cancelled.id)})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cancel_marketplace_request_view(request, request_id):
    cancelled = cancel_learner_request(request.user, request_id)
    return Response({"status": "cancelled", "id": str(cancelled.id)})


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def request_offers_view(request, request_id):
    if request.method == "GET":
        try:
            req = MarketplaceRequest.objects.get(id=request_id, learner=request.user)
        except MarketplaceRequest.DoesNotExist:
            return Response({"detail": "درخواست یافت نشد."}, status=status.HTTP_404_NOT_FOUND)
        offers = req.offers.exclude(status="withdrawn").order_by("-created_at")
        serializer = TeacherOfferSerializer(offers, many=True, context={"request": request})
        return Response({"offers": serializer.data, "count": len(serializer.data)})

    elif request.method == "POST":
        serializer = SubmitTeacherOfferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        offer = submit_teacher_offer(
            teacher=request.user,
            request_id=request_id,
            rate_toman=data["rate_toman"],
            intro_note=data["intro_note"],
            proposed_start_time=data.get("proposed_start_time"),
            duration_minutes=data.get("duration_minutes", 45),
            online_format=data.get("online_format", "video"),
        )
        return Response(
            TeacherOfferSerializer(offer, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def teacher_offers_workspace_view(request):
    status_filter = request.query_params.get("status")
    offers_qs = list_teacher_offers(request.user, status_filter=status_filter)
    serializer = TeacherWorkspaceOfferSerializer(offers_qs, many=True)
    return Response({"offers": serializer.data, "count": len(serializer.data)})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def withdraw_teacher_offer_view(request, offer_id):
    offer = withdraw_teacher_offer(request.user, offer_id)
    return Response({"status": "withdrawn", "id": str(offer.id)})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def accept_teacher_offer_view(request, offer_id):
    """Learner accepts an offer, booking the session and auto-declining competing offers."""
    req, offer, booking = accept_teacher_offer(request.user, offer_id)
    return Response({
        "status": "booked",
        "request_id": str(req.id),
        "offer_id": str(offer.id),
        "booking_id": str(booking.id),
        "message": "پیشنهاد با موفقیت پذیرفته شد و جلسه شما رزرو گردید.",
    })


# --- Day 38: Session Booking & Scheduling Endpoints ---

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def bookings_collection_view(request):
    """
    GET: List user's bookings (learner or teacher).
    POST: Direct booking creation (idempotent, conflict-checked).
    """
    if request.method == "GET":
        status_filter = request.query_params.get("status")
        role_filter = request.query_params.get("role")
        qs = list_user_bookings(request.user, status_filter=status_filter, role_filter=role_filter)
        serializer = SessionBookingSerializer(qs, many=True, context={"request": request})
        return Response({"bookings": serializer.data, "count": len(serializer.data)})

    elif request.method == "POST":
        serializer = DirectCreateBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            teacher = User.objects.get(id=data["teacher_id"], role=User.Role.TEACHER)
        except User.DoesNotExist:
            return Response({"detail": "مدرس مورد نظر یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        package = None
        package_id = data.get("package_id")
        if package_id:
            try:
                from marketplace.models import LearnerSessionPackage
                package = LearnerSessionPackage.objects.get(id=package_id, learner=request.user)
            except LearnerSessionPackage.DoesNotExist:
                return Response({"detail": "بسته آموزشی یافت نشد یا متعلق به شما نیست."}, status=status.HTTP_400_BAD_REQUEST)

        offer = None
        offer_id = data.get("offer_id")
        if offer_id:
            try:
                from marketplace.models import TeacherOffer
                offer = TeacherOffer.objects.get(id=offer_id, teacher=teacher)
            except TeacherOffer.DoesNotExist:
                return Response({"detail": "پیشنهاد مورد نظر یافت نشد."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            booking = create_session_booking(
                learner=request.user,
                teacher=teacher,
                target_skill=data["target_skill"],
                target_subskill=data.get("target_subskill", ""),
                rate_toman=None,  # Derive price authoritatively on server; ignore client-supplied rate_toman/price/discount/total
                scheduled_start=data["scheduled_start"],
                duration_minutes=data.get("duration_minutes", 45),
                online_format=data.get("online_format", "video"),
                timezone_name=data.get("timezone_name", "Asia/Tehran"),
                idempotency_key=data.get("idempotency_key"),
                package=package,
                offer=offer,
            )
        except IdempotencyConflictError as e:
            return Response({"detail": str(e.detail if hasattr(e, "detail") else e)}, status=status.HTTP_409_CONFLICT)
        except Exception as e:
            detail_msg = getattr(e, "detail", None) or getattr(e, "message", None) or str(e)
            return Response({"detail": detail_msg}, status=status.HTTP_400_BAD_REQUEST)

        return Response(
            SessionBookingSerializer(booking, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def booking_detail_view(request, booking_id):
    """Full booking details with counterparty, action capabilities and localized schedule."""
    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        return Response({"detail": "جلسه مورد نظر یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    if request.user.id not in [booking.learner_id, booking.teacher_id]:
        return Response({"detail": "شما دسترسی به این جلسه را ندارید."}, status=status.HTTP_403_FORBIDDEN)

    serializer = SessionBookingSerializer(booking, context={"request": request})
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cancel_booking_view(request, booking_id):
    """Learner or teacher cancels a confirmed/reschedule-requested session with reason."""
    serializer = CancelBookingSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    reason = serializer.validated_data["reason"]

    try:
        cancelled = cancel_session_booking(request.user, booking_id, reason)
    except Exception as exc:
        msg = getattr(exc, "detail", None) or getattr(exc, "message", None) or str(exc)
        return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "status": cancelled.status,
        "id": str(cancelled.id),
        "message": "جلسه با موفقیت لغو شد.",
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def request_reschedule_view(request, booking_id):
    """Propose a new start time for the session."""
    serializer = RescheduleBookingSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    try:
        updated = request_booking_reschedule(
            user=request.user,
            booking_id=booking_id,
            new_start=data["new_start_time"],
            note=data.get("note", ""),
        )
    except Exception as exc:
        msg = getattr(exc, "detail", None) or getattr(exc, "message", None) or str(exc)
        return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

    return Response(SessionBookingSerializer(updated, context={"request": request}).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def respond_reschedule_view(request, booking_id):
    """Accept or reject proposed reschedule time."""
    serializer = RespondRescheduleSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    accept = serializer.validated_data["accept"]

    try:
        updated = respond_booking_reschedule(user=request.user, booking_id=booking_id, accept=accept)
    except Exception as exc:
        msg = getattr(exc, "detail", None) or getattr(exc, "message", None) or str(exc)
        return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

    return Response(SessionBookingSerializer(updated, context={"request": request}).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def start_booking_session_view(request, booking_id):
    """Transition confirmed booking to in_progress within session time window."""
    try:
        updated = start_session_booking(request.user, booking_id)
    except Exception as exc:
        msg = getattr(exc, "detail", None) or getattr(exc, "message", None) or str(exc)
        return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "status": updated.status,
        "meeting_url": updated.meeting_url,
        "message": "جلسه آغاز شد.",
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def complete_booking_session_view(request, booking_id):
    """Complete in_progress session with notes."""
    serializer = CompleteBookingSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    notes = serializer.validated_data.get("session_notes", "")

    try:
        updated = complete_session_booking(request.user, booking_id, notes)
    except Exception as exc:
        msg = getattr(exc, "detail", None) or getattr(exc, "message", None) or str(exc)
        return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "status": updated.status,
        "message": "جلسه با موفقیت به پایان رسید و ثبت گردید.",
    })


# ---------------------------------------------------------------------------
# Day 39: Teacher Directory, Public Profile & Review Endpoints
# ---------------------------------------------------------------------------

@api_view(["GET"])
@permission_classes([AllowAny])
def public_teachers_directory_view(request: Request) -> Response:
    from marketplace.services import list_public_teachers

    search = request.query_params.get("search")
    skill = request.query_params.get("skill")
    min_rating = float(request.query_params.get("min_rating")) if request.query_params.get("min_rating") else None
    max_rate = Decimal(request.query_params.get("max_rate")) if request.query_params.get("max_rate") else None
    sort_by = request.query_params.get("sort_by", "rating")

    teachers = list_public_teachers(
        search=search,
        skill=skill,
        min_rating=min_rating,
        max_rate_toman=max_rate,
        sort_by=sort_by,
    )
    return Response({"teachers": teachers, "count": len(teachers)})


@api_view(["GET"])
@permission_classes([AllowAny])
def teacher_public_profile_view(request: Request, teacher_id: str) -> Response:
    from marketplace.services import get_teacher_public_profile

    profile_data = get_teacher_public_profile(teacher_id)
    return Response(profile_data)


@api_view(["GET"])
@permission_classes([AllowAny])
def teacher_reviews_list_view(request: Request, teacher_id: str) -> Response:
    from marketplace.models import TeacherReview, ReviewStatus
    from marketplace.serializers import TeacherReviewSerializer

    reviews = TeacherReview.objects.filter(
        teacher_id=teacher_id,
        status=ReviewStatus.PUBLISHED,
    ).order_by("-created_at")[:50]

    return Response({
        "reviews": TeacherReviewSerializer(reviews, many=True).data,
        "count": len(reviews),
    })


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def booking_review_view(request: Request, booking_id: str) -> Response:
    from marketplace.models import SessionBooking
    from marketplace.services import submit_session_review
    from marketplace.serializers import TeacherReviewSerializer, SubmitReviewSerializer

    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        return Response({"error": "جلسه یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        review = getattr(booking, "review", None)
        if not review:
            return Response({"review": None, "has_review": False})
        return Response({"review": TeacherReviewSerializer(review).data, "has_review": True})

    # POST: Submit review
    serializer = SubmitReviewSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    d = serializer.validated_data

    review = submit_session_review(
        booking_id=booking_id,
        learner=request.user,
        overall_rating=d["overall_rating"],
        comment=d["comment"],
        rating_teaching=d.get("rating_teaching", 5),
        rating_punctuality=d.get("rating_punctuality", 5),
        rating_communication=d.get("rating_communication", 5),
        is_anonymous=d.get("is_anonymous", False),
    )

    return Response({
        "status": "success",
        "message": "نظر شما با موفقیت ثبت شد.",
        "review": TeacherReviewSerializer(review).data,
    }, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def reply_to_review_view(request: Request, review_id: str) -> Response:
    from marketplace.services import reply_to_teacher_review
    from marketplace.serializers import TeacherReviewReplySerializer, TeacherReviewSerializer

    serializer = TeacherReviewReplySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    review = reply_to_teacher_review(
        review_id=review_id,
        teacher=request.user,
        reply_text=serializer.validated_data["reply_text"],
    )

    return Response({
        "status": "success",
        "message": "پاسخ مدرس با موفقیت ثبت شد.",
        "review": TeacherReviewSerializer(review).data,
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def flag_review_view(request: Request, review_id: str) -> Response:
    from marketplace.services import flag_teacher_review
    from marketplace.serializers import FlagReviewSerializer

    serializer = FlagReviewSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    review = flag_teacher_review(
        review_id=review_id,
        user=request.user,
        reason=serializer.validated_data["reason"],
    )

    return Response({
        "status": "success",
        "message": "گزارش تخلف ثبت گردید و توسط تیم نظارت بررسی خواهد شد.",
    })

# ---------------------------------------------------------------------------
# Day 40: Teacher Availability Calendar, Recurring Slots & Time-Off Views
# ---------------------------------------------------------------------------

@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def teacher_availability_view(request):
    """Teacher retrieves or updates their weekly recurring availability schedule (draft from Stage 2, published at Stage 3)."""
    from accounts.models import User
    from marketplace.verification import get_teacher_stage_tier

    tier = get_teacher_stage_tier(request.user) if request.user.role == User.Role.TEACHER else 0
    if not (request.user.is_authenticated and request.user.role == User.Role.TEACHER and tier >= 2):
        return Response(
            {"detail": "تنظیم تقویم دسترسی پس از تأیید مرحله ۲ (احراز هویت کارت ملی) فعال می‌شود."},
            status=status.HTTP_403_FORBIDDEN,
        )
    from marketplace.services import (
        get_teacher_weekly_schedule,
        save_teacher_weekly_schedule,
        get_or_create_availability_settings,
    )
    from marketplace.serializers import (
        WeeklyScheduleInputSerializer,
        TeacherAvailabilitySettingSerializer,
    )

    if request.method == "GET":
        schedule = get_teacher_weekly_schedule(request.user.id)
        settings_obj = get_or_create_availability_settings(request.user.id)
        return Response({
            "schedule": schedule,
            "settings": TeacherAvailabilitySettingSerializer(settings_obj).data,
            "is_verified": request.user.is_teacher_verified,
            "marketplace_eligible": request.user.marketplace_eligible,
            "availability_mode": "published" if tier >= 3 else "draft",
        }, status=status.HTTP_200_OK)

    elif request.method == "PUT":
        ser = WeeklyScheduleInputSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        slots_data = ser.validated_data.get("slots", [])
        updated_schedule = save_teacher_weekly_schedule(request.user, slots_data)
        return Response({
            "message": (
                "برنامه هفتگی دسترسی با موفقیت ذخیره شد."
                if tier >= 3
                else "پیش‌نویس برنامه هفتگی ذخیره شد؛ پس از تأیید مرحله ۳ در بازارچه منتشر می‌شود."
            ),
            "schedule": updated_schedule,
            "availability_mode": "published" if tier >= 3 else "draft",
        }, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def teacher_time_off_list_create_view(request):
    """Teacher lists or creates time-off / blackout periods (Stage 2+)."""
    from accounts.models import User
    from marketplace.verification import get_teacher_stage_tier

    tier = get_teacher_stage_tier(request.user) if request.user.role == User.Role.TEACHER else 0
    if not (request.user.is_authenticated and request.user.role == User.Role.TEACHER and tier >= 2):
        return Response(
            {"detail": "ثبت مرخصی و بازه‌های عدم دسترسی پس از تأیید مرحله ۲ (کارت ملی) فعال می‌شود."},
            status=status.HTTP_403_FORBIDDEN,
        )
    from marketplace.services import list_teacher_time_off, add_teacher_time_off
    from marketplace.serializers import CreateTimeOffSerializer, TeacherTimeOffSerializer

    if request.method == "GET":
        time_offs = list_teacher_time_off(request.user.id, future_only=False)
        return Response({"time_offs": time_offs}, status=status.HTTP_200_OK)

    elif request.method == "POST":
        ser = CreateTimeOffSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        from rest_framework.exceptions import ValidationError as DRFValidationError
        try:
            time_off = add_teacher_time_off(
                teacher=request.user,
                start_datetime=ser.validated_data["start_datetime"],
                end_datetime=ser.validated_data["end_datetime"],
                reason=ser.validated_data.get("reason", ""),
                is_full_day=ser.validated_data.get("is_full_day", False),
            )
        except DRFValidationError as exc:
            return Response(exc.detail if isinstance(exc.detail, dict) else {"conflicts": str(exc.detail)}, status=status.HTTP_400_BAD_REQUEST)

        time_off_data = TeacherTimeOffSerializer(time_off).data
        response_payload = dict(time_off_data)
        response_payload["message"] = "بازه مرخصی با موفقیت ثبت شد."
        response_payload["time_off"] = time_off_data
        return Response(response_payload, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def teacher_time_off_delete_view(request, time_off_id):
    """Teacher cancels/deletes an active time-off period."""
    from marketplace.services import delete_teacher_time_off
    delete_teacher_time_off(request.user, str(time_off_id))
    return Response({"message": "بازه مرخصی حذف شد.", "deleted": True}, status=status.HTTP_204_NO_CONTENT)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def teacher_availability_settings_view(request):
    """Teacher manages availability parameters (Stage 2+ draft, Stage 3 published)."""
    from accounts.models import User
    from marketplace.verification import get_teacher_stage_tier

    tier = get_teacher_stage_tier(request.user) if request.user.role == User.Role.TEACHER else 0
    if not (request.user.is_authenticated and request.user.role == User.Role.TEACHER and tier >= 2):
        return Response(
            {"detail": "تنظیمات تقویم دسترسی پس از تأیید مرحله ۲ (کارت ملی) فعال می‌شود."},
            status=status.HTTP_403_FORBIDDEN,
        )
    from marketplace.services import get_or_create_availability_settings, update_availability_settings
    from marketplace.serializers import TeacherAvailabilitySettingSerializer

    if request.method == "GET":
        settings_obj = get_or_create_availability_settings(request.user.id)
        return Response(TeacherAvailabilitySettingSerializer(settings_obj).data, status=status.HTTP_200_OK)

    elif request.method == "PATCH":
        updated_settings = update_availability_settings(request.user, request.data)
        ser_data = TeacherAvailabilitySettingSerializer(updated_settings).data
        response_data = dict(ser_data)
        response_data["message"] = "تنظیمات دسترسی با موفقیت بروزرسانی شد."
        response_data["settings"] = ser_data
        return Response(response_data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
def public_teacher_available_slots_view(request, teacher_id):
    """Public endpoint for learners to retrieve real-time available booking slots for a teacher."""
    from datetime import date
    from marketplace.services import generate_teacher_available_slots

    start_date_str = request.query_params.get("start_date")
    end_date_str = request.query_params.get("end_date")
    duration_str = request.query_params.get("duration")

    start_d = None
    end_d = None
    duration_m = None

    if start_date_str:
        try:
            start_d = date.fromisoformat(start_date_str)
        except ValueError:
            return Response({"detail": "تاریخ آغاز نامعتبر است (فرمت مجاز: YYYY-MM-DD)"}, status=status.HTTP_400_BAD_REQUEST)

    if end_date_str:
        try:
            end_d = date.fromisoformat(end_date_str)
        except ValueError:
            return Response({"detail": "تاریخ پایان نامعتبر است (فرمت مجاز: YYYY-MM-DD)"}, status=status.HTTP_400_BAD_REQUEST)

    if duration_str:
        try:
            duration_m = int(duration_str)
        except ValueError:
            return Response({"detail": "مدت جلسه نامعتبر است"}, status=status.HTTP_400_BAD_REQUEST)

    days = generate_teacher_available_slots(
        teacher_id=str(teacher_id),
        start_date=start_d,
        end_date=end_d,
        duration_minutes=duration_m,
    )
    all_slots = []
    for d in days:
        all_slots.extend(d.get("slots", []))

    return Response({
        "success": True,
        "teacher_id": str(teacher_id),
        "days": days,
        "slots": all_slots,
        "total_slots": len(all_slots),
    }, status=status.HTTP_200_OK)

# ---------------------------------------------------------------------------
# Day 41: Marketplace Admin Moderation, Teacher Onboarding & Dispute Resolution
# ---------------------------------------------------------------------------

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def booking_dispute_view(request, booking_id):
    """Participant checks dispute status or opens a new dispute for a booking."""
    from marketplace.models import SessionBooking
    from marketplace.services import open_booking_dispute
    from marketplace.serializers import BookingDisputeSerializer, OpenDisputeInputSerializer

    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        return Response({"detail": "جلسه مورد نظر یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    if booking.learner != request.user and booking.teacher != request.user and not request.user.is_staff:
        return Response({"detail": "شما دسترسی به این جلسه را ندارید."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "GET":
        if hasattr(booking, "dispute") and booking.dispute is not None:
            return Response({
                "has_dispute": True,
                "dispute": BookingDisputeSerializer(booking.dispute).data,
            }, status=status.HTTP_200_OK)
        return Response({"has_dispute": False, "dispute": None}, status=status.HTTP_200_OK)

    elif request.method == "POST":
        ser = OpenDisputeInputSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        dispute = open_booking_dispute(
            user=request.user,
            booking_id=str(booking.id),
            reason_category=ser.validated_data["reason_category"],
            description=ser.validated_data["description"],
            evidence_notes=ser.validated_data.get("evidence_notes", ""),
        )
        return Response({
            "message": "پرونده اختلاف با موفقیت ثبت شد و جهت داوری ارسال گردید.",
            "dispute": BookingDisputeSerializer(dispute).data,
        }, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_disputes_list_view(request):
    """Admin lists all marketplace disputes with filtering."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی به بخش داوری فقط برای مدیران سیستم مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.services import list_marketplace_disputes
    from marketplace.serializers import BookingDisputeSerializer

    status_filter = request.query_params.get("status")
    category_filter = request.query_params.get("category")

    disputes = list_marketplace_disputes(status=status_filter, category=category_filter)
    return Response({
        "disputes": BookingDisputeSerializer(disputes, many=True).data,
        "count": len(disputes),
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_dispute_detail_view(request, dispute_id):
    """Retrieve detailed dispute record."""
    from marketplace.services import get_booking_dispute_detail
    from marketplace.serializers import BookingDisputeSerializer

    dispute = get_booking_dispute_detail(str(dispute_id), request.user)
    return Response(BookingDisputeSerializer(dispute).data, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_dispute_resolve_view(request, dispute_id):
    """Admin resolves a dispute with settlement outcome."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای کارشناسان داوری مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.services import resolve_booking_dispute
    from marketplace.serializers import ResolveDisputeInputSerializer, BookingDisputeSerializer

    ser = ResolveDisputeInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    dispute = resolve_booking_dispute(
        admin_user=request.user,
        dispute_id=str(dispute_id),
        resolution_status=ser.validated_data["resolution_status"],
        resolution_notes=ser.validated_data["resolution_notes"],
        refund_percentage=ser.validated_data.get("refund_percentage", 0),
    )
    return Response({
        "message": "رأی داوری با موفقیت برای پرونده صادر شد.",
        "dispute": BookingDisputeSerializer(dispute).data,
    }, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def teacher_onboarding_application_view(request):
    """Teacher checks 3-stage application status or submits legacy onboarding credentials."""
    from accounts.models import User
    if request.user.role != User.Role.TEACHER:
        return Response({"detail": "فقط اساتید مجاز به ثبت درخواست احراز هویت هستند."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.verification_services import get_or_create_teacher_verification_application
    from marketplace.services import submit_teacher_onboarding_application
    from marketplace.serializers import (
        TeacherOnboardingApplicationSerializer,
        SubmitOnboardingInputSerializer,
    )

    if request.method == "GET":
        app = get_or_create_teacher_verification_application(request.user)
        return Response(TeacherOnboardingApplicationSerializer(app).data, status=status.HTTP_200_OK)

    elif request.method == "POST":
        ser = SubmitOnboardingInputSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        app = submit_teacher_onboarding_application(request.user, ser.validated_data)
        return Response({
            "message": "مدارک و اطلاعات هویتی با موفقیت ارسال شد و در نوبت بررسی قرار گرفت.",
            "application": TeacherOnboardingApplicationSerializer(app).data,
        }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def teacher_verification_stage_1_view(request):
    """Stage 1: Teacher uploads English intro/demo video (+ optional credentials)."""
    from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
    from accounts.models import User
    if request.user.role != User.Role.TEACHER:
        return Response({"detail": "فقط اساتید مجاز به ارسال مرحله اول هستند."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import SubmitStage1InputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import submit_stage_1_video

    ser = SubmitStage1InputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    video_file = request.FILES.get("video_file") or request.FILES.get("intro_video_file")
    app = submit_stage_1_video(
        request.user,
        video_file=video_file,
        sample_teaching_url=ser.validated_data.get("sample_teaching_url", ""),
        video_notes=ser.validated_data.get("video_notes", ""),
        degree_document_url=ser.validated_data.get("degree_document_url", ""),
        celta_tesol_document_url=ser.validated_data.get("celta_tesol_document_url", ""),
    )
    return Response({
        "message": "ویدیوی انگلیسی مرحله اول با موفقیت ثبت شد و در صف بررسی مدیر قرار گرفت.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def teacher_verification_stage_2_view(request):
    """Stage 2: Teacher submits National ID and private ID card photo (unlocked after Stage 1 approval)."""
    from accounts.models import User
    if request.user.role != User.Role.TEACHER:
        return Response({"detail": "فقط اساتید مجاز به ارسال مرحله دوم هستند."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import SubmitStage2InputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import submit_stage_2_identity

    ser = SubmitStage2InputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    id_card_file = request.FILES.get("id_card_file") or request.FILES.get("id_file")
    app = submit_stage_2_identity(
        request.user,
        national_id_number=ser.validated_data["national_id_number"],
        id_card_file=id_card_file,
        id_document_url=ser.validated_data.get("id_document_url", ""),
    )
    return Response({
        "message": "اطلاعات و تصویر کارت ملی مرحله دوم به‌صورت امن ثبت شد و در صف بررسی قرار گرفت.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def teacher_verification_stage_3_slots_view(request):
    """Stage 3: Teacher submits preferred online interview time slots (unlocked after Stage 2 approval)."""
    from accounts.models import User
    if request.user.role != User.Role.TEACHER:
        return Response({"detail": "فقط اساتید مجاز به ارسال زمان‌های مصاحبه هستند."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import SubmitStage3SlotsInputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import submit_stage_3_preferred_slots

    ser = SubmitStage3SlotsInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = submit_stage_3_preferred_slots(
        request.user,
        preferred_slots=ser.validated_data["preferred_interview_slots"],
    )
    return Response({
        "message": "زمان‌های پیشنهادی شما برای مصاحبه آنلاین ثبت شد. پس از تنظیم لینک جلسه توسط مدیر، در همین صفحه نمایش داده می‌شود.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def teacher_scope_upgrade_request_view(request):
    """Verified teacher requests additional CEFR levels or age groups."""
    from accounts.models import User
    if request.user.role != User.Role.TEACHER:
        return Response({"detail": "فقط اساتید مجاز به ثبت درخواست ارتقای مجوز هستند."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import (
        SubmitScopeUpgradeInputSerializer,
        TeacherOnboardingApplicationSerializer,
        TeacherScopeUpgradeRequestSerializer,
    )
    from marketplace.verification_services import (
        get_or_create_teacher_verification_application,
        submit_scope_upgrade_request,
    )

    ser = SubmitScopeUpgradeInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    req_obj = submit_scope_upgrade_request(
        request.user,
        requested_levels=ser.validated_data.get("requested_levels", []),
        requested_age_groups=ser.validated_data.get("requested_age_groups", []),
        reason=ser.validated_data.get("reason", ""),
    )
    app = get_or_create_teacher_verification_application(request.user)
    return Response({
        "message": "درخواست ارتقای سطح / رده سنی شما با موفقیت ثبت شد.",
        "upgrade_request": TeacherScopeUpgradeRequestSerializer(req_obj).data,
        "application": TeacherOnboardingApplicationSerializer(app).data,
    }, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def verification_private_media_view(request, application_id, media_kind):
    """Serves private teacher verification files (video or national ID card) strictly to owner or admin."""
    import mimetypes
    from django.http import FileResponse
    from marketplace.models import TeacherOnboardingApplication

    try:
        app = TeacherOnboardingApplication.objects.select_related("teacher").get(id=application_id)
    except TeacherOnboardingApplication.DoesNotExist:
        return Response({"detail": "پرونده یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    is_admin = bool(
        request.user.is_staff
        or request.user.is_superuser
        or getattr(request.user, "role", "") == "administrator"
    )
    is_owner = app.teacher_id == request.user.id
    if not (is_admin or is_owner):
        return Response({"detail": "شما اجازه دسترسی به این فایل محرمانه را ندارید."}, status=status.HTTP_403_FORBIDDEN)

    file_field = None
    if media_kind == "video":
        file_field = app.intro_video_file
    elif media_kind == "id-card":
        file_field = app.id_card_file
    else:
        return Response({"detail": "نوع فایل نامعتبر است."}, status=status.HTTP_400_BAD_REQUEST)

    if not file_field or not file_field.name:
        return Response({"detail": "فایلی برای این بخش بارگذاری نشده است."}, status=status.HTTP_404_NOT_FOUND)

    try:
        file_handle = file_field.open("rb")
    except Exception:
        return Response({"detail": "فایل مورد نظر در فضای ذخیره‌سازی یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    content_type, _ = mimetypes.guess_type(file_field.name)
    if not content_type:
        content_type = "video/mp4" if media_kind == "video" else "application/octet-stream"

    resp = FileResponse(file_handle, content_type=content_type)
    resp["Cache-Control"] = "private, no-store"
    resp["X-Content-Type-Options"] = "nosniff"
    return resp


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_teacher_applications_list_view(request):
    """Admin reviews the 3-stage queue of teacher onboarding applications."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.verification_services import list_admin_verification_applications
    from marketplace.serializers import (
        TeacherOnboardingApplicationSerializer,
        TeacherScopeUpgradeRequestSerializer,
    )

    queue_filter = request.query_params.get("queue") or request.query_params.get("status")
    search_query = request.query_params.get("q") or request.query_params.get("search")
    apps, stats, upgrades = list_admin_verification_applications(
        request.user,
        queue_filter=queue_filter,
        search=search_query,
    )
    return Response({
        "success": True,
        "applications": TeacherOnboardingApplicationSerializer(apps, many=True).data,
        "count": len(apps),
        "stats": stats,
        "upgrade_requests": TeacherScopeUpgradeRequestSerializer(upgrades, many=True).data,
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_application_review_view(request, application_id):
    """Legacy/unified admin review endpoint."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.services import review_teacher_onboarding_application
    from marketplace.serializers import ReviewOnboardingInputSerializer, TeacherOnboardingApplicationSerializer

    ser = ReviewOnboardingInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = review_teacher_onboarding_application(
        admin_user=request.user,
        application_id=str(application_id),
        action=ser.validated_data["action"],
        admin_notes=ser.validated_data.get("admin_notes", ""),
        reason=ser.validated_data.get("reason", ""),
    )
    return Response({
        "success": True,
        "message": f"وضعیت پرونده متقاضی به '{app.get_status_display()}' تغییر یافت.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_review_stage_1_view(request, application_id):
    """Admin approves, requests revision, or rejects Stage 1 (English video)."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import AdminReviewStage12InputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import get_admin_verification_queue_stats, review_stage_1

    ser = AdminReviewStage12InputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = review_stage_1(
        request.user,
        str(application_id),
        decision=ser.validated_data["decision"],
        feedback=ser.validated_data.get("feedback", ""),
        admin_notes=ser.validated_data.get("admin_notes", ""),
        cooldown_days=ser.validated_data.get("cooldown_days", 30),
    )
    return Response({
        "success": True,
        "message": "نتیجه بررسی مرحله اول (ویدیوی انگلیسی) با موفقیت ثبت شد.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
        "stats": get_admin_verification_queue_stats(),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_review_stage_2_view(request, application_id):
    """Admin approves, requests revision, or rejects Stage 2 (National ID)."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import AdminReviewStage12InputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import get_admin_verification_queue_stats, review_stage_2

    ser = AdminReviewStage12InputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = review_stage_2(
        request.user,
        str(application_id),
        decision=ser.validated_data["decision"],
        feedback=ser.validated_data.get("feedback", ""),
        admin_notes=ser.validated_data.get("admin_notes", ""),
        cooldown_days=ser.validated_data.get("cooldown_days", 30),
    )
    return Response({
        "success": True,
        "message": "نتیجه بررسی مرحله دوم (احراز هویت کارت ملی) با موفقیت ثبت شد.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
        "stats": get_admin_verification_queue_stats(),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_schedule_interview_view(request, application_id):
    """Admin schedules Stage 3 online interview date/time and meeting link."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import AdminScheduleInterviewInputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import get_admin_verification_queue_stats, schedule_stage_3_interview

    ser = AdminScheduleInterviewInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = schedule_stage_3_interview(
        request.user,
        str(application_id),
        scheduled_at=ser.validated_data["interview_scheduled_at"],
        meeting_url=ser.validated_data["interview_meeting_url"],
        admin_notes=ser.validated_data.get("admin_notes", ""),
    )
    return Response({
        "success": True,
        "message": "زمان و لینک مصاحبه آنلاین با موفقیت ثبت و برای مدرس نمایش داده شد.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
        "stats": get_admin_verification_queue_stats(),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_review_stage_3_view(request, application_id):
    """Admin finalizes Stage 3 online interview and assigns approved CEFR levels & age groups."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import AdminReviewStage3InputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import get_admin_verification_queue_stats, review_stage_3

    ser = AdminReviewStage3InputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = review_stage_3(
        request.user,
        str(application_id),
        decision=ser.validated_data["decision"],
        approved_levels=ser.validated_data.get("approved_levels", []),
        approved_age_groups=ser.validated_data.get("approved_age_groups", []),
        feedback=ser.validated_data.get("feedback", ""),
        interview_notes=ser.validated_data.get("interview_notes", ""),
        admin_notes=ser.validated_data.get("admin_notes", ""),
        assigned_badges=ser.validated_data.get("assigned_badges"),
        commission_rate_percent=ser.validated_data.get("commission_rate_percent"),
        cooldown_days=ser.validated_data.get("cooldown_days", 30),
    )
    return Response({
        "success": True,
        "message": "تصمیم نهایی مرحله سوم (مصاحبه آنلاین و سطح‌بندی) با موفقیت ثبت شد.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
        "stats": get_admin_verification_queue_stats(),
    }, status=status.HTTP_200_OK)


@api_view(["POST", "PATCH"])
@permission_classes([IsAuthenticated])
def admin_teacher_update_privileges_view(request, application_id):
    """Admin updates approved levels/age groups/badges/commission or suspends/reinstates teacher."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import AdminUpdatePrivilegesInputSerializer, TeacherOnboardingApplicationSerializer
    from marketplace.verification_services import get_admin_verification_queue_stats, update_teacher_privileges

    ser = AdminUpdatePrivilegesInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    app = update_teacher_privileges(
        request.user,
        str(application_id),
        approved_levels=ser.validated_data.get("approved_levels"),
        approved_age_groups=ser.validated_data.get("approved_age_groups"),
        assigned_badges=ser.validated_data.get("assigned_badges"),
        commission_rate_percent=ser.validated_data.get("commission_rate_percent"),
        suspend=ser.validated_data.get("suspend"),
        admin_notes=ser.validated_data.get("admin_notes"),
        reason=ser.validated_data.get("reason", ""),
    )
    return Response({
        "success": True,
        "message": "مجوزهای تدریس و وضعیت مدرس با موفقیت به‌روزرسانی شد.",
        "application": TeacherOnboardingApplicationSerializer(app).data,
        "stats": get_admin_verification_queue_stats(),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_review_upgrade_view(request, upgrade_id):
    """Admin schedules, approves, or rejects a teacher's scope upgrade request."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import (
        AdminReviewScopeUpgradeInputSerializer,
        TeacherOnboardingApplicationSerializer,
        TeacherScopeUpgradeRequestSerializer,
    )
    from marketplace.verification_services import get_admin_verification_queue_stats, review_scope_upgrade_request

    ser = AdminReviewScopeUpgradeInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    req_obj = review_scope_upgrade_request(
        request.user,
        str(upgrade_id),
        decision=ser.validated_data["decision"],
        approved_levels=ser.validated_data.get("approved_levels"),
        approved_age_groups=ser.validated_data.get("approved_age_groups"),
        interview_scheduled_at=ser.validated_data.get("interview_scheduled_at"),
        interview_meeting_url=ser.validated_data.get("interview_meeting_url", ""),
        admin_notes=ser.validated_data.get("admin_notes", ""),
    )
    return Response({
        "success": True,
        "message": "وضعیت درخواست ارتقای مجوز با موفقیت به‌روزرسانی شد.",
        "upgrade_request": TeacherScopeUpgradeRequestSerializer(req_obj).data,
        "application": TeacherOnboardingApplicationSerializer(req_obj.application).data,
        "stats": get_admin_verification_queue_stats(),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_teacher_eligibility_toggle_view(request, teacher_id):
    """Admin toggles marketplace eligibility for a teacher."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.services import toggle_teacher_marketplace_eligibility

    eligible = request.data.get("eligible", False)
    reason = request.data.get("reason", "")

    result = toggle_teacher_marketplace_eligibility(
        admin_user=request.user,
        teacher_id=str(teacher_id),
        eligible=eligible,
        reason=reason,
    )
    return Response({
        "message": "سطح دسترسی بازارگاه مدرس با موفقیت بروزرسانی شد.",
        "result": result,
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_reviews_moderation_list_view(request):
    """Admin lists reviews requiring moderation (flagged or pending moderation)."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای ناظران محتوا مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.services import list_reviews_for_moderation
    from marketplace.serializers import TeacherReviewSerializer

    status_filter = request.query_params.get("status")
    reviews = list_reviews_for_moderation(status=status_filter)
    return Response({
        "reviews": TeacherReviewSerializer(reviews, many=True).data,
        "count": len(reviews),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_review_moderate_view(request, review_id):
    """Admin approves or removes a moderated review."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای ناظران محتوا مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.services import moderate_review
    from marketplace.serializers import TeacherReviewSerializer

    action = request.data.get("action")
    notes = request.data.get("notes", "")

    review = moderate_review(
        admin_user=request.user,
        review_id=str(review_id),
        action=action,
        admin_notes=notes,
    )
    return Response({
        "message": f"وضعیت بازخورد با موفقیت به '{review.get_status_display()}' تغییر یافت.",
        "review": TeacherReviewSerializer(review).data,
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
def public_pricing_plans_view(request):
    """Public endpoint providing platform subscription plans from database."""
    from marketplace.services import get_active_pricing_plans
    from marketplace.serializers import PlatformPricingPlanSerializer

    plans = get_active_pricing_plans()
    return Response({
        "subscription_sales_open": getattr(settings, "ENDOORA_SUBSCRIPTION_SALES_OPEN", True),
        "plans": PlatformPricingPlanSerializer(plans, many=True).data,
        "count": len(plans),
    }, status=status.HTTP_200_OK)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def admin_pricing_plans_view(request, plan_id=None):
    """Admin views all pricing plans or updates a specific plan."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران سیستم مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.models import PlatformPricingPlan
    from marketplace.services import update_pricing_plan
    from marketplace.serializers import PlatformPricingPlanSerializer

    if request.method == "GET":
        plans = list(PlatformPricingPlan.objects.all().order_by("price_toman"))
        return Response({
            "plans": PlatformPricingPlanSerializer(plans, many=True).data,
        }, status=status.HTTP_200_OK)

    elif request.method == "PATCH":
        if not plan_id:
            return Response({"detail": "شناسه پلن الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

        plan = update_pricing_plan(
            admin_user=request.user,
            plan_id=str(plan_id),
            data=request.data,
        )
        return Response({
            "message": "پلن قیمت‌گذاری با موفقیت بروزرسانی شد.",
            "plan": PlatformPricingPlanSerializer(plan).data,
        }, status=status.HTTP_200_OK)

# ---------------------------------------------------------------------------
# Day 42: Payment Gateway, Wallet & Escrow Views (MKT-008)
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def checkout_initiate_view(request):
    """
    Initialize payment checkout for booking session, subscription plan, or wallet top-up.
    Supports ZarinPal, Developer Sandbox, or instant 1-Click Wallet settlement.
    """
    from marketplace.serializers import InitiateCheckoutInputSerializer
    from marketplace.services import initiate_checkout, IdempotencyConflictError

    ser = InitiateCheckoutInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    data = ser.validated_data
    try:
        result = initiate_checkout(
            user=request.user,
            order_type=data["order_type"],
            order_id=data.get("order_id"),
            amount_toman=data.get("amount_toman"),
            gateway_provider=data.get("gateway_provider", "zarinpal"),
            callback_url=f"{settings.ENDOORA_PUBLIC_ORIGIN}/checkout/callback",
            idempotency_key=data.get("idempotency_key", ""),
            voucher_code=data.get("voucher_code", ""),
        )
    except IdempotencyConflictError as e:
        return Response({"detail": str(e.detail if hasattr(e, "detail") else e)}, status=status.HTTP_409_CONFLICT)
    except Exception as e:
        detail_msg = getattr(e, "detail", None) or getattr(e, "message", None) or str(e)
        return Response({"detail": detail_msg}, status=status.HTTP_400_BAD_REQUEST)
    return Response({"checkout": result}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def wallet_receipt_view(request, pk):
    from django.shortcuts import get_object_or_404
    from marketplace.models import PaymentTransaction
    tx = get_object_or_404(PaymentTransaction, pk=pk, user=request.user, gateway_provider="wallet")
    public_class_id = None
    public_class_title = None
    if tx.public_class_enrollment_id and tx.public_class_enrollment:
        public_class_id = str(tx.public_class_enrollment.teacher_class_id)
        public_class_title = tx.public_class_enrollment.teacher_class.title
    return Response({"result": {
        "transaction_id": str(tx.pk),
        "status": tx.status,
        "amount_toman": int(tx.amount_toman),
        "order_type": tx.order_type,
        "booking_id": str(tx.booking_id) if tx.booking_id else None,
        "public_class_id": public_class_id,
        "public_class_title": public_class_title,
        "already_verified": True,
    }})


@api_view(["POST", "GET"])
@permission_classes([AllowAny])
def checkout_verify_view(request):
    """
    Verify payment callback from ZarinPal or Sandbox and fulfill the order.
    """
    from marketplace.services import verify_checkout_payment

    authority = request.data.get("authority") or request.query_params.get("Authority") or request.query_params.get("authority")
    status_param = request.data.get("status") or request.query_params.get("Status") or request.query_params.get("status") or "OK"

    if not authority:
        return Response({"detail": "شناسه پرداخت Authority الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

    from marketplace.zarinpal import PaymentGatewayError, PaymentVerificationError
    from rest_framework.exceptions import ValidationError
    try:
        result = verify_checkout_payment(authority=authority, status_param=status_param)
        return Response({"result": result}, status=status.HTTP_200_OK)
    except (ValidationError, PaymentVerificationError, PaymentGatewayError) as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def checkout_sandbox_simulate_view(request):
    """
    Developer sandbox helper to simulate user completing or failing payment.
    """
    from marketplace.zarinpal import is_sandbox_mode_permitted
    if not is_sandbox_mode_permitted():
        return Response(
            {"detail": "شبیه‌ساز پرداخت آزمایشی در محیط عملیاتی غیرفعال است."},
            status=status.HTTP_403_FORBIDDEN,
        )
    from marketplace.services import verify_checkout_payment

    from django.conf import settings
    from marketplace.models import PaymentTransaction

    if not settings.ZARINPAL_SANDBOX:
        return Response(status=status.HTTP_404_NOT_FOUND)
    authority = request.data.get("authority")
    status_param = request.data.get("status", "OK")

    if not authority:
        return Response({"detail": "شناسه Authority الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

    if not PaymentTransaction.objects.filter(authority=authority, user=request.user, is_sandbox=True).exists():
        return Response(status=status.HTTP_404_NOT_FOUND)

    result = verify_checkout_payment(authority=authority, status_param=status_param)
    return Response({"result": result}, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_wallet_view(request):
    """Get authenticated user's wallet balance and recent transactions."""
    from marketplace.services import get_or_create_wallet
    from marketplace.serializers import UserWalletSerializer

    wallet = get_or_create_wallet(request.user)
    return Response({
        "wallet": UserWalletSerializer(wallet).data,
        "booking_sales_open": getattr(settings, "ENDOORA_BOOKING_SALES_OPEN", True),
        "wallet_topups_open": getattr(settings, "ENDOORA_WALLET_TOPUPS_OPEN", True),
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_wallet_transactions_view(request):
    """Get detailed transaction history for authenticated user's wallet."""
    from marketplace.services import get_or_create_wallet
    from marketplace.serializers import WalletTransactionSerializer

    wallet = get_or_create_wallet(request.user)
    txs = wallet.transactions.all()
    return Response({
        "transactions": WalletTransactionSerializer(txs, many=True).data,
        "count": txs.count(),
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_billing_invoices_view(request):
    """Get list of user payments and formal receipts."""
    from marketplace.models import PaymentTransaction
    from marketplace.serializers import PaymentTransactionSerializer

    txs = PaymentTransaction.objects.filter(user=request.user).order_by("-created_at")
    return Response({
        "invoices": PaymentTransactionSerializer(txs, many=True).data,
        "count": txs.count(),
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def teacher_earnings_summary_view(request):
    """Get teacher earnings, held escrow, completed sessions, and payout pipeline."""
    from marketplace.services import get_teacher_earnings_summary

    summary = get_teacher_earnings_summary(request.user)
    return Response({"earnings": summary}, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def teacher_payout_requests_view(request):
    """
    GET: List teacher's past and pending payout requests.
    POST: Submit a new payout request to Sheba bank account.
    """
    from marketplace.models import TeacherPayoutRequest
    from marketplace.serializers import TeacherPayoutRequestSerializer, TeacherPayoutInputSerializer
    from marketplace.services import request_teacher_payout

    if request.user.role != "teacher":
        return Response({"detail": "فقط مدرسان مجاز به استفاده از این بخش هستند."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "GET":
        payouts = TeacherPayoutRequest.objects.filter(teacher=request.user).order_by("-created_at")
        return Response({
            "payouts": TeacherPayoutRequestSerializer(payouts, many=True).data,
            "count": payouts.count(),
        }, status=status.HTTP_200_OK)

    elif request.method == "POST":
        ser = TeacherPayoutInputSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        data = ser.validated_data
        payout = request_teacher_payout(
            teacher=request.user,
            amount_toman=data["amount_toman"],
            bank_shaba_number=data["bank_shaba_number"],
            account_holder_name=data.get("account_holder_name", ""),
            bank_name=data.get("bank_name", ""),
        )
        return Response({
            "message": "درخواست تسویه با موفقیت ثبت شد و در نوبت بررسی کارشناس مالی قرار گرفت.",
            "payout": TeacherPayoutRequestSerializer(payout).data,
        }, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_payout_requests_list_view(request):
    """Admin views the queue of teacher payout requests."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران و کارشناسان مالی مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.models import TeacherPayoutRequest
    from marketplace.serializers import TeacherPayoutRequestSerializer

    status_filter = request.query_params.get("status")
    qs = TeacherPayoutRequest.objects.select_related("teacher", "processed_by").all().order_by("-created_at")
    if status_filter:
        qs = qs.filter(status=status_filter)

    return Response({
        "payouts": TeacherPayoutRequestSerializer(qs, many=True).data,
        "count": qs.count(),
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def admin_payout_process_view(request, payout_id):
    """Admin approves, settles, or rejects a teacher payout request."""
    if not (request.user.is_staff or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران و کارشناسان مالی مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.serializers import ProcessPayoutInputSerializer, TeacherPayoutRequestSerializer
    from marketplace.services import process_teacher_payout_request

    ser = ProcessPayoutInputSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    data = ser.validated_data
    payout = process_teacher_payout_request(
        admin_user=request.user,
        payout_id=str(payout_id),
        action=data["action"],
        admin_notes=data.get("admin_notes", ""),
        rejection_reason=data.get("rejection_reason", ""),
        bank_transfer_reference=data.get("bank_transfer_reference", ""),
    )
    return Response({
        "message": f"وضعیت درخواست تسویه به '{payout.get_status_display()}' تغییر یافت.",
        "payout": TeacherPayoutRequestSerializer(payout).data,
    }, status=status.HTTP_200_OK)


# ---------------------------------------------------------------------------
# Unified Entitlements, Credits, Vouchers & B2B School Seat Codes
# ---------------------------------------------------------------------------

@api_view(["GET"])
@permission_classes([AllowAny])
def my_entitlements_view(request):
    """Returns active scopes, IELTS credit balances, daily AI quota, and personal referral code."""
    from marketplace.entitlements import get_user_entitlement_snapshot

    snapshot = get_user_entitlement_snapshot(request.user)
    return Response(snapshot, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def validate_voucher_view(request):
    """Validate a discount coupon or referral code for a target plan before checkout."""
    from decimal import Decimal
    from marketplace.entitlements import validate_voucher_for_checkout
    from marketplace.services import _resolve_active_plan

    code = (request.data.get("code") or "").strip()
    plan_id = (request.data.get("plan_id") or "").strip()
    if not code:
        return Response({"detail": "لطفاً کد تخفیف را وارد کنید."}, status=status.HTTP_400_BAD_REQUEST)

    plan = None
    if plan_id:
        try:
            plan = _resolve_active_plan(plan_id)
            base_amount = plan.effective_price_toman
        except Exception as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    else:
        raw_amount = request.data.get("amount_toman")
        if not raw_amount:
            return Response({"detail": "شناسه محصول یا مبلغ سفارش الزامی است."}, status=status.HTTP_400_BAD_REQUEST)
        base_amount = Decimal(str(raw_amount))

    try:
        res = validate_voucher_for_checkout(
            user=request.user,
            code=code,
            plan=plan,
            base_amount_toman=base_amount,
        )
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "valid": True,
        "code": res["code"],
        "voucher_kind": res["voucher_kind"],
        "discount_percent": res["discount_percent"],
        "original_amount_toman": res["original_amount_toman"],
        "discount_toman": res["discount_toman"],
        "final_amount_toman": res["final_amount_toman"],
    }, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def redeem_voucher_view(request):
    """Redeem a B2B school seat activation code or gift entitlement voucher."""
    from marketplace.entitlements import redeem_entitlement_code

    code = (request.data.get("code") or "").strip()
    try:
        res = redeem_entitlement_code(request.user, code)
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "success": True,
        "message": f"کد {res['code']} با موفقیت فعال شد و دسترسی «{res['plan_name_fa']}» برای حساب شما باز شد.",
        "redemption": res,
    }, status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def admin_voucher_batches_view(request):
    """Admin endpoint to list and bulk-generate B2B school seat code batches."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران سیستم مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.models import VoucherBatch, VoucherBatchType
    from marketplace.entitlements import generate_b2b_voucher_batch

    if request.method == "GET":
        batches = VoucherBatch.objects.select_related("plan").all()[:50]
        data = []
        for b in batches:
            used = b.vouchers.filter(used_count__gte=1).count()
            data.append({
                "id": str(b.id),
                "name": b.name,
                "organization_name": b.organization_name,
                "batch_type": b.batch_type,
                "plan_code": b.plan.code if b.plan else "",
                "plan_name_fa": b.plan.name_fa if b.plan else "",
                "total_codes": b.total_codes,
                "used_codes": used,
                "remaining_codes": max(0, b.total_codes - used),
                "expires_at": b.expires_at.isoformat() if b.expires_at else None,
                "created_at": b.created_at.isoformat(),
            })
        return Response({"batches": data, "count": len(data)}, status=status.HTTP_200_OK)

    # POST: generate new batch
    name = (request.data.get("name") or "").strip()
    organization_name = (request.data.get("organization_name") or "").strip()
    plan_code = (request.data.get("plan_code") or "hs_grade12_1405").strip()
    prefix = (request.data.get("prefix") or "END").strip()
    batch_type = (request.data.get("batch_type") or VoucherBatchType.B2B_SEAT).strip()
    notes = (request.data.get("notes") or "").strip()
    try:
        count = int(request.data.get("count") or 20)
    except (TypeError, ValueError):
        return Response({"detail": "تعداد کد معتبر نیست."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        batch, codes = generate_b2b_voucher_batch(
            admin_user=request.user,
            name=name,
            organization_name=organization_name,
            plan_code=plan_code,
            count=count,
            prefix=prefix,
            batch_type=batch_type,
            notes=notes,
        )
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response({
        "success": True,
        "batch_id": str(batch.id),
        "name": batch.name,
        "organization_name": batch.organization_name,
        "plan_code": batch.plan.code if batch.plan else "",
        "total_codes": len(codes),
        "codes": codes,
    }, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_voucher_batch_codes_view(request, batch_id):
    """Admin retrieves all codes and redemption status for a specific B2B batch."""
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, "role", "") == "administrator"):
        return Response({"detail": "دسترسی فقط برای مدیران سیستم مجاز است."}, status=status.HTTP_403_FORBIDDEN)

    from marketplace.models import VoucherBatch

    try:
        batch = VoucherBatch.objects.select_related("plan").get(id=batch_id)
    except VoucherBatch.DoesNotExist:
        return Response({"detail": "دسته کد مورد نظر یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    codes = [
        {
            "code": v.code,
            "used_count": v.used_count,
            "max_uses": v.max_uses,
            "is_active": v.is_active,
            "is_redeemed": v.used_count >= v.max_uses,
        }
        for v in batch.vouchers.all().order_by("created_at")
    ]
    return Response({
        "batch_id": str(batch.id),
        "name": batch.name,
        "organization_name": batch.organization_name,
        "plan_code": batch.plan.code if batch.plan else "",
        "codes": codes,
        "count": len(codes),
    }, status=status.HTTP_200_OK)


# ---------------------------------------------------------------------------
# Phase 4: Multi-Session Packages (4 / 8 / 12) & IELTS Human Review Endpoints
# ---------------------------------------------------------------------------


def _serialize_session_package(pkg) -> dict:
    teacher_name = ""
    if pkg.teacher:
        teacher_name = pkg.teacher.get_full_name() or pkg.teacher.email
    return {
        "id": str(pkg.id),
        "teacher_id": str(pkg.teacher_id) if pkg.teacher_id else None,
        "teacher_name": teacher_name,
        "total_sessions": pkg.total_sessions,
        "remaining_sessions": pkg.remaining_sessions,
        "duration_minutes": pkg.duration_minutes,
        "unit_price_toman": int(pkg.unit_price_toman),
        "discount_percent": pkg.discount_percent,
        "subscriber_bonus_discount_percent": pkg.subscriber_bonus_discount_percent,
        "total_price_toman": int(pkg.total_price_toman),
        "per_session_settled_toman": int(pkg.per_session_settled_toman),
        "status": pkg.status,
        "is_active": pkg.is_active,
        "expires_at": pkg.expires_at.isoformat() if pkg.expires_at else None,
        "created_at": pkg.created_at.isoformat(),
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def session_package_quote_view(request):
    """Server-authoritative quote for 4 / 8 / 12 session packages."""
    from marketplace.phase4_services import calculate_session_package_quote

    teacher_id = (request.query_params.get("teacher_id") or "").strip()
    if not teacher_id:
        return Response({"detail": "شناسه مدرس الزامی است."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        teacher = User.objects.get(id=teacher_id)
    except (User.DoesNotExist, ValueError):
        return Response({"detail": "مدرس مورد نظر یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    try:
        total_sessions = int(request.query_params.get("sessions") or 4)
        duration_minutes = int(request.query_params.get("duration") or 45)
    except (TypeError, ValueError):
        return Response({"detail": "تعداد جلسات یا مدت زمان معتبر نیست."}, status=status.HTTP_400_BAD_REQUEST)

    learner = request.user if request.user.is_authenticated else None
    try:
        quote = calculate_session_package_quote(
            teacher=teacher,
            learner=learner,
            total_sessions=total_sessions,
            duration_minutes=duration_minutes,
        )
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(quote, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def session_package_create_view(request):
    """Create a pending-payment 4 / 8 / 12 session package order for checkout."""
    from marketplace.phase4_services import create_session_package_order

    teacher_id = (request.data.get("teacher_id") or "").strip()
    if not teacher_id:
        return Response({"detail": "شناسه مدرس الزامی است."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        teacher = User.objects.get(id=teacher_id)
    except (User.DoesNotExist, ValueError):
        return Response({"detail": "مدرس مورد نظر یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    try:
        total_sessions = int(request.data.get("total_sessions") or request.data.get("sessions") or 4)
        duration_minutes = int(request.data.get("duration_minutes") or request.data.get("duration") or 45)
    except (TypeError, ValueError):
        return Response({"detail": "تعداد جلسات یا مدت زمان معتبر نیست."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        pkg = create_session_package_order(
            learner=request.user,
            teacher=teacher,
            total_sessions=total_sessions,
            duration_minutes=duration_minutes,
        )
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(
        {
            "success": True,
            "package": _serialize_session_package(pkg),
            "checkout_url": f"/checkout?order_type=session_package&order_id={pkg.id}",
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def session_package_detail_view(request, package_id):
    """Fetch a learner's session package details (for checkout or dashboard)."""
    from marketplace.models import LearnerSessionPackage

    try:
        pkg = LearnerSessionPackage.objects.select_related("teacher").get(id=package_id)
    except LearnerSessionPackage.DoesNotExist:
        return Response({"detail": "بسته جلسات یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    if pkg.learner_id != request.user.id and pkg.teacher_id != request.user.id and not request.user.is_staff:
        return Response({"detail": "اجازه مشاهده این بسته جلسات را ندارید."}, status=status.HTTP_403_FORBIDDEN)

    return Response({"package": _serialize_session_package(pkg)}, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_session_packages_view(request):
    """List the authenticated learner's session packages."""
    from marketplace.models import LearnerSessionPackage

    pkgs = LearnerSessionPackage.objects.select_related("teacher").filter(learner=request.user)[:50]
    return Response(
        {"packages": [_serialize_session_package(p) for p in pkgs]},
        status=status.HTTP_200_OK,
    )


def _serialize_human_review_order(order) -> dict:
    return {
        "id": str(order.id),
        "skill": order.skill,
        "skill_display": order.get_skill_display(),
        "status": order.status,
        "status_display": order.get_status_display(),
        "price_toman": int(order.price_toman),
        "examiner_share_percent": order.examiner_share_percent,
        "platform_share_percent": order.platform_share_percent,
        "week_key": order.week_key,
        "band_score": float(order.band_score) if order.band_score is not None else None,
        "rubric_scores": order.rubric_scores or {},
        "feedback_fa": order.feedback_fa,
        "submitted_at": order.submitted_at.isoformat(),
        "completed_at": order.completed_at.isoformat() if order.completed_at else None,
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def ielts_human_review_availability_view(request):
    """Public availability & weekly capacity for feature-flagged IELTS Human Review."""
    from marketplace.phase4_services import get_ielts_human_review_availability

    return Response(get_ielts_human_review_availability(), status=status.HTTP_200_OK)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def ielts_human_review_orders_view(request):
    """List learner's IELTS human review orders or create a new pending order."""
    from marketplace.models import IeltsHumanReviewOrder
    from marketplace.phase4_services import create_ielts_human_review_order

    if request.method == "GET":
        orders = IeltsHumanReviewOrder.objects.filter(learner=request.user)[:30]
        return Response(
            {"orders": [_serialize_human_review_order(o) for o in orders]},
            status=status.HTTP_200_OK,
        )

    try:
        order = create_ielts_human_review_order(
            learner=request.user,
            skill=(request.data.get("skill") or "writing_task2").strip(),
            prompt_text=request.data.get("prompt_text") or "",
            submission_text=request.data.get("submission_text") or "",
            audio_url=request.data.get("audio_url") or "",
        )
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(
        {
            "success": True,
            "order": _serialize_human_review_order(order),
            "checkout_url": f"/checkout?order_type=ielts_human_review&order_id={order.id}",
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ielts_human_review_order_detail_view(request, order_id):
    """Fetch a single IELTS human review order (for checkout or viewing completed feedback)."""
    from marketplace.models import IeltsHumanReviewOrder

    try:
        order = IeltsHumanReviewOrder.objects.get(id=order_id)
    except IeltsHumanReviewOrder.DoesNotExist:
        return Response({"detail": "سفارش تصحیح انسانی یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

    if order.learner_id != request.user.id and order.examiner_id != request.user.id and not request.user.is_staff:
        return Response({"detail": "اجازه مشاهده این سفارش را ندارید."}, status=status.HTTP_403_FORBIDDEN)

    return Response({"order": _serialize_human_review_order(order)}, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def ielts_human_review_complete_view(request, order_id):
    """Examiner or admin submits Band score, rubric & feedback and receives 65% ledger credit."""
    from marketplace.phase4_services import complete_ielts_human_review

    try:
        res = complete_ielts_human_review(
            examiner=request.user,
            order_id=str(order_id),
            band_score=request.data.get("band_score"),
            rubric_scores=request.data.get("rubric_scores") or {},
            feedback_fa=request.data.get("feedback_fa") or "",
        )
    except PermissionDenied as exc:
        return Response({"detail": str(exc.detail)}, status=status.HTTP_403_FORBIDDEN)
    except Exception as exc:
        detail = getattr(exc, "detail", None) or str(exc)
        if isinstance(detail, list) and detail:
            detail = str(detail[0])
        return Response({"detail": str(detail)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(
        {
            "success": True,
            "order": _serialize_human_review_order(res["order"]),
            "ledger_reference_code": res["ledger_reference_code"],
            "examiner_net_toman": res["examiner_net_toman"],
            "platform_commission_toman": res["platform_commission_toman"],
        },
        status=status.HTTP_200_OK,
    )


# ---------------------------------------------------------------------------
# Phase 5: Teacher Pro / Institute SaaS Quotas & Monthly Parent/School Reports
# ---------------------------------------------------------------------------


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def teacher_saas_status_view(request):
    """Returns the teacher's current SaaS tier, student/exam quotas, and upgrade links."""
    from marketplace.phase5_teacher_saas import get_teacher_saas_quota

    if getattr(request.user, "role", "") != "teacher" and not (request.user.is_staff or request.user.is_superuser):
        return Response({"detail": "فقط مدرسان به اطلاعات پنل مدرس دسترسی دارند."}, status=status.HTTP_403_FORBIDDEN)

    return Response(get_teacher_saas_quota(request.user), status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def teacher_monthly_progress_report_view(request):
    """Generates a monthly/term student progress report for parents and school principals."""
    from marketplace.phase5_teacher_saas import build_monthly_parent_progress_report

    class_id = (request.query_params.get("class_id") or "").strip() or None
    try:
        days = int(request.query_params.get("days") or 30)
    except (TypeError, ValueError):
        days = 30

    try:
        report = build_monthly_parent_progress_report(
            teacher=request.user,
            class_id=class_id,
            days=days,
        )
    except PermissionDenied as exc:
        return Response({"detail": str(exc.detail)}, status=status.HTTP_403_FORBIDDEN)

    return Response(report, status=status.HTTP_200_OK)


