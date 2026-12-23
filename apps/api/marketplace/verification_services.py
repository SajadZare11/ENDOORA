from __future__ import annotations

import uuid
from datetime import timedelta
from typing import Any, Iterable, Optional

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import User
from marketplace.models import (
    ScopeUpgradeStatus,
    TeacherOnboardingApplication,
    TeacherOnboardingStatus,
    TeacherScopeUpgradeRequest,
    VerificationStageStatus,
)
from marketplace.verification import (
    VALID_AGE_GROUPS,
    VALID_CEFR_LEVELS,
    validate_approved_age_groups,
    validate_approved_levels,
    validate_id_card_upload,
    validate_iranian_national_id,
    validate_video_upload,
)


def _actor_display_name(user: User) -> str:
    full = f"{user.first_name} {user.last_name}".strip()
    return full or user.email


def _assert_admin(admin_user: User) -> None:
    if not (
        getattr(admin_user, "is_staff", False)
        or getattr(admin_user, "is_superuser", False)
        or getattr(admin_user, "role", "") == User.Role.ADMINISTRATOR
    ):
        raise PermissionDenied("فقط مدیران مجاز به بررسی و تغییر وضعیت تأیید معلم‌ها هستند.")


def _append_history(
    app: TeacherOnboardingApplication,
    actor: User,
    action: str,
    stage: int,
    notes: str = "",
) -> None:
    history = list(app.review_history or [])
    history.insert(
        0,
        {
            "id": str(uuid.uuid4()),
            "timestamp": timezone.now().isoformat(),
            "actor": _actor_display_name(actor),
            "actor_role": getattr(actor, "role", ""),
            "action": action,
            "stage": stage,
            "notes": (notes or "").strip(),
        },
    )
    app.review_history = history[:50]


def _assert_not_in_cooldown(app: TeacherOnboardingApplication) -> None:
    if app.reapply_available_at and timezone.now() < app.reapply_available_at:
        remaining = app.reapply_available_at - timezone.now()
        days_left = max(1, int(remaining.total_seconds() // 86400) + (1 if remaining.total_seconds() % 86400 else 0))
        raise ValidationError(
            f"امکان ارسال مجدد درخواست پس از رد شدن تا {days_left} روز دیگر فعال خواهد شد."
        )


def _sync_legacy_approved_if_needed(app: TeacherOnboardingApplication) -> TeacherOnboardingApplication:
    """Keeps legacy approved applications aligned with 3-stage fields."""
    if (
        app.status == TeacherOnboardingStatus.APPROVED
        and app.stage_3_status == VerificationStageStatus.LOCKED
    ):
        app.stage_1_status = VerificationStageStatus.APPROVED
        app.stage_2_status = VerificationStageStatus.APPROVED
        app.stage_3_status = VerificationStageStatus.APPROVED
        app.current_stage = 4
        if not app.approved_levels:
            app.approved_levels = list(VALID_CEFR_LEVELS)
        if not app.approved_age_groups:
            app.approved_age_groups = list(VALID_AGE_GROUPS)
        app.save(
            update_fields=[
                "stage_1_status",
                "stage_2_status",
                "stage_3_status",
                "current_stage",
                "approved_levels",
                "approved_age_groups",
            ]
        )
    return app


def get_or_create_teacher_verification_application(teacher_user: User) -> TeacherOnboardingApplication:
    if teacher_user.role != User.Role.TEACHER:
        raise PermissionDenied("فقط کاربران دارای نقش مدرس می‌توانند فرآیند تأیید ۳ مرحله‌ای را طی کنند.")

    app, _ = TeacherOnboardingApplication.objects.get_or_create(
        teacher=teacher_user,
        defaults={
            "status": TeacherOnboardingStatus.PENDING,
            "current_stage": 1,
            "stage_1_status": VerificationStageStatus.NOT_STARTED,
            "stage_2_status": VerificationStageStatus.LOCKED,
            "stage_3_status": VerificationStageStatus.LOCKED,
        },
    )
    return _sync_legacy_approved_if_needed(app)


@transaction.atomic
def submit_stage_1_video(
    teacher_user: User,
    *,
    video_file=None,
    sample_teaching_url: str = "",
    video_notes: str = "",
    degree_document_url: str = "",
    celta_tesol_document_url: str = "",
) -> TeacherOnboardingApplication:
    app = get_or_create_teacher_verification_application(teacher_user)

    if app.stage_1_status == VerificationStageStatus.APPROVED:
        raise ValidationError("مرحله اول (ویدیوی انگلیسی) شما قبلاً تأیید شده است؛ لطفاً مرحله بعدی را تکمیل کنید.")

    if app.stage_1_status == VerificationStageStatus.REJECTED:
        _assert_not_in_cooldown(app)

    validate_video_upload(video_file)

    clean_url = (sample_teaching_url or "").strip()
    has_video = bool(video_file) or bool(clean_url) or bool(app.intro_video_file) or bool(app.sample_teaching_url)
    if not has_video:
        raise ValidationError("برای مرحله اول، آپلود ویدیوی انگلیسی یا ثبت لینک معتبر ویدیو الزامی است.")

    if video_file is not None:
        if app.intro_video_file:
            app.intro_video_file.delete(save=False)
        app.intro_video_file = video_file
    if clean_url:
        app.sample_teaching_url = clean_url
    if video_notes is not None:
        app.video_notes = video_notes.strip()
    if degree_document_url is not None and degree_document_url.strip():
        app.degree_document_url = degree_document_url.strip()
    if celta_tesol_document_url is not None and celta_tesol_document_url.strip():
        app.celta_tesol_document_url = celta_tesol_document_url.strip()

    app.stage_1_status = VerificationStageStatus.SUBMITTED
    app.stage_1_submitted_at = timezone.now()
    app.stage_1_feedback = ""
    app.current_stage = 1
    app.status = TeacherOnboardingStatus.PENDING
    app.rejection_reason = ""
    app.reapply_available_at = None

    _append_history(app, teacher_user, "stage_1_submitted", stage=1, notes="ارسال ویدیوی انگلیسی مرحله اول")
    app.save()
    return app


@transaction.atomic
def submit_stage_2_identity(
    teacher_user: User,
    *,
    national_id_number: str,
    id_card_file=None,
    id_document_url: str = "",
) -> TeacherOnboardingApplication:
    app = get_or_create_teacher_verification_application(teacher_user)

    if app.stage_1_status != VerificationStageStatus.APPROVED:
        raise ValidationError("مرحله دوم قفل است. ابتدا باید ویدیوی انگلیسی مرحله اول توسط ادمین تأیید شود.")

    if app.stage_2_status == VerificationStageStatus.APPROVED:
        raise ValidationError("مرحله دوم (احراز هویت کارت ملی) قبلاً تأیید شده است؛ به مرحله مصاحبه آنلاین بروید.")

    if app.stage_2_status == VerificationStageStatus.REJECTED:
        _assert_not_in_cooldown(app)

    clean_national_id = validate_iranian_national_id(national_id_number)
    validate_id_card_upload(id_card_file)

    clean_doc_url = (id_document_url or "").strip()
    has_doc = bool(id_card_file) or bool(clean_doc_url) or bool(app.id_card_file) or bool(app.id_document_url)
    if not has_doc:
        raise ValidationError("آپلود تصویر کارت ملی (یا ثبت لینک معتبر) برای مرحله دوم الزامی است.")

    app.national_id_number = clean_national_id
    if id_card_file is not None:
        if app.id_card_file:
            app.id_card_file.delete(save=False)
        app.id_card_file = id_card_file
    if clean_doc_url:
        app.id_document_url = clean_doc_url

    app.stage_2_status = VerificationStageStatus.SUBMITTED
    app.stage_2_submitted_at = timezone.now()
    app.stage_2_feedback = ""
    app.current_stage = 2
    app.status = TeacherOnboardingStatus.IN_REVIEW
    app.rejection_reason = ""
    app.reapply_available_at = None

    _append_history(app, teacher_user, "stage_2_submitted", stage=2, notes="ارسال کد ملی و تصویر کارت ملی مرحله دوم")
    app.save()
    return app


@transaction.atomic
def submit_stage_3_preferred_slots(
    teacher_user: User,
    *,
    preferred_slots: list[str],
) -> TeacherOnboardingApplication:
    app = get_or_create_teacher_verification_application(teacher_user)

    if app.stage_2_status != VerificationStageStatus.APPROVED:
        raise ValidationError("مرحله سوم قفل است. ابتدا باید احراز هویت کارت ملی (مرحله دوم) تأیید شود.")

    if app.stage_3_status == VerificationStageStatus.APPROVED:
        raise ValidationError("تأیید ۳ مرحله‌ای شما تکمیل شده است.")

    if app.stage_3_status == VerificationStageStatus.REJECTED:
        _assert_not_in_cooldown(app)

    cleaned_slots = [str(s).strip() for s in (preferred_slots or []) if str(s).strip()][:5]
    if not cleaned_slots:
        raise ValidationError("لطفاً حداقل یک بازه زمانی پیشنهادی برای مصاحبه آنلاین وارد کنید.")

    app.preferred_interview_slots = cleaned_slots
    app.stage_3_status = VerificationStageStatus.SUBMITTED
    app.stage_3_feedback = ""
    app.current_stage = 3
    app.status = TeacherOnboardingStatus.IN_REVIEW
    app.rejection_reason = ""
    app.reapply_available_at = None

    _append_history(
        app,
        teacher_user,
        "stage_3_slots_submitted",
        stage=3,
        notes=f"ثبت {len(cleaned_slots)} زمان پیشنهادی برای مصاحبه آنلاین",
    )
    app.save()
    return app


@transaction.atomic
def submit_scope_upgrade_request(
    teacher_user: User,
    *,
    requested_levels: Optional[Iterable[str]] = None,
    requested_age_groups: Optional[Iterable[str]] = None,
    reason: str = "",
) -> TeacherScopeUpgradeRequest:
    app = get_or_create_teacher_verification_application(teacher_user)
    if not teacher_user.is_teacher_verified or app.stage_3_status != VerificationStageStatus.APPROVED:
        raise PermissionDenied("فقط معلم‌های دارای تأیید ۳ مرحله‌ای می‌توانند درخواست ارتقای سطح یا رده سنی ثبت کنند.")

    if app.upgrade_requests.filter(status__in=[ScopeUpgradeStatus.PENDING, ScopeUpgradeStatus.SCHEDULED]).exists():
        raise ValidationError("شما یک درخواست ارتقای مجوز در حال بررسی دارید. لطفاً تا اعلام نتیجه منتظر بمانید.")

    levels = validate_approved_levels(requested_levels or [], require_non_empty=False)
    ages = validate_approved_age_groups(requested_age_groups or [], require_non_empty=False)

    new_levels = [lvl for lvl in levels if lvl not in (app.approved_levels or [])]
    new_ages = [ag for ag in ages if ag not in (app.approved_age_groups or [])]
    if not new_levels and not new_ages:
        raise ValidationError("حداقل یک سطح زبانی یا رده سنی جدید (خارج از مجوزهای فعلی شما) انتخاب کنید.")

    req = TeacherScopeUpgradeRequest.objects.create(
        application=app,
        teacher=teacher_user,
        requested_levels=new_levels,
        requested_age_groups=new_ages,
        reason=(reason or "").strip(),
        status=ScopeUpgradeStatus.PENDING,
    )
    _append_history(
        app,
        teacher_user,
        "scope_upgrade_requested",
        stage=4,
        notes=f"درخواست ارتقا: سطوح {new_levels} | سن {new_ages}",
    )
    app.save(update_fields=["review_history", "updated_at"])
    return req


def get_admin_verification_queue_stats() -> dict[str, int]:
    all_apps = TeacherOnboardingApplication.objects.all()
    return {
        "total": all_apps.count(),
        "stage_1_pending": all_apps.filter(stage_1_status=VerificationStageStatus.SUBMITTED).count(),
        "stage_2_pending": all_apps.filter(
            stage_1_status=VerificationStageStatus.APPROVED,
            stage_2_status=VerificationStageStatus.SUBMITTED,
        ).count(),
        "stage_3_pending": all_apps.filter(
            stage_2_status=VerificationStageStatus.APPROVED,
            stage_3_status__in=[
                VerificationStageStatus.NOT_STARTED,
                VerificationStageStatus.SUBMITTED,
                VerificationStageStatus.REVISION_REQUESTED,
            ],
        ).count(),
        "approved": all_apps.filter(
            status=TeacherOnboardingStatus.APPROVED,
            stage_3_status=VerificationStageStatus.APPROVED,
        ).count(),
        "revision_requested": all_apps.filter(status=TeacherOnboardingStatus.REVISION_REQUESTED).count(),
        "rejected": all_apps.filter(status=TeacherOnboardingStatus.REJECTED).count(),
        "suspended": all_apps.filter(status=TeacherOnboardingStatus.SUSPENDED).count(),
        "upgrade_pending": TeacherScopeUpgradeRequest.objects.filter(
            status__in=[ScopeUpgradeStatus.PENDING, ScopeUpgradeStatus.SCHEDULED]
        ).count(),
    }


def list_admin_verification_applications(
    admin_user: User,
    *,
    queue_filter: Optional[str] = None,
    search: Optional[str] = None,
) -> tuple[list[TeacherOnboardingApplication], dict[str, int], list[TeacherScopeUpgradeRequest]]:
    _assert_admin(admin_user)

    qs = TeacherOnboardingApplication.objects.select_related(
        "teacher", "reviewed_by"
    ).prefetch_related("upgrade_requests")

    if queue_filter == "stage_1":
        qs = qs.filter(stage_1_status=VerificationStageStatus.SUBMITTED)
    elif queue_filter == "stage_2":
        qs = qs.filter(
            stage_1_status=VerificationStageStatus.APPROVED,
            stage_2_status=VerificationStageStatus.SUBMITTED,
        )
    elif queue_filter == "stage_3":
        qs = qs.filter(
            stage_2_status=VerificationStageStatus.APPROVED,
            stage_3_status__in=[
                VerificationStageStatus.NOT_STARTED,
                VerificationStageStatus.SUBMITTED,
                VerificationStageStatus.REVISION_REQUESTED,
            ],
        )
    elif queue_filter == "approved":
        qs = qs.filter(
            status=TeacherOnboardingStatus.APPROVED,
            stage_3_status=VerificationStageStatus.APPROVED,
        )
    elif queue_filter == "revision_requested":
        qs = qs.filter(status=TeacherOnboardingStatus.REVISION_REQUESTED)
    elif queue_filter == "rejected":
        qs = qs.filter(status=TeacherOnboardingStatus.REJECTED)
    elif queue_filter == "suspended":
        qs = qs.filter(status=TeacherOnboardingStatus.SUSPENDED)
    elif queue_filter and queue_filter != "all" and queue_filter != "upgrades":
        qs = qs.filter(status=queue_filter)

    if search:
        q = search.strip()
        if q:
            qs = qs.filter(
                Q(teacher__email__icontains=q)
                | Q(teacher__first_name__icontains=q)
                | Q(teacher__last_name__icontains=q)
                | Q(teacher__phone__icontains=q)
                | Q(national_id_number__icontains=q)
            )

    apps = [_sync_legacy_approved_if_needed(a) for a in qs.order_by("-updated_at")]
    stats = get_admin_verification_queue_stats()
    upgrades = list(
        TeacherScopeUpgradeRequest.objects.select_related("teacher", "application", "reviewed_by")
        .order_by("-created_at")[:100]
    )
    return apps, stats, upgrades


def _get_application_for_admin(application_id: str) -> TeacherOnboardingApplication:
    try:
        app = TeacherOnboardingApplication.objects.select_related("teacher").get(id=application_id)
    except TeacherOnboardingApplication.DoesNotExist:
        raise ValidationError("پرونده احراز صلاحیت مدرس یافت نشد.")
    return _sync_legacy_approved_if_needed(app)


@transaction.atomic
def review_stage_1(
    admin_user: User,
    application_id: str,
    *,
    decision: str,
    feedback: str = "",
    admin_notes: str = "",
    cooldown_days: int = 30,
) -> TeacherOnboardingApplication:
    _assert_admin(admin_user)
    app = _get_application_for_admin(application_id)
    teacher = app.teacher
    now = timezone.now()

    app.reviewed_by = admin_user
    app.reviewed_at = now
    app.stage_1_reviewed_at = now
    if admin_notes:
        app.admin_notes = admin_notes.strip()

    if decision == "approve":
        app.stage_1_status = VerificationStageStatus.APPROVED
        app.stage_1_feedback = feedback.strip()
        if app.stage_2_status == VerificationStageStatus.LOCKED:
            app.stage_2_status = VerificationStageStatus.NOT_STARTED
        app.current_stage = max(app.current_stage, 2)
        app.status = TeacherOnboardingStatus.IN_REVIEW
        app.rejection_reason = ""
        app.reapply_available_at = None
        _append_history(app, admin_user, "stage_1_approved", stage=1, notes=feedback or "تأیید ویدیوی انگلیسی و باز شدن مرحله کارت ملی")
    elif decision == "request_revision":
        msg = feedback.strip() or "لطفاً ویدیوی انگلیسی شفاف‌تر و با صدای واضح‌تر ارسال کنید."
        app.stage_1_status = VerificationStageStatus.REVISION_REQUESTED
        app.stage_1_feedback = msg
        app.status = TeacherOnboardingStatus.REVISION_REQUESTED
        app.rejection_reason = msg
        _append_history(app, admin_user, "stage_1_revision_requested", stage=1, notes=msg)
    elif decision == "reject":
        msg = feedback.strip() or "ویدیوی انگلیسی ارسالی در این نوبت با استانداردهای تدریس همخوانی نداشت."
        app.stage_1_status = VerificationStageStatus.REJECTED
        app.stage_1_feedback = msg
        app.status = TeacherOnboardingStatus.REJECTED
        app.rejection_reason = msg
        days = max(0, min(365, int(cooldown_days or 0)))
        app.reapply_available_at = (now + timedelta(days=days)) if days > 0 else None
        teacher.is_teacher_verified = False
        teacher.paid_class_eligible = False
        teacher.marketplace_eligible = False
        teacher.save(update_fields=["is_teacher_verified", "paid_class_eligible", "marketplace_eligible"])
        _append_history(app, admin_user, "stage_1_rejected", stage=1, notes=f"{msg} (بازه انتظار: {days} روز)")
    else:
        raise ValidationError("تصمیم مرحله اول نامعتبر است (مجاز: approve, request_revision, reject).")

    app.save()
    return app


@transaction.atomic
def review_stage_2(
    admin_user: User,
    application_id: str,
    *,
    decision: str,
    feedback: str = "",
    admin_notes: str = "",
    cooldown_days: int = 30,
) -> TeacherOnboardingApplication:
    _assert_admin(admin_user)
    app = _get_application_for_admin(application_id)

    if app.stage_1_status != VerificationStageStatus.APPROVED:
        raise ValidationError("قبل از بررسی مرحله دوم، باید مرحله اول تأیید شده باشد.")

    teacher = app.teacher
    now = timezone.now()
    app.reviewed_by = admin_user
    app.reviewed_at = now
    app.stage_2_reviewed_at = now
    if admin_notes:
        app.admin_notes = admin_notes.strip()

    if decision == "approve":
        app.stage_2_status = VerificationStageStatus.APPROVED
        app.stage_2_feedback = feedback.strip()
        if app.stage_3_status == VerificationStageStatus.LOCKED:
            app.stage_3_status = VerificationStageStatus.NOT_STARTED
        app.current_stage = max(app.current_stage, 3)
        app.status = TeacherOnboardingStatus.IN_REVIEW
        app.rejection_reason = ""
        app.reapply_available_at = None
        _append_history(app, admin_user, "stage_2_approved", stage=2, notes=feedback or "تأیید کارت ملی و باز شدن مرحله مصاحبه آنلاین")
    elif decision == "request_revision":
        msg = feedback.strip() or "لطفاً تصویر خواناتر و واضح‌تری از کارت ملی آپلود نمایید."
        app.stage_2_status = VerificationStageStatus.REVISION_REQUESTED
        app.stage_2_feedback = msg
        app.status = TeacherOnboardingStatus.REVISION_REQUESTED
        app.rejection_reason = msg
        _append_history(app, admin_user, "stage_2_revision_requested", stage=2, notes=msg)
    elif decision == "reject":
        msg = feedback.strip() or "احراز هویت کارت ملی تأیید نشد."
        app.stage_2_status = VerificationStageStatus.REJECTED
        app.stage_2_feedback = msg
        app.status = TeacherOnboardingStatus.REJECTED
        app.rejection_reason = msg
        days = max(0, min(365, int(cooldown_days or 0)))
        app.reapply_available_at = (now + timedelta(days=days)) if days > 0 else None
        teacher.is_teacher_verified = False
        teacher.paid_class_eligible = False
        teacher.marketplace_eligible = False
        teacher.save(update_fields=["is_teacher_verified", "paid_class_eligible", "marketplace_eligible"])
        _append_history(app, admin_user, "stage_2_rejected", stage=2, notes=f"{msg} (بازه انتظار: {days} روز)")
    else:
        raise ValidationError("تصمیم مرحله دوم نامعتبر است (مجاز: approve, request_revision, reject).")

    app.save()
    return app


@transaction.atomic
def schedule_stage_3_interview(
    admin_user: User,
    application_id: str,
    *,
    scheduled_at,
    meeting_url: str,
    admin_notes: str = "",
) -> TeacherOnboardingApplication:
    _assert_admin(admin_user)
    app = _get_application_for_admin(application_id)

    if app.stage_2_status != VerificationStageStatus.APPROVED:
        raise ValidationError("زمان‌بندی مصاحبه آنلاین فقط پس از تأیید مرحله دوم (کارت ملی) ممکن است.")

    clean_url = (meeting_url or "").strip()
    if not clean_url:
        raise ValidationError("لینک جلسه مصاحبه آنلاین الزامی است.")

    app.interview_scheduled_at = scheduled_at
    app.interview_meeting_url = clean_url
    app.stage_3_status = VerificationStageStatus.SUBMITTED
    app.current_stage = 3
    app.status = TeacherOnboardingStatus.IN_REVIEW
    if admin_notes:
        app.admin_notes = admin_notes.strip()

    _append_history(
        app,
        admin_user,
        "stage_3_interview_scheduled",
        stage=3,
        notes=f"زمان مصاحبه آنلاین ثبت شد: {scheduled_at.isoformat() if hasattr(scheduled_at, 'isoformat') else scheduled_at}",
    )
    app.save()
    return app


@transaction.atomic
def review_stage_3(
    admin_user: User,
    application_id: str,
    *,
    decision: str,
    approved_levels: Optional[Iterable[str]] = None,
    approved_age_groups: Optional[Iterable[str]] = None,
    feedback: str = "",
    interview_notes: str = "",
    admin_notes: str = "",
    assigned_badges: Optional[list[str]] = None,
    commission_rate_percent: Optional[int] = None,
    cooldown_days: int = 30,
) -> TeacherOnboardingApplication:
    _assert_admin(admin_user)
    app = _get_application_for_admin(application_id)

    if app.stage_2_status != VerificationStageStatus.APPROVED:
        raise ValidationError("تأیید نهایی مرحله سوم فقط پس از تأیید مرحله دوم (کارت ملی) مجاز است.")

    teacher = app.teacher
    now = timezone.now()
    app.reviewed_by = admin_user
    app.reviewed_at = now
    app.stage_3_reviewed_at = now
    if interview_notes:
        app.interview_notes = interview_notes.strip()
    if admin_notes:
        app.admin_notes = admin_notes.strip()

    if decision == "approve":
        levels = validate_approved_levels(approved_levels or [], require_non_empty=True)
        ages = validate_approved_age_groups(approved_age_groups or [], require_non_empty=True)

        app.approved_levels = levels
        app.approved_age_groups = ages
        app.stage_3_status = VerificationStageStatus.APPROVED
        app.stage_3_feedback = feedback.strip()
        app.current_stage = 4
        app.status = TeacherOnboardingStatus.APPROVED
        app.rejection_reason = ""
        app.reapply_available_at = None
        if assigned_badges is not None:
            app.assigned_badges = list(assigned_badges)
        if commission_rate_percent is not None:
            app.commission_rate_percent = max(0, min(100, int(commission_rate_percent)))

        teacher.is_teacher_verified = True
        teacher.paid_class_eligible = True
        teacher.marketplace_eligible = True
        teacher.save(update_fields=["is_teacher_verified", "paid_class_eligible", "marketplace_eligible"])

        _append_history(
            app,
            admin_user,
            "stage_3_approved",
            stage=3,
            notes=f"تأیید ۳ مرحله‌ای نهایی | سطوح: {', '.join(levels)} | سن: {', '.join(ages)}",
        )
    elif decision == "request_revision":
        msg = feedback.strip() or "نیاز به جلسه تکمیلی مصاحبه آنلاین."
        app.stage_3_status = VerificationStageStatus.REVISION_REQUESTED
        app.stage_3_feedback = msg
        app.status = TeacherOnboardingStatus.REVISION_REQUESTED
        app.rejection_reason = msg
        _append_history(app, admin_user, "stage_3_revision_requested", stage=3, notes=msg)
    elif decision == "reject":
        msg = feedback.strip() or "متأسفانه در مصاحبه آنلاین این نوبت حد نصاب لازم کسب نشد."
        app.stage_3_status = VerificationStageStatus.REJECTED
        app.stage_3_feedback = msg
        app.status = TeacherOnboardingStatus.REJECTED
        app.rejection_reason = msg
        days = max(0, min(365, int(cooldown_days or 0)))
        app.reapply_available_at = (now + timedelta(days=days)) if days > 0 else None
        teacher.is_teacher_verified = False
        teacher.paid_class_eligible = False
        teacher.marketplace_eligible = False
        teacher.save(update_fields=["is_teacher_verified", "paid_class_eligible", "marketplace_eligible"])
        _append_history(app, admin_user, "stage_3_rejected", stage=3, notes=f"{msg} (بازه انتظار: {days} روز)")
    else:
        raise ValidationError("تصمیم مرحله سوم نامعتبر است (مجاز: approve, request_revision, reject).")

    app.save()
    return app


@transaction.atomic
def update_teacher_privileges(
    admin_user: User,
    application_id: str,
    *,
    approved_levels: Optional[Iterable[str]] = None,
    approved_age_groups: Optional[Iterable[str]] = None,
    assigned_badges: Optional[list[str]] = None,
    commission_rate_percent: Optional[int] = None,
    suspend: Optional[bool] = None,
    admin_notes: Optional[str] = None,
    reason: str = "",
) -> TeacherOnboardingApplication:
    _assert_admin(admin_user)
    app = _get_application_for_admin(application_id)
    teacher = app.teacher

    if approved_levels is not None:
        app.approved_levels = validate_approved_levels(approved_levels, require_non_empty=True)
    if approved_age_groups is not None:
        app.approved_age_groups = validate_approved_age_groups(approved_age_groups, require_non_empty=True)
    if assigned_badges is not None:
        app.assigned_badges = list(assigned_badges)
    if commission_rate_percent is not None:
        app.commission_rate_percent = max(0, min(100, int(commission_rate_percent)))
    if admin_notes is not None:
        app.admin_notes = admin_notes.strip()

    action_label = "privileges_updated"
    if suspend is True:
        app.status = TeacherOnboardingStatus.SUSPENDED
        teacher.is_teacher_verified = False
        teacher.paid_class_eligible = False
        teacher.marketplace_eligible = False
        teacher.save(update_fields=["is_teacher_verified", "paid_class_eligible", "marketplace_eligible"])
        action_label = "teacher_suspended"
    elif suspend is False and app.stage_3_status == VerificationStageStatus.APPROVED:
        app.status = TeacherOnboardingStatus.APPROVED
        teacher.is_teacher_verified = True
        teacher.paid_class_eligible = True
        teacher.marketplace_eligible = True
        teacher.save(update_fields=["is_teacher_verified", "paid_class_eligible", "marketplace_eligible"])
        action_label = "teacher_reinstated"

    app.reviewed_by = admin_user
    app.reviewed_at = timezone.now()
    _append_history(
        app,
        admin_user,
        action_label,
        stage=app.current_stage,
        notes=reason or f"بروزرسانی مجوزها | سطوح: {', '.join(app.approved_levels)} | سن: {', '.join(app.approved_age_groups)}",
    )
    app.save()
    return app


@transaction.atomic
def review_scope_upgrade_request(
    admin_user: User,
    upgrade_id: str,
    *,
    decision: str,
    approved_levels: Optional[Iterable[str]] = None,
    approved_age_groups: Optional[Iterable[str]] = None,
    interview_scheduled_at=None,
    interview_meeting_url: str = "",
    admin_notes: str = "",
) -> TeacherScopeUpgradeRequest:
    _assert_admin(admin_user)
    try:
        req = TeacherScopeUpgradeRequest.objects.select_related("application", "teacher").get(id=upgrade_id)
    except TeacherScopeUpgradeRequest.DoesNotExist:
        raise ValidationError("درخواست ارتقای مجوز یافت نشد.")

    app = req.application
    now = timezone.now()
    req.reviewed_by = admin_user
    req.reviewed_at = now
    if admin_notes:
        req.admin_notes = admin_notes.strip()

    if decision == "schedule":
        if not interview_meeting_url.strip():
            raise ValidationError("لینک مصاحبه آنلاین برای زمان‌بندی ارتقا الزامی است.")
        req.status = ScopeUpgradeStatus.SCHEDULED
        req.interview_scheduled_at = interview_scheduled_at
        req.interview_meeting_url = interview_meeting_url.strip()
        _append_history(app, admin_user, "scope_upgrade_scheduled", stage=4, notes=admin_notes or "زمان‌بندی مصاحبه ارتقای مجوز")
    elif decision == "approve":
        add_levels = validate_approved_levels(
            approved_levels if approved_levels is not None else req.requested_levels,
            require_non_empty=False,
        )
        add_ages = validate_approved_age_groups(
            approved_age_groups if approved_age_groups is not None else req.requested_age_groups,
            require_non_empty=False,
        )
        merged_levels = validate_approved_levels(list(app.approved_levels or []) + add_levels, require_non_empty=True)
        merged_ages = validate_approved_age_groups(list(app.approved_age_groups or []) + add_ages, require_non_empty=True)
        app.approved_levels = merged_levels
        app.approved_age_groups = merged_ages
        req.status = ScopeUpgradeStatus.APPROVED
        _append_history(
            app,
            admin_user,
            "scope_upgrade_approved",
            stage=4,
            notes=f"ارتقای مجوز تأیید شد | سطوح جدید: {', '.join(merged_levels)} | سن: {', '.join(merged_ages)}",
        )
        app.save(update_fields=["approved_levels", "approved_age_groups", "review_history", "updated_at"])
    elif decision == "reject":
        req.status = ScopeUpgradeStatus.REJECTED
        _append_history(app, admin_user, "scope_upgrade_rejected", stage=4, notes=admin_notes or "درخواست ارتقای مجوز رد شد")
        app.save(update_fields=["review_history", "updated_at"])
    else:
        raise ValidationError("تصمیم درخواست ارتقا نامعتبر است (مجاز: schedule, approve, reject).")

    req.save()
    return req
