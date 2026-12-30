"""
Endoora Unified Entitlement, Credit Ledger, Voucher/B2B Seat, and AI Quota Engine.
=================================================================================
Single source of truth for:
1. Scope-based entitlements (High School passes, Self-Study Plus, IELTS Pro, All-Access,
   Active Class Perks, Teacher Pro / Institute SaaS).
2. Append-only credit ledger (IELTS Full Mock packs & Human Examiner Review packs).
3. Unified Promo Coupons, Referral Codes, and B2B School Bulk Seat Codes.
4. Daily Tehran-day AI quota enforcement (Free: 2/day, Plus: 20/day, IELTS Pro / VIP: 40/day).
"""

from __future__ import annotations

import secrets
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any
from zoneinfo import ZoneInfo

from django.conf import settings
from django.core.cache import cache
from django.db import IntegrityError, models, transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import (
    CreditType,
    EntitlementSourceType,
    PaymentOrderType,
    PaymentTransaction,
    PaymentTransactionStatus,
    PlatformPricingPlan,
    PromoVoucher,
    SubscriptionGrant,
    UserCreditLedger,
    UserEntitlement,
    VoucherBatch,
    VoucherBatchType,
    VoucherKind,
    VoucherRedemption,
)

TEHRAN_TZ = ZoneInfo("Asia/Tehran")

# Canonical entitlement scopes
SCOPE_ALL_ACCESS = "all_access"
SCOPE_HS_10 = "hs:grade10"
SCOPE_HS_11 = "hs:grade11"
SCOPE_HS_12 = "hs:grade12"
SCOPE_TAMRIN20_12 = "tamrin20:grade12"
SCOPE_SELF_STUDY = "self_study:all"
SCOPE_IELTS_PRO = "ielts:pro"
SCOPE_ACTIVE_CLASS_PERK = "active_class_perk"
SCOPE_TEACHER_PRO = "teacher:pro"
SCOPE_INSTITUTE_PRO = "institute:pro"

PREMIUM_EQUIVALENT_SCOPES = frozenset({
    SCOPE_ALL_ACCESS,
    SCOPE_SELF_STUDY,
    SCOPE_IELTS_PRO,
    SCOPE_HS_10,
    SCOPE_HS_11,
    SCOPE_HS_12,
    SCOPE_TAMRIN20_12,
})

FREE_AI_DAILY_LIMIT = 2
PLUS_AI_DAILY_LIMIT = 20
IELTS_PRO_AI_DAILY_LIMIT = 40
FREE_LEITNER_CARD_LIMIT = 30
FREE_TAMRIN20_QUESTIONS_PER_SKILL = 10

# Readable alphabet excluding confusing glyphs (0, O, 1, I, L)
VOUCHER_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def _active_entitlements_qs(user):
    now = timezone.now()
    qs = UserEntitlement.objects.filter(
        user=user,
        starts_at__lte=now,
        ends_at__gt=now,
        revoked_at__isnull=True,
    )
    if not getattr(settings, "ZARINPAL_SANDBOX", False):
        qs = qs.filter(is_sandbox=False)
    return qs


def _has_active_legacy_subscription_grant(user) -> bool:
    now = timezone.now()
    grants = SubscriptionGrant.objects.filter(
        payment__user=user,
        payment__status=PaymentTransactionStatus.PAID,
        starts_at__lte=now,
        ends_at__gt=now,
        revoked_at__isnull=True,
    )
    if not getattr(settings, "ZARINPAL_SANDBOX", False):
        grants = grants.filter(payment__is_sandbox=False)
    return grants.exists()


def _has_active_marketplace_class(user) -> bool:
    """
    Returns True when learner has an active prepaid session package with remaining sessions
    OR a confirmed/upcoming marketplace class booking (active_class_perk).
    """
    if not user or not getattr(user, "is_authenticated", False):
        return False
    from marketplace.models import (
        BookingStatus,
        LearnerSessionPackage,
        SessionBooking,
        SessionPackageStatus,
    )

    now = timezone.now()
    has_pkg = (
        LearnerSessionPackage.objects.filter(
            learner=user,
            is_active=True,
            status=SessionPackageStatus.ACTIVE,
            remaining_sessions__gt=0,
        )
        .filter(models.Q(expires_at__isnull=True) | models.Q(expires_at__gt=now))
        .exists()
    )
    if has_pkg:
        return True

    return SessionBooking.objects.filter(
        learner=user,
        is_paid=True,
        status__in=[
            BookingStatus.CONFIRMED,
            BookingStatus.IN_PROGRESS,
            BookingStatus.RESCHEDULE_REQUESTED,
        ],
        scheduled_end__gt=now - timedelta(days=7),
    ).exists()


def user_has_scope(user, scope: str) -> bool:
    """
    Authoritative server-side scope check.
    Staff/superusers always pass. `all_access` grants every learner scope.
    Legacy SubscriptionGrant (paid golden/general plan without explicit scoped UserEntitlement)
    continues granting learner scopes for backwards compatibility.
    """
    if not user or not getattr(user, "is_authenticated", False):
        return False
    if getattr(user, "is_staff", False) or getattr(user, "is_superuser", False):
        return True

    entitlements = list(_active_entitlements_qs(user).values_list("scope", flat=True))
    if SCOPE_ALL_ACCESS in entitlements or scope in entitlements:
        return True

    # Tamrin20 is included with Grade 12 pass
    if scope == SCOPE_TAMRIN20_12 and SCOPE_HS_12 in entitlements:
        return True

    # Active class perk unlocks Leitner/SRS unlimited automatically for active class/package students
    if scope == SCOPE_ACTIVE_CLASS_PERK and (
        SCOPE_SELF_STUDY in entitlements
        or SCOPE_ACTIVE_CLASS_PERK in entitlements
        or _has_active_marketplace_class(user)
    ):
        return True

    # Backwards compatibility: if a user has an active legacy SubscriptionGrant
    # whose payment was NOT tied to a scoped new-era plan (e.g. legacy golden_*),
    # honor full learner access.
    if not scope.startswith("teacher:") and not scope.startswith("institute:"):
        now = timezone.now()
        legacy_qs = SubscriptionGrant.objects.filter(
            payment__user=user,
            payment__status=PaymentTransactionStatus.PAID,
            starts_at__lte=now,
            ends_at__gt=now,
            revoked_at__isnull=True,
        ).select_related("payment__plan")
        if not getattr(settings, "ZARINPAL_SANDBOX", False):
            legacy_qs = legacy_qs.filter(payment__is_sandbox=False)
        for grant in legacy_qs:
            plan = getattr(grant.payment, "plan", None)
            plan_scopes = list(getattr(plan, "entitlement_scopes", None) or [])
            if not plan_scopes or SCOPE_ALL_ACCESS in plan_scopes or scope in plan_scopes:
                return True
            if scope == SCOPE_TAMRIN20_12 and SCOPE_HS_12 in plan_scopes:
                return True

    return False


def get_credit_balance(user, credit_type: str) -> int:
    """Compute available non-expired credit balance from append-only UserCreditLedger."""
    if not user or not getattr(user, "is_authenticated", False):
        return 0
    now = timezone.now()
    total = (
        UserCreditLedger.objects.filter(user=user, credit_type=credit_type)
        .filter(models.Q(expires_at__isnull=True) | models.Q(expires_at__gt=now))
        .aggregate(total=models.Sum("delta"))
        .get("total")
    )
    return max(0, int(total or 0))


@transaction.atomic
def grant_credits(
    user,
    credit_type: str,
    amount: int,
    reason: str,
    reference_id: str = "",
    idempotency_key: str | None = None,
    payment: PaymentTransaction | None = None,
    expires_at: datetime | None = None,
) -> UserCreditLedger:
    if amount <= 0:
        raise ValidationError("تعداد اعتبار باید مثبت باشد.")
    if idempotency_key:
        existing = UserCreditLedger.objects.filter(
            user=user, credit_type=credit_type, idempotency_key=idempotency_key
        ).first()
        if existing:
            return existing
    return UserCreditLedger.objects.create(
        user=user,
        credit_type=credit_type,
        delta=int(amount),
        reason=reason,
        reference_id=reference_id,
        idempotency_key=idempotency_key,
        payment=payment,
        expires_at=expires_at,
    )


@transaction.atomic
def consume_credit(
    user,
    credit_type: str,
    reference_id: str,
    idempotency_key: str,
    reason: str = "مصرف اعتبار آزمون/سرویس",
) -> UserCreditLedger:
    """Atomically deduct 1 credit with per-user lock and idempotency."""
    from marketplace.subscriptions import lock_account

    lock_account(user.pk)
    existing = UserCreditLedger.objects.filter(
        user=user, credit_type=credit_type, idempotency_key=idempotency_key
    ).first()
    if existing:
        return existing

    balance = get_credit_balance(user, credit_type)
    if balance < 1:
        raise ValidationError("اعتبار کافی برای این بخش ندارید. لطفاً پکیج اعتباری تهیه کنید.")

    return UserCreditLedger.objects.create(
        user=user,
        credit_type=credit_type,
        delta=-1,
        reason=reason,
        reference_id=reference_id,
        idempotency_key=idempotency_key,
    )


def _tehran_day_bounds(now: datetime | None = None) -> tuple[datetime, datetime, str]:
    current = (now or timezone.now()).astimezone(TEHRAN_TZ)
    start = current.replace(hour=0, minute=0, second=0, microsecond=0)
    end = start + timedelta(days=1)
    return start, end, start.strftime("%Y-%m-%d")


def get_ai_daily_limit_for_user(user) -> int:
    if not user or not getattr(user, "is_authenticated", False):
        return 0
    if getattr(user, "is_staff", False) or getattr(user, "is_superuser", False):
        return 999

    entitlements = list(_active_entitlements_qs(user).values("scope", "ai_daily_limit"))
    limit = FREE_AI_DAILY_LIMIT
    for ent in entitlements:
        scope = ent["scope"]
        explicit = int(ent["ai_daily_limit"] or 0)
        if explicit > limit:
            limit = explicit
        if scope in (SCOPE_IELTS_PRO, SCOPE_ALL_ACCESS):
            limit = max(limit, IELTS_PRO_AI_DAILY_LIMIT)
        elif scope == SCOPE_SELF_STUDY:
            limit = max(limit, PLUS_AI_DAILY_LIMIT)
        elif scope in (SCOPE_HS_10, SCOPE_HS_11, SCOPE_HS_12):
            limit = max(limit, 10)

    if limit == FREE_AI_DAILY_LIMIT and _has_active_legacy_subscription_grant(user):
        limit = PLUS_AI_DAILY_LIMIT
    return limit


def get_ai_quota_status(user) -> dict[str, Any]:
    """Returns today's (Tehran day) AI usage, limit, and remaining count."""
    if not user or not getattr(user, "is_authenticated", False):
        return {
            "daily_limit": 0,
            "used_today": 0,
            "remaining_today": 0,
            "resets_at": None,
        }

    daily_limit = get_ai_daily_limit_for_user(user)
    _, end_tehran, day_key = _tehran_day_bounds()
    cache_key = f"endoora:ai_quota:{user.pk}:{day_key}"
    used_today = int(cache.get(cache_key) or 0)

    return {
        "daily_limit": daily_limit,
        "used_today": used_today,
        "remaining_today": max(0, daily_limit - used_today),
        "resets_at": end_tehran.isoformat(),
    }


def check_and_consume_ai_quota(user, feature_name: str = "ai_lab") -> dict[str, Any]:
    """
    Enforce daily Tehran-day AI quota (2 free / 20 Plus / 40 IELTS Pro).
    Raises ValidationError with code 'ai_quota_exceeded' when limit is reached.
    """
    status_info = get_ai_quota_status(user)
    if status_info["remaining_today"] <= 0:
        raise ValidationError(
            {
                "code": "ai_quota_exceeded",
                "detail": (
                    f"سهمیه روزانه تمرین هوش مصنوعی شما ({status_info['daily_limit']} نوبت در روز) "
                    "تکمیل شده است. برای سقف ۲۰ تا ۴۰ نوبت روزانه، اشتراک Plus یا IELTS Pro تهیه کنید."
                ),
                "quota": status_info,
                "upgrade_url": "/pricing?tab=plus",
            }
        )

    _, end_tehran, day_key = _tehran_day_bounds()
    cache_key = f"endoora:ai_quota:{user.pk}:{day_key}"
    new_used = status_info["used_today"] + 1
    ttl = max(60, int((end_tehran - timezone.now()).total_seconds()))
    cache.set(cache_key, new_used, timeout=ttl)

    return {
        "daily_limit": status_info["daily_limit"],
        "used_today": new_used,
        "remaining_today": max(0, status_info["daily_limit"] - new_used),
        "resets_at": status_info["resets_at"],
        "feature": feature_name,
    }


def get_or_create_referral_code(user) -> str:
    """Return user's personal referral code (10% discount for friend, +7d Plus for referrer)."""
    if not user or not getattr(user, "is_authenticated", False):
        return ""
    existing = PromoVoucher.objects.filter(
        owner_user=user,
        voucher_kind=VoucherKind.REFERRAL_CODE,
        is_active=True,
    ).first()
    if existing:
        return existing.code

    for _ in range(10):
        suffix = "".join(secrets.choice(VOUCHER_ALPHABET) for _ in range(6))
        code = f"REF-{suffix}"
        try:
            voucher = PromoVoucher.objects.create(
                code=code,
                voucher_kind=VoucherKind.REFERRAL_CODE,
                discount_percent=10,
                max_discount_toman=Decimal("100000"),
                max_uses=500,
                owner_user=user,
                is_active=True,
            )
            return voucher.code
        except IntegrityError:
            continue
    return ""


def get_user_entitlement_snapshot(user) -> dict[str, Any]:
    """Comprehensive snapshot returned by /api/marketplace/entitlements/me/."""
    if not user or not getattr(user, "is_authenticated", False):
        return {
            "is_authenticated": False,
            "is_premium": False,
            "scopes": [],
            "active_entitlements": [],
            "credits": {
                CreditType.IELTS_MOCK: 0,
                CreditType.IELTS_HUMAN_REVIEW: 0,
            },
            "ai_quota": get_ai_quota_status(None),
            "limits": {
                "leitner_card_limit": FREE_LEITNER_CARD_LIMIT,
                "tamrin20_free_questions_per_skill": FREE_TAMRIN20_QUESTIONS_PER_SKILL,
            },
            "referral_code": "",
        }

    is_staff = bool(getattr(user, "is_staff", False) or getattr(user, "is_superuser", False))
    active_rows = list(_active_entitlements_qs(user).select_related("plan"))
    scopes = sorted({row.scope for row in active_rows})
    if is_staff and SCOPE_ALL_ACCESS not in scopes:
        scopes.append(SCOPE_ALL_ACCESS)

    has_legacy = _has_active_legacy_subscription_grant(user)
    if has_legacy and not scopes:
        scopes.append(SCOPE_ALL_ACCESS)

    if SCOPE_ACTIVE_CLASS_PERK not in scopes and _has_active_marketplace_class(user):
        scopes.append(SCOPE_ACTIVE_CLASS_PERK)

    is_unlimited_leitner = (
        is_staff
        or SCOPE_ALL_ACCESS in scopes
        or SCOPE_SELF_STUDY in scopes
        or SCOPE_ACTIVE_CLASS_PERK in scopes
    )

    return {
        "is_authenticated": True,
        "is_premium": bool(is_staff or has_legacy or any(s in PREMIUM_EQUIVALENT_SCOPES for s in scopes)),
        "scopes": scopes,
        "active_entitlements": [
            {
                "id": str(row.id),
                "scope": row.scope,
                "source_type": row.source_type,
                "plan_code": row.plan.code if row.plan else "",
                "plan_name_fa": row.plan.name_fa if row.plan else "",
                "starts_at": row.starts_at.isoformat(),
                "ends_at": row.ends_at.isoformat(),
                "ai_daily_limit": row.ai_daily_limit,
            }
            for row in active_rows
        ],
        "credits": {
            CreditType.IELTS_MOCK: get_credit_balance(user, CreditType.IELTS_MOCK),
            CreditType.IELTS_HUMAN_REVIEW: get_credit_balance(user, CreditType.IELTS_HUMAN_REVIEW),
        },
        "ai_quota": get_ai_quota_status(user),
        "limits": {
            "leitner_card_limit": None if is_unlimited_leitner else FREE_LEITNER_CARD_LIMIT,
            "tamrin20_free_questions_per_skill": None
            if (is_staff or SCOPE_ALL_ACCESS in scopes or SCOPE_HS_12 in scopes or SCOPE_TAMRIN20_12 in scopes)
            else FREE_TAMRIN20_QUESTIONS_PER_SKILL,
        },
        "referral_code": get_or_create_referral_code(user),
    }


@transaction.atomic
def grant_entitlements_for_payment(payment: PaymentTransaction) -> list[UserEntitlement]:
    """
    Idempotently grant all scopes & credits associated with a verified PaymentTransaction.
    Also records voucher redemption and awards referral bonus to referrer.
    """
    if payment.status != PaymentTransactionStatus.PAID:
        return []
    plan = payment.plan
    if not plan:
        return []

    from marketplace.subscriptions import lock_account

    lock_account(payment.user_id)
    now = payment.verified_at or timezone.now()

    created_entitlements: list[UserEntitlement] = []
    scopes = list(plan.entitlement_scopes or [])
    if not scopes and payment.order_type == PaymentOrderType.SUBSCRIPTION_PLAN:
        scopes = [SCOPE_ALL_ACCESS]

    for scope in scopes:
        if UserEntitlement.objects.filter(payment=payment, scope=scope).exists():
            continue

        if plan.fixed_expires_at:
            starts_at = now
            ends_at = max(plan.fixed_expires_at, now + timedelta(days=30))
        else:
            duration_days = payment.subscription_days or plan.duration_days or 30
            latest = (
                UserEntitlement.objects.filter(
                    user=payment.user,
                    scope=scope,
                    revoked_at__isnull=True,
                    is_sandbox=payment.is_sandbox,
                    ends_at__gt=now,
                )
                .order_by("-ends_at")
                .first()
            )
            starts_at = latest.ends_at if latest else now
            ends_at = starts_at + timedelta(days=duration_days)

        ent = UserEntitlement.objects.create(
            user=payment.user,
            scope=scope,
            source_type=EntitlementSourceType.PURCHASE,
            plan=plan,
            payment=payment,
            voucher=payment.voucher,
            ai_daily_limit=plan.ai_daily_limit or 0,
            starts_at=starts_at,
            ends_at=ends_at,
            is_sandbox=payment.is_sandbox,
            notes=f"خرید {plan.name_fa} ({plan.code})",
        )
        created_entitlements.append(ent)

    # Grant consumable credits (e.g. IELTS Mock packs / Human review)
    if plan.credits_granted and plan.credits_granted > 0 and plan.credit_type:
        credit_expiry = now + timedelta(days=plan.duration_days or 180)
        grant_credits(
            user=payment.user,
            credit_type=plan.credit_type,
            amount=plan.credits_granted,
            reason=f"خرید {plan.name_fa}",
            reference_id=str(payment.id),
            idempotency_key=f"payment:{payment.id}:{plan.credit_type}",
            payment=payment,
            expires_at=credit_expiry,
        )

    # Record coupon / referral redemption & reward referrer
    if payment.voucher_id:
        voucher = PromoVoucher.objects.select_for_update().get(pk=payment.voucher_id)
        _, created = VoucherRedemption.objects.get_or_create(
            voucher=voucher,
            user=payment.user,
            defaults={
                "payment": payment,
                "discount_toman": payment.discount_toman,
            },
        )
        if created:
            PromoVoucher.objects.filter(pk=voucher.pk).update(used_count=models.F("used_count") + 1)
            if (
                voucher.voucher_kind == VoucherKind.REFERRAL_CODE
                and voucher.owner_user_id
                and voucher.owner_user_id != payment.user_id
            ):
                _award_referral_bonus(voucher=voucher, payment=payment, now=now)

    return created_entitlements


def _award_referral_bonus(voucher: PromoVoucher, payment: PaymentTransaction, now: datetime) -> None:
    """Give the referrer +7 days of Self-Study Plus on their friend's first verified purchase."""
    referrer = voucher.owner_user
    if not referrer:
        return
    latest = (
        UserEntitlement.objects.filter(
            user=referrer,
            scope=SCOPE_SELF_STUDY,
            revoked_at__isnull=True,
            ends_at__gt=now,
        )
        .order_by("-ends_at")
        .first()
    )
    starts_at = latest.ends_at if latest else now
    ends_at = starts_at + timedelta(days=7)
    UserEntitlement.objects.create(
        user=referrer,
        scope=SCOPE_SELF_STUDY,
        source_type=EntitlementSourceType.REFERRAL_REWARD,
        voucher=voucher,
        ai_daily_limit=PLUS_AI_DAILY_LIMIT,
        starts_at=starts_at,
        ends_at=ends_at,
        is_sandbox=payment.is_sandbox,
        notes=f"پاداش ۷ روزه دعوت از دوست (کد {voucher.code})",
    )


@transaction.atomic
def revoke_entitlements_for_payment(payment: PaymentTransaction) -> int:
    """Revoke all UserEntitlement rows created by a refunded PaymentTransaction."""
    now = timezone.now()
    return UserEntitlement.objects.filter(
        payment=payment,
        revoked_at__isnull=True,
    ).update(revoked_at=now)


@transaction.atomic
def grant_admin_entitlement(
    target_user,
    scopes: list[str] | None = None,
    duration_days: int = 90,
    fixed_expires_at: datetime | None = None,
    ai_daily_limit: int = IELTS_PRO_AI_DAILY_LIMIT,
    reason: str = "اعطای دسترسی توسط مدیر سیستم",
) -> list[UserEntitlement]:
    """Unified admin grant that properly activates User.is_premium and scope checks."""
    now = timezone.now()
    scope_list = scopes or [SCOPE_ALL_ACCESS]
    created: list[UserEntitlement] = []
    for scope in scope_list:
        latest = (
            UserEntitlement.objects.filter(
                user=target_user,
                scope=scope,
                revoked_at__isnull=True,
                ends_at__gt=now,
            )
            .order_by("-ends_at")
            .first()
        )
        if fixed_expires_at:
            starts_at = now
            ends_at = max(fixed_expires_at, now + timedelta(days=1))
        else:
            starts_at = latest.ends_at if latest else now
            ends_at = starts_at + timedelta(days=max(1, int(duration_days)))
        created.append(
            UserEntitlement.objects.create(
                user=target_user,
                scope=scope,
                source_type=EntitlementSourceType.ADMIN_GRANT,
                ai_daily_limit=ai_daily_limit,
                starts_at=starts_at,
                ends_at=ends_at,
                is_sandbox=False,
                notes=reason,
            )
        )
    return created


def validate_voucher_for_checkout(
    user,
    code: str,
    plan: PlatformPricingPlan | None,
    base_amount_toman: Decimal,
) -> dict[str, Any]:
    """Validate a discount coupon or referral code for checkout and compute final amount."""
    normalized = (code or "").strip().upper()
    if not normalized:
        raise ValidationError("کد تخفیف وارد نشده است.")

    try:
        voucher = PromoVoucher.objects.select_related("plan").get(code=normalized)
    except PromoVoucher.DoesNotExist:
        raise ValidationError("کد تخفیف واردشده معتبر نیست.")

    now = timezone.now()
    if not voucher.is_active:
        raise ValidationError("این کد تخفیف غیرفعال شده است.")
    if voucher.expires_at and voucher.expires_at < now:
        raise ValidationError("مهلت استفاده از این کد تخفیف به پایان رسیده است.")
    if voucher.used_count >= voucher.max_uses:
        raise ValidationError("ظرفیت استفاده از این کد تخفیف تکمیل شده است.")
    if voucher.voucher_kind == VoucherKind.ENTITLEMENT_CODE:
        raise ValidationError("این یک کد فعال‌سازی لایسنس است؛ لطفاً از بخش «فعال‌سازی کد لایسنس» استفاده کنید.")
    if voucher.owner_user_id and user and getattr(user, "is_authenticated", False) and voucher.owner_user_id == user.id:
        raise ValidationError("نمی‌توانید از کد دعوت اختصاصی خودتان استفاده کنید.")
    if user and getattr(user, "is_authenticated", False):
        if VoucherRedemption.objects.filter(voucher=voucher, user=user).exists():
            raise ValidationError("شما قبلاً از این کد استفاده کرده‌اید.")

    if plan:
        if voucher.plan_id and voucher.plan_id != plan.id:
            raise ValidationError("این کد تخفیف فقط برای پلن مشخص‌شده معتبر است.")
        if voucher.applicable_families and plan.product_family not in voucher.applicable_families:
            raise ValidationError("این کد تخفیف شامل این دسته محصول نمی‌شود.")

    discount = Decimal("0")
    if voucher.discount_percent > 0:
        discount = (base_amount_toman * Decimal(voucher.discount_percent) / Decimal("100")).quantize(Decimal("1"))
        if voucher.max_discount_toman and voucher.max_discount_toman > 0:
            discount = min(discount, voucher.max_discount_toman)
    elif voucher.discount_amount_toman > 0:
        discount = voucher.discount_amount_toman

    # Ensure Shaparak minimum 10,000 Toman for paid gateway orders unless 100% free via redeem
    discount = min(discount, base_amount_toman)
    final_amount = base_amount_toman - discount
    if 0 < final_amount < Decimal("10000"):
        final_amount = Decimal("10000")
        discount = base_amount_toman - final_amount

    return {
        "voucher": voucher,
        "code": voucher.code,
        "voucher_kind": voucher.voucher_kind,
        "discount_percent": voucher.discount_percent,
        "original_amount_toman": int(base_amount_toman),
        "discount_toman": int(discount),
        "final_amount_toman": int(final_amount),
    }


@transaction.atomic
def redeem_entitlement_code(user, code: str) -> dict[str, Any]:
    """
    Atomically redeem a B2B school seat code or gift entitlement code.
    Grants all associated scopes and credits immediately without payment gateway.
    """
    if not user or not user.is_authenticated:
        raise PermissionDenied("برای فعال‌سازی کد لایسنس ابتدا وارد حساب کاربری شوید.")

    normalized = (code or "").strip().upper()
    if not normalized:
        raise ValidationError("لطفاً کد فعال‌سازی را وارد کنید.")

    from marketplace.subscriptions import lock_account

    lock_account(user.pk)
    try:
        voucher = PromoVoucher.objects.select_for_update().select_related("plan", "batch").get(code=normalized)
    except PromoVoucher.DoesNotExist:
        raise ValidationError("کد فعال‌سازی معتبر نیست. لطفاً حروف و خط‌تیره‌ها را بررسی کنید.")

    now = timezone.now()
    if not voucher.is_active:
        raise ValidationError("این کد غیرفعال شده است.")
    if voucher.expires_at and voucher.expires_at < now:
        raise ValidationError("مهلت فعال‌سازی این کد به پایان رسیده است.")
    if voucher.voucher_kind != VoucherKind.ENTITLEMENT_CODE:
        raise ValidationError("این کد تخفیف پرداخت است و باید در صفحه تسویه حساب وارد شود.")
    if voucher.used_count >= voucher.max_uses:
        raise ValidationError("این کد قبلاً استفاده شده و ظرفیت آن تکمیل است.")
    if VoucherRedemption.objects.filter(voucher=voucher, user=user).exists():
        raise ValidationError("شما قبلاً این کد را فعال کرده‌اید.")

    plan = voucher.plan
    scopes = list(voucher.grant_scopes or (plan.entitlement_scopes if plan else []) or [])
    if not scopes:
        raise ValidationError("هیچ دسترسی فعالی برای این کد تعریف نشده است.")

    fixed_exp = voucher.grant_fixed_expires_at or (plan.fixed_expires_at if plan else None)
    duration_days = voucher.grant_duration_days or (plan.duration_days if plan else 90)
    ai_limit = (plan.ai_daily_limit if plan else 0) or (
        PLUS_AI_DAILY_LIMIT if SCOPE_SELF_STUDY in scopes else 10
    )
    source_type = (
        EntitlementSourceType.B2B_SEAT
        if voucher.batch and voucher.batch.batch_type == VoucherBatchType.B2B_SEAT
        else EntitlementSourceType.VOUCHER
    )

    granted = []
    for scope in scopes:
        if fixed_exp:
            starts_at = now
            ends_at = max(fixed_exp, now + timedelta(days=1))
        else:
            latest = (
                UserEntitlement.objects.filter(
                    user=user,
                    scope=scope,
                    revoked_at__isnull=True,
                    ends_at__gt=now,
                )
                .order_by("-ends_at")
                .first()
            )
            starts_at = latest.ends_at if latest else now
            ends_at = starts_at + timedelta(days=duration_days)

        ent = UserEntitlement.objects.create(
            user=user,
            scope=scope,
            source_type=source_type,
            plan=plan,
            voucher=voucher,
            ai_daily_limit=ai_limit,
            starts_at=starts_at,
            ends_at=ends_at,
            is_sandbox=False,
            notes=f"فعال‌سازی با کد {voucher.code}" + (
                f" ({voucher.batch.organization_name})" if voucher.batch and voucher.batch.organization_name else ""
            ),
        )
        granted.append(ent)

    if plan and plan.credits_granted and plan.credit_type:
        grant_credits(
            user=user,
            credit_type=plan.credit_type,
            amount=plan.credits_granted,
            reason=f"فعال‌سازی کد {voucher.code}",
            reference_id=str(voucher.id),
            idempotency_key=f"voucher:{voucher.id}:{user.id}:{plan.credit_type}",
            expires_at=now + timedelta(days=duration_days),
        )

    VoucherRedemption.objects.create(
        voucher=voucher,
        user=user,
        discount_toman=plan.effective_price_toman if plan else Decimal("0"),
    )
    PromoVoucher.objects.filter(pk=voucher.pk).update(used_count=models.F("used_count") + 1)

    return {
        "code": voucher.code,
        "plan_name_fa": plan.name_fa if plan else "لایسنس اختصاصی ایندورا",
        "organization_name": voucher.batch.organization_name if voucher.batch else "",
        "granted_scopes": [e.scope for e in granted],
        "ends_at": granted[0].ends_at.isoformat() if granted else None,
        "entitlements": get_user_entitlement_snapshot(user),
    }


@transaction.atomic
def generate_b2b_voucher_batch(
    admin_user,
    *,
    name: str,
    organization_name: str = "",
    plan_code: str = "hs_grade12_1405",
    count: int = 20,
    prefix: str = "END",
    batch_type: str = VoucherBatchType.B2B_SEAT,
    expires_at: datetime | None = None,
    notes: str = "",
) -> tuple[VoucherBatch, list[str]]:
    """Admin helper to generate bulk single-use seat activation codes for schools/institutes."""
    if not (admin_user.is_staff or admin_user.is_superuser or getattr(admin_user, "role", "") == "administrator"):
        raise PermissionDenied("فقط مدیران سیستم مجاز به تولید کدهای لایسنس گروهی هستند.")
    if count < 1 or count > 500:
        raise ValidationError("تعداد کدها در هر دسته باید بین ۱ تا ۵۰۰ عدد باشد.")

    from marketplace.services import get_active_pricing_plans

    get_active_pricing_plans()
    try:
        plan = PlatformPricingPlan.objects.get(code=plan_code)
    except PlatformPricingPlan.DoesNotExist:
        raise ValidationError(f"پلن با شناسه '{plan_code}' یافت نشد.")

    clean_prefix = "".join(c for c in (prefix or "END").upper() if c.isalnum())[:6] or "END"
    batch = VoucherBatch.objects.create(
        name=name.strip() or f"دسته لایسنس {organization_name or plan.name_fa}",
        organization_name=organization_name.strip(),
        batch_type=batch_type,
        plan=plan,
        grant_scopes=list(plan.entitlement_scopes or []),
        grant_duration_days=plan.duration_days,
        grant_fixed_expires_at=plan.fixed_expires_at,
        total_codes=count,
        expires_at=expires_at or plan.fixed_expires_at,
        notes=notes,
        created_by=admin_user,
    )

    codes: list[str] = []
    vouchers_to_create: list[PromoVoucher] = []
    seen: set[str] = set()
    while len(codes) < count:
        p1 = "".join(secrets.choice(VOUCHER_ALPHABET) for _ in range(4))
        p2 = "".join(secrets.choice(VOUCHER_ALPHABET) for _ in range(4))
        code = f"{clean_prefix}-{p1}-{p2}"
        if code in seen or PromoVoucher.objects.filter(code=code).exists():
            continue
        seen.add(code)
        codes.append(code)
        vouchers_to_create.append(
            PromoVoucher(
                batch=batch,
                code=code,
                voucher_kind=VoucherKind.ENTITLEMENT_CODE,
                plan=plan,
                grant_scopes=list(plan.entitlement_scopes or []),
                grant_duration_days=plan.duration_days,
                grant_fixed_expires_at=plan.fixed_expires_at,
                max_uses=1,
                is_active=True,
                expires_at=batch.expires_at,
            )
        )

    PromoVoucher.objects.bulk_create(vouchers_to_create)
    return batch, codes
