from __future__ import annotations

import secrets
from decimal import Decimal
from typing import Any, Optional

from django.db import transaction
from django.db.models import Avg, Count, Q
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from teachers.models import (
    ClassStatus,
    LinkStatus,
    PublicCategory,
    PublicClassEnrollment,
    PublicClassFormat,
    PublicClassWaitlist,
    PublicEnrollmentStatus,
    PublicReviewStatus,
    TeacherClass,
    TeacherLearnerLink,
)


CEFR_HIERARCHY: dict[str, int] = {
    "A1": 1,
    "A2": 2,
    "B1": 3,
    "B2": 4,
    "C1": 5,
    "C2": 6,
}

# Contractual fields that lock once at least 1 learner has enrolled in a public course
CONTRACTUAL_PUBLIC_FIELDS = {
    "price_toman",
    "total_sessions",
    "level",
    "public_format",
    "schedule_days",
    "schedule_time_start",
    "schedule_time_end",
    "start_date",
    "start_date_label",
    "public_category",
    "require_placement",
}

# Public-facing fields whose edits trigger admin re-review before the first student enrolls
REVIEW_TRIGGER_PUBLIC_FIELDS = CONTRACTUAL_PUBLIC_FIELDS | {
    "title",
    "description",
    "prerequisite_note",
    "default_duration",
    "max_capacity",
    "age_group",
}


def get_learner_placement_level(user) -> Optional[str]:
    """Returns the authenticated learner's latest evaluated CEFR placement level from PlacementResult."""
    if not user or not getattr(user, "is_authenticated", False):
        return None
    try:
        from placement.models import PlacementResult
        latest = (
            PlacementResult.objects.filter(user=user)
            .order_by("-created_at")
            .values_list("cefr_level", flat=True)
            .first()
        )
        if latest:
            return str(latest).upper().strip()
    except Exception:
        pass
    return None


def check_placement_requirement(teacher_class: TeacherClass, user) -> dict[str, Any]:
    """Server-authoritative check of the course's placement test gate."""
    required = (teacher_class.level or "B1").upper().strip()
    if not teacher_class.require_placement:
        return {
            "allowed": True,
            "required": False,
            "required_level": required,
            "current_level": get_learner_placement_level(user),
            "reason": None,
        }

    current = get_learner_placement_level(user)
    if not current:
        return {
            "allowed": False,
            "required": True,
            "required_level": required,
            "current_level": None,
            "reason": "unplaced",
        }

    user_rank = CEFR_HIERARCHY.get(current, 1)
    req_rank = CEFR_HIERARCHY.get(required, 1)
    if user_rank < req_rank:
        return {
            "allowed": False,
            "required": True,
            "required_level": required,
            "current_level": current,
            "reason": "level_too_low",
        }

    return {
        "allowed": True,
        "required": True,
        "required_level": required,
        "current_level": current,
        "reason": None,
    }


def get_teacher_commission_percent(teacher) -> int:
    """Reads teacher's approved commission percentage (defaults to 5%)."""
    try:
        app = teacher.onboarding_application
        rate = int(getattr(app, "commission_rate_percent", 5))
        return max(0, min(100, rate))
    except Exception:
        return 5


def build_teacher_card_info(teacher, rating_map: Optional[dict] = None) -> dict[str, Any]:
    """Builds public card metadata for the teacher from TeacherProfile, User, and TeacherReview."""
    profile = getattr(teacher, "teacher_profile", None)
    full_name = ""
    if profile and getattr(profile, "public_name", "").strip():
        full_name = profile.public_name.strip()
    elif teacher.get_full_name().strip():
        full_name = teacher.get_full_name().strip()
    else:
        full_name = teacher.email.split("@")[0]

    display_name_fa = full_name if full_name.startswith(("استاد ", "دکتر ")) else f"استاد {full_name}"
    headline = ""
    experience_years = 0
    if profile:
        headline = (getattr(profile, "headline", "") or "").strip()
        if not headline and getattr(profile, "bio", "").strip():
            headline = profile.bio.strip()[:120]
        experience_years = int(getattr(profile, "experience_years", 0) or 0)

    if not headline:
        headline = "مدرس تأییدشدهٔ زبان انگلیسی در ایندورا"

    rating = None
    reviews_count = 0
    if rating_map is not None and teacher.id in rating_map:
        rating, reviews_count = rating_map[teacher.id]
    else:
        try:
            from marketplace.models import ReviewStatus, TeacherReview
            agg = TeacherReview.objects.filter(
                teacher=teacher,
                status=ReviewStatus.PUBLISHED,
            ).aggregate(avg_rating=Avg("rating"), count=Count("id"))
            if agg["count"]:
                rating = round(float(agg["avg_rating"]), 1)
                reviews_count = int(agg["count"])
        except Exception:
            pass

    return {
        "id": str(teacher.id),
        "name_fa": display_name_fa,
        "name_en": full_name,
        "title_fa": headline,
        "rating": rating,
        "reviews_count": reviews_count,
        "verified": bool(getattr(teacher, "is_teacher_verified", False)),
        "experience_years": experience_years,
    }


def _batch_teacher_ratings(teacher_ids: list) -> dict:
    if not teacher_ids:
        return {}
    try:
        from marketplace.models import ReviewStatus, TeacherReview
        rows = (
            TeacherReview.objects.filter(
                teacher_id__in=teacher_ids,
                status=ReviewStatus.PUBLISHED,
            )
            .values("teacher_id")
            .annotate(avg_rating=Avg("rating"), count=Count("id"))
        )
        return {
            r["teacher_id"]: (round(float(r["avg_rating"]), 1), int(r["count"]))
            for r in rows
            if r["count"]
        }
    except Exception:
        return {}


def serialize_public_class_card(
    cls: TeacherClass,
    *,
    user=None,
    rating_map: Optional[dict] = None,
    enrolled_class_ids: Optional[set] = None,
    waitlisted_class_ids: Optional[set] = None,
    learner_placement_level: Optional[str] = None,
) -> dict[str, Any]:
    enrolled_count = cls.active_enrolled_count
    max_cap = max(1, int(cls.max_capacity or 1))
    remaining = max(0, max_cap - enrolled_count)
    is_full = remaining <= 0

    is_enrolled = False
    is_waitlisted = False
    if user and getattr(user, "is_authenticated", False):
        if enrolled_class_ids is not None:
            is_enrolled = cls.id in enrolled_class_ids
        else:
            is_enrolled = cls.enrollments.filter(learner=user, status=LinkStatus.ACTIVE).exists()
        if waitlisted_class_ids is not None:
            is_waitlisted = cls.id in waitlisted_class_ids
        else:
            is_waitlisted = cls.waitlist_entries.filter(learner=user).exists()

    # Placement check using precomputed level if supplied
    required = (cls.level or "B1").upper().strip()
    if not cls.require_placement:
        placement_check = {
            "allowed": True,
            "required": False,
            "required_level": required,
            "current_level": learner_placement_level,
            "reason": None,
        }
    elif not user or not getattr(user, "is_authenticated", False):
        placement_check = {
            "allowed": False,
            "required": True,
            "required_level": required,
            "current_level": None,
            "reason": "unauthenticated",
        }
    elif not learner_placement_level:
        placement_check = {
            "allowed": False,
            "required": True,
            "required_level": required,
            "current_level": None,
            "reason": "unplaced",
        }
    elif CEFR_HIERARCHY.get(learner_placement_level, 1) < CEFR_HIERARCHY.get(required, 1):
        placement_check = {
            "allowed": False,
            "required": True,
            "required_level": required,
            "current_level": learner_placement_level,
            "reason": "level_too_low",
        }
    else:
        placement_check = {
            "allowed": True,
            "required": True,
            "required_level": required,
            "current_level": learner_placement_level,
            "reason": None,
        }

    schedule_time = f"{cls.schedule_time_start or '18:00'} تا {cls.schedule_time_end or '19:30'}"
    waitlist_count = cls.waitlist_entries.count()

    return {
        "id": str(cls.id),
        "code": cls.code,
        "title_fa": cls.title,
        "description_fa": cls.description or f"دوره تخصصی {cls.subject} در سطح {cls.level}",
        "subject": cls.subject,
        "category": cls.public_category,
        "category_label_fa": cls.get_public_category_display(),
        "level_required": required,
        "level_badge_fa": cls.effective_level_badge_fa,
        "require_placement": bool(cls.require_placement),
        "prerequisite_note_fa": cls.prerequisite_note or "",
        "age_group": cls.age_group,
        "coursebook": cls.coursebook or "",
        "objectives": cls.objectives or [],
        "format": cls.public_format,
        "format_label_fa": cls.effective_format_label_fa,
        "teacher": build_teacher_card_info(cls.teacher, rating_map=rating_map),
        "schedule_days": cls.effective_schedule_days,
        "schedule_time": schedule_time,
        "schedule_time_start": cls.schedule_time_start or "18:00",
        "schedule_time_end": cls.schedule_time_end or "19:30",
        "start_date": cls.start_date.isoformat() if cls.start_date else None,
        "start_date_fa": cls.effective_start_date_fa,
        "total_sessions": int(cls.total_sessions or 10),
        "session_duration_minutes": int(cls.default_duration or 60),
        "max_capacity": max_cap,
        "enrolled_count": enrolled_count,
        "remaining_seats": remaining,
        "is_full": is_full,
        "waitlist_count": waitlist_count,
        "price_toman": int(cls.price_toman or 0),
        "classroom_provider": cls.classroom_provider,
        "classroom_url": cls.effective_meeting_url,
        "public_status": cls.public_status,
        "public_status_display": cls.get_public_status_display(),
        "is_enrolled_by_me": is_enrolled,
        "is_waitlisted_by_me": is_waitlisted,
        "placement_check": placement_check,
        "created_at": cls.created_at.isoformat(),
    }


def list_public_catalog_classes(
    *,
    user=None,
    category: Optional[str] = None,
    class_format: Optional[str] = None,
    search_query: Optional[str] = None,
) -> dict[str, Any]:
    """Returns all approved & published public classes from verified teachers for /classes."""
    qs = (
        TeacherClass.objects.filter(
            is_public=True,
            public_status=PublicReviewStatus.PUBLISHED,
            status=ClassStatus.ACTIVE,
            teacher__is_teacher_verified=True,
            teacher__is_active=True,
        )
        .select_related("teacher", "teacher__teacher_profile")
        .prefetch_related("enrollments", "waitlist_entries")
        .order_by("-public_reviewed_at", "-created_at")
    )

    if category and category != "all":
        qs = qs.filter(public_category=category)
    if class_format and class_format != "all":
        qs = qs.filter(public_format=class_format)
    if search_query and search_query.strip():
        q = search_query.strip()
        qs = qs.filter(
            Q(title__icontains=q)
            | Q(description__icontains=q)
            | Q(subject__icontains=q)
            | Q(teacher__first_name__icontains=q)
            | Q(teacher__last_name__icontains=q)
            | Q(teacher__teacher_profile__public_name__icontains=q)
        )

    classes = list(qs)
    rating_map = _batch_teacher_ratings([c.teacher_id for c in classes])

    enrolled_ids: set = set()
    waitlisted_ids: set = set()
    learner_level: Optional[str] = None

    if user and getattr(user, "is_authenticated", False):
        learner_level = get_learner_placement_level(user)
        class_ids = [c.id for c in classes]
        if class_ids:
            enrolled_ids = set(
                TeacherLearnerLink.objects.filter(
                    learner=user,
                    teacher_class_id__in=class_ids,
                    status=LinkStatus.ACTIVE,
                ).values_list("teacher_class_id", flat=True)
            )
            waitlisted_ids = set(
                PublicClassWaitlist.objects.filter(
                    learner=user,
                    teacher_class_id__in=class_ids,
                ).values_list("teacher_class_id", flat=True)
            )

    items = [
        serialize_public_class_card(
            cls,
            user=user,
            rating_map=rating_map,
            enrolled_class_ids=enrolled_ids,
            waitlisted_class_ids=waitlisted_ids,
            learner_placement_level=learner_level,
        )
        for cls in classes
    ]

    return {
        "courses": items,
        "total": len(items),
        "learner_placement_level": learner_level,
        "authenticated": bool(user and getattr(user, "is_authenticated", False)),
    }


def list_my_enrolled_public_classes(learner) -> list[dict[str, Any]]:
    """Returns learner's actively enrolled public classes for the banner on /classes."""
    if not learner or not getattr(learner, "is_authenticated", False):
        return []

    links = (
        TeacherLearnerLink.objects.filter(
            learner=learner,
            status=LinkStatus.ACTIVE,
            teacher_class__is_public=True,
            teacher_class__status=ClassStatus.ACTIVE,
        )
        .select_related("teacher_class", "teacher_class__teacher", "teacher_class__teacher__teacher_profile")
        .order_by("-created_at")
    )

    results = []
    for link in links:
        cls = link.teacher_class
        t_info = build_teacher_card_info(cls.teacher)
        days = cls.effective_schedule_days
        time_str = f"{cls.schedule_time_start or '18:00'} تا {cls.schedule_time_end or '19:30'}"
        results.append({
            "enrollment_id": str(link.id),
            "class_id": str(cls.id),
            "class_code": cls.code,
            "title_fa": cls.title,
            "teacher_name_fa": t_info["name_fa"],
            "schedule_days": days,
            "schedule_time": time_str,
            "start_date_fa": cls.effective_start_date_fa,
            "classroom_url": cls.effective_meeting_url,
            "enrolled_at": (link.consent_given_at or link.created_at).isoformat(),
        })
    return results


def _activate_enrollment_link(
    teacher_class: TeacherClass,
    learner,
    enrollment: PublicClassEnrollment,
    ref_id: str = "",
) -> TeacherLearnerLink:
    """Creates or reactivates TeacherLearnerLink and marks PublicClassEnrollment as ENROLLED."""
    now = timezone.now()
    existing_link = TeacherLearnerLink.objects.filter(
        teacher_class=teacher_class,
        learner=learner,
    ).first()

    if existing_link:
        existing_link.status = LinkStatus.ACTIVE
        existing_link.consent_given_at = existing_link.consent_given_at or now
        existing_link.terminated_at = None
        existing_link.termination_reason = ""
        existing_link.save(
            update_fields=["status", "consent_given_at", "terminated_at", "termination_reason", "updated_at"]
        )
        link = existing_link
    else:
        invite_code = f"PUB-{secrets.token_hex(4).upper()}"
        link = TeacherLearnerLink.objects.create(
            teacher_class=teacher_class,
            teacher=teacher_class.teacher,
            learner=learner,
            status=LinkStatus.ACTIVE,
            invite_code=invite_code,
            consent_given_at=now,
        )

    enrollment.link = link
    enrollment.status = PublicEnrollmentStatus.ENROLLED
    enrollment.paid_at = now
    if ref_id:
        enrollment.payment_ref_id = ref_id
    enrollment.save(update_fields=["link", "status", "paid_at", "payment_ref_id", "updated_at"])

    # Remove learner from waitlist if previously waitlisted
    PublicClassWaitlist.objects.filter(teacher_class=teacher_class, learner=learner).delete()
    return link


@transaction.atomic
def enroll_in_public_class(
    *,
    learner,
    class_id: str,
    student_notes: str = "",
    gateway_provider: str = "zarinpal",
    callback_url: str = "/checkout/callback",
    idempotency_key: str = "",
) -> dict[str, Any]:
    """
    Starts enrollment in a published public TeacherClass:
    - Validates published state, verified teacher, placement gate, and remaining capacity.
    - If price_toman == 0: enrolls immediately and creates active TeacherLearnerLink.
    - If price_toman > 0: creates/reuses pending PublicClassEnrollment and invokes marketplace.initiate_checkout
      (supporting ZarinPal, Sandbox, or 1-Click Wallet).
    """
    try:
        teacher_class = TeacherClass.objects.select_for_update().select_related("teacher").get(id=class_id)
    except TeacherClass.DoesNotExist:
        raise ValidationError("دوره مورد نظر یافت نشد.")

    if not teacher_class.is_public or teacher_class.public_status != PublicReviewStatus.PUBLISHED:
        raise ValidationError("این دوره در حال حاضر برای ثبت‌نام عمومی فعال نیست.")
    if teacher_class.status != ClassStatus.ACTIVE:
        raise ValidationError("این کلاس در وضعیت فعال قرار ندارد.")
    if not getattr(teacher_class.teacher, "is_teacher_verified", False):
        raise ValidationError("مدرس این دوره در حال حاضر تأییدشده نیست.")
    if teacher_class.teacher_id == learner.id:
        raise ValidationError("مدرس نمی‌تواند در دورهٔ خود ثبت‌نام کند.")

    # Already enrolled?
    already_linked = TeacherLearnerLink.objects.filter(
        teacher_class=teacher_class,
        learner=learner,
        status=LinkStatus.ACTIVE,
    ).exists()
    if already_linked:
        raise ValidationError("شما پیش‌تر در این دوره ثبت‌نام کرده‌اید.")

    # Placement gate
    placement_check = check_placement_requirement(teacher_class, learner)
    if not placement_check["allowed"]:
        if placement_check["reason"] == "unplaced":
            raise ValidationError(
                f"برای ثبت‌نام در این دوره (سطح {placement_check['required_level']}) ابتدا باید آزمون تعیین سطح آنلاین را تکمیل کنید."
            )
        raise ValidationError(
            f"سطح ثبت‌شده شما ({placement_check['current_level']}) از پیش‌نیاز این دوره ({placement_check['required_level']}) کمتر است."
        )

    # Atomic capacity check
    if teacher_class.active_enrolled_count >= max(1, teacher_class.max_capacity):
        raise ValidationError("ظرفیت این دوره تکمیل شده است. می‌توانید در لیست انتظار ثبت‌نام کنید.")

    price = int(teacher_class.price_toman or 0)
    commission_pct = get_teacher_commission_percent(teacher_class.teacher)
    platform_fee = int((Decimal(price) * Decimal(commission_pct) / Decimal(100)).quantize(Decimal("1")))
    teacher_net = max(0, price - platform_fee)

    # Reuse pending enrollment or create a fresh one
    enrollment = PublicClassEnrollment.objects.filter(
        teacher_class=teacher_class,
        learner=learner,
        status=PublicEnrollmentStatus.PENDING_PAYMENT,
    ).first()

    if enrollment:
        enrollment.student_notes = (student_notes or "").strip()
        enrollment.price_toman = price
        enrollment.commission_rate_percent = commission_pct
        enrollment.platform_commission_toman = platform_fee
        enrollment.teacher_net_toman = teacher_net
        enrollment.save(
            update_fields=[
                "student_notes",
                "price_toman",
                "commission_rate_percent",
                "platform_commission_toman",
                "teacher_net_toman",
                "updated_at",
            ]
        )
    else:
        enrollment = PublicClassEnrollment.objects.create(
            teacher_class=teacher_class,
            learner=learner,
            status=PublicEnrollmentStatus.PENDING_PAYMENT,
            student_notes=(student_notes or "").strip(),
            price_toman=price,
            commission_rate_percent=commission_pct,
            platform_commission_toman=platform_fee,
            teacher_net_toman=teacher_net,
        )

    # Free course: immediate enrollment without gateway
    if price == 0:
        link = _activate_enrollment_link(
            teacher_class,
            learner,
            enrollment,
            ref_id=f"FREE-{str(enrollment.id)[:8].upper()}",
        )
        t_info = build_teacher_card_info(teacher_class.teacher)
        return {
            "enrolled": True,
            "requires_payment": False,
            "enrollment_id": str(enrollment.id),
            "link_id": str(link.id),
            "class_id": str(teacher_class.id),
            "class_code": teacher_class.code,
            "title_fa": teacher_class.title,
            "teacher_name_fa": t_info["name_fa"],
            "schedule_days": teacher_class.effective_schedule_days,
            "schedule_time": f"{teacher_class.schedule_time_start} تا {teacher_class.schedule_time_end}",
            "start_date_fa": teacher_class.effective_start_date_fa,
            "classroom_url": teacher_class.effective_meeting_url,
            "tracking_code": enrollment.payment_ref_id,
        }

    # Paid course: route through marketplace checkout (ZarinPal / Sandbox / Wallet)
    from marketplace.models import PaymentOrderType
    from marketplace.services import initiate_checkout

    checkout_res = initiate_checkout(
        user=learner,
        order_type=PaymentOrderType.PUBLIC_CLASS_ENROLLMENT,
        order_id=str(enrollment.id),
        amount_toman=price,
        gateway_provider=gateway_provider,
        callback_url=callback_url or "/checkout/callback",
        idempotency_key=idempotency_key,
    )

    if checkout_res.get("paid_via_wallet") or checkout_res.get("status") == "paid":
        enrollment.refresh_from_db()
        t_info = build_teacher_card_info(teacher_class.teacher)
        return {
            "enrolled": True,
            "requires_payment": False,
            "paid_via_wallet": True,
            "enrollment_id": str(enrollment.id),
            "transaction_id": checkout_res.get("transaction_id"),
            "tracking_code": checkout_res.get("tracking_code") or enrollment.payment_ref_id,
            "class_id": str(teacher_class.id),
            "class_code": teacher_class.code,
            "title_fa": teacher_class.title,
            "teacher_name_fa": t_info["name_fa"],
            "schedule_days": teacher_class.effective_schedule_days,
            "schedule_time": f"{teacher_class.schedule_time_start} تا {teacher_class.schedule_time_end}",
            "start_date_fa": teacher_class.effective_start_date_fa,
            "classroom_url": teacher_class.effective_meeting_url,
            "checkout": checkout_res,
        }

    return {
        "enrolled": False,
        "requires_payment": True,
        "enrollment_id": str(enrollment.id),
        "class_id": str(teacher_class.id),
        "price_toman": price,
        "payment_url": checkout_res.get("payment_url", ""),
        "authority": checkout_res.get("authority", ""),
        "transaction_id": checkout_res.get("transaction_id", ""),
        "is_sandbox": bool(checkout_res.get("is_sandbox", False)),
        "checkout": checkout_res,
    }


@transaction.atomic
def activate_public_class_enrollment_for_payment(
    enrollment: PublicClassEnrollment,
    payment,
) -> PublicClassEnrollment:
    """
    Idempotent atomic fulfillment called by marketplace.services on verified payment
    (both Wallet 1-click and ZarinPal/Sandbox callback).
    """
    from marketplace.models import PaymentTransactionStatus

    if payment.status != PaymentTransactionStatus.PAID:
        return enrollment

    locked_enrollment = PublicClassEnrollment.objects.select_for_update().get(pk=enrollment.pk)
    if locked_enrollment.status == PublicEnrollmentStatus.ENROLLED:
        return locked_enrollment

    teacher_class = TeacherClass.objects.select_for_update().get(pk=locked_enrollment.teacher_class_id)

    # Guard against last-seat payment race
    already_linked = TeacherLearnerLink.objects.filter(
        teacher_class=teacher_class,
        learner=locked_enrollment.learner,
        status=LinkStatus.ACTIVE,
    ).exists()

    if not already_linked and teacher_class.active_enrolled_count >= max(1, teacher_class.max_capacity):
        locked_enrollment.status = PublicEnrollmentStatus.REFUNDED
        locked_enrollment.payment_ref_id = payment.ref_id or ""
        locked_enrollment.save(update_fields=["status", "payment_ref_id", "updated_at"])
        # Auto-refund into learner wallet so no money is ever lost on last-seat race
        if not payment.is_sandbox and payment.amount_toman > 0:
            from marketplace.services import deposit_to_wallet
            deposit_to_wallet(
                user=locked_enrollment.learner,
                amount_toman=payment.amount_toman,
                reference_id=f"REFUND-{payment.ref_id or payment.id}",
                description=f"بازگشت خودکار وجه به دلیل تکمیل ظرفیت همزمان دوره «{teacher_class.title}»",
            )
        return locked_enrollment

    _activate_enrollment_link(
        teacher_class=teacher_class,
        learner=locked_enrollment.learner,
        enrollment=locked_enrollment,
        ref_id=payment.ref_id or str(payment.id),
    )

    # Credit teacher net earnings to teacher wallet when real payment or wallet payment settled
    if not payment.is_sandbox and locked_enrollment.teacher_net_toman > 0:
        from marketplace.models import WalletTransaction, WalletTransactionType
        from marketplace.services import get_or_create_wallet

        teacher_wallet = get_or_create_wallet(teacher_class.teacher)
        net_decimal = Decimal(str(locked_enrollment.teacher_net_toman))
        teacher_wallet.balance_toman += net_decimal
        teacher_wallet.save(update_fields=["balance_toman", "updated_at"])
        WalletTransaction.objects.create(
            wallet=teacher_wallet,
            transaction_type=WalletTransactionType.ESCROW_RELEASE,
            amount_toman=net_decimal,
            balance_after_toman=teacher_wallet.balance_toman,
            reference_id=str(locked_enrollment.id),
            description=f"سهم خالص ثبت‌نام دوره «{teacher_class.title}» (کارمزد {locked_enrollment.commission_rate_percent}٪)",
        )

    return locked_enrollment


@transaction.atomic
def join_public_class_waitlist(
    *,
    learner,
    class_id: str,
    student_notes: str = "",
) -> PublicClassWaitlist:
    try:
        teacher_class = TeacherClass.objects.get(id=class_id)
    except TeacherClass.DoesNotExist:
        raise ValidationError("دوره مورد نظر یافت نشد.")

    if not teacher_class.is_public or teacher_class.public_status != PublicReviewStatus.PUBLISHED:
        raise ValidationError("این دوره در وضعیت فعال عمومی قرار ندارد.")
    if teacher_class.teacher_id == learner.id:
        raise ValidationError("مدرس نمی‌تواند در لیست انتظار دورهٔ خود ثبت شود.")
    if TeacherLearnerLink.objects.filter(
        teacher_class=teacher_class,
        learner=learner,
        status=LinkStatus.ACTIVE,
    ).exists():
        raise ValidationError("شما همین حالا عضو این دوره هستید.")

    entry, created = PublicClassWaitlist.objects.update_or_create(
        teacher_class=teacher_class,
        learner=learner,
        defaults={"student_notes": (student_notes or "").strip()},
    )
    return entry


def leave_public_class_waitlist(*, learner, class_id: str) -> bool:
    deleted, _ = PublicClassWaitlist.objects.filter(
        teacher_class_id=class_id,
        learner=learner,
    ).delete()
    return deleted > 0


@transaction.atomic
def teacher_public_class_action(
    *,
    teacher,
    class_id: str,
    action: str,
) -> TeacherClass:
    try:
        cls = TeacherClass.objects.select_for_update().get(id=class_id, teacher=teacher)
    except TeacherClass.DoesNotExist:
        raise ValidationError("کلاس مورد نظر یافت نشد.")

    if not cls.is_public:
        raise ValidationError("این کلاس در حالت دوره عمومی تنظیم نشده است.")

    from marketplace.verification import validate_teacher_class_scope
    validate_teacher_class_scope(teacher, level=cls.level, age_group=cls.age_group)

    now = timezone.now()
    if action == "submit_review":
        if cls.public_status not in (
            PublicReviewStatus.DRAFT,
            PublicReviewStatus.CHANGES_REQUESTED,
            PublicReviewStatus.REJECTED,
        ):
            raise ValidationError("این دوره در وضعیت قابل ارسال برای بازبینی نیست.")
        cls.public_status = PublicReviewStatus.PENDING_REVIEW
        cls.public_submitted_at = now
        cls.save(update_fields=["public_status", "public_submitted_at", "updated_at"])
        return cls

    if action == "close":
        if cls.public_status == PublicReviewStatus.CLOSED:
            return cls
        cls.public_status = PublicReviewStatus.CLOSED
        cls.save(update_fields=["public_status", "updated_at"])
        return cls

    if action == "reopen":
        if cls.public_status != PublicReviewStatus.CLOSED:
            raise ValidationError("فقط دوره‌های بسته‌شده قابل بازگشایی هستند.")
        if cls.public_reviewed_at is not None:
            cls.public_status = PublicReviewStatus.PUBLISHED
        else:
            cls.public_status = PublicReviewStatus.PENDING_REVIEW
            cls.public_submitted_at = now
        cls.save(update_fields=["public_status", "public_submitted_at", "updated_at"])
        return cls

    raise ValidationError("عملیات درخواستی معتبر نیست.")


def admin_list_public_classes(
    *,
    admin_user,
    status_filter: Optional[str] = None,
    search_query: Optional[str] = None,
) -> dict[str, Any]:
    if not (
        getattr(admin_user, "is_staff", False)
        or getattr(admin_user, "is_superuser", False)
        or getattr(admin_user, "role", "") == "administrator"
    ):
        raise PermissionDenied("دسترسی فقط برای مدیران مجاز است.")

    base_qs = TeacherClass.objects.filter(is_public=True).select_related(
        "teacher",
        "teacher__teacher_profile",
        "public_reviewed_by",
    ).prefetch_related("enrollments", "waitlist_entries")

    stats = {
        "total": base_qs.count(),
        "pending_review": base_qs.filter(public_status=PublicReviewStatus.PENDING_REVIEW).count(),
        "published": base_qs.filter(public_status=PublicReviewStatus.PUBLISHED).count(),
        "changes_requested": base_qs.filter(public_status=PublicReviewStatus.CHANGES_REQUESTED).count(),
        "rejected": base_qs.filter(public_status=PublicReviewStatus.REJECTED).count(),
        "closed": base_qs.filter(public_status=PublicReviewStatus.CLOSED).count(),
        "suspended": base_qs.filter(public_status=PublicReviewStatus.SUSPENDED).count(),
    }

    qs = base_qs
    if status_filter and status_filter != "all":
        qs = qs.filter(public_status=status_filter)
    if search_query and search_query.strip():
        q = search_query.strip()
        qs = qs.filter(
            Q(title__icontains=q)
            | Q(code__icontains=q)
            | Q(subject__icontains=q)
            | Q(teacher__email__icontains=q)
            | Q(teacher__teacher_profile__public_name__icontains=q)
        )

    classes = list(qs.order_by("-public_submitted_at", "-created_at"))
    rating_map = _batch_teacher_ratings([c.teacher_id for c in classes])

    items = []
    for cls in classes:
        card = serialize_public_class_card(cls, rating_map=rating_map)
        card["teacher_email"] = cls.teacher.email
        card["public_review_feedback"] = cls.public_review_feedback
        card["public_submitted_at"] = cls.public_submitted_at.isoformat() if cls.public_submitted_at else None
        card["public_reviewed_at"] = cls.public_reviewed_at.isoformat() if cls.public_reviewed_at else None
        card["public_reviewed_by_email"] = cls.public_reviewed_by.email if cls.public_reviewed_by else None
        items.append(card)

    return {
        "courses": items,
        "stats": stats,
    }


@transaction.atomic
def admin_review_public_class(
    *,
    admin_user,
    class_id: str,
    action: str,
    feedback: str = "",
) -> TeacherClass:
    if not (
        getattr(admin_user, "is_staff", False)
        or getattr(admin_user, "is_superuser", False)
        or getattr(admin_user, "role", "") == "administrator"
    ):
        raise PermissionDenied("دسترسی فقط برای مدیران مجاز است.")

    try:
        cls = TeacherClass.objects.select_for_update().select_related("teacher").get(id=class_id, is_public=True)
    except TeacherClass.DoesNotExist:
        raise ValidationError("دوره عمومی مورد نظر یافت نشد.")

    clean_feedback = (feedback or "").strip()
    now = timezone.now()

    if action == "approve":
        if not getattr(cls.teacher, "is_teacher_verified", False):
            raise ValidationError("مدرس این دوره هنوز تأیید ۳ مرحله‌ای کامل نشده است.")
        cls.public_status = PublicReviewStatus.PUBLISHED
        cls.public_review_feedback = clean_feedback
    elif action == "request_changes":
        if not clean_feedback:
            raise ValidationError("برای درخواست اصلاح، وارد کردن توضیح برای مدرس الزامی است.")
        cls.public_status = PublicReviewStatus.CHANGES_REQUESTED
        cls.public_review_feedback = clean_feedback
    elif action == "reject":
        if not clean_feedback:
            raise ValidationError("برای رد دوره، وارد کردن دلیل الزامی است.")
        cls.public_status = PublicReviewStatus.REJECTED
        cls.public_review_feedback = clean_feedback
    elif action == "suspend":
        if not clean_feedback:
            raise ValidationError("برای تعلیق دوره، وارد کردن دلیل الزامی است.")
        cls.public_status = PublicReviewStatus.SUSPENDED
        cls.public_review_feedback = clean_feedback
    else:
        raise ValidationError("عملیات بازبینی معتبر نیست. مقادیر مجاز: approve, request_changes, reject, suspend")

    cls.public_reviewed_by = admin_user
    cls.public_reviewed_at = now
    cls.save(
        update_fields=[
            "public_status",
            "public_review_feedback",
            "public_reviewed_by",
            "public_reviewed_at",
            "updated_at",
        ]
    )
    return cls
