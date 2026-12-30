"""
Phase 4 Marketplace Services:
1. Multi-session packages (4 / 8 / 12 sessions) with server-authoritative tiered volume
   discounts (5% / 10% / 15%) + 5% first-package bonus for active General English / IELTS
   subscribers, Escrow settlement per completed session, and active_class_perk.
2. IELTS Human Review orders (190,000 Toman, 65% examiner / 35% platform) behind feature flag
   ENDOORA_IELTS_HUMAN_REVIEW_ENABLED (default False) + weekly capacity cap.
"""
from __future__ import annotations

import uuid
from datetime import timedelta
from decimal import Decimal
from typing import Any, Dict

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import User
from marketplace.entitlements import (
    SCOPE_ALL_ACCESS,
    SCOPE_IELTS_PRO,
    SCOPE_SELF_STUDY,
    user_has_scope,
)
from marketplace.models import (
    HumanReviewSkill,
    HumanReviewStatus,
    IeltsHumanReviewOrder,
    LearnerSessionPackage,
    PaymentTransaction,
    PaymentTransactionStatus,
    SessionPackageStatus,
)

PACKAGE_VOLUME_DISCOUNTS: Dict[int, int] = {
    4: 5,
    8: 10,
    12: 15,
}
SUBSCRIBER_FIRST_PACKAGE_BONUS_PERCENT = 5
PACKAGE_VALIDITY_DAYS = 180

IELTS_HUMAN_REVIEW_PRICE_TOMAN = Decimal("190000")
IELTS_HUMAN_REVIEW_EXAMINER_SHARE_PERCENT = 65
IELTS_HUMAN_REVIEW_PLATFORM_SHARE_PERCENT = 35


def _current_iso_week_key(now=None) -> str:
    dt = now or timezone.now()
    iso_year, iso_week, _ = dt.isocalendar()
    return f"{iso_year}-W{iso_week:02d}"


def calculate_session_package_quote(
    teacher: User,
    learner: User | None,
    total_sessions: int,
    duration_minutes: int = 45,
) -> Dict[str, Any]:
    """
    Server-authoritative price quote for 4 / 8 / 12 session packages.
    - 4 sessions  -> 5% volume discount
    - 8 sessions  -> 10% volume discount
    - 12 sessions -> 15% volume discount
    - +5% extra bonus on learner's first paid package if holding active General English / IELTS Pro / VIP.
    """
    from marketplace.services import derive_booking_price, ensure_teacher_marketplace_eligible

    ensure_teacher_marketplace_eligible(teacher)

    if total_sessions not in PACKAGE_VOLUME_DISCOUNTS:
        raise ValidationError("تعداد جلسات بسته باید یکی از گزینه‌های ۴، ۸ یا ۱۲ جلسه باشد.")
    if duration_minutes not in (30, 45, 60, 90):
        raise ValidationError("مدت زمان هر جلسه باید ۳۰، ۴۵، ۶۰ یا ۹۰ دقیقه باشد.")

    unit_price = derive_booking_price(teacher=teacher, duration_minutes=duration_minutes)
    gross_subtotal = (unit_price * Decimal(str(total_sessions))).quantize(Decimal("1"))

    volume_discount_pct = PACKAGE_VOLUME_DISCOUNTS[total_sessions]

    subscriber_bonus_pct = 0
    if learner is not None and getattr(learner, "is_authenticated", False):
        has_eligible_sub = (
            user_has_scope(learner, SCOPE_SELF_STUDY)
            or user_has_scope(learner, SCOPE_IELTS_PRO)
            or user_has_scope(learner, SCOPE_ALL_ACCESS)
        )
        has_prior_paid_package = LearnerSessionPackage.objects.filter(
            learner=learner,
            status__in=[SessionPackageStatus.ACTIVE, SessionPackageStatus.COMPLETED],
        ).exists()
        if has_eligible_sub and not has_prior_paid_package:
            subscriber_bonus_pct = SUBSCRIBER_FIRST_PACKAGE_BONUS_PERCENT

    total_discount_pct = volume_discount_pct + subscriber_bonus_pct
    discount_toman = (gross_subtotal * Decimal(str(total_discount_pct)) / Decimal("100")).quantize(Decimal("1"))
    final_total = max(Decimal("0"), gross_subtotal - discount_toman)
    per_session_effective = (final_total / Decimal(str(total_sessions))).quantize(Decimal("1"))

    return {
        "teacher_id": str(teacher.id),
        "teacher_name": teacher.get_full_name() or teacher.email,
        "total_sessions": total_sessions,
        "duration_minutes": duration_minutes,
        "unit_price_toman": int(unit_price),
        "gross_subtotal_toman": int(gross_subtotal),
        "volume_discount_percent": volume_discount_pct,
        "subscriber_bonus_discount_percent": subscriber_bonus_pct,
        "total_discount_percent": total_discount_pct,
        "discount_toman": int(discount_toman),
        "total_price_toman": int(final_total),
        "per_session_price_toman": int(per_session_effective),
        "validity_days": PACKAGE_VALIDITY_DAYS,
        "escrow_policy": "مبلغ کل بسته در حساب امانی (Escrow) نگهداری می‌شود و پس از برگزاری هر جلسه و پایان بازه ۲۴ ساعته، سهم همان جلسه به مدرس تسویه می‌شود.",
    }


@transaction.atomic
def create_session_package_order(
    learner: User,
    teacher: User,
    total_sessions: int,
    duration_minutes: int = 45,
) -> LearnerSessionPackage:
    """Create a pending-payment session package ready for /checkout?order_type=session_package."""
    from ledger.payouts import ensure_platform_lead_attribution

    if not learner or not learner.is_authenticated:
        raise PermissionDenied("برای خرید بسته جلسات ابتدا وارد حساب کاربری شوید.")
    if learner.id == teacher.id:
        raise ValidationError("امکان خرید بسته جلسات از خودتان وجود ندارد.")

    # Lock platform_lead if no teacher_invite attribution already exists
    ensure_platform_lead_attribution(
        teacher=teacher,
        learner=learner,
        notes="ثبت سفارش بسته چندجلسه‌ای از پروفایل مدرس",
    )

    quote = calculate_session_package_quote(
        teacher=teacher,
        learner=learner,
        total_sessions=total_sessions,
        duration_minutes=duration_minutes,
    )

    pkg = LearnerSessionPackage.objects.create(
        learner=learner,
        teacher=teacher,
        total_sessions=total_sessions,
        remaining_sessions=total_sessions,
        duration_minutes=duration_minutes,
        unit_price_toman=Decimal(str(quote["unit_price_toman"])),
        discount_percent=quote["volume_discount_percent"],
        subscriber_bonus_discount_percent=quote["subscriber_bonus_discount_percent"],
        total_price_toman=Decimal(str(quote["total_price_toman"])),
        per_session_settled_toman=Decimal(str(quote["per_session_price_toman"])),
        status=SessionPackageStatus.PENDING_PAYMENT,
        is_active=False,
        expires_at=timezone.now() + timedelta(days=PACKAGE_VALIDITY_DAYS),
    )
    return pkg


@transaction.atomic
def activate_session_package_for_payment(
    package: LearnerSessionPackage,
    payment: PaymentTransaction,
) -> LearnerSessionPackage:
    """Idempotently activate a paid LearnerSessionPackage after verified payment."""
    if payment.status != PaymentTransactionStatus.PAID:
        return package

    pkg = LearnerSessionPackage.objects.select_for_update().get(pk=package.pk)
    if pkg.status == SessionPackageStatus.ACTIVE and pkg.payment_id == payment.id:
        return pkg

    now = payment.verified_at or timezone.now()
    pkg.status = SessionPackageStatus.ACTIVE
    pkg.is_active = True
    pkg.payment = payment
    pkg.expires_at = now + timedelta(days=PACKAGE_VALIDITY_DAYS)
    pkg.save(update_fields=["status", "is_active", "payment", "expires_at", "updated_at"])
    return pkg


# ---------------------------------------------------------------------------
# IELTS Human Review (190k Toman, 65% examiner / 35% platform, Feature-Flagged)
# ---------------------------------------------------------------------------


def get_ielts_human_review_availability() -> Dict[str, Any]:
    """
    Returns availability & weekly capacity for IELTS Human Review.
    Disabled by default via ENDOORA_IELTS_HUMAN_REVIEW_ENABLED=False until examiners are ready.
    """
    enabled = bool(getattr(settings, "ENDOORA_IELTS_HUMAN_REVIEW_ENABLED", False))
    weekly_cap = int(getattr(settings, "ENDOORA_IELTS_HUMAN_REVIEW_WEEKLY_CAP", 5))
    week_key = _current_iso_week_key()

    used_this_week = IeltsHumanReviewOrder.objects.filter(
        week_key=week_key,
        status__in=[
            HumanReviewStatus.QUEUED,
            HumanReviewStatus.IN_REVIEW,
            HumanReviewStatus.COMPLETED,
        ],
    ).count()
    remaining = max(0, weekly_cap - used_this_week)

    return {
        "enabled": enabled,
        "week_key": week_key,
        "weekly_cap": weekly_cap,
        "used_this_week": used_this_week,
        "remaining_this_week": remaining,
        "can_order": enabled and remaining > 0,
        "price_toman": int(IELTS_HUMAN_REVIEW_PRICE_TOMAN),
        "examiner_share_percent": IELTS_HUMAN_REVIEW_EXAMINER_SHARE_PERCENT,
        "platform_share_percent": IELTS_HUMAN_REVIEW_PLATFORM_SHARE_PERCENT,
        "turnaround_hours": "24-48",
    }


@transaction.atomic
def create_ielts_human_review_order(
    learner: User,
    *,
    skill: str,
    prompt_text: str = "",
    submission_text: str = "",
    audio_url: str = "",
) -> IeltsHumanReviewOrder:
    """Create a pending-payment IELTS human review order (gated by feature flag + weekly cap)."""
    if not learner or not learner.is_authenticated:
        raise PermissionDenied("برای ثبت سفارش تصحیح انسانی ابتدا وارد حساب کاربری شوید.")

    availability = get_ielts_human_review_availability()
    if not availability["enabled"]:
        raise ValidationError("سرویس تصحیح انسانی آیلتس فعلاً غیرفعال است و به‌زودی با تکمیل تیم ممتحنین باز می‌شود.")
    if availability["remaining_this_week"] <= 0:
        raise ValidationError("ظرفیت هفتگی تصحیح انسانی آیلتس تکمیل شده است. لطفاً هفته آینده دوباره تلاش کنید.")

    valid_skills = {choice[0] for choice in HumanReviewSkill.choices}
    if skill not in valid_skills:
        raise ValidationError("مهارت انتخاب‌شده برای تصحیح انسانی معتبر نیست.")

    if skill in (HumanReviewSkill.WRITING_TASK1, HumanReviewSkill.WRITING_TASK2):
        if len((submission_text or "").strip()) < 30:
            raise ValidationError("متن رایتینگ شما برای تصحیح انسانی باید حداقل ۳۰ کاراکتر باشد.")
    elif skill == HumanReviewSkill.SPEAKING:
        if not (audio_url or "").strip() and len((submission_text or "").strip()) < 20:
            raise ValidationError("برای تصحیح اسپیکینگ باید لینک فایل صوتی یا متن پاسخ را ارسال کنید.")

    price = IELTS_HUMAN_REVIEW_PRICE_TOMAN
    examiner_net = (price * Decimal(str(IELTS_HUMAN_REVIEW_EXAMINER_SHARE_PERCENT)) / Decimal("100")).quantize(Decimal("1"))
    platform_comm = price - examiner_net

    return IeltsHumanReviewOrder.objects.create(
        learner=learner,
        skill=skill,
        prompt_text=(prompt_text or "").strip(),
        submission_text=(submission_text or "").strip(),
        audio_url=(audio_url or "").strip(),
        status=HumanReviewStatus.PENDING_PAYMENT,
        price_toman=price,
        examiner_share_percent=IELTS_HUMAN_REVIEW_EXAMINER_SHARE_PERCENT,
        platform_share_percent=IELTS_HUMAN_REVIEW_PLATFORM_SHARE_PERCENT,
        examiner_net_toman=examiner_net,
        platform_commission_toman=platform_comm,
        week_key=availability["week_key"],
    )


@transaction.atomic
def activate_human_review_for_payment(
    order: IeltsHumanReviewOrder,
    payment: PaymentTransaction,
) -> IeltsHumanReviewOrder:
    """Idempotently move a paid IELTS human review order into QUEUED state."""
    if payment.status != PaymentTransactionStatus.PAID:
        return order

    locked = IeltsHumanReviewOrder.objects.select_for_update().get(pk=order.pk)
    if locked.status in (HumanReviewStatus.QUEUED, HumanReviewStatus.IN_REVIEW, HumanReviewStatus.COMPLETED):
        return locked

    locked.status = HumanReviewStatus.QUEUED
    locked.payment = payment
    locked.save(update_fields=["status", "payment", "updated_at"])
    return locked


@transaction.atomic
def complete_ielts_human_review(
    examiner: User,
    order_id: str,
    *,
    band_score: Decimal | float | str,
    rubric_scores: dict | None = None,
    feedback_fa: str = "",
) -> Dict[str, Any]:
    """
    Examiner completes an IELTS human review order:
    - Validates examiner is staff or a verified teacher.
    - Stores Band score (0.0 - 9.0), 4-criterion rubric scores, and Persian feedback.
    - Credits 65% of price (123,500 Toman) to the examiner's TeacherPayableLedgerEntry (idempotent).
    """
    from ledger.models import LedgerEntryType, TeacherPayableLedgerEntry

    is_allowed = (
        examiner.is_staff
        or examiner.is_superuser
        or (examiner.role == User.Role.TEACHER and getattr(examiner, "is_teacher_verified", False))
    )
    if not is_allowed:
        raise PermissionDenied("فقط ممتحنین تأییدشده یا مدیر سیستم مجاز به ثبت تصحیح انسانی هستند.")

    try:
        order = IeltsHumanReviewOrder.objects.select_for_update().get(pk=order_id)
    except IeltsHumanReviewOrder.DoesNotExist:
        raise ValidationError("سفارش تصحیح انسانی یافت نشد.")

    if order.status not in (HumanReviewStatus.QUEUED, HumanReviewStatus.IN_REVIEW):
        raise ValidationError("این سفارش در وضعیت قابل تصحیح قرار ندارد.")

    try:
        band = Decimal(str(band_score))
    except Exception:
        raise ValidationError("نمره Band معتبر نیست.")
    if band < Decimal("0.0") or band > Decimal("9.0"):
        raise ValidationError("نمره Band آیلتس باید بین ۰ تا ۹ باشد.")

    if len((feedback_fa or "").strip()) < 20:
        raise ValidationError("لطفاً بازخورد تحلیلی فارسی (حداقل ۲۰ کاراکتر) وارد کنید.")

    now = timezone.now()
    order.examiner = examiner
    order.band_score = band
    order.rubric_scores = rubric_scores or {}
    order.feedback_fa = feedback_fa.strip()
    order.status = HumanReviewStatus.COMPLETED
    order.completed_at = now
    order.save(
        update_fields=[
            "examiner",
            "band_score",
            "rubric_scores",
            "feedback_fa",
            "status",
            "completed_at",
            "updated_at",
        ]
    )

    ref_code = f"HREV-{str(order.id).replace('-', '')[:12].upper()}"
    ledger_entry, _ = TeacherPayableLedgerEntry.objects.get_or_create(
        reference_code=ref_code,
        defaults={
            "teacher": examiner,
            "entry_type": LedgerEntryType.EARNING_PENDING,
            "amount_toman": order.examiner_net_toman,
            "gross_amount_toman": order.price_toman,
            "commission_amount_toman": order.platform_commission_toman,
            "net_amount_toman": order.examiner_net_toman,
            "dispute_window_ends_at": now + timedelta(hours=24),
            "is_matured": False,
            "description": f"سهم ۶۵٪ ممتحن بابت تصحیح انسانی {order.get_skill_display()} (سفارش {order.id})",
        },
    )

    return {
        "order": order,
        "ledger_reference_code": ledger_entry.reference_code,
        "examiner_net_toman": int(order.examiner_net_toman),
        "platform_commission_toman": int(order.platform_commission_toman),
    }
