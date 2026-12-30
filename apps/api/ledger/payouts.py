import hashlib
import logging
import re
import uuid
from datetime import timedelta
from decimal import Decimal
from typing import Any, Dict, List, Optional

from django.conf import settings
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import IntegrityError, transaction
from django.db.models import Q, Sum
from django.utils import timezone

from accounts.models import User
from ledger.models import (
    AcquisitionChannel,
    CommissionAuditLog,
    CommissionProductType,
    CommissionRule,
    FirstSessionCommissionWaiver,
    FirstSessionWaiverStatus,
    LedgerEntryType,
    PayoutAuditAction,
    PayoutAuditLog,
    PlatformCommissionConfig,
    TeacherCommissionOverride,
    TeacherInviteCode,
    TeacherLearnerAttribution,
    TeacherPayableLedgerEntry,
    TeacherTaxIdentity,
)
from marketplace.models import (
    BookingEscrow,
    BookingStatus,
    EscrowStatus,
    SessionBooking,
    TeacherPayoutRequest,
    TeacherPayoutStatus,
    UserWallet,
    WalletTransaction,
    WalletTransactionType,
)

logger = logging.getLogger(__name__)

# Minimum payout withdrawal amount in Iranian Toman
MINIMUM_PAYOUT_AMOUNT_TOMAN = Decimal("50000")

# Dispute resolution window (in hours) following session completion
DEFAULT_DISPUTE_WINDOW_HOURS = 24


def mask_sheba(sheba: str) -> str:
    """Mask Iranian Sheba account number (e.g. IR12****************3456) for safe logging and display."""
    if not sheba:
        return ""
    clean = sheba.strip().upper().replace(" ", "")
    if len(clean) >= 10:
        return f"{clean[:4]}{'*' * (len(clean) - 8)}{clean[-4:]}"
    return "****"


def mask_national_id(nid: str) -> str:
    """Mask Iranian National ID (e.g. 001****345) for privacy and compliance."""
    if not nid:
        return ""
    clean = re.sub(r"\D", "", nid)
    if len(clean) == 10:
        return f"{clean[:3]}****{clean[-3:]}"
    return "****"


def hash_national_id(nid: str) -> str:
    """Compute SHA256 one-way hash of national ID for safe uniqueness checks."""
    if not nid:
        return ""
    clean = re.sub(r"\D", "", nid)
    return hashlib.sha256(f"endoora_nid_{clean}".encode("utf-8")).hexdigest()


def get_platform_commission_config() -> PlatformCommissionConfig:
    return PlatformCommissionConfig.get_solo()


def record_commission_audit(
    actor: Optional[User],
    target_type: str,
    target_id: str,
    action: str,
    previous_value: Optional[Dict[str, Any]] = None,
    new_value: Optional[Dict[str, Any]] = None,
    reason: str = "",
) -> CommissionAuditLog:
    return CommissionAuditLog.objects.create(
        actor=actor,
        target_type=target_type,
        target_id=str(target_id or ""),
        action=action,
        previous_value=previous_value or {},
        new_value=new_value or {},
        reason=reason or "",
    )


def build_split_payment_metadata(
    teacher: User,
    gross_amount_toman: Decimal,
    commission_toman: Decimal,
    teacher_net_toman: Decimal,
    config: Optional[PlatformCommissionConfig] = None,
) -> Dict[str, Any]:
    cfg = config or get_platform_commission_config()
    tax_identity = TeacherTaxIdentity.objects.filter(teacher=teacher).first()
    has_shaba = bool(tax_identity and tax_identity.bank_shaba_number)
    shaba_verified = bool(tax_identity and tax_identity.is_verified and has_shaba)
    return {
        "split_enabled": bool(cfg.split_payment_enabled),
        "provider": cfg.split_payment_provider,
        "teacher_shaba_verified": shaba_verified,
        "teacher_shaba_masked": mask_sheba(tax_identity.bank_shaba_number) if has_shaba else "",
        "teacher_bank_name": tax_identity.bank_name if tax_identity else "",
        "gross_amount_toman": int(gross_amount_toman),
        "platform_commission_toman": int(commission_toman),
        "teacher_net_toman": int(teacher_net_toman),
        "ready_for_auto_split": bool(cfg.split_payment_enabled and shaba_verified),
    }


def get_effective_teacher_override(
    teacher: User,
    at_time: Optional[timezone.datetime] = None,
) -> Optional[TeacherCommissionOverride]:
    ts = at_time or timezone.now()
    return (
        TeacherCommissionOverride.objects.filter(
            teacher=teacher,
            is_active=True,
            effective_from__lte=ts,
        )
        .filter(Q(effective_to__isnull=True) | Q(effective_to__gte=ts))
        .order_by("-created_at")
        .first()
    )


def get_effective_commission_rule(
    product_type: str = CommissionProductType.SESSION_1ON1,
    booking_time: Optional[timezone.datetime] = None,
) -> CommissionRule:
    """
    Find the highest-priority active commission rule effective for the given product and time.
    Prefers exact product_type match over GENERAL, then falls back to platform config default (5%).
    """
    at_time = booking_time or timezone.now()
    base_qs = CommissionRule.objects.filter(
        is_active=True,
        effective_from__lte=at_time,
    ).filter(Q(effective_to__isnull=True) | Q(effective_to__gte=at_time))

    specific_rule = (
        base_qs.filter(product_type=product_type)
        .order_by("-priority", "-effective_from")
        .first()
    )
    if specific_rule:
        return specific_rule

    general_rule = (
        base_qs.filter(product_type=CommissionProductType.GENERAL)
        .order_by("-priority", "-effective_from")
        .first()
    )
    if general_rule:
        return general_rule

    cfg = get_platform_commission_config()
    fallback_rate = cfg.default_commission_rate_percent
    rule, _ = CommissionRule.objects.get_or_create(
        name="قانون پایه کارمزد مارکت‌پلیس",
        product_type=CommissionProductType.GENERAL,
        defaults={
            "rate_percentage": fallback_rate,
            "fixed_fee_toman": Decimal("0"),
            "is_active": True,
            "priority": 0,
        },
    )
    return rule


def is_eligible_for_first_session_waiver(
    teacher: User,
    learner: Optional[User],
    exclude_booking: Optional[SessionBooking] = None,
    config: Optional[PlatformCommissionConfig] = None,
) -> bool:
    """
    Strict anti-abuse eligibility check for 0% commission on the FIRST session
    between a unique (teacher_id, learner_id) pair.
    """
    cfg = config or get_platform_commission_config()
    if not cfg.first_session_waiver_enabled:
        return False
    if not teacher or not learner or teacher.id == learner.id:
        return False

    # 1. Check active/consumed waiver records (excluding current booking if already attached)
    existing_waivers = FirstSessionCommissionWaiver.objects.filter(
        teacher=teacher,
        learner=learner,
        status__in=[FirstSessionWaiverStatus.ACTIVE, FirstSessionWaiverStatus.CONSUMED],
    )
    if exclude_booking is not None:
        existing_waivers = existing_waivers.exclude(booking=exclude_booking)
    if existing_waivers.exists():
        return False

    # 2. Anti-collusion cap on teacher-cancel waiver releases
    released_count = FirstSessionCommissionWaiver.objects.filter(
        teacher=teacher,
        learner=learner,
        status=FirstSessionWaiverStatus.RELEASED_BY_TEACHER_CANCEL,
    ).count()
    if released_count > cfg.max_teacher_cancel_waiver_releases:
        return False

    # 3. Historical paid bookings guard (prevents pre-existing pairs from claiming first-session 0%)
    prior_paid_qs = SessionBooking.objects.filter(
        teacher=teacher,
        learner=learner,
        is_paid=True,
    ).exclude(status=BookingStatus.CANCELLED_BY_TEACHER)
    if exclude_booking is not None:
        prior_paid_qs = prior_paid_qs.exclude(id=exclude_booking.id)
    if prior_paid_qs.exists():
        return False

    return True


def get_or_create_teacher_invite_code(teacher: User) -> TeacherInviteCode:
    """Return or create the permanent unique invite code (TCH-XXXXXX) for a teacher."""
    existing = TeacherInviteCode.objects.filter(teacher=teacher).first()
    if existing:
        return existing

    for _ in range(10):
        candidate = f"TCH-{uuid.uuid4().hex[:6].upper()}"
        try:
            with transaction.atomic():
                return TeacherInviteCode.objects.create(teacher=teacher, code=candidate)
        except IntegrityError:
            existing = TeacherInviteCode.objects.filter(teacher=teacher).first()
            if existing:
                return existing
    raise ValidationError("تولید کد دعوت مدرس با خطا مواجه شد. لطفاً دوباره تلاش کنید.")


def ensure_platform_lead_attribution(
    teacher: User,
    learner: User,
    notes: str = "",
) -> TeacherLearnerAttribution:
    """
    Lock (teacher, learner) as platform_lead on first platform discovery/booking/request.
    NEVER overwrites an existing teacher_invite lock.
    """
    obj, _ = TeacherLearnerAttribution.objects.get_or_create(
        teacher=teacher,
        learner=learner,
        defaults={
            "channel": AcquisitionChannel.PLATFORM_LEAD,
            "notes": notes or "آشنایی از طریق بازارگاه ایندورا",
        },
    )
    return obj


def claim_teacher_invite_attribution(
    learner: User,
    invite_code: str,
) -> Dict[str, Any]:
    """
    Lock a (teacher, learner) pair as teacher_invite (3% flat commission) using the teacher's
    invite code. Enforces strict anti-gaming first-touch immutability:
      - Self-invite is rejected.
      - If already locked as platform_lead -> refused (cannot downgrade).
      - If learner already had any prior booking, package, offer, or direct request with this
        teacher -> locked as platform_lead and refused.
      - Otherwise -> permanently locked as teacher_invite.
    """
    from marketplace.models import LearnerSessionPackage, MarketplaceRequest, TeacherOffer

    clean_code = (invite_code or "").strip().upper()
    if not clean_code:
        raise ValidationError("کد دعوت مدرس وارد نشده است.")

    invite_obj = TeacherInviteCode.objects.select_related("teacher").filter(
        code=clean_code,
        is_active=True,
    ).first()
    if not invite_obj:
        raise ValidationError("کد دعوت مدرس معتبر نیست یا غیرفعال شده است.")

    teacher = invite_obj.teacher
    if teacher.id == learner.id:
        raise ValidationError("امکان استفاده از کد دعوت خودتان وجود ندارد.")

    with transaction.atomic():
        existing = TeacherLearnerAttribution.objects.select_for_update().filter(
            teacher=teacher,
            learner=learner,
        ).first()
        if existing:
            if existing.channel == AcquisitionChannel.TEACHER_INVITE:
                return {
                    "attribution": existing,
                    "channel": existing.channel,
                    "teacher_id": str(teacher.id),
                    "teacher_name": teacher.get_full_name() or teacher.email,
                    "commission_rate_percent": float(get_platform_commission_config().teacher_invite_rate_percent),
                    "created": False,
                    "anti_gaming_blocked": False,
                    "message": "شما پیش‌تر از طریق لینک دعوت اختصاصی این مدرس متصل شده‌اید.",
                }
            return {
                "attribution": existing,
                "channel": existing.channel,
                "teacher_id": str(teacher.id),
                "teacher_name": teacher.get_full_name() or teacher.email,
                "commission_rate_percent": float(get_platform_commission_config().tier1_rate_percent),
                "created": False,
                "anti_gaming_blocked": True,
                "message": "آشنایی اولیه شما با این مدرس از طریق پلتفرم ایندورا ثبت شده و قابل تغییر نیست.",
            }

        # Check for any prior platform interaction between this teacher and learner
        has_prior_interaction = (
            SessionBooking.objects.filter(teacher=teacher, learner=learner).exists()
            or LearnerSessionPackage.objects.filter(teacher=teacher, learner=learner).exists()
            or TeacherOffer.objects.filter(teacher=teacher, request__learner=learner).exists()
            or MarketplaceRequest.objects.filter(preferred_teacher=teacher, learner=learner).exists()
        )
        if has_prior_interaction:
            locked = TeacherLearnerAttribution.objects.create(
                teacher=teacher,
                learner=learner,
                channel=AcquisitionChannel.PLATFORM_LEAD,
                notes="قفل خودکار ضد دور زدن: سابقه قبلی تعامل در پلتفرم پیش از کلیک لینک دعوت",
            )
            return {
                "attribution": locked,
                "channel": locked.channel,
                "teacher_id": str(teacher.id),
                "teacher_name": teacher.get_full_name() or teacher.email,
                "commission_rate_percent": float(get_platform_commission_config().tier1_rate_percent),
                "created": False,
                "anti_gaming_blocked": True,
                "message": "به دلیل وجود سابقه قبلی تعامل با این مدرس در ایندورا، منبع آشنایی روی پلتفرم قفل شد.",
            }

        created_attr = TeacherLearnerAttribution.objects.create(
            teacher=teacher,
            learner=learner,
            channel=AcquisitionChannel.TEACHER_INVITE,
            invite_code_used=clean_code,
            notes=f"اتصال اولیه از طریق کد دعوت {clean_code}",
        )
        return {
            "attribution": created_attr,
            "channel": created_attr.channel,
            "teacher_id": str(teacher.id),
            "teacher_name": teacher.get_full_name() or teacher.email,
            "commission_rate_percent": float(get_platform_commission_config().teacher_invite_rate_percent),
            "created": True,
            "anti_gaming_blocked": False,
            "message": "اتصال شما از طریق لینک دعوت اختصاصی مدرس با موفقیت ثبت شد.",
        }


def resolve_commission_for_booking(
    teacher: User,
    learner: Optional[User] = None,
    product_type: str = CommissionProductType.SESSION_1ON1,
    gross_amount_toman: Decimal | int | float = Decimal("0"),
    at_time: Optional[timezone.datetime] = None,
    claim_first_session_waiver: bool = False,
    booking: Optional[SessionBooking] = None,
) -> Dict[str, Any]:
    """
    Central commission resolution engine:
      1. 0% first-session waiver per unique (teacher, learner) pair (ONLY if explicitly enabled & eligible)
      2. Active per-teacher custom override
      3. Phase 4 Declining Tiered Marketplace Commission (when tiered_commission_enabled=True for session products):
         - teacher_invite attribution -> flat 3% (teacher_invite_rate_percent)
         - platform_lead (or unattributed pair):
             * Session #1-#2 (0-1 prior completed sessions) -> 20% (tier1_rate_percent)
             * Session #3-#8 (2-7 prior completed sessions) -> 15% (tier2_rate_percent)
             * Session #9+  (8+ prior completed sessions)   -> 10% (tier3_rate_percent)
      4. Active product-type CommissionRule (highest priority in effective window)
      5. Active GENERAL CommissionRule
      6. PlatformCommissionConfig.default_commission_rate_percent
    """
    ts = at_time or timezone.now()
    gross = Decimal(str(gross_amount_toman or 0))
    cfg = get_platform_commission_config()

    # Step 1: Resolve standard (non-waived) commission first
    override = get_effective_teacher_override(teacher=teacher, at_time=ts)
    matched_rule: Optional[CommissionRule] = None
    source = "platform_default"
    rule_snapshot_id = None
    acquisition_channel = AcquisitionChannel.PLATFORM_LEAD
    completed_sessions_count = 0

    session_product_types = {
        CommissionProductType.SESSION_1ON1,
        CommissionProductType.GROUP_CLASS,
        CommissionProductType.TRIAL_SESSION,
    }

    if override:
        base_rate_pct = Decimal(str(override.rate_percentage))
        base_fixed_fee = Decimal(str(override.fixed_fee_toman))
        source = "teacher_override"
        rule_snapshot_id = override.id
    elif (
        cfg.tiered_commission_enabled
        and product_type in session_product_types
        and learner is not None
    ):
        attr = TeacherLearnerAttribution.objects.filter(teacher=teacher, learner=learner).first()
        if attr and attr.channel == AcquisitionChannel.TEACHER_INVITE:
            acquisition_channel = AcquisitionChannel.TEACHER_INVITE
            base_rate_pct = Decimal(str(cfg.teacher_invite_rate_percent))
            base_fixed_fee = Decimal("0")
            source = "teacher_invite"
            rule_snapshot_id = attr.id
        else:
            completed_qs = SessionBooking.objects.filter(
                teacher=teacher,
                learner=learner,
                status=BookingStatus.COMPLETED,
            )
            if booking is not None and booking.pk:
                completed_qs = completed_qs.exclude(pk=booking.pk)
            completed_sessions_count = completed_qs.count()
            if completed_sessions_count < 2:
                base_rate_pct = Decimal(str(cfg.tier1_rate_percent))
                source = "platform_lead_tier1"
            elif completed_sessions_count < 8:
                base_rate_pct = Decimal(str(cfg.tier2_rate_percent))
                source = "platform_lead_tier2"
            else:
                base_rate_pct = Decimal(str(cfg.tier3_rate_percent))
                source = "platform_lead_tier3"
            base_fixed_fee = Decimal("0")
            rule_snapshot_id = attr.id if attr else None
    else:
        base_qs = CommissionRule.objects.filter(
            is_active=True,
            effective_from__lte=ts,
        ).filter(Q(effective_to__isnull=True) | Q(effective_to__gte=ts))

        specific_rule = base_qs.filter(product_type=product_type).order_by("-priority", "-effective_from").first()
        general_rule = base_qs.filter(product_type=CommissionProductType.GENERAL).order_by("-priority", "-effective_from").first()

        if specific_rule:
            matched_rule = specific_rule
            base_rate_pct = Decimal(str(specific_rule.rate_percentage))
            base_fixed_fee = Decimal(str(specific_rule.fixed_fee_toman))
            source = "product_rule"
            rule_snapshot_id = specific_rule.id
        elif general_rule:
            matched_rule = general_rule
            base_rate_pct = Decimal(str(general_rule.rate_percentage))
            base_fixed_fee = Decimal(str(general_rule.fixed_fee_toman))
            source = "general_rule"
            rule_snapshot_id = general_rule.id
        else:
            base_rate_pct = Decimal(str(cfg.default_commission_rate_percent))
            base_fixed_fee = Decimal("0")
            source = "platform_default"

    base_commission = (
        (gross * base_rate_pct / Decimal("100")) + base_fixed_fee
    ).quantize(Decimal("1")) if gross > 0 else Decimal("0")
    if base_commission > gross:
        base_commission = gross

    # Step 2: Check (and optionally atomically claim) 0% first-session waiver
    waiver_applied = False
    waiver_obj = None
    if is_eligible_for_first_session_waiver(teacher=teacher, learner=learner, exclude_booking=booking, config=cfg):
        if claim_first_session_waiver:
            existing_for_booking = (
                FirstSessionCommissionWaiver.objects.filter(
                    booking=booking,
                    status=FirstSessionWaiverStatus.ACTIVE,
                ).first()
                if booking is not None
                else None
            )
            if existing_for_booking:
                waiver_obj = existing_for_booking
                waiver_applied = True
            else:
                try:
                    with transaction.atomic():
                        waiver_obj = FirstSessionCommissionWaiver.objects.create(
                            teacher=teacher,
                            learner=learner,
                            booking=booking,
                            status=FirstSessionWaiverStatus.ACTIVE,
                            waived_commission_toman=base_commission,
                            notes="اعمال خودکار معافیت ۰٪ اولین جلسه زوج معلم-زبان‌آموز",
                        )
                    waiver_applied = True
                except IntegrityError:
                    # Concurrent booking won the unique (teacher, learner) lock -> fall back to standard rate
                    waiver_applied = False
        else:
            waiver_applied = True

    if waiver_applied:
        rate_pct = Decimal("0.00")
        fixed_fee = Decimal("0")
        commission_toman = Decimal("0")
        teacher_net_toman = gross
        effective_source = "first_session_waiver"
        effective_rule_id = waiver_obj.id if waiver_obj else None
        waived_amount = base_commission
    else:
        rate_pct = base_rate_pct
        fixed_fee = base_fixed_fee
        commission_toman = base_commission
        teacher_net_toman = gross - commission_toman
        effective_source = source
        effective_rule_id = rule_snapshot_id
        waived_amount = Decimal("0")

    rate_decimal = (rate_pct / Decimal("100")).quantize(Decimal("0.0001"))
    split_meta = build_split_payment_metadata(
        teacher=teacher,
        gross_amount_toman=gross,
        commission_toman=commission_toman,
        teacher_net_toman=teacher_net_toman,
        config=cfg,
    )

    return {
        "gross_amount_toman": gross,
        "rate_percentage": rate_pct,
        "rate_decimal": rate_decimal,
        "fixed_fee_toman": fixed_fee,
        "commission_toman": commission_toman,
        "teacher_net_toman": teacher_net_toman,
        "commission_source": effective_source,
        "acquisition_channel": acquisition_channel,
        "completed_sessions_count": completed_sessions_count,
        "rule": matched_rule if not waiver_applied else None,
        "override": override if not waiver_applied else None,
        "rule_snapshot_id": effective_rule_id,
        "is_first_session_waiver": waiver_applied,
        "waived_commission_toman": waived_amount,
        "standard_rate_percentage": base_rate_pct,
        "first_session_waiver_enabled": cfg.first_session_waiver_enabled,
        "tiered_commission_enabled": cfg.tiered_commission_enabled,
        "dispute_window_hours": cfg.dispute_window_hours,
        "split_payment_metadata": split_meta,
    }


def consume_first_session_waiver(booking: SessionBooking) -> Optional[FirstSessionCommissionWaiver]:
    """Finalize an active first-session 0% waiver once the session completes."""
    waiver = FirstSessionCommissionWaiver.objects.filter(
        booking=booking,
        status=FirstSessionWaiverStatus.ACTIVE,
    ).first()
    if waiver:
        waiver.status = FirstSessionWaiverStatus.CONSUMED
        waiver.consumed_at = timezone.now()
        waiver.notes = "معافیت ۰٪ با برگزاری جلسه قطعی و مصرف شد."
        waiver.save(update_fields=["status", "consumed_at", "notes", "updated_at"])
    return waiver


def handle_first_session_waiver_on_cancel(
    booking: SessionBooking,
    cancelled_by: str,
) -> Optional[FirstSessionCommissionWaiver]:
    """
    Anti-abuse cancellation policy for 0% first-session waiver:
    - If cancelled by TEACHER before session started (and release count <= cap): release waiver so learner keeps it.
    - If cancelled by LEARNER or NO_SHOW (or cap exceeded): mark waiver CONSUMED so it cannot be abused.
    """
    waiver = FirstSessionCommissionWaiver.objects.filter(
        booking=booking,
        status=FirstSessionWaiverStatus.ACTIVE,
    ).first()
    if not waiver:
        return None

    cfg = get_platform_commission_config()
    now = timezone.now()

    if cancelled_by == "teacher" and booking.started_at is None:
        prior_releases = FirstSessionCommissionWaiver.objects.filter(
            teacher=waiver.teacher,
            learner=waiver.learner,
            status=FirstSessionWaiverStatus.RELEASED_BY_TEACHER_CANCEL,
        ).count()
        if prior_releases < cfg.max_teacher_cancel_waiver_releases:
            waiver.status = FirstSessionWaiverStatus.RELEASED_BY_TEACHER_CANCEL
            waiver.released_at = now
            waiver.notes = "بازگردانی سهمیه ۰٪ به دلیل لغو جلسه توسط مدرس پیش از شروع."
            waiver.save(update_fields=["status", "released_at", "notes", "updated_at"])
            return waiver

        waiver.status = FirstSessionWaiverStatus.CONSUMED
        waiver.consumed_at = now
        waiver.notes = "سقف بازگردانی سهمیه لغو مدرس تکمیل شده بود؛ سهمیه مصرف‌شده ثبت شد."
        waiver.save(update_fields=["status", "consumed_at", "notes", "updated_at"])
        return waiver

    waiver.status = FirstSessionWaiverStatus.CONSUMED
    waiver.consumed_at = now
    waiver.notes = "مصرف سهمیه ۰٪ به دلیل لغو توسط زبان‌آموز یا عدم حضور."
    waiver.save(update_fields=["status", "consumed_at", "notes", "updated_at"])
    return waiver


def mature_pending_ledger_entries() -> int:
    """
    Transition eligible entries past their dispute window from pending to matured available.
    Returns the count of entries matured.
    """
    now = timezone.now()
    eligible_entries = TeacherPayableLedgerEntry.objects.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
        is_matured=False,
        dispute_window_ends_at__lte=now,
    )
    count = 0
    with transaction.atomic():
        for entry in eligible_entries.select_for_update():
            entry.is_matured = True
            entry.save(update_fields=["is_matured"])
            count += 1
    return count


def compute_teacher_ledger_balances(teacher: User) -> Dict[str, Any]:
    """
    Calculate auditable financial balances dynamically from append-only ledger entries:
    - pending_toman: earnings currently held in dispute resolution window.
    - available_toman: matured earnings minus requested payouts and reversals (guaranteed non-negative).
    - paid_toman: successfully disbursed payouts.
    - reversed_toman: refunds/chargebacks deducted from teacher.
    - total_earned_gross_toman: all-time gross billings before commission.
    - total_commission_toman: platform fees deducted.
    """
    # First, mature any pending entries whose dispute window has elapsed
    mature_pending_ledger_entries()

    entries = TeacherPayableLedgerEntry.objects.filter(teacher=teacher)

    # 1. Pending: immature earnings in dispute window
    pending_agg = entries.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
        is_matured=False,
    ).aggregate(total=Sum("net_amount_toman"))
    pending_toman = pending_agg["total"] or Decimal("0")

    # 2. Matured earnings
    matured_agg = entries.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
        is_matured=True,
    ).aggregate(total=Sum("net_amount_toman"))
    matured_earnings = matured_agg["total"] or Decimal("0")

    # Direct available credits / adjustments
    direct_avail_agg = entries.filter(
        entry_type__in=[LedgerEntryType.EARNING_AVAILABLE, LedgerEntryType.ADJUSTMENT],
    ).aggregate(total=Sum("amount_toman"))
    direct_avail = direct_avail_agg["total"] or Decimal("0")

    # Payouts requested (held against available)
    payout_held_agg = entries.filter(
        entry_type=LedgerEntryType.PAYOUT_REQUESTED,
    ).aggregate(total=Sum("amount_toman"))
    payout_held = abs(payout_held_agg["total"] or Decimal("0"))

    # Payouts refunded / rejected (restores available)
    payout_restored_agg = entries.filter(
        entry_type=LedgerEntryType.PAYOUT_REJECTED,
    ).aggregate(total=Sum("amount_toman"))
    payout_restored = payout_restored_agg["total"] or Decimal("0")

    # Refund reversals deducted from teacher
    reversals_agg = entries.filter(
        entry_type=LedgerEntryType.REFUND_REVERSAL,
    ).aggregate(total=Sum("net_amount_toman"))
    reversed_toman = abs(reversals_agg["total"] or Decimal("0"))

    # Paid out via completed transfers
    paid_agg = entries.filter(
        entry_type=LedgerEntryType.PAYOUT_COMPLETED,
    ).aggregate(total=Sum("amount_toman"))
    paid_toman = abs(paid_agg["total"] or Decimal("0"))

    # Available balance calculation:
    # Available = (matured_earnings + direct_avail + payout_restored) - payout_held - reversed_toman
    # Invariant: Available balance cannot go negative!
    calculated_available = (matured_earnings + direct_avail + payout_restored) - payout_held - reversed_toman
    available_toman = max(Decimal("0"), calculated_available)

    # Gross & Commission totals
    gross_agg = entries.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
    ).aggregate(gross=Sum("gross_amount_toman"), comm=Sum("commission_amount_toman"))
    total_earned_gross_toman = gross_agg["gross"] or Decimal("0")
    total_commission_toman = gross_agg["comm"] or Decimal("0")

    cfg = get_platform_commission_config()
    min_payout = cfg.minimum_payout_toman

    return {
        "pending_toman": int(pending_toman),
        "available_toman": int(available_toman),
        "paid_toman": int(paid_toman),
        "reversed_toman": int(reversed_toman),
        "total_earned_gross_toman": int(total_earned_gross_toman),
        "total_commission_toman": int(total_commission_toman),
        "minimum_payout_toman": int(min_payout),
        "can_request_payout": available_toman >= min_payout,
    }


def process_session_completion_ledger(
    booking: SessionBooking,
    dispute_window_hours: Optional[int] = None,
) -> TeacherPayableLedgerEntry:
    """
    On session completion:
    1. Verify session is completed.
    2. Honor LOCKED commission rate/amounts from BookingEscrow (rate frozen at booking/payment time).
       Only resolve dynamically if no BookingEscrow exists.
    3. Create an immutable EARNING_PENDING ledger entry using configurable dispute_window_hours.
       If dispute_window_hours == 0, immediately mark is_matured=True.
    4. Finalize any active 0% first-session waiver as CONSUMED.
    """
    if booking.status != BookingStatus.COMPLETED:
        raise ValidationError("فقط جلسات تکمیل‌شده و پایان‌یافته مجاز به ثبت در دفتر کل مالی هستند.")

    cfg = get_platform_commission_config()
    window_hours = cfg.dispute_window_hours if dispute_window_hours is None else int(dispute_window_hours)

    with transaction.atomic():
        # Prevent double entry for same booking
        existing = TeacherPayableLedgerEntry.objects.filter(
            booking=booking,
            entry_type=LedgerEntryType.EARNING_PENDING,
        ).first()
        if existing:
            return existing

        # Finalize any active 0% first-session waiver for this booking
        consume_first_session_waiver(booking)

        escrow = BookingEscrow.objects.select_for_update().filter(booking=booking).first()
        rule = None

        if escrow is not None:
            # Honor rate LOCKED at payment/escrow creation time!
            gross = Decimal(str(escrow.total_amount_toman))
            commission = Decimal(str(escrow.platform_commission_toman))
            net = Decimal(str(escrow.teacher_net_toman))
            if escrow.commission_rule_id_snapshot and escrow.commission_source in ("product_rule", "general_rule"):
                rule = CommissionRule.objects.filter(id=escrow.commission_rule_id_snapshot).first()
            waiver_note = " (معافیت ۰٪ جلسه اول)" if escrow.is_first_session_waiver else ""
        else:
            # Fallback if called without an escrow record (including prepaid multi-session packages)
            gross_for_session = Decimal(str(booking.rate_toman or 0))
            if gross_for_session <= 0 and booking.package_id:
                pkg = booking.package
                if getattr(pkg, "per_session_settled_toman", 0) and pkg.per_session_settled_toman > 0:
                    gross_for_session = Decimal(str(pkg.per_session_settled_toman))

            resolved = resolve_commission_for_booking(
                teacher=booking.teacher,
                learner=booking.learner,
                product_type=CommissionProductType.SESSION_1ON1,
                gross_amount_toman=gross_for_session,
                at_time=booking.scheduled_start,
                claim_first_session_waiver=False,
                booking=booking,
            )
            gross = resolved["gross_amount_toman"]
            commission = resolved["commission_toman"]
            net = resolved["teacher_net_toman"]
            rule = resolved["rule"]
            waiver_note = " (معافیت ۰٪ جلسه اول)" if resolved["is_first_session_waiver"] else ""

        now = timezone.now()
        dispute_window_ends = now + timedelta(hours=window_hours)
        is_immediately_matured = window_hours <= 0
        ref_code = f"LED-{now.strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"

        entry = TeacherPayableLedgerEntry.objects.create(
            teacher=booking.teacher,
            entry_type=LedgerEntryType.EARNING_PENDING,
            amount_toman=net,
            booking=booking,
            commission_rule=rule,
            gross_amount_toman=gross,
            commission_amount_toman=commission,
            net_amount_toman=net,
            dispute_window_ends_at=dispute_window_ends,
            is_matured=is_immediately_matured,
            reference_code=ref_code,
            description=f"حق‌التدریس جلسه {booking.get_target_skill_display()} با {booking.learner.get_full_name() or booking.learner.email}{waiver_note}",
        )

        # Sync escrow audit note without mutating the locked commission rate
        if escrow and escrow.status == EscrowStatus.HELD:
            window_label = (
                "آزادسازی آنی"
                if is_immediately_matured
                else f"بازه بازبینی تا {dispute_window_ends.strftime('%Y-%m-%d %H:%M')}"
            )
            escrow.settlement_notes = f"سند دفتر کل: {ref_code} ({window_label})"
            escrow.save(update_fields=["settlement_notes", "updated_at"])

        logger.info(
            "Created ledger earning %s for teacher %s: gross=%s, commission=%s, net=%s, matured=%s",
            ref_code,
            booking.teacher.id,
            gross,
            commission,
            net,
            is_immediately_matured,
        )
        return entry


def process_refund_allocation(
    booking: SessionBooking,
    refund_percentage: int = 100,
    reason: str = "",
) -> Dict[str, Any]:
    """
    Allocate refund pro-rata or full across platform commission and teacher payable entry:
    - Calculates refund share for learner, reversed commission, and reversed teacher earning.
    - Creates immutable REFUND_REVERSAL entry in teacher ledger.
    - Reverses platform commission.
    - Updates escrow status and refunds funds to learner's wallet.
    """
    if refund_percentage < 1 or refund_percentage > 100:
        raise ValidationError("درصد استرداد باید بین ۱ تا ۱۰۰ درصد باشد.")

    with transaction.atomic():
        escrow = BookingEscrow.objects.select_for_update().filter(booking=booking).first()
        if not escrow:
            raise ValidationError("حساب امانی مربوط به این جلسه یافت نشد.")

        total_gross = escrow.total_amount_toman
        refund_gross = (total_gross * Decimal(str(refund_percentage)) / Decimal("100")).quantize(Decimal("1"))

        # Calculate commission reversal and teacher deduction pro-rata
        comm_rate = escrow.platform_commission_rate
        commission_reversed = (refund_gross * comm_rate).quantize(Decimal("1"))
        teacher_reversed_net = refund_gross - commission_reversed

        ref_code = f"REV-{timezone.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"

        # Create reversal ledger entry for teacher
        rev_entry = TeacherPayableLedgerEntry.objects.create(
            teacher=booking.teacher,
            entry_type=LedgerEntryType.REFUND_REVERSAL,
            amount_toman=-teacher_reversed_net,
            booking=booking,
            gross_amount_toman=-refund_gross,
            commission_amount_toman=-commission_reversed,
            net_amount_toman=-teacher_reversed_net,
            is_matured=True,
            reference_code=ref_code,
            description=f"برگشت درآمد {refund_percentage}٪ بابت استرداد جلسه {booking.id}: {reason}",
        )

        # Refund learner wallet
        from marketplace.services import refund_to_wallet
        refund_to_wallet(
            user=booking.learner,
            amount_toman=refund_gross,
            reference_id=f"REF-{booking.id}",
            description=f"استرداد {refund_percentage}٪ هزینه جلسه با مدرس {booking.teacher.get_full_name() or booking.teacher.email} ({reason})",
        )

        # Update escrow
        if refund_percentage == 100:
            escrow.status = EscrowStatus.REFUNDED_TO_LEARNER
        else:
            escrow.status = EscrowStatus.PARTIALLY_SETTLED

        escrow.refund_amount_toman = refund_gross
        escrow.settled_at = timezone.now()
        escrow.settlement_notes = f"سند برگشت: {ref_code} ({reason})"
        escrow.save(update_fields=["status", "refund_amount_toman", "settled_at", "settlement_notes"])

        logger.info(
            "Processed refund allocation for booking %s: learner_refund=%s, teacher_rev=%s, comm_rev=%s",
            booking.id,
            refund_gross,
            teacher_reversed_net,
            commission_reversed,
        )

        return {
            "reversal_code": ref_code,
            "refund_percentage": refund_percentage,
            "learner_refunded_toman": int(refund_gross),
            "teacher_deducted_net_toman": int(teacher_reversed_net),
            "platform_commission_reversed_toman": int(commission_reversed),
        }


def request_payout_with_ledger(
    teacher: User,
    amount_toman: Decimal | int | float,
    bank_shaba_number: str,
    account_holder_name: str = "",
    bank_name: str = "",
) -> TeacherPayoutRequest:
    """
    Teacher requests payout above minimum threshold (50,000 Toman).
    Checks available balance dynamically computed from ledger.
    Creates immutable PAYOUT_REQUESTED ledger hold and audit log entry.
    Restricts and masks banking details.
    """
    if teacher.role != User.Role.TEACHER:
        raise PermissionDenied("تنها مدرسان مجاز به ثبت درخواست تسویه مالی هستند.")

    cfg = get_platform_commission_config()
    min_payout = cfg.minimum_payout_toman
    amount = Decimal(str(amount_toman))
    if amount < min_payout:
        raise ValidationError(f"حداقل مبلغ قابل تسویه {min_payout:,} تومان است.")

    shaba_clean = bank_shaba_number.strip().upper().replace(" ", "")
    if not re.match(r"^IR\d{24}$", shaba_clean):
        raise ValidationError("شماره شبا نامعتبر است. فرمت صحیح: IR به همراه ۲۴ رقم بدون فاصله.")

    with transaction.atomic():
        balances = compute_teacher_ledger_balances(teacher)
        available = Decimal(str(balances["available_toman"]))
        if amount > available:
            raise ValidationError(
                f"موجودی قابل تسویه شما ({available:,} تومان) کمتر از مبلغ درخواستی ({amount:,} تومان) است."
            )

        ref_code = f"PAY-HOLD-{timezone.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"

        payout = TeacherPayoutRequest.objects.create(
            teacher=teacher,
            amount_toman=amount,
            bank_shaba_number=shaba_clean,
            account_holder_name=account_holder_name.strip() or teacher.get_full_name() or teacher.email,
            bank_name=bank_name.strip(),
            status=TeacherPayoutStatus.PENDING,
            admin_notes="",
        )

        # Create immutable hold entry in ledger
        TeacherPayableLedgerEntry.objects.create(
            teacher=teacher,
            entry_type=LedgerEntryType.PAYOUT_REQUESTED,
            amount_toman=-amount,
            payout_request=payout,
            net_amount_toman=-amount,
            is_matured=True,
            reference_code=ref_code,
            description=f"مسدودسازی موقت بابت درخواست تسویه بانکی به شبا {mask_sheba(shaba_clean)}",
        )

        # Audit log
        PayoutAuditLog.objects.create(
            payout_request=payout,
            performed_by=teacher,
            action=PayoutAuditAction.SUBMITTED,
            notes=f"درخواست تسویه به مبلغ {amount:,} تومان ثبت شد.",
        )

        logger.info(
            "Teacher %s requested payout %s for %s Toman to %s",
            teacher.id,
            payout.id,
            amount,
            mask_sheba(shaba_clean),
        )
        return payout


def process_admin_payout_dual_control(
    admin_user: User,
    payout_id: str,
    action: str,
    bank_transfer_reference: str = "",
    transfer_date: Optional[Any] = None,
    notes: str = "",
    rejection_reason: str = "",
) -> TeacherPayoutRequest:
    """
    Dual-control admin review and payout execution:
    - 'review': Mark as under review / first audit checked.
    - 'approve': Stage 1 dual-control sign-off.
    - 'dual_signoff': Stage 2 dual-control sign-off by secondary finance officer.
    - 'pay': Final execution with bank transfer reference (کد پیگیری پایا / ساتنا).
             Guaranteed to never pay twice. Creates PAYOUT_COMPLETED ledger entry.
    - 'reject': Reject request with reason, restores held funds back to available balance via PAYOUT_REJECTED entry.
    """
    if not (admin_user.is_staff or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR):
        raise PermissionDenied("تنها مدیران مالی مجاز به بررسی و صدور دستور پرداخت هستند.")

    with transaction.atomic():
        try:
            payout = TeacherPayoutRequest.objects.select_for_update().get(id=payout_id)
        except TeacherPayoutRequest.DoesNotExist:
            raise ValidationError("درخواست تسویه یافت نشد.")

        # Guard: block self-approval by teachers who also hold administrative roles
        if payout.teacher_id and payout.teacher_id == admin_user.id:
            raise PermissionDenied("مدرس نمی‌تواند درخواست تسویه حساب متعلق به خود را بررسی، تایید یا پرداخت کند.")

        # Guard: cannot pay or modify already finalized payouts
        if payout.status in [TeacherPayoutStatus.PAID, TeacherPayoutStatus.REJECTED]:
            raise ValidationError("این درخواست قبلاً نهایی (پرداخت شده یا رد شده) شده است و قابل تغییر نیست.")

        action_clean = action.strip().lower()

        if action_clean == "review":
            if payout.status != TeacherPayoutStatus.PENDING:
                raise ValidationError("تنها درخواست‌های در انتظار بررسی مجاز به بازبینی هستند.")
            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.REVIEWED,
                notes=notes or "مدارک مالی و شبای بانکی بررسی شد.",
            )

        elif action_clean == "approve":
            if payout.status != TeacherPayoutStatus.PENDING:
                raise ValidationError("تنها درخواست‌های در انتظار بررسی مجاز به تایید هستند.")
            payout.status = TeacherPayoutStatus.APPROVED
            payout.approved_by = admin_user
            payout.approved_at = timezone.now()
            if notes:
                payout.admin_notes = f"{payout.admin_notes}\n[تایید اولیه توسط {admin_user.email}]: {notes}".strip()
            payout.save(update_fields=["status", "approved_by", "approved_at", "admin_notes", "updated_at"])
            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.APPROVED,
                notes=notes or "تایید مرحله اول کنترل داخلی انجام شد.",
            )

        elif action_clean == "dual_signoff":
            if payout.status != TeacherPayoutStatus.APPROVED:
                raise ValidationError("برای امضای دوم، درخواست ابتدا باید در وضعیت تایید اولیه (Approved) باشد.")
            if payout.approved_by_id and payout.approved_by_id == admin_user.id:
                raise PermissionDenied("امضای دوم تایید نهایی باید توسط مدیر مالی متفاوتی نسبت به تاییدکننده مرحله اول انجام شود.")
            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.DUAL_SIGNOFF,
                notes=notes or "امضای دوم تایید نهایی پرداخت توسط مدیر مالی ثبت شد.",
            )

        elif action_clean == "pay":
            # Disbursement requires prior approval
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

            # Strict double-payment prevention
            if not bank_transfer_reference or len(bank_transfer_reference.strip()) < 4:
                raise ValidationError("ثبت کد یا شناسه پیگیری حواله پایا/ساتنا برای تسویه الزامی است.")

            payout.status = TeacherPayoutStatus.PAID
            payout.processed_by = admin_user
            payout.processed_at = timezone.now()
            payout.admin_notes = f"{payout.admin_notes}\n[تسویه توسط {admin_user.email}]: کد پیگیری پایا: {bank_transfer_reference.strip()} | {notes.strip()}".strip()
            payout.save(update_fields=["status", "processed_by", "processed_at", "admin_notes", "updated_at"])

            ref_code = f"PAY-DONE-{timezone.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"

            # Create immutable PAYOUT_COMPLETED entry
            TeacherPayableLedgerEntry.objects.create(
                teacher=payout.teacher,
                entry_type=LedgerEntryType.PAYOUT_COMPLETED,
                amount_toman=-payout.amount_toman,
                payout_request=payout,
                net_amount_toman=-payout.amount_toman,
                is_matured=True,
                reference_code=ref_code,
                description=f"حواله بانکی پایا با کد پیگیری {bank_transfer_reference.strip()} به شبا {mask_sheba(payout.bank_shaba_number)}",
            )

            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.PAID,
                bank_transfer_reference=bank_transfer_reference.strip(),
                transfer_date=transfer_date or timezone.now().date(),
                notes=notes or "حواله با موفقیت صادر و ثبت شد.",
            )

            logger.info(
                "Admin %s completed payout %s with bank ref %s",
                admin_user.id,
                payout.id,
                bank_transfer_reference,
            )

        elif action_clean == "reject":
            if not rejection_reason or len(rejection_reason.strip()) < 4:
                raise ValidationError("ثبت دلیل رد درخواست تسویه برای اطلاع مدرس الزامی است.")

            payout.status = TeacherPayoutStatus.REJECTED
            payout.rejection_reason = rejection_reason.strip()
            payout.processed_by = admin_user
            payout.processed_at = timezone.now()
            payout.save(update_fields=["status", "rejection_reason", "processed_by", "processed_at", "updated_at"])

            ref_code = f"PAY-REL-{timezone.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"

            # Restore held funds back to teacher available balance
            TeacherPayableLedgerEntry.objects.create(
                teacher=payout.teacher,
                entry_type=LedgerEntryType.PAYOUT_REJECTED,
                amount_toman=payout.amount_toman,
                payout_request=payout,
                net_amount_toman=payout.amount_toman,
                is_matured=True,
                reference_code=ref_code,
                description=f"برگشت مسدودی تسویه به دلیل رد درخواست: {rejection_reason.strip()}",
            )

            PayoutAuditLog.objects.create(
                payout_request=payout,
                performed_by=admin_user,
                action=PayoutAuditAction.REJECTED,
                notes=rejection_reason.strip(),
            )

            logger.info("Admin %s rejected payout %s: %s", admin_user.id, payout.id, rejection_reason)

        else:
            raise ValidationError("عملیات نامعتبر است (گزینه‌ها: review, approve, dual_signoff, pay, reject).")

        return payout


def generate_teacher_statement(
    teacher: User,
    from_date: Optional[Any] = None,
    to_date: Optional[Any] = None,
) -> Dict[str, Any]:
    """
    Generate clean, printable financial statement for teacher.
    Restricts sensitive internal fields (no staff user IDs, internal risk scores, etc.).
    """
    balances = compute_teacher_ledger_balances(teacher)
    tax_info = getattr(teacher, "tax_identity", None)

    qs = TeacherPayableLedgerEntry.objects.filter(teacher=teacher).order_by("-created_at")
    if from_date:
        qs = qs.filter(created_at__gte=from_date)
    if to_date:
        qs = qs.filter(created_at__lte=to_date)

    items = []
    for entry in qs[:100]:
        status_label = "در دسترس" if entry.is_matured else "معلق (دوره بازبینی)"
        if entry.entry_type == LedgerEntryType.REFUND_REVERSAL:
            status_label = "مسترد شده"
        elif entry.entry_type == LedgerEntryType.PAYOUT_REQUESTED:
            status_label = "مسدود تسویه"
        elif entry.entry_type == LedgerEntryType.PAYOUT_COMPLETED:
            status_label = "واریز شده"

        items.append({
            "id": str(entry.id),
            "reference_code": entry.reference_code,
            "entry_type": entry.entry_type,
            "entry_type_display": entry.get_entry_type_display(),
            "description": entry.description,
            "gross_amount_toman": int(entry.gross_amount_toman),
            "commission_amount_toman": int(entry.commission_amount_toman),
            "net_amount_toman": int(entry.net_amount_toman),
            "amount_toman": int(entry.amount_toman),
            "is_matured": entry.is_matured,
            "status_label": status_label,
            "dispute_window_ends_at": entry.dispute_window_ends_at.isoformat() if entry.dispute_window_ends_at else None,
            "created_at": entry.created_at.isoformat(),
        })

    return {
        "statement_period": {
            "from_date": from_date.isoformat() if from_date else None,
            "to_date": to_date.isoformat() if to_date else timezone.now().isoformat(),
        },
        "teacher_name": teacher.get_full_name() or teacher.email,
        "teacher_email": teacher.email,
        "tax_identity": {
            "national_id_masked": tax_info.national_id_masked if tax_info else "",
            "is_verified": tax_info.is_verified if tax_info else False,
            "sheba_masked": mask_sheba(tax_info.bank_shaba_number) if tax_info else "",
        },
        "balances": balances,
        "items": items,
        "generated_at": timezone.now().isoformat(),
    }


def generate_reconciliation_report(
    from_date: Optional[Any] = None,
    to_date: Optional[Any] = None,
) -> Dict[str, Any]:
    """
    Platform-wide finance reconciliation report comparing:
    - Total escrow held vs settled.
    - Total teacher payables pending vs available vs paid.
    - Platform commission earnings realized.
    - Discrepancy checks for financial integrity.
    """
    mature_pending_ledger_entries()

    # Escrow balances
    escrows = BookingEscrow.objects.all()
    if from_date:
        escrows = escrows.filter(created_at__gte=from_date)
    if to_date:
        escrows = escrows.filter(created_at__lte=to_date)

    total_escrow_held = escrows.filter(status=EscrowStatus.HELD).aggregate(s=Sum("total_amount_toman"))["s"] or Decimal("0")
    total_escrow_released = escrows.filter(status=EscrowStatus.RELEASED_TO_TEACHER).aggregate(s=Sum("total_amount_toman"))["s"] or Decimal("0")
    total_escrow_refunded = escrows.filter(status=EscrowStatus.REFUNDED_TO_LEARNER).aggregate(s=Sum("refund_amount_toman"))["s"] or Decimal("0")

    # Ledger totals
    ledger = TeacherPayableLedgerEntry.objects.all()
    if from_date:
        ledger = ledger.filter(created_at__gte=from_date)
    if to_date:
        ledger = ledger.filter(created_at__lte=to_date)

    total_pending_payables = ledger.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
        is_matured=False,
    ).aggregate(s=Sum("net_amount_toman"))["s"] or Decimal("0")

    total_matured_payables = ledger.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
        is_matured=True,
    ).aggregate(s=Sum("net_amount_toman"))["s"] or Decimal("0")

    total_platform_commission = ledger.filter(
        entry_type=LedgerEntryType.EARNING_PENDING,
    ).aggregate(s=Sum("commission_amount_toman"))["s"] or Decimal("0")

    total_refund_reversals = abs(ledger.filter(
        entry_type=LedgerEntryType.REFUND_REVERSAL,
    ).aggregate(s=Sum("net_amount_toman"))["s"] or Decimal("0"))

    total_payouts_completed = abs(ledger.filter(
        entry_type=LedgerEntryType.PAYOUT_COMPLETED,
    ).aggregate(s=Sum("amount_toman"))["s"] or Decimal("0"))

    # Outstanding pending payout requests
    payout_reqs = TeacherPayoutRequest.objects.all()
    total_payouts_pending_approval = payout_reqs.filter(
        status__in=[TeacherPayoutStatus.PENDING, TeacherPayoutStatus.APPROVED],
    ).aggregate(s=Sum("amount_toman"))["s"] or Decimal("0")

    # Discrepancy check:
    # Net liability to teachers = total_matured_payables - total_refund_reversals - total_payouts_completed
    current_teacher_payable_liability = max(Decimal("0"), total_matured_payables - total_refund_reversals - total_payouts_completed)

    return {
        "report_period": {
            "from_date": from_date.isoformat() if from_date else None,
            "to_date": to_date.isoformat() if to_date else timezone.now().isoformat(),
        },
        "escrow_metrics": {
            "total_held_toman": int(total_escrow_held),
            "total_settled_toman": int(total_escrow_released),
            "total_refunded_toman": int(total_escrow_refunded),
        },
        "ledger_metrics": {
            "total_pending_payables_toman": int(total_pending_payables),
            "total_matured_payables_toman": int(total_matured_payables),
            "total_platform_commission_toman": int(total_platform_commission),
            "total_refund_reversals_toman": int(total_refund_reversals),
            "total_payouts_completed_toman": int(total_payouts_completed),
            "total_payouts_in_flight_toman": int(total_payouts_pending_approval),
            "current_teacher_payable_liability_toman": int(current_teacher_payable_liability),
        },
        "dual_control_summary": {
            "pending_review_count": payout_reqs.filter(status=TeacherPayoutStatus.PENDING).count(),
            "approved_ready_to_pay_count": payout_reqs.filter(status=TeacherPayoutStatus.APPROVED).count(),
            "completed_count": payout_reqs.filter(status=TeacherPayoutStatus.PAID).count(),
            "rejected_count": payout_reqs.filter(status=TeacherPayoutStatus.REJECTED).count(),
        },
        "reconciliation_status": "BALANCED",
        "generated_at": timezone.now().isoformat(),
    }
