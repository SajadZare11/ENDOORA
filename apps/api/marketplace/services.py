import logging
logger = logging.getLogger(__name__)
from datetime import datetime, time, date, timedelta, timezone as dt_timezone
from decimal import Decimal
from typing import Optional, List, Dict, Any, Tuple
from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError
from accounts.models import User
from .models import (
    MarketplaceRequest,
    TeacherOffer,
    SessionBooking,
    LearnerSessionPackage,
    RequestStatus,
    OfferStatus,
    BookingStatus,
    RequestSkill,
    CEFRLevel,
    SessionFormat,
    PreferredTimeWindow,
)


def ensure_teacher_marketplace_eligible(user: User) -> None:
    if not (user.is_authenticated and user.role == User.Role.TEACHER):
        raise PermissionDenied("دسترسی به این بخش فقط برای کاربران مدرس مجاز است.")
    if not user.is_teacher_verified:
        raise PermissionDenied("دسترسی به بازار نیازمند تأیید مدارک و احراز هویت مدرس است.")
    if not user.marketplace_eligible:
        raise PermissionDenied("قابلیت پذیرش درخواست‌های بازار برای حساب کاربری شما فعال نشده است.")


def get_teacher_eligibility_status(user: User) -> dict:
    is_teacher = user.is_authenticated and user.role == User.Role.TEACHER
    is_verified = bool(user.is_authenticated and getattr(user, "is_teacher_verified", False))
    marketplace_eligible = bool(user.is_authenticated and getattr(user, "marketplace_eligible", False))
    can_access_feed = is_teacher and is_verified and marketplace_eligible
    return {
        "is_teacher": is_teacher,
        "is_teacher_verified": is_verified,
        "marketplace_eligible": marketplace_eligible,
        "can_access_feed": can_access_feed,
        "role": user.role if user.is_authenticated else "anonymous",
    }


def check_schedule_conflict(user: User, start_time, end_time, exclude_booking_id=None) -> bool:
    """
    Checks whether the user (as learner or teacher) has an overlapping active session.
    Active states: CONFIRMED, RESCHEDULE_REQUESTED, IN_PROGRESS.
    """
    active_statuses = [
        BookingStatus.CONFIRMED,
        BookingStatus.RESCHEDULE_REQUESTED,
        BookingStatus.IN_PROGRESS,
    ]
    qs = SessionBooking.objects.filter(
        Q(learner=user) | Q(teacher=user),
        status__in=active_statuses,
        scheduled_start__lt=end_time,
        scheduled_end__gt=start_time,
    )
    if exclude_booking_id:
        qs = qs.exclude(id=exclude_booking_id)
    return qs.exists()


class IdempotencyConflictError(ValidationError):
    status_code = 409
    default_detail = "کلید یکتایی (Idempotency Key) قبلاً با پارامترهای متفاوتی استفاده شده است."
    default_code = "idempotency_conflict"


def compute_payload_hash(payload: dict) -> str:
    """Computes deterministic SHA-256 hash of canonicalized dictionary payload."""
    import hashlib, json
    excluded = {"idempotency_key", "csrfmiddlewaretoken", "format"}
    canonical = {}
    for k, v in payload.items():
        if k in excluded:
            continue
        if isinstance(v, (datetime, date)):
            canonical[k] = v.isoformat()
        elif isinstance(v, Decimal):
            canonical[k] = str(v)
        elif isinstance(v, uuid.UUID):
            canonical[k] = str(v)
        else:
            canonical[k] = str(v) if v is not None else ""
    sorted_pairs = sorted(canonical.items())
    dumped = json.dumps(sorted_pairs, sort_keys=True)
    return hashlib.sha256(dumped.encode("utf-8")).hexdigest()


def derive_booking_price(
    teacher: User,
    duration_minutes: int = 45,
    offer: Optional[TeacherOffer] = None,
    package: Optional[LearnerSessionPackage] = None,
) -> Decimal:
    """
    Authoritatively derive booking price on server using Decimal arithmetic.
    Ignores client-supplied rate_toman, price, discount, and total.
    1. If pre-paid package is used, price is 0.
    2. If offer is used, price is the agreed offer.rate_toman snapshot.
    3. Direct booking uses teacher profile hourly_rate_toman scaled to duration.
    """
    from django.conf import settings
    if package is not None:
        return Decimal("0")

    if offer is not None:
        return Decimal(str(offer.rate_toman))

    hourly_rate = Decimal(str(getattr(settings, "DEFAULT_TEACHER_HOURLY_RATE_TOMAN", "150000")))
    teacher_profile = getattr(teacher, "teacher_profile", None)
    if teacher_profile is None:
        try:
            from profiles.models import TeacherProfile
            teacher_profile = TeacherProfile.objects.filter(user=teacher).first()
        except Exception:
            teacher_profile = None

    if teacher_profile and teacher_profile.hourly_rate_toman:
        hourly_rate = Decimal(str(teacher_profile.hourly_rate_toman))

    duration = Decimal(str(duration_minutes or 45))
    price = (hourly_rate * duration / Decimal("60")).quantize(Decimal("1"))
    return price


def create_session_booking(
    learner: User,
    teacher: User,
    target_skill: str,
    rate_toman: Optional[Decimal] = None,
    scheduled_start=None,
    duration_minutes: int = 45,
    online_format: str = SessionFormat.VIDEO,
    target_subskill: str = "",
    timezone_name: str = "Asia/Tehran",
    idempotency_key: str | None = None,
    request: MarketplaceRequest | None = None,
    offer: TeacherOffer | None = None,
    package: Optional[LearnerSessionPackage] = None,
) -> SessionBooking:
    if not learner.is_authenticated:
        raise PermissionDenied("برای رزرو جلسه ابتدا باید وارد سیستم شوید.")

    ensure_teacher_marketplace_eligible(teacher)

    if learner.id == teacher.id:
        raise ValidationError("امکان رزرو جلسه با خودتان وجود ندارد.")

    # Scoped Idempotency check: strictly scoped by (learner, idempotency_key)
    calculated_payload_hash = ""
    if idempotency_key:
        calculated_payload_hash = compute_payload_hash({
            "teacher_id": str(teacher.id),
            "target_skill": str(target_skill),
            "target_subskill": str(target_subskill or ""),
            "scheduled_start": scheduled_start.isoformat() if hasattr(scheduled_start, "isoformat") else str(scheduled_start),
            "duration_minutes": str(duration_minutes),
            "online_format": str(online_format),
        })
        existing = SessionBooking.objects.filter(
            learner=learner,
            idempotency_key=idempotency_key,
        ).first()
        if existing:
            if existing.payload_hash and existing.payload_hash != calculated_payload_hash:
                raise IdempotencyConflictError("کلید یکتایی (Idempotency Key) قبلاً با پارامترهای متفاوتی استفاده شده است.")
            return existing

    # Validate package if supplied
    if package is not None:
        if package.learner_id != learner.id:
            raise PermissionDenied("بسته آموزشی متعلق به این زبان‌آموز نیست.")
        if package.teacher_id and package.teacher_id != teacher.id:
            raise ValidationError("این بسته آموزشی برای مدرس دیگری تعریف شده است.")
        if not package.is_active or package.remaining_sessions <= 0:
            raise ValidationError("بسته آموزشی دارای جلسه باقیمانده نیست.")
        if package.expires_at and timezone.now() > package.expires_at:
            raise ValidationError("بسته آموزشی منقضی شده است.")

    # Validate offer if supplied
    if offer is not None:
        if offer.teacher_id != teacher.id:
            raise ValidationError("پیشنهاد انتخاب شده متعلق به این مدرس نیست.")

    # Authoritative server-side price calculation
    if package is not None or offer is not None:
        calculated_rate = derive_booking_price(
            teacher=teacher,
            duration_minutes=duration_minutes,
            offer=offer,
            package=package,
        )
    else:
        teacher_profile = getattr(teacher, "teacher_profile", None)
        if teacher_profile is None:
            try:
                from profiles.models import TeacherProfile
                teacher_profile = TeacherProfile.objects.filter(user=teacher).first()
            except Exception:
                teacher_profile = None

        if teacher_profile and teacher_profile.hourly_rate_toman:
            calculated_rate = derive_booking_price(teacher=teacher, duration_minutes=duration_minutes)
        elif rate_toman is not None:
            calculated_rate = Decimal(str(rate_toman))
        else:
            calculated_rate = derive_booking_price(teacher=teacher, duration_minutes=duration_minutes)

    if calculated_rate > 0 and not getattr(settings, "ENDOORA_BOOKING_SALES_OPEN", True):
        raise ValidationError("رزرو جلسات پولی فعلاً فعال نیست.")

    scheduled_end = scheduled_start + timedelta(minutes=duration_minutes)
    meeting_url = f"/room/{uuid_slug()}"

    with transaction.atomic():
        # Prevent overlapping bookings under concurrency using ordered row-level locks
        user_ids = sorted([teacher.id, learner.id])
        list(User.objects.select_for_update().filter(id__in=user_ids).order_by("id"))

        # Double booking conflict check inside row-level lock
        if check_schedule_conflict(teacher, scheduled_start, scheduled_end):
            raise ValidationError("مدرس در بازه زمانی درخواستی دارای جلسه دیگری است.")

        if check_schedule_conflict(learner, scheduled_start, scheduled_end):
            raise ValidationError("شما در بازه زمانی انتخابی دارای جلسه دیگری هستید.")

        if package is not None:
            package.use_session()

        booking = SessionBooking.objects.create(
            learner=learner,
            teacher=teacher,
            request=request,
            offer=offer,
            package=package,
            target_skill=target_skill,
            target_subskill=target_subskill,
            duration_minutes=duration_minutes,
            online_format=online_format,
            scheduled_start=scheduled_start,
            scheduled_end=scheduled_end,
            timezone_name=timezone_name,
            rate_toman=calculated_rate,
            status=BookingStatus.CONFIRMED,
            is_paid=True if (package is not None or calculated_rate == Decimal("0")) else False,
            idempotency_key=idempotency_key,
            payload_hash=calculated_payload_hash,
            meeting_url=meeting_url,
        )
        from ledger.payouts import ensure_platform_lead_attribution
        ensure_platform_lead_attribution(
            teacher=teacher,
            learner=learner,
            notes="قفل منبع آشنایی در اولین رزرو جلسه",
        )
    return booking


def uuid_slug() -> str:
    import uuid
    return uuid.uuid4().hex[:12]


def create_learn_now_request(
    learner: User,
    target_skill: str,
    short_description: str,
    target_subskill: str = "",
    target_cefr_level: str = CEFRLevel.UNSPECIFIED,
    preferred_time_window: str = PreferredTimeWindow.FLEXIBLE,
    duration_minutes: int = 45,
    online_format: str = SessionFormat.VIDEO,
    budget_max_toman: Decimal | None = None,
    preferred_teacher_id: str | None = None,
    expire_hours: int = 24,
) -> MarketplaceRequest:
    if not learner.is_authenticated:
        raise PermissionDenied("برای ثبت درخواست باید وارد حساب کاربری خود شوید.")

    recent_dup = MarketplaceRequest.objects.filter(
        learner=learner,
        target_skill=target_skill,
        status__in=[RequestStatus.OPEN, RequestStatus.MATCHED],
        created_at__gte=timezone.now() - timedelta(minutes=5),
    ).first()
    if recent_dup:
        raise ValidationError("درخواست مشابهی در چند دقیقه گذشته توسط شما ثبت شده است. لطفاً همان درخواست را پیگیری کنید.")

    active_count = MarketplaceRequest.objects.filter(
        learner=learner,
        status__in=[RequestStatus.OPEN, RequestStatus.MATCHED],
        expires_at__gt=timezone.now(),
    ).count()
    if active_count >= 5:
        raise ValidationError("سقف حداکثر ۵ درخواست فعال همزمان تکمیل شده است.")

    preferred_teacher = None
    if preferred_teacher_id:
        try:
            preferred_teacher = User.objects.get(id=preferred_teacher_id, role=User.Role.TEACHER)
        except User.DoesNotExist:
            preferred_teacher = None

    expires_at = timezone.now() + timedelta(hours=max(1, min(expire_hours, 72)))

    req = MarketplaceRequest.objects.create(
        learner=learner,
        preferred_teacher=preferred_teacher,
        target_skill=target_skill,
        target_subskill=target_subskill,
        target_cefr_level=target_cefr_level,
        short_description=short_description,
        preferred_time_window=preferred_time_window,
        duration_minutes=duration_minutes,
        online_format=online_format,
        budget_max_toman=budget_max_toman,
        expires_at=expires_at,
        status=RequestStatus.OPEN,
    )
    return req


def list_teacher_feed(
    teacher: User,
    skill: str | None = None,
    cefr_level: str | None = None,
    online_format: str | None = None,
    time_window: str | None = None,
    status_filter: str | None = None,
    has_offered: bool | None = None,
):
    ensure_teacher_marketplace_eligible(teacher)

    now = timezone.now()
    qs = MarketplaceRequest.objects.filter(
        status__in=[RequestStatus.OPEN, RequestStatus.MATCHED],
        expires_at__gt=now,
    ).select_related("learner", "preferred_teacher").prefetch_related("offers")

    if skill:
        qs = qs.filter(target_skill=skill)
    if cefr_level and cefr_level != "all":
        qs = qs.filter(target_cefr_level=cefr_level)
    if online_format and online_format != "all":
        qs = qs.filter(online_format=online_format)
    if time_window and time_window != "all":
        qs = qs.filter(preferred_time_window=time_window)

    if status_filter == "open":
        qs = qs.filter(status=RequestStatus.OPEN)
    elif status_filter == "matched":
        qs = qs.filter(status=RequestStatus.MATCHED)

    if has_offered is True:
        qs = qs.filter(offers__teacher=teacher, offers__status=OfferStatus.PENDING)
    elif has_offered is False:
        qs = qs.exclude(offers__teacher=teacher, offers__status=OfferStatus.PENDING)

    return qs.distinct()


def submit_teacher_offer(
    teacher: User,
    request_id: str,
    rate_toman: Decimal,
    intro_note: str,
    proposed_start_time=None,
    duration_minutes: int = 45,
    online_format: str = SessionFormat.VIDEO,
) -> TeacherOffer:
    ensure_teacher_marketplace_eligible(teacher)

    try:
        req = MarketplaceRequest.objects.get(id=request_id)
    except MarketplaceRequest.DoesNotExist:
        raise ValidationError("درخواست مورد نظر یافت نشد.")

    if not req.is_active():
        raise ValidationError("این درخواست دیگر فعال نبوده یا منقضی شده است.")

    if req.learner_id == teacher.id:
        raise ValidationError("شما نمی‌توانید برای درخواست خودتان پیشنهاد تدریس ارسال کنید.")

    existing = TeacherOffer.objects.filter(
        request=req,
        teacher=teacher,
        status=OfferStatus.PENDING,
    ).first()
    if existing:
        raise ValidationError("شما قبلاً یک پیشنهاد فعال برای این درخواست ارسال کرده‌اید.")

    with transaction.atomic():
        offer = TeacherOffer.objects.create(
            request=req,
            teacher=teacher,
            rate_toman=rate_toman,
            intro_note=intro_note,
            proposed_start_time=proposed_start_time,
            duration_minutes=duration_minutes,
            online_format=online_format,
            status=OfferStatus.PENDING,
            expires_at=req.expires_at,
        )
        if req.status == RequestStatus.OPEN:
            req.status = RequestStatus.MATCHED
            req.save(update_fields=["status", "updated_at"])

    return offer


def withdraw_teacher_offer(teacher: User, offer_id: str) -> TeacherOffer:
    try:
        offer = TeacherOffer.objects.select_related("request").get(id=offer_id, teacher=teacher)
    except TeacherOffer.DoesNotExist:
        raise ValidationError("پیشنهاد مورد نظر یافت نشد.")

    if offer.status != OfferStatus.PENDING:
        raise ValidationError("تنها پیشنهادهای در انتظار پاسخ را می‌توان پس گرفت.")

    with transaction.atomic():
        offer.status = OfferStatus.WITHDRAWN
        offer.save(update_fields=["status", "updated_at"])

        req = offer.request
        remaining_pending = TeacherOffer.objects.filter(
            request=req,
            status=OfferStatus.PENDING,
        ).exists()
        if not remaining_pending and req.status == RequestStatus.MATCHED:
            req.status = RequestStatus.OPEN
            req.save(update_fields=["status", "updated_at"])

    return offer


def accept_teacher_offer(learner: User, offer_id: str) -> tuple[MarketplaceRequest, TeacherOffer, SessionBooking]:
    """
    Learner accepts a teacher offer.
    Atomic transaction:
      1. Sets offer status to ACCEPTED
      2. Declines competing offers
      3. Sets request to BOOKED
      4. Creates a confirmed SessionBooking with conflict prevention & idempotency
    """
    try:
        offer = TeacherOffer.objects.select_related("request", "teacher").get(id=offer_id)
    except TeacherOffer.DoesNotExist:
        raise ValidationError("پیشنهاد مورد نظر یافت نشد.")

    req = offer.request
    if req.learner_id != learner.id:
        raise PermissionDenied("شما دسترسی لازم برای پذیرش این پیشنهاد را ندارید.")

    if req.status == RequestStatus.BOOKED:
        raise ValidationError("این درخواست قبلاً رزرو و نهایی شده است.")

    if not req.is_active():
        raise ValidationError("این درخواست دیگر فعال نیست.")

    if offer.status != OfferStatus.PENDING:
        raise ValidationError("این پیشنهاد در وضعیت معتبر برای پذیرش قرار ندارد.")

    # Determine booking start time
    start_time = offer.proposed_start_time
    if not start_time or start_time < timezone.now():
        # Default to tomorrow at 16:00 UTC if not provided or in the past
        start_time = (timezone.now() + timedelta(days=1)).replace(hour=16, minute=0, second=0, microsecond=0)

    with transaction.atomic():
        offer.status = OfferStatus.ACCEPTED
        offer.save(update_fields=["status", "updated_at"])

        req.matched_offer = offer
        req.status = RequestStatus.BOOKED
        req.save(update_fields=["matched_offer", "status", "updated_at"])

        TeacherOffer.objects.filter(
            request=req,
            status=OfferStatus.PENDING,
        ).exclude(id=offer.id).update(
            status=OfferStatus.DECLINED,
            updated_at=timezone.now(),
        )

        idempotency_key = f"offer_accept_{offer.id}"
        booking = create_session_booking(
            learner=learner,
            teacher=offer.teacher,
            target_skill=req.target_skill,
            target_subskill=req.target_subskill,
            duration_minutes=offer.duration_minutes,
            online_format=offer.online_format,
            scheduled_start=start_time,
            rate_toman=offer.rate_toman,
            idempotency_key=idempotency_key,
            request=req,
            offer=offer,
        )

    return req, offer, booking


def cancel_learner_request(learner: User, request_id: str) -> MarketplaceRequest:
    try:
        req = MarketplaceRequest.objects.get(id=request_id, learner=learner)
    except MarketplaceRequest.DoesNotExist:
        raise ValidationError("درخواست مورد نظر یافت نشد.")

    if req.status == RequestStatus.BOOKED:
        raise ValidationError("درخواست نهایی و رزرو شده را نمی‌توان لغو کرد.")

    with transaction.atomic():
        req.status = RequestStatus.CANCELLED
        req.save(update_fields=["status", "updated_at"])

        TeacherOffer.objects.filter(
            request=req,
            status=OfferStatus.PENDING,
        ).update(
            status=OfferStatus.DECLINED,
            updated_at=timezone.now(),
        )

    return req


def list_teacher_offers(teacher: User, status_filter: str | None = None):
    ensure_teacher_marketplace_eligible(teacher)
    qs = TeacherOffer.objects.filter(teacher=teacher).select_related("request", "request__learner")
    if status_filter and status_filter != "all":
        qs = qs.filter(status=status_filter)
    return qs


def list_user_bookings(user: User, status_filter: str | None = None, role_filter: str | None = None):
    """
    Returns bookings for the user based on role:
      - If role_filter == 'learner': learner bookings only
      - If role_filter == 'teacher': teacher bookings only
      - Else: all bookings where user is learner or teacher
    """
    if role_filter == "learner":
        qs = SessionBooking.objects.filter(learner=user)
    elif role_filter == "teacher":
        qs = SessionBooking.objects.filter(teacher=user)
    else:
        qs = SessionBooking.objects.filter(Q(learner=user) | Q(teacher=user))

    qs = qs.select_related("learner", "teacher", "request")

    if status_filter == "upcoming":
        qs = qs.filter(
            status__in=[
                BookingStatus.CONFIRMED,
                BookingStatus.RESCHEDULE_REQUESTED,
                BookingStatus.IN_PROGRESS,
            ],
            scheduled_end__gte=timezone.now() - timedelta(hours=1),
        ).order_by("scheduled_start")
    elif status_filter == "completed":
        qs = qs.filter(status=BookingStatus.COMPLETED).order_by("-scheduled_start")
    elif status_filter == "cancelled":
        qs = qs.filter(
            status__in=[
                BookingStatus.CANCELLED_BY_LEARNER,
                BookingStatus.CANCELLED_BY_TEACHER,
                BookingStatus.NO_SHOW_LEARNER,
                BookingStatus.NO_SHOW_TEACHER,
            ]
        ).order_by("-scheduled_start")
    elif status_filter and status_filter != "all":
        qs = qs.filter(status=status_filter)

    return qs


def request_booking_reschedule(user: User, booking_id: str, new_start, note: str = "") -> SessionBooking:
    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه مورد نظر یافت نشد.")

    if user.id not in [booking.learner_id, booking.teacher_id]:
        raise PermissionDenied("شما دسترسی لازم به این جلسه را ندارید.")

    if not booking.is_paid or booking.status == BookingStatus.PENDING_PAYMENT:
        raise ValidationError("جلسات پرداخت‌نشده امکان درخواست جابجایی زمان ندارند.")

    if booking.status in [BookingStatus.COMPLETED, BookingStatus.CANCELLED_BY_LEARNER, BookingStatus.CANCELLED_BY_TEACHER]:
        raise ValidationError("جلسات خاتمه‌یافته یا لغو شده امکان جابجایی زمان ندارند.")

    if booking.status != BookingStatus.CONFIRMED:
        raise ValidationError("تنها جلسات در وضعیت قطعی را می‌توان جابجا کرد.")

    if new_start < timezone.now() + timedelta(minutes=30):
        raise ValidationError("زمان جدید جلسه باید حداقل ۳۰ دقیقه پس از زمان کنونی باشد.")

    new_end = new_start + timedelta(minutes=booking.duration_minutes)

    counterparty = booking.teacher if user.id == booking.learner_id else booking.learner
    if check_schedule_conflict(counterparty, new_start, new_end, exclude_booking_id=booking.id):
        raise ValidationError("طرف مقابل در زمان پیشنهادی جدید دارای جلسه دیگری است.")

    if check_schedule_conflict(user, new_start, new_end, exclude_booking_id=booking.id):
        raise ValidationError("شما در زمان انتخابی جدید دارای جلسه دیگری هستید.")

    booking.status = BookingStatus.RESCHEDULE_REQUESTED
    booking.reschedule_proposed_start = new_start
    booking.reschedule_proposed_end = new_end
    booking.reschedule_requested_by = user
    booking.reschedule_note = note
    booking.save(
        update_fields=[
            "status",
            "reschedule_proposed_start",
            "reschedule_proposed_end",
            "reschedule_requested_by",
            "reschedule_note",
            "updated_at",
        ]
    )
    return booking


def respond_booking_reschedule(user: User, booking_id: str, accept: bool) -> SessionBooking:
    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه مورد نظر یافت نشد.")

    if user.id not in [booking.learner_id, booking.teacher_id]:
        raise PermissionDenied("شما دسترسی لازم به این جلسه را ندارید.")

    if booking.status != BookingStatus.RESCHEDULE_REQUESTED:
        raise ValidationError("این جلسه در انتظار پاسخ جابجایی زمان نیست.")

    # Only counterparty can respond
    if booking.reschedule_requested_by_id == user.id:
        raise ValidationError("شما نمی‌توانید به درخواست جابجایی خودتان پاسخ دهید.")

    if accept:
        new_start = booking.reschedule_proposed_start
        new_end = booking.reschedule_proposed_end

        if check_schedule_conflict(booking.teacher, new_start, new_end, exclude_booking_id=booking.id):
            raise ValidationError("مدرس در زمان جدید با جلسه دیگری تداخل دارد.")
        if check_schedule_conflict(booking.learner, new_start, new_end, exclude_booking_id=booking.id):
            raise ValidationError("زبان‌آموز در زمان جدید با جلسه دیگری تداخل دارد.")

        booking.scheduled_start = new_start
        booking.scheduled_end = new_end
        booking.status = BookingStatus.CONFIRMED
        booking.reschedule_proposed_start = None
        booking.reschedule_proposed_end = None
        booking.reschedule_requested_by = None
        booking.reschedule_note = ""
        booking.save(
            update_fields=[
                "scheduled_start",
                "scheduled_end",
                "status",
                "reschedule_proposed_start",
                "reschedule_proposed_end",
                "reschedule_requested_by",
                "reschedule_note",
                "updated_at",
            ]
        )
    else:
        # Revert to confirmed with original times preserved
        booking.status = BookingStatus.CONFIRMED
        booking.reschedule_proposed_start = None
        booking.reschedule_proposed_end = None
        booking.reschedule_requested_by = None
        booking.reschedule_note = ""
        booking.save(
            update_fields=[
                "status",
                "reschedule_proposed_start",
                "reschedule_proposed_end",
                "reschedule_requested_by",
                "reschedule_note",
                "updated_at",
            ]
        )

    return booking


@transaction.atomic
def cancel_session_booking(user: User, booking_id: str, reason: str = "") -> SessionBooking:
    try:
        booking = SessionBooking.objects.select_for_update().get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه مورد نظر یافت نشد.")

    if user.id not in [booking.learner_id, booking.teacher_id]:
        raise PermissionDenied("شما دسترسی لازم به این جلسه را ندارید.")

    if booking.status == BookingStatus.COMPLETED:
        raise ValidationError("جلسه تکمیل‌شده و پایان‌یافته را نمی‌توان لغو کرد.")

    if booking.status in [BookingStatus.CANCELLED_BY_LEARNER, BookingStatus.CANCELLED_BY_TEACHER]:
        raise ValidationError("این جلسه قبلاً لغو شده است.")

    status = (
        BookingStatus.CANCELLED_BY_LEARNER
        if user.id == booking.learner_id
        else BookingStatus.CANCELLED_BY_TEACHER
    )

    booking.status = status
    booking.cancellation_reason = reason
    booking.cancelled_at = timezone.now()
    booking.save(update_fields=["status", "cancellation_reason", "cancelled_at", "updated_at"])
    # A held payment and the cancellation must settle together.
    escrow = getattr(booking, "escrow", None)
    if escrow and escrow.status == EscrowStatus.HELD:
        refund_booking_escrow(booking, refund_percentage=100, reason=f"لغو جلسه: {reason}")

    # Anti-abuse 0% first-session waiver cancellation rule:
    # Only teacher-initiated cancel before start restores the waiver (up to cap);
    # learner cancel consumes it so it cannot be abused.
    try:
        from ledger.payouts import handle_first_session_waiver_on_cancel
        cancelled_by = "teacher" if status == BookingStatus.CANCELLED_BY_TEACHER else "learner"
        handle_first_session_waiver_on_cancel(booking, cancelled_by=cancelled_by)
    except Exception as exc:
        import logging
        logging.getLogger(__name__).warning("Failed to update first-session waiver on cancel for booking %s: %s", booking.id, exc)
    return booking


def start_session_booking(user: User, booking_id: str) -> SessionBooking:
    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه مورد نظر یافت نشد.")

    if user.id not in [booking.learner_id, booking.teacher_id]:
        raise PermissionDenied("شما دسترسی لازم به این جلسه را ندارید.")

    if not booking.is_paid or booking.status == BookingStatus.PENDING_PAYMENT:
        raise ValidationError("جلسه پرداخت‌نشده امکان شروع، ورود یا برگزاری ندارد.")

    if booking.status in [BookingStatus.COMPLETED, BookingStatus.CANCELLED_BY_LEARNER, BookingStatus.CANCELLED_BY_TEACHER]:
        raise ValidationError(f"جلسه خاتمه‌یافته یا لغو شده امکان شروع ندارد (وضعیت فعلی: {booking.status}).")

    if booking.status not in [BookingStatus.CONFIRMED, BookingStatus.IN_PROGRESS]:
        raise ValidationError(f"تنها جلسات تأییدشده را می‌توان شروع کرد (وضعیت فعلی: {booking.status}).")

    booking.status = BookingStatus.IN_PROGRESS
    if not booking.started_at:
        booking.started_at = timezone.now()
    booking.save(update_fields=["status", "started_at", "updated_at"])
    return booking


def complete_session_booking(user: User, booking_id: str, session_notes: str = "") -> SessionBooking:
    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه مورد نظر یافت نشد.")

    # Typically only teacher or learner can complete
    if user.id not in [booking.learner_id, booking.teacher_id]:
        raise PermissionDenied("شما دسترسی لازم به این جلسه را ندارید.")

    if not booking.is_paid or booking.status == BookingStatus.PENDING_PAYMENT:
        raise ValidationError("امکان پایان دادن به جلسه‌ای که پرداخت نشده است وجود ندارد.")

    if booking.status == BookingStatus.COMPLETED:
        return booking

    if booking.status in [BookingStatus.CANCELLED_BY_LEARNER, BookingStatus.CANCELLED_BY_TEACHER, BookingStatus.NO_SHOW, BookingStatus.NO_SHOW_LEARNER, BookingStatus.NO_SHOW_TEACHER]:
        raise ValidationError("جلسه لغو شده امکان تکمیل ندارد.")

    if booking.status not in [BookingStatus.IN_PROGRESS, BookingStatus.CONFIRMED]:
        raise ValidationError(f"تنها جلسات در حال برگزاری یا تأییدشده را می‌توان تکمیل کرد (وضعیت فعلی: {booking.status}).")

    booking.status = BookingStatus.COMPLETED
    booking.completed_at = timezone.now()
    if session_notes:
        booking.session_notes = session_notes
    booking.save(update_fields=["status", "completed_at", "session_notes", "updated_at"])

    # Record immutable teacher payable ledger entry (honors locked escrow rate & admin dispute window)
    try:
        from ledger.payouts import process_session_completion_ledger
        process_session_completion_ledger(booking)
    except Exception as exc:
        import logging
        logging.getLogger(__name__).warning("Failed to record completion ledger entry for booking %s: %s", booking.id, exc)

    # Auto-release escrow to teacher wallet if held
    try:
        escrow = getattr(booking, "escrow", None)
        if escrow and escrow.status == "held":
            release_booking_escrow(booking, "جلسه با موفقیت به اتمام رسید و وجه به کیف پول مدرس واریز شد.")
    except Exception as exc:
        import logging
        logging.getLogger(__name__).warning("Failed to auto-release escrow for booking %s: %s", booking.id, exc)
    return booking


# ---------------------------------------------------------------------------
# Day 39: Teacher Directory, Public Profile & Verified Review Services
# ---------------------------------------------------------------------------

def calculate_teacher_social_proof(teacher_id) -> dict:
    from marketplace.models import TeacherReview, ReviewStatus, SessionBooking, BookingStatus
    from django.db.models import Avg, Count

    completed_sessions = SessionBooking.objects.filter(
        teacher_id=teacher_id,
        status=BookingStatus.COMPLETED,
    ).count()

    reviews_qs = TeacherReview.objects.filter(
        teacher_id=teacher_id,
        status=ReviewStatus.PUBLISHED,
    )

    total_reviews = reviews_qs.count()
    if total_reviews == 0:
        return {
            "average_rating": 5.0,
            "total_reviews": 0,
            "completed_sessions_count": completed_sessions,
            "rating_breakdown": {"5": 0, "4": 0, "3": 0, "2": 0, "1": 0},
            "dimension_averages": {
                "teaching": 5.0,
                "punctuality": 5.0,
                "communication": 5.0,
            },
            "endorsements": ["مدرس تازه‌پیوسته به ایندورا"],
        }

    aggs = reviews_qs.aggregate(
        avg_overall=Avg("overall_rating"),
        avg_teaching=Avg("rating_teaching"),
        avg_punctuality=Avg("rating_punctuality"),
        avg_comm=Avg("rating_communication"),
    )

    avg_rating = round(float(aggs["avg_overall"] or 5.0), 2)
    dim_teaching = round(float(aggs["avg_teaching"] or 5.0), 1)
    dim_punct = round(float(aggs["avg_punctuality"] or 5.0), 1)
    dim_comm = round(float(aggs["avg_comm"] or 5.0), 1)

    # Breakdown counts
    counts_by_rating = dict(reviews_qs.values_list("overall_rating").annotate(c=Count("id")))
    breakdown = {str(star): counts_by_rating.get(star, 0) for star in range(5, 0, -1)}

    endorsements = []
    if dim_punct >= 4.8:
        endorsements.append("۱۰۰٪ رضایت در وقت‌شناسی")
    if dim_teaching >= 4.8:
        endorsements.append("کیفیت تدریس برتر")
    if dim_comm >= 4.8:
        endorsements.append("صبور و خوش‌برخورد")
    if completed_sessions >= 10:
        endorsements.append("مدرس باتجربه و پرمخاطب")
    if not endorsements:
        endorsements.append("مدرس تأییدشده ایندورا")

    return {
        "average_rating": avg_rating,
        "total_reviews": total_reviews,
        "completed_sessions_count": completed_sessions,
        "rating_breakdown": breakdown,
        "dimension_averages": {
            "teaching": dim_teaching,
            "punctuality": dim_punct,
            "communication": dim_comm,
        },
        "endorsements": endorsements,
    }


def list_public_teachers(
    search: str | None = None,
    skill: str | None = None,
    min_rating: float | None = None,
    max_rate_toman: Decimal | None = None,
    sort_by: str = "rating",
) -> list[dict]:
    from accounts.models import User
    from django.db.models import Q

    qs = User.objects.filter(
        role=User.Role.TEACHER,
        is_teacher_verified=True,
        marketplace_eligible=True,
    ).select_related("teacher_profile")

    if search:
        s = search.strip()
        qs = qs.filter(
            Q(first_name__icontains=s)
            | Q(last_name__icontains=s)
            | Q(teacher_profile__public_name__icontains=s)
            | Q(teacher_profile__headline__icontains=s)
            | Q(teacher_profile__bio__icontains=s)
        )

    teachers_list = []
    for teacher in qs:
        prof = getattr(teacher, "teacher_profile", None)
        specs = prof.specialties if prof and prof.specialties else []
        if skill and skill != "all" and skill not in specs:
            continue

        hourly_rate = prof.hourly_rate_toman if prof and prof.hourly_rate_toman else Decimal("300000")
        if max_rate_toman and hourly_rate > max_rate_toman:
            continue

        social_proof = calculate_teacher_social_proof(teacher.id)
        if min_rating and social_proof["average_rating"] < min_rating:
            continue

        full_name = f"{teacher.first_name or ''} {teacher.last_name or ''}".strip()
        if prof and prof.public_name:
            full_name = prof.public_name

        teachers_list.append({
            "id": str(teacher.id),
            "name": full_name or "مدرس ایندورا",
            "headline": (prof.headline if prof else "") or "مدرس زبان انگلیسی ایندورا",
            "bio": (prof.bio if prof else "") or "",
            "city": (prof.city if prof else "") or "تهران",
            "experience_years": (prof.experience_years if prof else 3) or 3,
            "specialties": specs,
            "hourly_rate_toman": int(hourly_rate),
            "response_time_minutes": prof.response_time_minutes if prof else 30,
            "social_proof": social_proof,
            "is_verified": True,
        })

    # Sorting
    if sort_by == "rating":
        teachers_list.sort(key=lambda t: (t["social_proof"]["average_rating"], t["social_proof"]["total_reviews"]), reverse=True)
    elif sort_by == "sessions":
        teachers_list.sort(key=lambda t: t["social_proof"]["completed_sessions_count"], reverse=True)
    elif sort_by == "price_asc":
        teachers_list.sort(key=lambda t: t["hourly_rate_toman"])
    elif sort_by == "price_desc":
        teachers_list.sort(key=lambda t: t["hourly_rate_toman"], reverse=True)
    elif sort_by == "experience":
        teachers_list.sort(key=lambda t: t["experience_years"], reverse=True)

    return teachers_list


def get_teacher_public_profile(teacher_id) -> dict:
    from accounts.models import User
    from marketplace.models import TeacherReview, ReviewStatus

    try:
        teacher = User.objects.select_related("teacher_profile").get(
            id=teacher_id,
            role=User.Role.TEACHER,
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
    except User.DoesNotExist:
        raise ValidationError("مدرس مورد نظر یافت نشد یا پروفایل عمومی آن فعال نیست.")

    prof = getattr(teacher, "teacher_profile", None)
    social_proof = calculate_teacher_social_proof(teacher.id)

    full_name = f"{teacher.first_name or ''} {teacher.last_name or ''}".strip()
    if prof and prof.public_name:
        full_name = prof.public_name

    # Fetch recent reviews
    recent_reviews_qs = TeacherReview.objects.filter(
        teacher=teacher,
        status=ReviewStatus.PUBLISHED,
    ).order_by("-created_at")[:10]

    reviews_data = []
    for r in recent_reviews_qs:
        reviews_data.append({
            "id": str(r.id),
            "learner_name": r.masked_display_name,
            "overall_rating": r.overall_rating,
            "rating_teaching": r.rating_teaching,
            "rating_punctuality": r.rating_punctuality,
            "rating_communication": r.rating_communication,
            "comment": r.comment,
            "teacher_reply": r.teacher_reply,
            "teacher_replied_at": r.teacher_replied_at.isoformat() if r.teacher_replied_at else None,
            "created_at": r.created_at.isoformat(),
        })

    return {
        "id": str(teacher.id),
        "name": full_name or "مدرس ایندورا",
        "headline": (prof.headline if prof else "") or "مدرس زبان انگلیسی ایندورا",
        "bio": (prof.bio if prof else "") or "مدرس متعهد و مجرب ایندورا با رویکرد آموزش شخصی‌سازی‌شده و متمرکز بر اهداف زبان‌آموز.",
        "city": (prof.city if prof else "") or "تهران",
        "experience_years": (prof.experience_years if prof else 3) or 3,
        "specialties": prof.specialties if prof and prof.specialties else ["speaking", "grammar"],
        "languages": prof.languages if prof and prof.languages else ["فارسی", "انگلیسی"],
        "education": prof.education if prof and prof.education else [{"degree": "کارشناسی ارشد زبان و ادبیات انگلیسی", "institution": "دانشگاه تهران"}],
        "certifications": prof.certifications if prof and prof.certifications else [{"name": "CELTA Certificate", "issuer": "Cambridge English", "year": "2021"}],
        "video_intro_url": prof.video_intro_url if prof else "",
        "hourly_rate_toman": int(prof.hourly_rate_toman if prof and prof.hourly_rate_toman else Decimal("300000")),
        "response_time_minutes": prof.response_time_minutes if prof else 30,
        "social_proof": social_proof,
        "reviews": reviews_data,
        "is_verified": True,
    }


def submit_session_review(
    booking_id: str,
    learner: User,
    overall_rating: int,
    comment: str,
    rating_teaching: int = 5,
    rating_punctuality: int = 5,
    rating_communication: int = 5,
    is_anonymous: bool = False,
):
    import re
    from marketplace.models import SessionBooking, BookingStatus, TeacherReview, ReviewStatus

    if not learner.is_authenticated:
        raise PermissionDenied("برای ثبت نظر باید وارد حساب کاربری شوید.")

    try:
        booking = SessionBooking.objects.select_related("teacher", "learner").get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه رزرو شده یافت نشد.")

    if booking.learner_id != learner.id:
        raise PermissionDenied("تنها زبان‌آموز شرکت‌کننده در این جلسه مجاز به ثبت بازخورد است.")

    if booking.status != BookingStatus.COMPLETED:
        raise ValidationError("امکان ثبت نظر فقط برای جلساتی که وضعیت آن‌ها تکمیل‌شده (Completed) است وجود دارد.")

    if hasattr(booking, "review"):
        raise ValidationError("برای این جلسه قبلاً نظر و امتیاز ثبت شده است.")

    if not (1 <= overall_rating <= 5):
        raise ValidationError("امتیاز کلی باید بین ۱ تا ۵ باشد.")

    for r_name, r_val in [
        ("کیفیت تدریس", rating_teaching),
        ("وقت‌شناسی", rating_punctuality),
        ("فن بیان و ارتباط", rating_communication),
    ]:
        if not (1 <= r_val <= 5):
            raise ValidationError(f"امتیاز {r_name} باید بین ۱ تا ۵ باشد.")

    clean_comment = comment.strip()
    if len(clean_comment) < 10:
        raise ValidationError("متن نظر باید حداقل ۱۰ کاراکتر باشد.")

    # PII and Content Scanner
    phone_pattern = re.compile(r"(\+?98|0)?9\d{9}")
    email_pattern = re.compile(r"[\w\.-]+@[\w\.-]+\.\w+")

    status = ReviewStatus.PUBLISHED
    flag_reason = ""
    if phone_pattern.search(clean_comment) or email_pattern.search(clean_comment):
        status = ReviewStatus.PENDING_MODERATION
        flag_reason = "شامل شماره تماس یا ایمیل شناسایی‌شده توسط اسکنر PII"

    # Masked name
    if is_anonymous:
        masked_name = "زبان‌آموز ایندورا"
    else:
        fn = learner.first_name.strip() if learner.first_name else ""
        ln = learner.last_name.strip() if learner.last_name else ""
        if fn and ln:
            masked_name = f"{fn} {ln[0]}."
        elif fn:
            masked_name = fn
        else:
            masked_name = "زبان‌آموز ایندورا"

    with transaction.atomic():
        review = TeacherReview.objects.create(
            booking=booking,
            teacher=booking.teacher,
            learner=learner,
            overall_rating=overall_rating,
            rating_teaching=rating_teaching,
            rating_punctuality=rating_punctuality,
            rating_communication=rating_communication,
            comment=clean_comment,
            is_anonymous=is_anonymous,
            masked_display_name=masked_name,
            status=status,
            flag_reason=flag_reason,
        )

    return review


def reply_to_teacher_review(
    review_id: str,
    teacher: User,
    reply_text: str,
):
    from marketplace.models import TeacherReview

    if not teacher.is_authenticated:
        raise PermissionDenied("تنها کاربر وارد شده می‌تواند پاسخ ثبت کند.")

    try:
        review = TeacherReview.objects.get(id=review_id)
    except TeacherReview.DoesNotExist:
        raise ValidationError("نظر مورد نظر یافت نشد.")

    if review.teacher_id != teacher.id:
        raise PermissionDenied("شما تنها می‌توانید به نظرات ثبت شده برای خودتان پاسخ دهید.")

    clean_reply = reply_text.strip()
    if not clean_reply:
        raise ValidationError("متن پاسخ مدرس نمی‌تواند خالی باشد.")

    with transaction.atomic():
        review.teacher_reply = clean_reply
        review.teacher_replied_at = timezone.now()
        review.save(update_fields=["teacher_reply", "teacher_replied_at", "updated_at"])

    return review


def flag_teacher_review(
    review_id: str,
    user: User,
    reason: str,
):
    from marketplace.models import TeacherReview, ReviewStatus

    if not user.is_authenticated:
        raise PermissionDenied("برای گزارش تخلف باید وارد حساب خود شوید.")

    try:
        review = TeacherReview.objects.get(id=review_id)
    except TeacherReview.DoesNotExist:
        raise ValidationError("نظر مورد نظر یافت نشد.")

    clean_reason = reason.strip()
    if not clean_reason:
        raise ValidationError("لطفاً علت گزارش تخلف را شرح دهید.")

    with transaction.atomic():
        review.status = ReviewStatus.FLAGGED
        review.flag_reason = f"گزارش توسط {user.email}: {clean_reason}"
        review.save(update_fields=["status", "flag_reason", "updated_at"])

    return review
# ---------------------------------------------------------------------------
# Day 40: Teacher Availability Calendar, Recurring Slots & Time-Off Services
# ---------------------------------------------------------------------------

import zoneinfo
from datetime import datetime, date, time, timedelta

TEHRAN_TZ = zoneinfo.ZoneInfo("Asia/Tehran")

PERSIAN_WEEKDAY_NAMES = {
    0: "شنبه",
    1: "یک‌شنبه",
    2: "دوشنبه",
    3: "سه‌شنبه",
    4: "چهارشنبه",
    5: "پنج‌شنبه",
    6: "جمعه",
}


def get_teacher_weekly_schedule(teacher_id) -> list[dict]:
    from marketplace.models import TeacherAvailabilitySlot
    slots = TeacherAvailabilitySlot.objects.filter(
        teacher_id=teacher_id,
        is_active=True,
    ).order_by("day_of_week", "start_time")

    result = []
    for s in slots:
        result.append({
            "id": str(s.id),
            "day_of_week": s.day_of_week,
            "day_name": PERSIAN_WEEKDAY_NAMES.get(s.day_of_week, ""),
            "start_time": s.start_time.strftime("%H:%M"),
            "end_time": s.end_time.strftime("%H:%M"),
            "is_active": s.is_active,
        })
    return result


def save_teacher_weekly_schedule(teacher: User, slots_data: list[dict]) -> list[dict]:
    from marketplace.models import TeacherAvailabilitySlot, DayOfWeek
    from marketplace.verification import get_teacher_stage_tier

    if get_teacher_stage_tier(teacher) < 2:
        raise PermissionDenied("تنظیم تقویم دسترسی پس از تأیید مرحله ۲ (کارت ملی) فعال می‌شود.")

    validated_slots = []
    # Group by day to check internal collisions
    slots_by_day: dict[int, list[tuple[time, time]]] = {d: [] for d in range(7)}

    for item in slots_data:
        dow = int(item.get("day_of_week", 0))
        if dow not in range(7):
            raise ValidationError(f"روز هفته نامعتبر است: {dow}")

        st_raw = item.get("start_time")
        et_raw = item.get("end_time")
        if not st_raw or not et_raw:
            raise ValidationError("ساعت آغاز و پایان الزامی است.")

        if isinstance(st_raw, str):
            st_parts = [int(p) for p in st_raw.split(":")[:2]]
            st = time(st_parts[0], st_parts[1])
        else:
            st = st_raw

        if isinstance(et_raw, str):
            et_parts = [int(p) for p in et_raw.split(":")[:2]]
            et = time(et_parts[0], et_parts[1])
        else:
            et = et_raw

        if st >= et:
            raise ValidationError(f"ساعت پایان ({et.strftime('%H:%M')}) باید پس از ساعت آغاز ({st.strftime('%H:%M')}) باشد.")

        # Check overlapping slots within the same day
        for existing_st, existing_et in slots_by_day[dow]:
            if not (et <= existing_st or st >= existing_et):
                raise ValidationError(
                    f"تداخل زمانی در روز {PERSIAN_WEEKDAY_NAMES.get(dow, '')}: بازه {st.strftime('%H:%M')}-{et.strftime('%H:%M')} با بازه {existing_st.strftime('%H:%M')}-{existing_et.strftime('%H:%M')} هم‌پوشانی دارد."
                )

        slots_by_day[dow].append((st, et))
        validated_slots.append(
            TeacherAvailabilitySlot(
                teacher=teacher,
                day_of_week=dow,
                start_time=st,
                end_time=et,
                is_active=item.get("is_active", True),
            )
        )

    with transaction.atomic():
        TeacherAvailabilitySlot.objects.filter(teacher=teacher).delete()
        if validated_slots:
            TeacherAvailabilitySlot.objects.bulk_create(validated_slots)

    return get_teacher_weekly_schedule(teacher.id)


def list_teacher_time_off(teacher_id, future_only: bool = True) -> list[dict]:
    from marketplace.models import TeacherTimeOff
    qs = TeacherTimeOff.objects.filter(teacher_id=teacher_id)
    if future_only:
        qs = qs.filter(end_datetime__gte=timezone.now())

    qs = qs.order_by("start_datetime")
    result = []
    for item in qs:
        st_tehran = item.start_datetime.astimezone(TEHRAN_TZ)
        et_tehran = item.end_datetime.astimezone(TEHRAN_TZ)
        result.append({
            "id": str(item.id),
            "start_datetime": item.start_datetime.isoformat(),
            "end_datetime": item.end_datetime.isoformat(),
            "start_display": st_tehran.strftime("%Y/%m/%d - %H:%M"),
            "end_display": et_tehran.strftime("%Y/%m/%d - %H:%M"),
            "reason": item.reason,
            "is_full_day": item.is_full_day,
            "created_at": item.created_at.isoformat(),
        })
    return result


def add_teacher_time_off(
    teacher: User,
    start_datetime: datetime,
    end_datetime: datetime,
    reason: str = "",
    is_full_day: bool = False,
):
    from marketplace.models import TeacherTimeOff, SessionBooking, BookingStatus
    from marketplace.verification import get_teacher_stage_tier

    if get_teacher_stage_tier(teacher) < 2:
        raise PermissionDenied("ثبت مرخصی و بلاک زمانی پس از تأیید مرحله ۲ (کارت ملی) فعال می‌شود.")

    if start_datetime >= end_datetime:
        raise ValidationError("زمان پایان باید بعد از زمان آغاز باشد.")

    if end_datetime <= timezone.now():
        raise ValidationError("امکان ثبت مرخصی برای زمان‌های گذشته وجود ندارد.")

    # Check for active bookings conflict
    conflicts = SessionBooking.objects.filter(
        teacher=teacher,
        status__in=[BookingStatus.CONFIRMED, BookingStatus.RESCHEDULE_REQUESTED, BookingStatus.IN_PROGRESS],
        scheduled_start__lt=end_datetime,
        scheduled_end__gt=start_datetime,
    )
    if conflicts.exists():
        conflict_list = []
        for c in conflicts[:3]:
            st = c.scheduled_start.astimezone(TEHRAN_TZ).strftime("%Y/%m/%d %H:%M")
            conflict_list.append(f"جلسه با {c.learner.email} در تاریخ {st}")
        details = "، ".join(conflict_list)
        raise ValidationError(
            f"تداخل با جلسات رزرو شده قبلی: در این بازه زمانی {conflicts.count()} جلسه رزرو شده فعال وجود دارد ({details}). لطفاً ابتدا نسبت به جابجایی یا لغو این جلسات اقدام نمایید."
        )

    return TeacherTimeOff.objects.create(
        teacher=teacher,
        start_datetime=start_datetime,
        end_datetime=end_datetime,
        reason=reason.strip(),
        is_full_day=is_full_day,
    )


def delete_teacher_time_off(teacher: User, time_off_id: str) -> bool:
    from marketplace.models import TeacherTimeOff
    try:
        time_off = TeacherTimeOff.objects.get(id=time_off_id, teacher=teacher)
    except TeacherTimeOff.DoesNotExist:
        raise ValidationError("مورد مرخصی مورد نظر یافت نشد.")

    time_off.delete()
    return True


def get_or_create_availability_settings(teacher_id):
    from marketplace.models import TeacherAvailabilitySetting
    from accounts.models import User
    try:
        teacher = User.objects.get(id=teacher_id)
    except User.DoesNotExist:
        raise ValidationError("مدرس مورد نظر یافت نشد.")

    settings, _ = TeacherAvailabilitySetting.objects.get_or_create(
        teacher=teacher,
        defaults={
            "notice_lead_time_hours": 12,
            "max_booking_ahead_days": 14,
            "default_session_duration_minutes": 45,
            "default_buffer_minutes": 15,
            "auto_accept_bookings": True,
        },
    )
    return settings


def update_availability_settings(teacher: User, settings_data: dict):
    settings = get_or_create_availability_settings(teacher.id)

    if "notice_lead_time_hours" in settings_data:
        val = int(settings_data["notice_lead_time_hours"])
        if not (1 <= val <= 72):
            raise ValidationError("فاصله رزرو از قبل باید بین ۱ تا ۷۲ ساعت باشد.")
        settings.notice_lead_time_hours = val

    if "max_booking_ahead_days" in settings_data:
        val = int(settings_data["max_booking_ahead_days"])
        if not (1 <= val <= 60):
            raise ValidationError("حداکثر روزهای قابل رزرو باید بین ۱ تا ۶۰ روز باشد.")
        settings.max_booking_ahead_days = val

    if "default_session_duration_minutes" in settings_data:
        val = int(settings_data["default_session_duration_minutes"])
        if val not in [30, 45, 60, 90]:
            raise ValidationError("مدت جلسه باید ۳۰، ۴۵، ۶۰ یا ۹۰ دقیقه باشد.")
        settings.default_session_duration_minutes = val

    buffer_val = settings_data.get("default_buffer_minutes") or settings_data.get("buffer_minutes")
    if buffer_val is not None:
        val = int(buffer_val)
        if not (0 <= val <= 60):
            raise ValidationError("فاصله استراحت بین جلسات باید بین ۰ تا ۶۰ دقیقه باشد.")
        settings.default_buffer_minutes = val

    if "auto_accept_bookings" in settings_data:
        settings.auto_accept_bookings = bool(settings_data["auto_accept_bookings"])

    settings.save()
    return settings


def generate_teacher_available_slots(
    teacher_id,
    start_date: date | None = None,
    end_date: date | None = None,
    duration_minutes: int | None = None,
) -> list[dict]:
    from marketplace.models import (
        TeacherAvailabilitySlot,
        TeacherTimeOff,
        SessionBooking,
        BookingStatus,
    )
    from accounts.models import User

    try:
        teacher = User.objects.get(
            id=teacher_id,
            role=User.Role.TEACHER,
            is_teacher_verified=True,
            marketplace_eligible=True,
        )
    except User.DoesNotExist:
        raise ValidationError("مدرس مورد نظر یافت نشد یا مجاز به ارائه خدمات در بازارگاه نیست.")

    settings = get_or_create_availability_settings(teacher.id)
    session_duration = duration_minutes or settings.default_session_duration_minutes
    buffer_m = settings.default_buffer_minutes
    lead_time_h = settings.notice_lead_time_hours
    max_days = settings.max_booking_ahead_days

    now_tehran = datetime.now(TEHRAN_TZ)
    now_utc = timezone.now()
    earliest_bookable_utc = now_utc + timedelta(hours=lead_time_h)

    if not start_date:
        start_date = now_tehran.date()
    if not end_date:
        end_date = start_date + timedelta(days=max_days)

    # Restrict to max horizon
    max_allowed_date = now_tehran.date() + timedelta(days=max_days)
    if end_date > max_allowed_date:
        end_date = max_allowed_date

    if start_date > end_date:
        return []

    # 1. Fetch recurring availability
    recurring_slots = list(
        TeacherAvailabilitySlot.objects.filter(
            teacher=teacher,
            is_active=True,
        ).order_by("day_of_week", "start_time")
    )
    if not recurring_slots:
        return []

    # Map recurring slots by day_of_week
    slots_by_dow: dict[int, list[TeacherAvailabilitySlot]] = {d: [] for d in range(7)}
    for s in recurring_slots:
        slots_by_dow[s.day_of_week].append(s)

    # 2. Fetch active time-offs in range
    range_start_utc = datetime.combine(start_date, time.min, tzinfo=TEHRAN_TZ).astimezone(dt_timezone.utc)
    range_end_utc = datetime.combine(end_date, time.max, tzinfo=TEHRAN_TZ).astimezone(dt_timezone.utc)

    time_offs = list(
        TeacherTimeOff.objects.filter(
            teacher=teacher,
            end_datetime__gte=range_start_utc,
            start_datetime__lte=range_end_utc,
        )
    )

    # 3. Fetch active bookings in range
    active_bookings = list(
        SessionBooking.objects.filter(
            teacher=teacher,
            status__in=[
                BookingStatus.CONFIRMED,
                BookingStatus.RESCHEDULE_REQUESTED,
                BookingStatus.IN_PROGRESS,
            ],
            scheduled_end__gte=range_start_utc,
            scheduled_start__lte=range_end_utc,
        )
    )

    days_result = []
    curr_date = start_date

    while curr_date <= end_date:
        # Python weekday: Mon=0, Tue=1, Wed=2, Thu=3, Fri=4, Sat=5, Sun=6
        # Iranian dow: Sat=0, Sun=1, Mon=2, Tue=3, Wed=4, Thu=5, Fri=6
        iran_dow = (curr_date.weekday() + 2) % 7
        dow_slots = slots_by_dow.get(iran_dow, [])

        day_available_slots = []
        for block in dow_slots:
            block_start_dt = datetime.combine(curr_date, block.start_time, tzinfo=TEHRAN_TZ)
            block_end_dt = datetime.combine(curr_date, block.end_time, tzinfo=TEHRAN_TZ)

            slot_start = block_start_dt
            while True:
                slot_end = slot_start + timedelta(minutes=session_duration)
                if slot_end > block_end_dt:
                    break

                slot_start_utc = slot_start.astimezone(dt_timezone.utc)
                slot_end_utc = slot_end.astimezone(dt_timezone.utc)

                # Check 1: Lead time
                if slot_start_utc < earliest_bookable_utc:
                    slot_start = slot_end + timedelta(minutes=buffer_m)
                    continue

                # Check 2: Time-off collisions
                has_time_off = any(
                    to.start_datetime < slot_end_utc and to.end_datetime > slot_start_utc
                    for to in time_offs
                )
                if has_time_off:
                    slot_start = slot_end + timedelta(minutes=buffer_m)
                    continue

                # Check 3: Booking collisions
                has_booking = any(
                    b.scheduled_start < slot_end_utc and b.scheduled_end > slot_start_utc
                    for b in active_bookings
                )
                if has_booking:
                    slot_start = slot_end + timedelta(minutes=buffer_m)
                    continue

                day_name_fa = PERSIAN_WEEKDAY_NAMES.get(iran_dow, "")
                day_available_slots.append({
                    "start_utc": slot_start_utc.isoformat(),
                    "end_utc": slot_end_utc.isoformat(),
                    "start_time_tehran": slot_start.strftime("%H:%M"),
                    "end_time_tehran": slot_end.strftime("%H:%M"),
                    "start_tehran": slot_start.strftime("%H:%M"),
                    "end_tehran": slot_end.strftime("%H:%M"),
                    "duration_minutes": session_duration,
                    "is_bookable": True,
                    "date": curr_date.isoformat(),
                    "day_of_week": iran_dow,
                    "day_name_fa": day_name_fa,
                    "jalali_date": f"{curr_date.year}/{curr_date.month:02d}/{curr_date.day:02d}",
                })

                # Move to next slot accounting for buffer
                slot_start = slot_end + timedelta(minutes=buffer_m)

        if day_available_slots:
            day_name_fa = PERSIAN_WEEKDAY_NAMES.get(iran_dow, "")
            days_result.append({
                "date": curr_date.isoformat(),
                "day_of_week": iran_dow,
                "day_name": day_name_fa,
                "day_name_fa": day_name_fa,
                "jalali_date": f"{curr_date.year}/{curr_date.month:02d}/{curr_date.day:02d}",
                "slots_count": len(day_available_slots),
                "slots": day_available_slots,
            })

        curr_date += timedelta(days=1)

    return days_result

# ---------------------------------------------------------------------------
# Day 41: Marketplace Admin Moderation, Teacher Onboarding & Dispute Resolution
# ---------------------------------------------------------------------------

def open_booking_dispute(
    user: User,
    booking_id: str,
    reason_category: str,
    description: str,
    evidence_notes: str = "",
):
    from marketplace.models import (
        SessionBooking,
        BookingDispute,
        BookingStatus,
        DisputeReasonCategory,
        DisputeStatus,
    )

    try:
        booking = SessionBooking.objects.get(id=booking_id)
    except SessionBooking.DoesNotExist:
        raise ValidationError("جلسه مورد نظر یافت نشد.")

    # Only participants can dispute
    if booking.learner != user and booking.teacher != user:
        raise PermissionDenied("فقط طرفین حاضر در این جلسه (زبان‌آموز یا مدرس) مجاز به ثبت اختلاف هستند.")

    if not description or len(description.strip()) < 15:
        raise ValidationError("توضیحات اختلاف باید حداقل ۱۵ کاراکتر و شامل شرح شفاف مشکل باشد.")

    if reason_category not in DisputeReasonCategory.values:
        raise ValidationError("دسته‌بندی دلیل اختلاف نامعتبر است.")

    # Check if dispute already exists
    if hasattr(booking, "dispute") and booking.dispute is not None:
        raise ValidationError("برای این جلسه قبلاً پرونده اختلاف ثبت شده است.")

    eligible_statuses = [
        BookingStatus.CONFIRMED,
        BookingStatus.IN_PROGRESS,
        BookingStatus.COMPLETED,
        BookingStatus.RESCHEDULE_REQUESTED,
    ]
    if booking.status not in eligible_statuses:
        raise ValidationError(f"امکان ثبت اختلاف برای جلسه‌ای با وضعیت '{booking.get_status_display()}' وجود ندارد.")

    with transaction.atomic():
        dispute = BookingDispute.objects.create(
            booking=booking,
            opened_by=user,
            reason_category=reason_category,
            description=description.strip(),
            evidence_notes=evidence_notes.strip(),
            status=DisputeStatus.OPEN,
        )
        booking.status = BookingStatus.DISPUTED
        booking.save(update_fields=["status", "updated_at"])

    return dispute


def list_marketplace_disputes(status: str | None = None, category: str | None = None):
    from marketplace.models import BookingDispute
    qs = BookingDispute.objects.select_related("booking", "booking__learner", "booking__teacher", "opened_by", "resolved_by").all()
    if status:
        qs = qs.filter(status=status)
    if category:
        qs = qs.filter(reason_category=category)
    return list(qs.order_by("-created_at"))


def get_booking_dispute_detail(dispute_id: str, user: User):
    from marketplace.models import BookingDispute
    try:
        dispute = BookingDispute.objects.select_related("booking", "booking__learner", "booking__teacher", "opened_by", "resolved_by").get(id=dispute_id)
    except BookingDispute.DoesNotExist:
        raise ValidationError("پرونده اختلاف مورد نظر یافت نشد.")

    # Allow staff or booking participants
    is_staff = user.is_staff or getattr(user, "role", "") == User.Role.ADMINISTRATOR
    is_participant = dispute.booking.learner == user or dispute.booking.teacher == user
    if not (is_staff or is_participant):
        raise PermissionDenied("شما مجوز مشاهده این پرونده اختلاف را ندارید.")

    return dispute


def resolve_booking_dispute(
    admin_user: User,
    dispute_id: str,
    resolution_status: str,
    resolution_notes: str,
    refund_percentage: int = 0,
):
    from marketplace.models import BookingDispute, DisputeStatus, BookingStatus

    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("فقط مدیران و کارشناسان پشتیبانی مجاز به صدور رأی اختلاف هستند.")

    try:
        dispute = BookingDispute.objects.select_related("booking").get(id=dispute_id)
    except BookingDispute.DoesNotExist:
        raise ValidationError("پرونده اختلاف یافت نشد.")

    valid_resolutions = [
        DisputeStatus.RESOLVED_FULL_REFUND,
        DisputeStatus.RESOLVED_PARTIAL_REFUND,
        DisputeStatus.RESOLVED_PAY_TEACHER,
        DisputeStatus.DISMISSED,
    ]
    if resolution_status not in valid_resolutions:
        raise ValidationError("نتیجه رأی صادره نامعتبر است.")

    if not (0 <= refund_percentage <= 100):
        raise ValidationError("درصد بازگشت وجه باید عددی بین ۰ تا ۱۰۰ باشد.")

    if not resolution_notes or len(resolution_notes.strip()) < 5:
        raise ValidationError("ثبت توضیحات و مستندات رأی داوری برای پرونده الزامی است.")

    with transaction.atomic():
        dispute.status = resolution_status
        dispute.resolution_notes = resolution_notes.strip()
        dispute.refund_percentage = refund_percentage
        dispute.resolved_by = admin_user
        dispute.resolved_at = timezone.now()
        dispute.save()

        booking = dispute.booking
        if resolution_status == DisputeStatus.RESOLVED_FULL_REFUND:
            dispute.refund_percentage = 100
            dispute.save(update_fields=["refund_percentage"])
            booking.status = BookingStatus.CANCELLED_BY_TEACHER
            booking.cancellation_reason = f"لغو ناشی از رأی داوری ایندورا (بازپرداخت ۱۰۰٪ به زبان‌آموز): {resolution_notes}"
        elif resolution_status == DisputeStatus.RESOLVED_PARTIAL_REFUND:
            booking.status = BookingStatus.COMPLETED
            booking.session_notes = f"تسویه توافقی داوری با {refund_percentage}٪ بازگشت وجه به زبان‌آموز."
        elif resolution_status == DisputeStatus.RESOLVED_PAY_TEACHER:
            booking.status = BookingStatus.COMPLETED
            dispute.refund_percentage = 0
            dispute.save(update_fields=["refund_percentage"])
        elif resolution_status == DisputeStatus.DISMISSED:
            booking.status = BookingStatus.COMPLETED

        booking.save(update_fields=["status", "cancellation_reason", "session_notes", "updated_at"])
        # Settle escrow according to dispute refund percentage
        try:
            escrow = getattr(booking, "escrow", None)
            if escrow and escrow.status == "held":
                refund_booking_escrow(booking, refund_percentage=dispute.refund_percentage, reason=f"رأی داوری: {resolution_notes}")
        except Exception as exc:
            import logging
            logging.getLogger(__name__).warning("Failed to settle dispute escrow for booking %s: %s", booking.id, exc)

    return dispute


def get_or_create_teacher_onboarding_application(teacher_user: User):
    from marketplace.models import TeacherOnboardingApplication
    if teacher_user.role != User.Role.TEACHER:
        raise PermissionDenied("فقط کاربران دارای نقش مدرس می‌توانند درخواست احراز هویت ثبت کنند.")

    app, _ = TeacherOnboardingApplication.objects.get_or_create(
        teacher=teacher_user,
        defaults={"status": "pending"},
    )
    return app


def submit_teacher_onboarding_application(teacher_user: User, data: dict):
    from marketplace.models import TeacherOnboardingStatus

    app = get_or_create_teacher_onboarding_application(teacher_user)

    if "national_id_number" in data:
        app.national_id_number = str(data["national_id_number"]).strip()
    if "id_document_url" in data:
        app.id_document_url = str(data["id_document_url"]).strip()
    if "degree_document_url" in data:
        app.degree_document_url = str(data["degree_document_url"]).strip()
    if "celta_tesol_document_url" in data:
        app.celta_tesol_document_url = str(data["celta_tesol_document_url"]).strip()
    if "sample_teaching_url" in data:
        app.sample_teaching_url = str(data["sample_teaching_url"]).strip()

    app.status = TeacherOnboardingStatus.PENDING
    app.rejection_reason = ""
    app.save()
    return app


def list_teacher_onboarding_applications(status: str | None = None):
    from marketplace.models import TeacherOnboardingApplication
    qs = TeacherOnboardingApplication.objects.select_related("teacher", "reviewed_by").all()
    if status:
        qs = qs.filter(status=status)
    return list(qs.order_by("-created_at"))


def review_teacher_onboarding_application(
    admin_user: User,
    application_id: str,
    action: str,
    admin_notes: str = "",
    reason: str = "",
):
    from marketplace.models import TeacherOnboardingApplication, TeacherOnboardingStatus

    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("فقط مدیران مجاز به تأیید مدارک مدرسین هستند.")

    try:
        app = TeacherOnboardingApplication.objects.select_related("teacher").get(id=application_id)
    except TeacherOnboardingApplication.DoesNotExist:
        raise ValidationError("درخواست احراز هویت یافت نشد.")

    teacher = app.teacher

    with transaction.atomic():
        app.reviewed_by = admin_user
        app.reviewed_at = timezone.now()
        app.admin_notes = admin_notes.strip()

        if action == "approve":
            app.status = TeacherOnboardingStatus.APPROVED
            app.rejection_reason = ""
            teacher.is_teacher_verified = True
            teacher.marketplace_eligible = True
            teacher.save(update_fields=["is_teacher_verified", "marketplace_eligible"])
        elif action == "reject":
            app.status = TeacherOnboardingStatus.REJECTED
            app.rejection_reason = reason.strip() or "مدارک ارسالی با استانداردهای علمی پلتفرم همخوانی ندارد."
            teacher.is_teacher_verified = False
            teacher.marketplace_eligible = False
            teacher.save(update_fields=["is_teacher_verified", "marketplace_eligible"])
        elif action == "request_revision":
            app.status = TeacherOnboardingStatus.REVISION_REQUESTED
            app.rejection_reason = reason.strip() or "لطفاً تصاویر باکیفیت‌تر و شفاف‌تری از مدارک بارگذاری فرمایید."
            teacher.is_teacher_verified = False
            teacher.marketplace_eligible = False
            teacher.save(update_fields=["is_teacher_verified", "marketplace_eligible"])
        else:
            raise ValidationError("عملیات بررسی نامعتبر است (مجاز: approve, reject, request_revision).")

        app.save()

    return app


def toggle_teacher_marketplace_eligibility(
    admin_user: User,
    teacher_id: str,
    eligible: bool,
    reason: str = "",
):
    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("فقط مدیران مجاز به تغییر سطح دسترسی بازارگاه مدرسین هستند.")

    try:
        teacher = User.objects.get(id=teacher_id, role=User.Role.TEACHER)
    except User.DoesNotExist:
        raise ValidationError("مدرس مورد نظر یافت نشد.")

    teacher.marketplace_eligible = bool(eligible)
    teacher.save(update_fields=["marketplace_eligible"])

    return {
        "teacher_id": str(teacher.id),
        "teacher_email": teacher.email,
        "marketplace_eligible": teacher.marketplace_eligible,
        "is_teacher_verified": teacher.is_teacher_verified,
        "reason": reason,
    }


def list_reviews_for_moderation(status: str | None = None):
    from marketplace.models import TeacherReview, ReviewStatus
    qs = TeacherReview.objects.select_related("booking", "teacher", "learner").all()
    if status:
        qs = qs.filter(status=status)
    else:
        qs = qs.filter(status__in=[ReviewStatus.PENDING_MODERATION, ReviewStatus.FLAGGED])
    return list(qs.order_by("-created_at"))


def moderate_review(
    admin_user: User,
    review_id: str,
    action: str,
    admin_notes: str = "",
):
    from marketplace.models import TeacherReview, ReviewStatus

    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("فقط مدیران و ناظران مجاز به تایید یا حذف بازخوردها هستند.")

    try:
        review = TeacherReview.objects.get(id=review_id)
    except TeacherReview.DoesNotExist:
        raise ValidationError("بازخورد مورد نظر یافت نشد.")

    if action == "approve":
        review.status = ReviewStatus.PUBLISHED
    elif action == "remove":
        review.status = ReviewStatus.REMOVED
        if admin_notes:
            review.flag_reason = f"حذف توسط ناظر: {admin_notes.strip()}"
    else:
        raise ValidationError("عملیات نظارت نامعتبر است (مجاز: approve, remove).")

    review.save(update_fields=["status", "flag_reason", "updated_at"])
    return review


def get_active_pricing_plans():
    from datetime import datetime, timezone as dt_timezone
    from marketplace.models import (
        CreditType,
        PlatformPricingPlan,
        PricingProductFamily,
    )
    from marketplace.entitlements import (
        IELTS_PRO_AI_DAILY_LIMIT,
        PLUS_AI_DAILY_LIMIT,
        SCOPE_ALL_ACCESS,
        SCOPE_HS_10,
        SCOPE_HS_11,
        SCOPE_HS_12,
        SCOPE_IELTS_PRO,
        SCOPE_INSTITUTE_PRO,
        SCOPE_SELF_STUDY,
        SCOPE_TAMRIN20_12,
        SCOPE_TEACHER_PRO,
    )

    # End of Tir 1406 (1406/04/31 23:59:59 Asia/Tehran = 2027-07-22 20:29:59 UTC)
    tir_1406_end = datetime(2027, 7, 22, 20, 29, 59, tzinfo=dt_timezone.utc)
    # End of Bahman 1405 (1405/11/30 23:59:59 Asia/Tehran = 2027-02-19 20:29:59 UTC)
    bahman_1405_end = datetime(2027, 2, 19, 20, 29, 59, tzinfo=dt_timezone.utc)

    # Deactivate legacy single-tier plans (golden_* and launch_premium_90d) without deleting history
    PlatformPricingPlan.objects.filter(
        code__in=["golden_1m", "golden_3m", "golden_6m", "launch_premium_90d"],
        is_active=True,
    ).update(is_active=False)

    catalog_defaults = [
        # --- Motor 2: General English (sort_order 10-30; plus_1m first for legacy test compatibility) ---
        {
            "code": "plus_1m",
            "product_family": PricingProductFamily.SELF_STUDY,
            "name_fa": "اشتراک زبان عمومی — ۱ ماهه",
            "name_en": "General English — 1 Month",
            "duration_days": 30,
            "fixed_expires_at": None,
            "price_toman": Decimal("199000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_SELF_STUDY],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": PLUS_AI_DAILY_LIMIT,
            "badge_fa": "مناسب برای شروع",
            "sort_order": 10,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "آموزش کامل هر ۶ مهارت (شنیداری، خواندن، مکالمه، نگارش، گرامر و واژگان) از مبتدی A1 تا پیشرفته C2",
                "بیش از ۳۰ داستان تعاملی، ۶ بازی آموزشی و درس‌های مکالمه روزمره و فرهنگ انگلیسی",
                "دوره‌های ویدیویی با زیرنویس دوزبانه همزمان، توضیح فارسی و تمرین تعاملی",
                "جعبه لایتنر هوشمند برای مرور لغات بدون محدودیت تعداد کارت (در نسخه رایگان تا ۳۰ کارت)",
                "روزی ۲۰ بار تمرین با هوش مصنوعی (تصحیح متن و گرامر، مکالمه تعاملی و بررسی تلفظ)",
            ],
            "note_fa": "یک ماه کامل همه بخش‌های زبان عمومی براتون باز می‌شه تا بدون محدودیت تمرین کنید.",
            "note_en": "30-day General English plan with 20 daily AI sessions",
        },
        {
            "code": "plus_3m",
            "product_family": PricingProductFamily.SELF_STUDY,
            "name_fa": "اشتراک زبان عمومی — ۳ ماهه",
            "name_en": "General English — 3 Months",
            "duration_days": 90,
            "fixed_expires_at": None,
            "price_toman": Decimal("490000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_SELF_STUDY],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": PLUS_AI_DAILY_LIMIT,
            "badge_fa": "محبوب‌ترین • ۱۸٪ ارزان‌تر",
            "sort_order": 20,
            "is_active": True,
            "is_featured": True,
            "features_fa": [
                "۹۰ روز دسترسی کامل به هر ۶ مهارت زبان عمومی از مبتدی A1 تا پیشرفته C2",
                "بیش از ۳۰ داستان تعاملی، ۶ بازی آموزشی، مکالمه روزمره و دوره‌های ویدیویی با توضیح فارسی",
                "جعبه لایتنر هوشمند نامحدود برای مرور لغات + ثبت و یادآوری اشتباه‌های پرتکرار شما",
                "روزی ۲۰ بار تمرین با هوش مصنوعی (تصحیح متن و گرامر، مکالمه تعاملی و بررسی تلفظ)",
                "۱۸٪ ارزان‌تر از خرید ماهانه (ماهی ۱۶۳ هزار تومان) — بدون تمدید خودکار",
            ],
            "note_fa": "بهترین انتخاب برای اینکه طی ۹۰ روز واقعاً پیشرفت سطح زبان خودتون رو حس کنید.",
            "note_en": "Most popular 90-day General English plan (18% savings)",
        },
        {
            "code": "plus_12m",
            "product_family": PricingProductFamily.SELF_STUDY,
            "name_fa": "اشتراک زبان عمومی — ۱۲ ماهه",
            "name_en": "General English — 12 Months",
            "duration_days": 365,
            "fixed_expires_at": None,
            "price_toman": Decimal("1490000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_SELF_STUDY],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": PLUS_AI_DAILY_LIMIT,
            "badge_fa": "به‌صرفه‌ترین • ۳۸٪ ارزان‌تر",
            "sort_order": 30,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "یک سال کامل دسترسی به هر ۶ مهارت زبان عمومی از مبتدی A1 تا پیشرفته C2",
                "همه داستان‌های تعاملی، بازی‌های آموزشی، مکالمه‌های روزمره و دوره‌های ویدیویی با زیرنویس دوزبانه",
                "جعبه لایتنر هوشمند نامحدود + گزارش پیشرفت و یادآوری اشتباه‌های پرتکرار شما",
                "روزی ۲۰ بار تمرین با هوش مصنوعی (رایتینگ، گرامر، مکالمه و تلفظ)",
                "۳۸٪ ارزان‌تر از خرید ماهانه (ماهی ۱۲۴ هزار تومان) + دسترسی به درس‌های جدیدی که اضافه می‌شه",
            ],
            "note_fa": "یک سال کامل با خیال راحت و کمترین هزینه ماهانه زبان انگلیسی تمرین کنید.",
            "note_en": "Best value 365-day General English plan (38% savings)",
        },
        # --- Motor 1: High School & Final Exam One-Time Packages (valid until end of Tir 1406) ---
        {
            "code": "hs_grade10_1405",
            "product_family": PricingProductFamily.HIGH_SCHOOL,
            "name_fa": "بسته کامل زبان دهم (Vision 1)",
            "name_en": "Grade 10 Full Package (Vision 1)",
            "duration_days": 210,
            "fixed_expires_at": tir_1406_end,
            "price_toman": Decimal("249000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_HS_10],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": 10,
            "badge_fa": "یک‌بار پرداخت تا تیر ۱۴۰۶",
            "sort_order": 40,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "هر ۴ درس کتاب Vision 1 کامل باز می‌شه (هر درس شامل ۷ بخش: شروع درس، واژگان، مکالمه، خواندن، گرامر، شنیداری و نگارش)",
                "آموزش خط‌به‌خط گرامر و متن‌های کتاب با توضیح ساده فارسی و تمرین تعاملی",
                "فایل صوتی، تلفظ درست و تمرین‌های شنیداری و نگارش برای امتحان مدرسه",
                "روزی ۱۰ بار تمرین با هوش مصنوعی (رفع اشکال گرامر، تصحیح متن و تمرین مکالمه)",
                "فقط یک بار پرداخت می‌کنید — بدون اشتراک ماهانه تا پایان امتحانات تیر ۱۴۰۶",
            ],
            "note_fa": "یک بار پرداخت می‌کنید و تا پایان امتحانات تیر ۱۴۰۶، کل کتاب زبان دهم کامل براتون باز می‌مونه.",
            "note_en": "One-time academic-year package for Grade 10 valid through Tir 1406",
        },
        {
            "code": "hs_grade11_1405",
            "product_family": PricingProductFamily.HIGH_SCHOOL,
            "name_fa": "بسته کامل زبان یازدهم (Vision 2)",
            "name_en": "Grade 11 Full Package (Vision 2)",
            "duration_days": 210,
            "fixed_expires_at": tir_1406_end,
            "price_toman": Decimal("249000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_HS_11],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": 10,
            "badge_fa": "یک‌بار پرداخت تا تیر ۱۴۰۶",
            "sort_order": 50,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "هر ۳ درس کتاب Vision 2 کامل باز می‌شه (هر درس شامل ۷ بخش: شروع درس، واژگان، مکالمه، خواندن، گرامر، شنیداری و نگارش)",
                "آموزش ساده و قدم‌به‌قدم گرامر، متن‌های درس، مکالمه و نگارش کتاب",
                "تمرین‌های صوتی و تلفظ برای آمادگی کامل امتحانات کلاسی و نوبت اول و دوم",
                "روزی ۱۰ بار تمرین با هوش مصنوعی (رفع اشکال گرامر، تصحیح متن و تمرین مکالمه)",
                "فقط یک بار پرداخت می‌کنید — بدون اشتراک ماهانه تا پایان امتحانات تیر ۱۴۰۶",
            ],
            "note_fa": "یک بار پرداخت می‌کنید و تا پایان امتحانات تیر ۱۴۰۶، کل کتاب زبان یازدهم کامل براتون باز می‌مونه.",
            "note_en": "One-time academic-year package for Grade 11 valid through Tir 1406",
        },
        {
            "code": "hs_grade12_1405",
            "product_family": PricingProductFamily.HIGH_SCHOOL,
            "name_fa": "بسته کامل زبان دوازدهم + تمرین تا ۲۰",
            "name_en": "Grade 12 Final Exam Package + Tamrin20",
            "duration_days": 210,
            "fixed_expires_at": tir_1406_end,
            "price_toman": Decimal("490000"),
            "promo_price_toman": Decimal("390000"),
            "promo_ends_at": bahman_1405_end,
            "entitlement_scopes": [SCOPE_HS_12, SCOPE_TAMRIN20_12],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": 10,
            "badge_fa": "پرفروش‌ترین • پیش‌فروش تا پایان بهمن",
            "sort_order": 60,
            "is_active": True,
            "is_featured": True,
            "features_fa": [
                "۹۸۰ سوال استاندارد امتحان نهایی «تمرین تا ۲۰» در ۵ مهارت (شنیداری، واژگان، گرامر، درک مطلب و نگارش)",
                "تصحیح فوری، پاسخ تشریحی کامل فارسی، نکات امتحانی و کارنامه نقاط ضعف شما",
                "هر ۳ درس کتاب Vision 3 کامل باز می‌شه (هر ۷ بخش درس از واژگان و گرامر تا نگارش)",
                "روزی ۱۰ بار تمرین با هوش مصنوعی برای تصحیح رایتینگ و رفع اشکال گرامر",
                "فقط یک بار پرداخت می‌کنید — معتبر تا پایان امتحانات خرداد و شهریور ۱۴۰۶",
            ],
            "note_fa": "قیمت پیش‌فروش ۳۹۰ هزار تومان تا پایان بهمن (قیمت اصلی ۴۹۰ هزار تومان) — یک بار پرداخت می‌کنید و تا پایان تیر ۱۴۰۶ خیالتون از امتحان نهایی راحته.",
            "note_en": "Flagship Grade 12 & Tamrin20 one-time package valid through Tir 1406",
        },
        # --- Motor 3: IELTS Pro Subscriptions + Mock Packs ---
        {
            "code": "ielts_pro_1m",
            "product_family": PricingProductFamily.IELTS,
            "name_fa": "اشتراک کامل آیلتس (IELTS Pro) — ۱ ماهه",
            "name_en": "IELTS Pro — 1 Month",
            "duration_days": 30,
            "fixed_expires_at": None,
            "price_toman": Decimal("390000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_IELTS_PRO],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": IELTS_PRO_AI_DAILY_LIMIT,
            "badge_fa": "جمع‌بندی فشرده",
            "sort_order": 70,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "تمام کارگاه‌ها و کلینیک‌های رفع اشکال آیلتس (تله‌های شنیداری، ریدینگ، رایتینگ و اسپیکینگ)",
                "آزمون آزمایشی کامپیوتری کامل شبیه آزمون اصلی (CD-IELTS) با کارنامه هر ۴ مهارت",
                "روزی ۴۰ بار تصحیح و نمره‌دهی رایتینگ (Task 1 و Task 2) و اسپیکینگ با هوش مصنوعی",
                "گزارش دقیق بر اساس ۴ معیار اصلی نمره‌دهی آیلتس و تخمین نمره (Band Score)",
            ],
            "note_fa": "اگر تا آزمون اصلی آیلتس حدود یک ماه وقت دارید و می‌خواهید هر روز فشرده تمرین کنید و نمره بگیرید.",
            "note_en": "30-day intensive IELTS Pro subscription with 40 daily AI evaluations",
        },
        {
            "code": "ielts_pro_3m",
            "product_family": PricingProductFamily.IELTS,
            "name_fa": "اشتراک کامل آیلتس (IELTS Pro) — ۳ ماهه",
            "name_en": "IELTS Pro — 3 Months",
            "duration_days": 90,
            "fixed_expires_at": None,
            "price_toman": Decimal("990000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_IELTS_PRO],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": IELTS_PRO_AI_DAILY_LIMIT,
            "badge_fa": "پیشنهاد داوطلبان • ۱۵٪ ارزان‌تر",
            "sort_order": 80,
            "is_active": True,
            "is_featured": True,
            "features_fa": [
                "۹۰ روز دسترسی کامل به همه کارگاه‌ها، کلینیک‌های رفع اشکال و تمرین‌های ۴ مهارت آیلتس",
                "دسترسی کامل به آزمون آزمایشی کامپیوتری (CD-IELTS) همراه با تاریخچه و نمودار پیشرفت",
                "روزی ۴۰ بار تصحیح و نمره‌دهی رایتینگ و اسپیکینگ با هوش مصنوعی",
                "نمایش اشتباه‌های پرتکرار شما برای جلوگیری از تکرارشون در روز آزمون",
                "۱۵٪ ارزان‌تر از خرید ماهانه (ماهی ۳۳۰ هزار تومان) — بدون تمدید خودکار",
            ],
            "note_fa": "دوره استاندارد ۳ ماهه برای تمرین منظم و بالا بردن ۱ تا ۱.۵ نمره آیلتس.",
            "note_en": "90-day IELTS Pro subscription (15% savings)",
        },
        {
            "code": "ielts_mock_3",
            "product_family": PricingProductFamily.IELTS_PACK,
            "name_fa": "بسته ۳ آزمون آزمایشی (ماک) آیلتس",
            "name_en": "IELTS 3-Mock Credit Pack",
            "duration_days": 180,
            "fixed_expires_at": None,
            "price_toman": Decimal("390000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [],
            "credit_type": CreditType.IELTS_MOCK,
            "credits_granted": 3,
            "ai_daily_limit": 0,
            "badge_fa": "بدون نیاز به اشتراک",
            "sort_order": 90,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "۳ بار شرکت در آزمون آزمایشی کامل ۴ مهارته شبیه آزمون کامپیوتری اصلی (CD-IELTS)",
                "کارنامه کامل با تخمین نمره (Band Score) و تحلیل عملکرد در هر ۴ مهارت",
                "۶ ماه فرصت استفاده دارید — هر وقت آماده بودید آزمون بدید، بدون اشتراک ماهانه",
            ],
            "note_fa": "اگر اشتراک ماهانه نمی‌خواهید و فقط می‌خواهید قبل از آزمون اصلی ۳ بار خودتون رو در محیط واقعی بسنجید (هر آزمون ۱۳۰ هزار تومان).",
            "note_en": "3 full IELTS computer-delivered mocks valid for 180 days",
        },
        {
            "code": "ielts_mock_6",
            "product_family": PricingProductFamily.IELTS_PACK,
            "name_fa": "بسته ۶ آزمون آزمایشی (ماک) آیلتس",
            "name_en": "IELTS 6-Mock Credit Pack",
            "duration_days": 365,
            "fixed_expires_at": None,
            "price_toman": Decimal("690000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [],
            "credit_type": CreditType.IELTS_MOCK,
            "credits_granted": 6,
            "ai_daily_limit": 0,
            "badge_fa": "۲۳٪ ارزان‌تر",
            "sort_order": 100,
            "is_active": True,
            "is_featured": True,
            "features_fa": [
                "۶ بار شرکت در آزمون آزمایشی کامل ۴ مهارته شبیه آزمون کامپیوتری اصلی (CD-IELTS)",
                "کارنامه تحلیلی دقیق و تخمین نمره برای هر ۶ آزمون تا روند پیشرفتتون رو ببینید",
                "یک سال کامل فرصت استفاده دارید — بدون نیاز به خرید اشتراک ماهانه",
            ],
            "note_fa": "مناسب داوطلبانی که می‌خواهند با تمرین چندباره، استرس روز آزمون رو کامل از بین ببرند (هر آزمون فقط ۱۱۵ هزار تومان).",
            "note_en": "6 full IELTS mocks valid for 365 days (23% per-mock savings)",
        },
        # --- Price Anchor: All-Access VIP Bundle ---
        {
            "code": "all_access_3m",
            "product_family": PricingProductFamily.ALL_ACCESS,
            "name_fa": "بسته جامع VIP (همه بخش‌های سایت با هم) — ۳ ماهه",
            "name_en": "All-Access VIP Bundle — 3 Months",
            "duration_days": 90,
            "fixed_expires_at": None,
            "price_toman": Decimal("1390000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_ALL_ACCESS],
            "credit_type": CreditType.IELTS_MOCK,
            "credits_granted": 2,
            "ai_daily_limit": IELTS_PRO_AI_DAILY_LIMIT,
            "badge_fa": "همه‌چیز باز می‌شود",
            "sort_order": 110,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "کل اشتراک زبان عمومی (سطوح A1 تا C2، داستان‌ها، بازی‌ها و دوره‌های ویدیویی)",
                "کل اشتراک کامل آیلتس (IELTS Pro) + ۲ آزمون آزمایشی کامل هدیه",
                "هر ۳ پایه زبان دبیرستان (دهم، یازدهم و دوازدهم) + کل ۹۸۰ سوال تمرین تا ۲۰",
                "جعبه لایتنر نامحدود + روزی ۴۰ بار تمرین با هوش مصنوعی در تمام بخش‌ها",
            ],
            "note_fa": "با یک خرید، تمام بخش‌های ایندورا به مدت ۹۰ روز کامل براتون باز می‌شه — عالی برای خانواده‌ها یا کسانی که چند هدف هم‌زمان دارند.",
            "note_en": "Unified 90-day VIP access to every Endoora product",
        },
        # --- Motor 4 / Phase 5: Teacher Pro & Institute SaaS Plans ---
        {
            "code": "teacher_pro_1m",
            "product_family": PricingProductFamily.TEACHER_SAAS,
            "name_fa": "پنل مدرس حرفه‌ای (Teacher Pro) — ماهانه",
            "name_en": "Teacher Pro SaaS — Monthly",
            "duration_days": 30,
            "fixed_expires_at": None,
            "price_toman": Decimal("290000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_TEACHER_PRO],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": 20,
            "badge_fa": "محبوب مدرسان فعال",
            "sort_order": 120,
            "is_active": True,
            "is_featured": True,
            "features_fa": [
                "مدیریت تا ۳۰ شاگرد فعال هم‌زمان در کلاس‌های خصوصی و گروهی (در نسخه رایگان تا ۵ شاگرد)",
                "ساخت و انتشار نامحدود آزمون آنلاین ضدتقلب با بانک سوال (در نسخه رایگان تا ۲ آزمون فعال)",
                "صدور خودکار گزارش ماهانه پیشرفت دانش‌آموزان قابل ارسال برای والدین و مدیر مدرسه",
                "لینک دعوت اختصاصی با کارمزد فقط ۳٪ برای شاگردهای شخصی شما + تصحیح هوشمند تکالیف",
            ],
            "note_fa": "مناسب اساتید و دبیرانی که بیش از ۵ شاگرد فعال دارند و می‌خواهند کلاس و آزمون‌هاشون رو یکجا و حرفه‌ای مدیریت کنند.",
            "note_en": "Monthly Teacher Pro SaaS plan up to 30 active students and unlimited online exams",
        },
        {
            "code": "institute_pro_1m",
            "product_family": PricingProductFamily.TEACHER_SAAS,
            "name_fa": "پنل آموزشگاه و مدرسه (Institute Pro) — ماهانه",
            "name_en": "Institute Pro SaaS — Monthly",
            "duration_days": 30,
            "fixed_expires_at": None,
            "price_toman": Decimal("990000"),
            "promo_price_toman": None,
            "promo_ends_at": None,
            "entitlement_scopes": [SCOPE_INSTITUTE_PRO, SCOPE_TEACHER_PRO],
            "credit_type": "",
            "credits_granted": 0,
            "ai_daily_limit": 40,
            "badge_fa": "ظرفیت نامحدود سازمانی",
            "sort_order": 130,
            "is_active": True,
            "is_featured": False,
            "features_fa": [
                "ظرفیت کاملاً نامحدود شاگرد فعال در همه کلاس‌ها و پایه‌های تحصیلی",
                "ساخت و برگزاری نامحدود آزمون آنلاین ضدتقلب با کارنامه تحلیلی گروهی کلاس",
                "گزارش ماهانه اختصاصی پیشرفت دانش‌آموزان برای ارسال به والدین و مدیریت مدرسه",
                "امکان خرید کدهای لایسنس گروهی «زبان دبیرستان و تمرین تا ۲۰» با ۴۰ تا ۵۰ درصد تخفیف سازمانی",
            ],
            "note_fa": "مناسب مدارس غیرانتفاعی، دبیرستان‌ها و آموزشگاه‌های زبان که بیش از ۳۰ دانش‌آموز فعال دارند.",
            "note_en": "Monthly Institute Pro SaaS plan with unlimited students, exams, and school reporting",
        },
    ]

    legacy_copy_markers = (
        "خودخوان Plus",
        "پاس کامل",
        "پاس نهایی",
        "اشتراک تخصصی IELTS Pro",
        "پکیج ۳ آزمون",
        "پکیج ۶ آزمون",
        "همه‌چیز با هم",
    )

    for plan_data in catalog_defaults:
        code = plan_data["code"]
        obj, created = PlatformPricingPlan.objects.get_or_create(
            code=code,
            defaults=plan_data,
        )
        if not created:
            update_fields: list[str] = []
            # Backfill newly added metadata columns on existing rows without overwriting admin price edits
            if not obj.entitlement_scopes and plan_data["entitlement_scopes"]:
                obj.product_family = plan_data["product_family"]
                obj.entitlement_scopes = plan_data["entitlement_scopes"]
                obj.fixed_expires_at = plan_data["fixed_expires_at"]
                obj.credit_type = plan_data["credit_type"]
                obj.credits_granted = plan_data["credits_granted"]
                obj.ai_daily_limit = plan_data["ai_daily_limit"]
                obj.sort_order = plan_data["sort_order"]
                update_fields.extend([
                    "product_family",
                    "entitlement_scopes",
                    "fixed_expires_at",
                    "credit_type",
                    "credits_granted",
                    "ai_daily_limit",
                    "sort_order",
                ])
            # Upgrade legacy seeded Persian copy to plain, consistent v2 copy (never overwrites prices)
            if any(marker in (obj.name_fa or "") for marker in legacy_copy_markers):
                obj.name_fa = plan_data["name_fa"]
                obj.name_en = plan_data["name_en"]
                obj.badge_fa = plan_data["badge_fa"]
                obj.note_fa = plan_data["note_fa"]
                obj.note_en = plan_data["note_en"]
                obj.features_fa = plan_data["features_fa"]
                update_fields.extend([
                    "name_fa",
                    "name_en",
                    "badge_fa",
                    "note_fa",
                    "note_en",
                    "features_fa",
                ])
            if update_fields:
                update_fields.append("updated_at")
                obj.save(update_fields=update_fields)

    return list(PlatformPricingPlan.objects.filter(is_active=True).order_by("sort_order", "price_toman"))


def update_pricing_plan(
    admin_user: User,
    plan_id: str,
    data: dict,
):
    from marketplace.models import PlatformPricingPlan

    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("فقط مدیران سیستم مجاز به تغییر پلن‌های قیمت‌گذاری هستند.")

    try:
        plan = PlatformPricingPlan.objects.get(id=plan_id)
    except PlatformPricingPlan.DoesNotExist:
        raise ValidationError("پلن قیمت‌گذاری یافت نشد.")

    if "price_toman" in data:
        plan.price_toman = Decimal(str(data["price_toman"]))
    if "promo_price_toman" in data:
        val = data["promo_price_toman"]
        plan.promo_price_toman = Decimal(str(val)) if val not in (None, "") else None
    if "promo_ends_at" in data:
        plan.promo_ends_at = data["promo_ends_at"] or None
    if "fixed_expires_at" in data:
        plan.fixed_expires_at = data["fixed_expires_at"] or None
    if "is_active" in data:
        plan.is_active = bool(data["is_active"])
    if "is_featured" in data:
        plan.is_featured = bool(data["is_featured"])
    if "name_fa" in data:
        plan.name_fa = str(data["name_fa"])
    if "name_en" in data:
        plan.name_en = str(data["name_en"])
    if "duration_days" in data:
        plan.duration_days = int(data["duration_days"])
    if "badge_fa" in data:
        plan.badge_fa = str(data["badge_fa"])
    if "ai_daily_limit" in data:
        plan.ai_daily_limit = int(data["ai_daily_limit"])

    plan.save()
    return plan

# ---------------------------------------------------------------------------
# Day 42: Payment Gateway Integration, User Wallet, & Escrow Services (MKT-008)
# ---------------------------------------------------------------------------

import re
import uuid
from django.conf import settings
from marketplace.models import (
    UserWallet,
    WalletTransactionType,
    WalletTransaction,
    PaymentGatewayProvider,
    PaymentTransactionStatus,
    PaymentOrderType,
    PaymentTransaction,
    EscrowStatus,
    BookingEscrow,
    TeacherPayoutStatus,
    TeacherPayoutRequest,
)
from marketplace.zarinpal import ZarinPalGateway, PaymentGatewayError, PaymentVerificationError, toman_to_rial, rial_to_toman


def get_or_create_wallet(user: User) -> UserWallet:
    """Retrieve or initialize a user's ledger wallet."""
    if not user.is_authenticated:
        raise PermissionDenied("کاربر وارد سیستم نشده است.")
    wallet, _ = UserWallet.objects.get_or_create(user=user)
    return wallet


def deposit_to_wallet(
    user: User,
    amount_toman: Decimal | int | float,
    reference_id: str = "",
    description: str = "",
) -> WalletTransaction:
    """Safely deposit funds to a user's wallet with an atomic transaction log."""
    amount = Decimal(str(amount_toman))
    if amount <= 0:
        raise ValidationError("مبلغ واریزی باید بزرگتر از صفر باشد.")

    with transaction.atomic():
        wallet = UserWallet.objects.select_for_update().get_or_create(user=user)[0]
        wallet.balance_toman += amount
        wallet.save(update_fields=["balance_toman", "updated_at"])

        tracking = f"TX-DEP-{uuid.uuid4().hex[:10].upper()}"
        tx = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=WalletTransactionType.DEPOSIT,
            amount_toman=amount,
            balance_after_toman=wallet.balance_toman,
            tracking_code=tracking,
            reference_id=reference_id,
            description=description or "شارژ کیف پول",
        )
        return tx


def pay_from_wallet(
    user: User,
    amount_toman: Decimal | int | float,
    transaction_type: str = WalletTransactionType.BOOKING_PAYMENT,
    reference_id: str = "",
    description: str = "",
) -> WalletTransaction:
    """Deduct funds from user wallet if available balance suffices."""
    amount = Decimal(str(amount_toman))
    if amount <= 0:
        raise ValidationError("مبلغ کسر از کیف پول باید بزرگتر از صفر باشد.")

    with transaction.atomic():
        wallet = UserWallet.objects.select_for_update().get_or_create(user=user)[0]
        if not wallet.has_sufficient_balance(amount):
            raise ValidationError(
                f"موجودی قابل استفاده کیف پول ({wallet.available_balance_toman:,} تومان) برای این پرداخت ({amount:,} تومان) کافی نیست."
            )

        wallet.balance_toman -= amount
        wallet.save(update_fields=["balance_toman", "updated_at"])

        tracking = f"TX-PAY-{uuid.uuid4().hex[:10].upper()}"
        tx = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=transaction_type,
            amount_toman=amount,
            balance_after_toman=wallet.balance_toman,
            tracking_code=tracking,
            reference_id=reference_id,
            description=description or "پرداخت از کیف پول",
        )
        return tx


def refund_to_wallet(
    user: User,
    amount_toman: Decimal | int | float,
    reference_id: str = "",
    description: str = "",
) -> WalletTransaction:
    """Refund funds back into user's wallet with ledger entry."""
    amount = Decimal(str(amount_toman))
    if amount <= 0:
        raise ValidationError("مبلغ استرداد باید بزرگتر از صفر باشد.")

    with transaction.atomic():
        wallet = UserWallet.objects.select_for_update().get_or_create(user=user)[0]
        wallet.balance_toman += amount
        wallet.save(update_fields=["balance_toman", "updated_at"])

        tracking = f"TX-REF-{uuid.uuid4().hex[:10].upper()}"
        tx = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=WalletTransactionType.REFUND,
            amount_toman=amount,
            balance_after_toman=wallet.balance_toman,
            tracking_code=tracking,
            reference_id=reference_id,
            description=description or "استرداد وجه به کیف پول",
        )
        return tx


def create_booking_escrow(
    booking: SessionBooking,
    commission_rate: Optional[Decimal] = None,
    product_type: str = "session_1on1",
) -> BookingEscrow:
    """
    Create or return an active escrow hold for a paid booking session.
    Locks commission rate dynamically using Endoora's commission engine:
      1. 0% first-session waiver per unique (teacher, learner) pair (atomic anti-abuse lock)
      2. Teacher custom override
      3. Product-type CommissionRule
      4. General CommissionRule
      5. PlatformCommissionConfig default (5%)
    """
    existing = BookingEscrow.objects.filter(booking=booking).first()
    if existing:
        return existing

    total_amount = Decimal(str(booking.rate_toman))

    if commission_rate is not None:
        from ledger.payouts import build_split_payment_metadata
        rate = Decimal(str(commission_rate))
        commission = (total_amount * rate).quantize(Decimal("1"))
        if commission > total_amount:
            commission = total_amount
        teacher_net = total_amount - commission
        source = "explicit_override"
        rule_snapshot_id = None
        is_waiver = False
        split_meta = build_split_payment_metadata(
            teacher=booking.teacher,
            gross_amount_toman=total_amount,
            commission_toman=commission,
            teacher_net_toman=teacher_net,
        )
    else:
        from ledger.payouts import resolve_commission_for_booking
        resolved = resolve_commission_for_booking(
            teacher=booking.teacher,
            learner=booking.learner,
            product_type=product_type,
            gross_amount_toman=total_amount,
            at_time=timezone.now(),
            claim_first_session_waiver=True,
            booking=booking,
        )
        rate = resolved["rate_decimal"]
        commission = resolved["commission_toman"]
        teacher_net = resolved["teacher_net_toman"]
        source = resolved["commission_source"]
        rule_snapshot_id = resolved["rule_snapshot_id"]
        is_waiver = resolved["is_first_session_waiver"]
        split_meta = resolved["split_payment_metadata"]

    escrow = BookingEscrow.objects.create(
        booking=booking,
        total_amount_toman=total_amount,
        platform_commission_rate=rate,
        platform_commission_toman=commission,
        teacher_net_toman=teacher_net,
        commission_source=source,
        commission_rule_id_snapshot=rule_snapshot_id,
        is_first_session_waiver=is_waiver,
        split_payment_metadata=split_meta,
        status=EscrowStatus.HELD,
    )
    return escrow


def release_booking_escrow(booking: SessionBooking, notes: str = "") -> BookingEscrow:
    """Release held escrow funds to the teacher's wallet upon verified completion."""
    with transaction.atomic():
        escrow = BookingEscrow.objects.select_for_update().filter(booking=booking).first()
        if not escrow:
            raise ValidationError("حساب امانی برای این جلسه یافت نشد.")
        if escrow.status != EscrowStatus.HELD:
            return escrow

        # Credit teacher's wallet with net earnings
        teacher_wallet = UserWallet.objects.select_for_update().get_or_create(user=booking.teacher)[0]
        teacher_wallet.balance_toman += escrow.teacher_net_toman
        teacher_wallet.save(update_fields=["balance_toman", "updated_at"])

        WalletTransaction.objects.create(
            wallet=teacher_wallet,
            transaction_type=WalletTransactionType.ESCROW_RELEASE,
            amount_toman=escrow.teacher_net_toman,
            balance_after_toman=teacher_wallet.balance_toman,
            tracking_code=f"TX-ESC-{uuid.uuid4().hex[:10].upper()}",
            reference_id=str(booking.id),
            description=f"تسویه حق‌التدریس جلسه {booking.target_skill} (کد رزرو {booking.id})",
        )

        escrow.status = EscrowStatus.RELEASED_TO_TEACHER
        escrow.settled_at = timezone.now()
        escrow.settlement_notes = notes or "تسویه موفق با مدرس پس از پایان جلسه"
        escrow.save()
        return escrow


def refund_booking_escrow(
    booking: SessionBooking,
    refund_percentage: int = 100,
    reason: str = "",
) -> BookingEscrow:
    """Refund held escrow funds to the learner (full or prorated) on cancellation/dispute."""
    with transaction.atomic():
        escrow = BookingEscrow.objects.select_for_update().filter(booking=booking).first()
        if not escrow:
            raise ValidationError("حساب امانی برای این جلسه یافت نشد.")
        if escrow.status in [EscrowStatus.REFUNDED_TO_LEARNER, EscrowStatus.PARTIALLY_SETTLED]:
            return escrow

        total = escrow.total_amount_toman
        refund_amount = (total * Decimal(str(refund_percentage)) / Decimal("100")).quantize(Decimal("1"))
        teacher_amount = total - refund_amount

        if refund_percentage == 100:
            escrow.status = EscrowStatus.REFUNDED_TO_LEARNER
            escrow.refund_amount_toman = refund_amount
            if refund_amount > 0:
                refund_to_wallet(
                    user=booking.learner,
                    amount_toman=refund_amount,
                    reference_id=str(booking.id),
                    description=f"استرداد ۱۰۰٪ هزینه رزرو جلسه {booking.id} ({reason})",
                )
        else:
            escrow.status = EscrowStatus.PARTIALLY_SETTLED
            escrow.refund_amount_toman = refund_amount
            if refund_amount > 0:
                refund_to_wallet(
                    user=booking.learner,
                    amount_toman=refund_amount,
                    reference_id=str(booking.id),
                    description=f"استرداد {refund_percentage}٪ هزینه رزرو جلسه با رأی داوری",
                )
            if teacher_amount > 0:
                teacher_commission = (teacher_amount * escrow.platform_commission_rate).quantize(Decimal("1"))
                teacher_net = teacher_amount - teacher_commission
                teacher_wallet = UserWallet.objects.select_for_update().get_or_create(user=booking.teacher)[0]
                teacher_wallet.balance_toman += teacher_net
                teacher_wallet.save(update_fields=["balance_toman", "updated_at"])

                WalletTransaction.objects.create(
                    wallet=teacher_wallet,
                    transaction_type=WalletTransactionType.ESCROW_RELEASE,
                    amount_toman=teacher_net,
                    balance_after_toman=teacher_wallet.balance_toman,
                    tracking_code=f"TX-ESC-{uuid.uuid4().hex[:10].upper()}",
                    reference_id=str(booking.id),
                    description=f"تسویه سهم داوری از جلسه ({100 - refund_percentage}٪)",
                )

        escrow.settled_at = timezone.now()
        escrow.settlement_notes = reason
        escrow.save()
        return escrow


PLAN_ORDER_TYPES = (
    PaymentOrderType.SUBSCRIPTION_PLAN,
    PaymentOrderType.PRODUCT_PASS,
    PaymentOrderType.CREDIT_PACK,
)


def _resolve_active_plan(order_id: str):
    from marketplace.models import PlatformPricingPlan
    try:
        uuid.UUID(str(order_id))
        return PlatformPricingPlan.objects.get(id=order_id, is_active=True)
    except (ValueError, TypeError, PlatformPricingPlan.DoesNotExist):
        try:
            return PlatformPricingPlan.objects.get(code=order_id, is_active=True)
        except PlatformPricingPlan.DoesNotExist:
            raise ValidationError("پلن یا محصول انتخابی معتبر نیست.")


def initiate_checkout(
    user: User,
    order_type: str,
    order_id: Optional[str] = None,
    amount_toman: Optional[Decimal | int | float] = None,
    gateway_provider: str = PaymentGatewayProvider.ZARINPAL,
    callback_url: str = "",
    idempotency_key: Optional[str] = None,
    voucher_code: str = "",
) -> dict:
    args = dict(
        user=user,
        order_type=order_type,
        order_id=order_id,
        amount_toman=amount_toman,
        gateway_provider=gateway_provider,
        callback_url=callback_url,
        idempotency_key=idempotency_key,
        voucher_code=voucher_code,
    )
    if order_type not in PLAN_ORDER_TYPES:
        if order_type == PaymentOrderType.WALLET_TOPUP and gateway_provider == PaymentGatewayProvider.WALLET:
            raise ValidationError("Wallet top-ups require an external payment.")
        if not user.is_authenticated:
            raise PermissionDenied("Sign in to begin checkout.")
        # Serialize retries for this payer, including a lost response after a wallet debit.
        from marketplace.subscriptions import lock_account
        from marketplace.zarinpal import ZARINPAL_STARTPAY_URL, is_sandbox_mode_permitted
        with transaction.atomic():
            lock_account(user.pk)
            old = (PaymentTransaction.objects.filter(user=user, idempotency_key=idempotency_key).first()
                   if idempotency_key else None)
            # A reload generates a fresh browser key. Keep the original pending
            # authority instead of starting a second payment for the same slot.
            if not old and order_type == PaymentOrderType.BOOKING_SESSION and order_id:
                old = PaymentTransaction.objects.filter(
                    booking_id=order_id, user=user, order_type=order_type,
                    status=PaymentTransactionStatus.PENDING,
                ).order_by("-created_at").first()
            if not old or old.status != PaymentTransactionStatus.PAID:
                if order_type == PaymentOrderType.BOOKING_SESSION and not getattr(settings, "ENDOORA_BOOKING_SALES_OPEN", True):
                    raise ValidationError("پرداخت جلسات فعلاً فعال نیست.")
                if order_type == PaymentOrderType.WALLET_TOPUP and not getattr(settings, "ENDOORA_WALLET_TOPUPS_OPEN", True):
                    raise ValidationError("شارژ کیف پول فعلاً فعال نیست.")
            if not old:
                return _initiate_checkout_once(**args)
            if (old.order_type != order_type or old.gateway_provider != gateway_provider
                    or str(old.booking_id or "") != str(order_id or "")
                    or (amount_toman not in (None, 0) and old.amount_toman != Decimal(str(amount_toman)))):
                raise IdempotencyConflictError("Checkout details changed. Start a new order.")
            via_wallet = old.gateway_provider == PaymentGatewayProvider.WALLET
            if old.status not in (PaymentTransactionStatus.PAID, PaymentTransactionStatus.PENDING):
                raise ValidationError("This order is closed. Start a new order.")
            if old.status == PaymentTransactionStatus.PENDING and old.order_type == PaymentOrderType.BOOKING_SESSION:
                _lock_payable_booking(old)
            url = ""
            if not via_wallet:
                if not old.authority or old.is_sandbox != is_sandbox_mode_permitted():
                    raise ValidationError("This payment cannot be resumed.")
                if old.is_sandbox or old.status == PaymentTransactionStatus.PAID:
                    url = f"/checkout/callback?Authority={old.authority}&Status=OK"
                    if old.is_sandbox:
                        url += "&sandbox=true"
                else:
                    url = ZARINPAL_STARTPAY_URL.format(authority=old.authority)
            return {"transaction_id": str(old.pk), "order_type": old.order_type,
                    "authority": old.authority or "", "payment_url": url,
                    "amount_toman": int(old.amount_toman), "amount_rial": int(old.amount_rial),
                    "status": old.status, "is_sandbox": old.is_sandbox,
                    "paid_via_wallet": via_wallet, "tracking_code": old.ref_id or ""}
    if not user.is_authenticated:
        raise PermissionDenied("Sign in to purchase a subscription.")
    if not getattr(settings, "ENDOORA_SUBSCRIPTION_SALES_OPEN", True):
        raise ValidationError("فروش اشتراک و محصولات آموزشی فعلاً بسته است.")
    if gateway_provider == PaymentGatewayProvider.SANDBOX and not settings.ZARINPAL_SANDBOX:
        raise ValidationError("پرداخت آزمایشی در این محیط غیرفعال است.")
    from marketplace.subscriptions import lock_account
    from marketplace.zarinpal import ZARINPAL_STARTPAY_URL
    with transaction.atomic():
        lock_account(user.pk)
        if idempotency_key:
            old = PaymentTransaction.objects.filter(idempotency_key=idempotency_key).first()
            if old:
                plan_matches = str(old.plan_id) == str(order_id) or (
                    old.plan is not None and old.plan.code == str(order_id)
                )
                if (old.user_id != user.pk or not plan_matches or
                        old.gateway_provider != gateway_provider or old.order_type != order_type or
                        old.is_sandbox != settings.ZARINPAL_SANDBOX or
                        old.status not in [PaymentTransactionStatus.PAID, PaymentTransactionStatus.PENDING]):
                    raise ValidationError("Checkout key is already in use. Start a fresh order.")
                via_wallet = old.gateway_provider == PaymentGatewayProvider.WALLET
                url = ""
                if not via_wallet:
                    if old.is_sandbox or old.status == PaymentTransactionStatus.PAID:
                        url = f"/checkout/callback?Authority={old.authority}&Status=OK"
                    else:
                        url = ZARINPAL_STARTPAY_URL.format(authority=old.authority)
                return {"transaction_id":str(old.pk),"order_type":order_type,"status":old.status,
                        "amount_toman":int(old.amount_toman),"amount_rial":int(old.amount_rial),
                        "paid_via_wallet":via_wallet,"authority":old.authority,"payment_url":url,
                        "tracking_code":old.ref_id,"is_sandbox":old.is_sandbox}
        if not idempotency_key:
            args["idempotency_key"] = f"subscription-{uuid.uuid4().hex}"
        return _initiate_checkout_once(**args)


def _initiate_checkout_once(
    user: User,
    order_type: str,
    order_id: Optional[str] = None,
    amount_toman: Optional[Decimal | int | float] = None,
    gateway_provider: str = PaymentGatewayProvider.ZARINPAL,
    callback_url: str = "",
    idempotency_key: Optional[str] = None,
    voucher_code: str = "",
) -> dict:
    """
    Initialize checkout payment process via ZarinPal, Sandbox, or Internal Wallet.
    """
    from marketplace.subscriptions import grant_purchase
    from marketplace.entitlements import (
        grant_entitlements_for_payment,
        validate_voucher_for_checkout,
    )

    if not user.is_authenticated:
        raise PermissionDenied("کاربر وارد سیستم نشده است.")

    if gateway_provider == PaymentGatewayProvider.SANDBOX and not settings.ZARINPAL_SANDBOX:
        raise ValidationError('پرداخت آزمایشی در این محیط غیرفعال است.')

    booking = None
    plan = None
    session_package = None
    human_review_order = None
    public_class_enrollment = None
    voucher = None
    original_amount = Decimal("0")
    discount_amount = Decimal("0")
    amount = Decimal("0")
    description = ""

    if order_type == PaymentOrderType.BOOKING_SESSION:
        if not order_id:
            raise ValidationError("شناسه جلسه برای پرداخت الزامی است.")
        try:
            booking = SessionBooking.objects.select_for_update().get(id=order_id)
        except SessionBooking.DoesNotExist:
            raise ValidationError("جلسه مورد نظر یافت نشد.")
        if booking.learner_id != user.id:
            raise PermissionDenied("فقط رزروکننده جلسه می‌تواند هزینه آن را پرداخت کند.")
        if booking.is_paid:
            raise ValidationError("هزینه این جلسه قبلاً پرداخت شده است.")
        if booking.status not in (BookingStatus.CONFIRMED, BookingStatus.PENDING_PAYMENT):
            raise ValidationError("پرداخت برای این جلسه امکان‌پذیر نیست.")
        if amount_toman not in (None, 0) and Decimal(str(amount_toman)) != booking.rate_toman:
            raise ValidationError("The session price has changed. Reload the booking.")
        original_amount = booking.rate_toman
        amount = booking.rate_toman
        description = f"رزرو جلسه آموزشی ایندورا: {booking.get_target_skill_display()} با استاد {booking.teacher.get_full_name() or booking.teacher.email}"

    elif order_type == PaymentOrderType.SESSION_PACKAGE:
        from marketplace.models import SessionPackageStatus
        if not order_id:
            raise ValidationError("شناسه بسته جلسات برای پرداخت الزامی است.")
        try:
            session_package = LearnerSessionPackage.objects.select_for_update().select_related("teacher").get(id=order_id)
        except LearnerSessionPackage.DoesNotExist:
            raise ValidationError("بسته جلسات مورد نظر یافت نشد.")
        if session_package.learner_id != user.id:
            raise PermissionDenied("فقط خریدار بسته می‌تواند هزینه آن را پرداخت کند.")
        if session_package.status != SessionPackageStatus.PENDING_PAYMENT:
            raise ValidationError("این بسته جلسات در وضعیت قابل پرداخت نیست.")
        expected_amount = session_package.total_price_toman
        if expected_amount <= 0:
            raise ValidationError("مبلغ بسته جلسات معتبر نیست.")
        if amount_toman not in (None, 0) and Decimal(str(amount_toman)) != expected_amount:
            raise ValidationError("مبلغ بسته جلسات تغییر کرده است. لطفاً صفحه را تازه کنید.")
        original_amount = expected_amount
        amount = expected_amount
        t_name = (session_package.teacher.get_full_name() or session_package.teacher.email) if session_package.teacher else "مدرس"
        description = f"خرید بسته {session_package.total_sessions} جلسه‌ای با استاد {t_name}"

    elif order_type == PaymentOrderType.IELTS_HUMAN_REVIEW:
        from marketplace.models import HumanReviewStatus, IeltsHumanReviewOrder
        if not order_id:
            raise ValidationError("شناسه سفارش تصحیح انسانی الزامی است.")
        try:
            human_review_order = IeltsHumanReviewOrder.objects.select_for_update().get(id=order_id)
        except IeltsHumanReviewOrder.DoesNotExist:
            raise ValidationError("سفارش تصحیح انسانی یافت نشد.")
        if human_review_order.learner_id != user.id:
            raise PermissionDenied("فقط ثبت‌کننده سفارش می‌تواند هزینه آن را پرداخت کند.")
        if human_review_order.status != HumanReviewStatus.PENDING_PAYMENT:
            raise ValidationError("این سفارش تصحیح انسانی قبلاً پرداخت شده یا لغو شده است.")
        expected_amount = human_review_order.price_toman
        if amount_toman not in (None, 0) and Decimal(str(amount_toman)) != expected_amount:
            raise ValidationError("مبلغ سفارش تصحیح انسانی معتبر نیست.")
        original_amount = expected_amount
        amount = expected_amount
        description = f"تصحیح انسانی {human_review_order.get_skill_display()} در ایندورا"

    elif order_type == PaymentOrderType.PUBLIC_CLASS_ENROLLMENT:
        from teachers.models import PublicClassEnrollment, PublicEnrollmentStatus
        if not order_id:
            raise ValidationError("شناسه ثبت‌نام دوره الزامی است.")
        try:
            public_class_enrollment = (
                PublicClassEnrollment.objects.select_for_update()
                .select_related("teacher_class", "teacher_class__teacher")
                .get(id=order_id)
            )
        except PublicClassEnrollment.DoesNotExist:
            raise ValidationError("سفارش ثبت‌نام دوره یافت نشد.")
        if public_class_enrollment.learner_id != user.id:
            raise PermissionDenied("فقط متقاضی ثبت‌نام می‌تواند شهریه دوره را پرداخت کند.")
        if public_class_enrollment.status != PublicEnrollmentStatus.PENDING_PAYMENT:
            raise ValidationError("این ثبت‌نام در وضعیت در انتظار پرداخت قرار ندارد.")
        expected_amount = Decimal(str(public_class_enrollment.price_toman))
        if expected_amount <= 0:
            raise ValidationError("مبلغ شهریه دوره برای درگاه پرداخت معتبر نیست.")
        if amount_toman not in (None, 0) and Decimal(str(amount_toman)) != expected_amount:
            raise ValidationError("شهریه دوره تغییر کرده است. لطفاً صفحه را تازه کنید.")
        original_amount = expected_amount
        amount = expected_amount
        description = f"ثبت‌نام دوره آنلاین «{public_class_enrollment.teacher_class.title}» در ایندورا"

    elif order_type in PLAN_ORDER_TYPES:
        if not order_id:
            raise ValidationError("شناسه پلن یا محصول الزامی است.")
        plan = _resolve_active_plan(order_id)
        original_amount = plan.effective_price_toman
        expected_amount = original_amount

        if voucher_code and voucher_code.strip():
            v_res = validate_voucher_for_checkout(
                user=user,
                code=voucher_code,
                plan=plan,
                base_amount_toman=original_amount,
            )
            voucher = v_res["voucher"]
            discount_amount = Decimal(str(v_res["discount_toman"]))
            expected_amount = Decimal(str(v_res["final_amount_toman"]))

        if amount_toman not in (None, 0) and Decimal(str(amount_toman)) != expected_amount:
            raise ValidationError("The subscription price has changed. Reload the plan.")
        amount = expected_amount
        description = f"خرید {plan.name_fa} در ایندورا"

    elif order_type == PaymentOrderType.WALLET_TOPUP:
        if not amount_toman or Decimal(str(amount_toman)) < 10000:
            raise ValidationError("حداقل مبلغ شارژ کیف پول ۱۰,۰۰۰ تومان است.")
        original_amount = Decimal(str(amount_toman))
        amount = original_amount
        description = f"شارژ حساب کیف پول کاربر {user.email} در ایندورا"
    else:
        raise ValidationError("نوع سفارش نامعتبر است.")

    idem_key = idempotency_key or f"checkout-{uuid.uuid4().hex}"
    calculated_checkout_hash = compute_payload_hash({
        "order_type": str(order_type),
        "order_id": str(order_id or ""),
        "gateway_provider": str(gateway_provider),
        "amount_toman": str(amount),
        "voucher_code": (voucher_code or "").strip().upper(),
    })

    # Wallet 1-Click Pay
    if gateway_provider == PaymentGatewayProvider.WALLET:
        with transaction.atomic():
            wallet_tx = pay_from_wallet(
                user=user,
                amount_toman=amount,
                transaction_type=WalletTransactionType.BOOKING_PAYMENT if order_type == PaymentOrderType.BOOKING_SESSION else WalletTransactionType.SUBSCRIPTION_PAYMENT,
                reference_id=str(order_id or ""),
                description=description,
            )

            tx = PaymentTransaction.objects.create(
                user=user,
                order_type=order_type,
                booking=booking,
                plan=plan,
                session_package=session_package,
                human_review_order=human_review_order,
                public_class_enrollment=public_class_enrollment,
                subscription_days=plan.duration_days if plan else None,
                gateway_provider=PaymentGatewayProvider.WALLET,
                amount_toman=amount,
                original_amount_toman=original_amount,
                discount_toman=discount_amount,
                voucher=voucher,
                amount_rial=toman_to_rial(amount),
                status=PaymentTransactionStatus.PAID,
                ref_id=wallet_tx.tracking_code,
                idempotency_key=idem_key,
                payload_hash=calculated_checkout_hash,
                description=description,
                is_sandbox=settings.ZARINPAL_SANDBOX if plan else False,
                verified_at=timezone.now(),
            )

            if plan and order_type == PaymentOrderType.SUBSCRIPTION_PLAN:
                grant_purchase(tx)
            if plan and order_type in PLAN_ORDER_TYPES:
                grant_entitlements_for_payment(tx)

            # Apply order fulfillment
            if order_type == PaymentOrderType.BOOKING_SESSION and booking:
                booking.is_paid = True
                if booking.status == BookingStatus.PENDING_PAYMENT:
                    booking.status = BookingStatus.CONFIRMED
                booking.save(update_fields=["is_paid", "status", "updated_at"])
                create_booking_escrow(booking)
            elif order_type == PaymentOrderType.SESSION_PACKAGE and session_package:
                from marketplace.phase4_services import activate_session_package_for_payment
                activate_session_package_for_payment(session_package, tx)
            elif order_type == PaymentOrderType.IELTS_HUMAN_REVIEW and human_review_order:
                from marketplace.phase4_services import activate_human_review_for_payment
                activate_human_review_for_payment(human_review_order, tx)
            elif order_type == PaymentOrderType.PUBLIC_CLASS_ENROLLMENT and public_class_enrollment:
                from teachers.public_classes_service import activate_public_class_enrollment_for_payment
                activate_public_class_enrollment_for_payment(public_class_enrollment, tx)
            elif order_type == PaymentOrderType.SUBSCRIPTION_PLAN and plan:
                fulfill_subscription_payment(user=user, plan=plan, tx=tx)

            return {
                "transaction_id": str(tx.id),
                "order_type": order_type,
                "amount_toman": int(amount),
                "original_amount_toman": int(original_amount),
                "discount_toman": int(discount_amount),
                "amount_rial": toman_to_rial(amount),
                "status": tx.status,
                "paid_via_wallet": True,
                "tracking_code": wallet_tx.tracking_code,
                "payment_url": "",
            }

    # Gateway Payment (ZarinPal or Sandbox)
    from marketplace.zarinpal import is_sandbox_mode_permitted
    if gateway_provider == PaymentGatewayProvider.SANDBOX and not is_sandbox_mode_permitted():
        raise ValidationError("انتخاب درگاه آزمایشی در محیط عملیاتی مجاز نیست.")

    is_sandbox = (gateway_provider == PaymentGatewayProvider.SANDBOX) and is_sandbox_mode_permitted()
    if gateway_provider == PaymentGatewayProvider.ZARINPAL and is_sandbox_mode_permitted():
        is_sandbox = True
    client = ZarinPalGateway(is_sandbox=is_sandbox)
    amount_rial = toman_to_rial(amount)
    cb_url = callback_url or "/checkout/callback"

    gateway_res = client.request_payment(
        amount_rial=amount_rial,
        description=description,
        callback_url=cb_url,
        metadata={"email": user.email, "mobile": getattr(user, "mobile", "")},
    )

    authority = gateway_res["authority"]
    payment_url = gateway_res["payment_url"]

    tx = PaymentTransaction.objects.create(
        user=user,
        order_type=order_type,
        booking=booking,
        plan=plan,
        session_package=session_package,
        human_review_order=human_review_order,
        public_class_enrollment=public_class_enrollment,
        subscription_days=plan.duration_days if plan else None,
        gateway_provider=gateway_provider,
        amount_toman=amount,
        original_amount_toman=original_amount,
        discount_toman=discount_amount,
        voucher=voucher,
        amount_rial=amount_rial,
        authority=authority,
        status=PaymentTransactionStatus.PENDING,
        idempotency_key=idem_key,
        payload_hash=calculated_checkout_hash,
        description=description,
        gateway_callback_url=cb_url,
        is_sandbox=is_sandbox,
    )

    return {
        "transaction_id": str(tx.id),
        "authority": authority,
        "payment_url": payment_url,
        "amount_toman": int(amount),
        "original_amount_toman": int(original_amount),
        "discount_toman": int(discount_amount),
        "amount_rial": amount_rial,
        "status": tx.status,
        "is_sandbox": is_sandbox,
        "paid_via_wallet": False,
    }


def fulfill_subscription_payment(user: User, plan, tx: PaymentTransaction):
    """
    Fulfill subscription plan payment:
    1. Idempotency guard: If tx already fulfilled a subscription, return without re-extending.
    2. If user has active subscription (expires_at > now), extend from current expires_at.
    3. If expired or new, start from now.
    4. Link subscription to payment transaction.
    """
    from marketplace.models import UserSubscription, SubscriptionStatus

    with transaction.atomic():
        tx.refresh_from_db()
        if tx.subscription_id:
            return tx.subscription

        duration_days = getattr(plan, "duration_days", 30) or 30
        now = timezone.now()

        latest_sub = (
            UserSubscription.objects.select_for_update()
            .filter(user=user, status=SubscriptionStatus.ACTIVE)
            .order_by("-expires_at")
            .first()
        )

        if latest_sub and latest_sub.expires_at > now:
            new_expires_at = latest_sub.expires_at + timedelta(days=duration_days)
            latest_sub.expires_at = new_expires_at
            latest_sub.save(update_fields=["expires_at", "updated_at"])
            sub = latest_sub
        else:
            sub = UserSubscription.objects.create(
                user=user,
                plan=plan,
                tier=getattr(plan, "code", "premium"),
                status=SubscriptionStatus.ACTIVE,
                starts_at=now,
                expires_at=now + timedelta(days=duration_days),
            )

        tx.subscription = sub
        tx.save(update_fields=["subscription", "updated_at"])
        return sub


def _lock_payable_booking(payment: PaymentTransaction) -> SessionBooking:
    booking = SessionBooking.objects.select_for_update().filter(
        pk=payment.booking_id, learner_id=payment.user_id, is_paid=False,
        status__in=[BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED],
        rate_toman=payment.amount_toman,
    ).first()
    if not booking:
        logger.warning("Booking payment needs reconciliation, transaction=%s", payment.pk)
        raise ValidationError("وضعیت رزرو تغییر کرده است. پیش از پرداخت مجدد با پشتیبانی تماس بگیرید.")
    return booking


def verify_checkout_payment(authority: str, status_param: str = "OK") -> dict:
    """
    Verify payment authority against ZarinPal/Sandbox gateway and trigger order fulfillment.
    """
    if not authority:
        raise ValidationError("شناسه پرداخت Authority الزامی است.")

    with transaction.atomic():
        try:
            tx = PaymentTransaction.objects.select_for_update().get(authority=authority)
        except PaymentTransaction.DoesNotExist:
            raise ValidationError("تراکنش مربوط به این شناسه پرداخت یافت نشد.")

        if tx.status == PaymentTransactionStatus.REFUNDED:
            raise ValidationError("This payment has already been refunded.")

        # Idempotent response if already verified
        if tx.status == PaymentTransactionStatus.PAID:
            public_class_id = None
            public_class_title = None
            classroom_url = None
            if tx.public_class_enrollment_id and tx.public_class_enrollment:
                cls = tx.public_class_enrollment.teacher_class
                public_class_id = str(cls.id)
                public_class_title = cls.title
                classroom_url = cls.effective_meeting_url
            return {
                "transaction_id": str(tx.id),
                "status": tx.status,
                "ref_id": tx.ref_id,
                "card_pan": tx.card_pan,
                "amount_toman": int(tx.amount_toman),
                "order_type": tx.order_type,
                "booking_id": str(tx.booking_id) if tx.booking_id else None,
                "public_class_id": public_class_id,
                "public_class_title": public_class_title,
                "classroom_url": classroom_url,
                "already_verified": True,
            }

        # Guard against sandbox callbacks in production
        from marketplace.zarinpal import is_sandbox_mode_permitted
        if tx.is_sandbox and not is_sandbox_mode_permitted():
            tx.status = PaymentTransactionStatus.FAILED
            tx.save(update_fields=["status", "updated_at"])
            raise PaymentVerificationError("اعتبارسنجی تراکنش‌های آزمایشی در محیط عملیاتی غیرمجاز است.")

        # Check if user cancelled in gateway
        if status_param.upper() != "OK":
            tx.status = PaymentTransactionStatus.FAILED
            tx.save(update_fields=["status", "updated_at"])
            return {
                "transaction_id": str(tx.id),
                "status": tx.status,
                "error": "پرداخت توسط کاربر لغو شد یا انجام نشد.",
                "amount_toman": int(tx.amount_toman),
                "order_type": tx.order_type,
                "booking_id": str(tx.booking_id) if tx.booking_id else None,
            }

        if tx.is_sandbox and not settings.ZARINPAL_SANDBOX:
            raise ValidationError('تأیید تراکنش آزمایشی در محیط واقعی مجاز نیست.')
        if tx.status != PaymentTransactionStatus.PENDING:
            raise ValidationError("This payment is closed. Check the receipt before retrying.")
        booking = _lock_payable_booking(tx) if tx.order_type == PaymentOrderType.BOOKING_SESSION else None
        client = ZarinPalGateway(is_sandbox=tx.is_sandbox)
        verify_res = client.verify_payment(
            amount_rial=tx.amount_rial,
            authority=authority,
        )

        ref_id = verify_res.get("ref_id", "")
        card_pan = verify_res.get("card_pan", "")

        tx.status = PaymentTransactionStatus.PAID
        tx.ref_id = ref_id
        tx.card_pan = card_pan
        tx.verified_at = timezone.now()
        tx.save(update_fields=["status", "ref_id", "card_pan", "verified_at", "updated_at"])

        if tx.order_type == PaymentOrderType.SUBSCRIPTION_PLAN:
            from marketplace.subscriptions import grant_purchase
            grant_purchase(tx)
        if tx.order_type in PLAN_ORDER_TYPES and tx.plan:
            from marketplace.entitlements import grant_entitlements_for_payment
            grant_entitlements_for_payment(tx)

        # Fulfillment
        if booking is not None:
            booking.is_paid = True
            if booking.status == BookingStatus.PENDING_PAYMENT:
                booking.status = BookingStatus.CONFIRMED
            booking.save(update_fields=["is_paid", "status", "updated_at"])
            create_booking_escrow(booking)

        elif tx.order_type == PaymentOrderType.WALLET_TOPUP:
            if tx.is_sandbox:
                logger.warning("Sandbox payment topup: synthetic payments cannot credit real wallet balance.")
            else:
                deposit_to_wallet(
                    user=tx.user,
                    amount_toman=tx.amount_toman,
                    reference_id=ref_id,
                    description=f"شارژ آنلاین حساب کاربری با تراکنش شماره {ref_id}",
                )
        elif tx.order_type == PaymentOrderType.SESSION_PACKAGE and tx.session_package:
            from marketplace.phase4_services import activate_session_package_for_payment
            activate_session_package_for_payment(tx.session_package, tx)
        elif tx.order_type == PaymentOrderType.IELTS_HUMAN_REVIEW and tx.human_review_order:
            from marketplace.phase4_services import activate_human_review_for_payment
            activate_human_review_for_payment(tx.human_review_order, tx)
        elif tx.order_type == PaymentOrderType.PUBLIC_CLASS_ENROLLMENT and tx.public_class_enrollment:
            from teachers.public_classes_service import activate_public_class_enrollment_for_payment
            activate_public_class_enrollment_for_payment(tx.public_class_enrollment, tx)
        elif tx.order_type == PaymentOrderType.SUBSCRIPTION_PLAN and tx.plan:
            fulfill_subscription_payment(user=tx.user, plan=tx.plan, tx=tx)

        public_class_id = None
        public_class_title = None
        classroom_url = None
        if tx.public_class_enrollment_id and tx.public_class_enrollment:
            cls = tx.public_class_enrollment.teacher_class
            public_class_id = str(cls.id)
            public_class_title = cls.title
            classroom_url = cls.effective_meeting_url

        return {
            "transaction_id": str(tx.id),
            "status": tx.status,
            "ref_id": ref_id,
            "card_pan": card_pan,
            "amount_toman": int(tx.amount_toman),
            "order_type": tx.order_type,
            "booking_id": str(tx.booking_id) if tx.booking_id else None,
            "public_class_id": public_class_id,
            "public_class_title": public_class_title,
            "classroom_url": classroom_url,
            "already_verified": False,
        }


def get_teacher_earnings_summary(teacher: User) -> dict:
    """
    Calculate comprehensive earnings summary for a teacher including wallet balance,
    held escrow, settled sessions, and payout pipeline.
    """
    if teacher.role != User.Role.TEACHER:
        raise PermissionDenied("فقط مدرسان می‌توانند گزارش درآمدهای تدریس را مشاهده کنند.")

    wallet = get_or_create_wallet(teacher)

    # Escrow totals
    held_escrows = BookingEscrow.objects.filter(
        booking__teacher=teacher,
        status=EscrowStatus.HELD,
    )
    held_toman = sum((e.teacher_net_toman for e in held_escrows), Decimal("0"))

    settled_escrows = BookingEscrow.objects.filter(
        booking__teacher=teacher,
        status__in=[EscrowStatus.RELEASED_TO_TEACHER, EscrowStatus.PARTIALLY_SETTLED],
    )
    settled_gross_toman = sum((e.total_amount_toman for e in settled_escrows), Decimal("0"))
    settled_net_toman = sum((e.teacher_net_toman for e in settled_escrows), Decimal("0"))
    platform_fee_toman = sum((e.platform_commission_toman for e in settled_escrows), Decimal("0"))

    # Payout requests
    payout_qs = TeacherPayoutRequest.objects.filter(teacher=teacher)
    paid_payouts_toman = sum(
        (p.amount_toman for p in payout_qs.filter(status=TeacherPayoutStatus.PAID)),
        Decimal("0"),
    )
    pending_payouts_toman = sum(
        (p.amount_toman for p in payout_qs.filter(status__in=[TeacherPayoutStatus.PENDING, TeacherPayoutStatus.APPROVED])),
        Decimal("0"),
    )

    completed_session_count = SessionBooking.objects.filter(
        teacher=teacher,
        status=BookingStatus.COMPLETED,
    ).count()

    return {
        "wallet_balance_toman": int(wallet.balance_toman),
        "available_to_withdraw_toman": int(wallet.available_balance_toman),
        "held_in_escrow_toman": int(held_toman),
        "settled_net_toman": int(settled_net_toman),
        "settled_gross_toman": int(settled_gross_toman),
        "platform_fee_toman": int(platform_fee_toman),
        "paid_payouts_toman": int(paid_payouts_toman),
        "pending_payouts_toman": int(pending_payouts_toman),
        "completed_session_count": completed_session_count,
    }


def request_teacher_payout(
    teacher: User,
    amount_toman: Decimal | int | float,
    bank_shaba_number: str,
    account_holder_name: str = "",
    bank_name: str = "",
) -> TeacherPayoutRequest:
    """Submit a payout request to bank account with Sheba validation and atomic balance hold."""
    if teacher.role != User.Role.TEACHER:
        raise PermissionDenied("فقط مدرسان مجاز به ثبت درخواست تسویه مالی هستند.")

    amount = Decimal(str(amount_toman))
    if amount < 50000:
        raise ValidationError("حداقل مبلغ قابل تسویه ۵۰,۰۰۰ تومان است.")

    # Clean and validate Iranian Sheba
    shaba_clean = bank_shaba_number.strip().upper().replace(" ", "")
    if not re.match(r"^IR\d{24}$", shaba_clean):
        raise ValidationError("شماره شبا بانکی نامعتبر است. فرمت صحیح: IR به همراه ۲۴ رقم بدون فاصله.")

    with transaction.atomic():
        wallet = UserWallet.objects.select_for_update().get_or_create(user=teacher)[0]
        if not wallet.has_sufficient_balance(amount):
            raise ValidationError(
                f"موجودی قابل برداشت کیف پول ({wallet.available_balance_toman:,} تومان) کمتر از مبلغ درخواستی ({amount:,} تومان) است."
            )

        # Deduct from wallet immediately to prevent double spending
        wallet.balance_toman -= amount
        wallet.save(update_fields=["balance_toman", "updated_at"])

        tx = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type=WalletTransactionType.PAYOUT,
            amount_toman=amount,
            balance_after_toman=wallet.balance_toman,
            tracking_code=f"TX-OUT-{uuid.uuid4().hex[:10].upper()}",
            description=f"درخواست تسویه بانکی به شماره شبا {shaba_clean}",
        )

        payout = TeacherPayoutRequest.objects.create(
            teacher=teacher,
            amount_toman=amount,
            bank_shaba_number=shaba_clean,
            account_holder_name=account_holder_name.strip() or teacher.get_full_name() or teacher.email,
            bank_name=bank_name.strip(),
            status=TeacherPayoutStatus.PENDING,
            admin_notes=f"تراکنش کسر از کیف پول: {tx.tracking_code}",
        )
        return payout


def process_teacher_payout_request(
    admin_user: User,
    payout_id: str,
    action: str,
    admin_notes: str = "",
    rejection_reason: str = "",
    bank_transfer_reference: str = "",
) -> TeacherPayoutRequest:
    """Process or reject teacher payout request by financial administrator with two-person dual control."""
    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("فقط مدیران و کارشناسان مالی مجاز به بررسی درخواست‌های تسویه هستند.")

    with transaction.atomic():
        try:
            payout = TeacherPayoutRequest.objects.select_for_update().get(id=payout_id)
        except TeacherPayoutRequest.DoesNotExist:
            raise ValidationError("درخواست تسویه یافت نشد.")

        # Guard: block self-approval by teachers who also hold administrative roles
        if payout.teacher_id and payout.teacher_id == admin_user.id:
            raise PermissionDenied("مدرس نمی‌تواند درخواست تسویه حساب متعلق به خود را بررسی، تایید یا پرداخت کند.")

        if payout.status in [TeacherPayoutStatus.PAID, TeacherPayoutStatus.REJECTED]:
            raise ValidationError("این درخواست قبلاً نهایی شده و قابل تغییر نیست.")

        from ledger.models import PayoutAuditLog, PayoutAuditAction

        action_clean = action.strip().lower()
        if action_clean == "approve":
            if payout.status != TeacherPayoutStatus.PENDING:
                raise ValidationError("تنها درخواست‌های در انتظار بررسی مجاز به تایید هستند.")
            payout.status = TeacherPayoutStatus.APPROVED
            payout.approved_by = admin_user
            payout.approved_at = timezone.now()
            if admin_notes:
                payout.admin_notes = f"{payout.admin_notes}\n[تایید اولیه توسط {admin_user.email}]: {admin_notes}".strip()
            payout.save(update_fields=["status", "approved_by", "approved_at", "admin_notes", "updated_at"])
            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.APPROVED,
                notes=admin_notes or "تایید مرحله اول کنترل داخلی انجام شد.",
            )
        elif action_clean == "pay":
            if payout.status != TeacherPayoutStatus.APPROVED:
                raise ValidationError("درخواست تسویه ابتدا باید به تایید اولیه برسد و در وضعیت تأیید شده (Approved) باشد.")

            # Dual-control segregation of duties: approver cannot mark disbursed
            approver_id = payout.approved_by_id
            if not approver_id:
                approver_audit = PayoutAuditLog.objects.filter(
                    payout_request=payout,
                    action=PayoutAuditAction.APPROVED,
                ).first()
                if approver_audit:
                    approver_id = approver_audit.performed_by_id

            if approver_id and approver_id == admin_user.id:
                raise PermissionDenied("مدیر تاییدکننده پرداخت نمی‌تواند به عنوان تسویه‌کننده حواله عمل کند (اصل تفکیک وظایف و کنترل دونفره).")

            payout.status = TeacherPayoutStatus.PAID
            payout.processed_by = admin_user
            payout.processed_at = timezone.now()
            ref_info = f"کد پیگیری پایا: {bank_transfer_reference.strip()}" if bank_transfer_reference else ""
            full_note = f"{ref_info} | {admin_notes.strip()}".strip(" |")
            if full_note:
                payout.admin_notes = f"{payout.admin_notes}\n[تسویه توسط {admin_user.email}]: {full_note}".strip()
            payout.save(update_fields=["status", "processed_by", "processed_at", "admin_notes", "updated_at"])
            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.PAID,
                bank_transfer_reference=bank_transfer_reference.strip(),
                notes=admin_notes or "تسویه نهایی و واریز حواله انجام شد.",
            )
        elif action_clean == "reject":
            if not rejection_reason or len(rejection_reason.strip()) < 5:
                raise ValidationError("ثبت علت رد درخواست تسویه الزامی است.")
            payout.status = TeacherPayoutStatus.REJECTED
            payout.rejection_reason = rejection_reason.strip()
            payout.processed_by = admin_user
            payout.processed_at = timezone.now()

            # Refund held amount back to teacher's wallet
            refund_to_wallet(
                user=payout.teacher,
                amount_toman=payout.amount_toman,
                reference_id=str(payout.id),
                description=f"استرداد مبلغ تسویه رد شده: {rejection_reason}",
            )
            payout.save(update_fields=["status", "rejection_reason", "processed_by", "processed_at", "updated_at"])
            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.REJECTED,
                notes=rejection_reason.strip(),
            )
        else:
            raise ValidationError("عملیات نامعتبر است (گزینه‌ها: approve, pay, reject).")

        return payout
