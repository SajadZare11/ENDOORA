from django.conf import settings
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.utils import timezone

from audit.admin_policy import GROUP_MODERATOR
from community.models import CommunityPost, PostComment, PostStatus
from community.services import CommunityService
from .models import Report, ModerationAuditLog, ReportReason, ModerationStatus, ModerationAction


def can_moderate(user):
    return bool(user and user.is_authenticated and user.is_active and user.is_staff and (
        user.is_superuser or user.role == 'administrator' or user.groups.filter(name=GROUP_MODERATOR).exists()
    ))


def log_event(report, actor, action, **details):
    ModerationAuditLog.objects.create(
        report=report, actor=actor, action=action, target_type=report.target_type,
        target_id=report.target_id, details=details,
    )


def snapshot(target):
    if isinstance(target, CommunityPost):
        return (
            f"Title (FA): {target.title_fa}\nTitle (EN): {target.title_en}\n"
            f"Content (FA): {target.content_fa}\nContent (EN): {target.content_en}\n"
            f"Author: {target.author_name} (ID: {target.author_id})\n"
            f"Media: {target.media_attachments}\nLesson Plan: {target.lesson_plan_metadata}"
        )
    return (f"Comment: {target.content}\nAuthor: {target.author_name} (ID: {target.author_id})\n"
            f"Post ID: {target.post_id}")


def change_visibility(report, *, restore=False):
    model = CommunityPost if report.target_type == "post" else PostComment
    expected = PostStatus.REMOVED if restore else PostStatus.PUBLISHED
    target = model.objects.select_for_update().filter(
        pk=report.target_id, author_id=report.target_author_id, status=expected,
    ).first()
    if not target or snapshot(target) != report.target_content_snapshot:
        raise ValidationError("محتوا تغییر کرده یا دیگر در دسترس نیست.")
    if restore and Report.objects.filter(
        target_id=report.target_id, target_type=report.target_type,
        action_taken=ModerationAction.CONTENT_REMOVED, resolved_at__gt=report.resolved_at,
    ).exists():
        raise ValidationError("تصمیم تازه‌تری برای این محتوا ثبت شده است.")
    state = PostStatus.PUBLISHED if restore else PostStatus.REMOVED
    model.objects.filter(pk=target.pk).update(status=state, updated_at=timezone.now())
    if isinstance(target, PostComment):
        post = CommunityPost.objects.select_for_update().get(pk=target.post_id)
        CommunityPost.objects.filter(pk=post.pk).update(
            comments_count=post.comments.filter(status=PostStatus.PUBLISHED).count()
        )


def locked_report(report_id):
    try:
        return Report.objects.select_for_update().get(pk=report_id)
    except Report.DoesNotExist:
        raise ValidationError("گزارش یافت نشد.")


def explanation(value):
    if not isinstance(value, str) or not 1 <= len(value.strip()) <= 2000:
        raise ValidationError("توضیحی بین ۱ تا ۲۰۰۰ نویسه بنویسید.")
    return value.strip()


class ModerationService:
    @staticmethod
    @transaction.atomic
    def submit_report(reporter, target_type, target_id, reason, description=''):
        if not reporter or not reporter.is_authenticated or getattr(settings, 'ENDOORA_COMMUNITY_CLOSED', False):
            raise PermissionDenied
        if reason not in ReportReason.values or target_type not in ('post', 'comment'):
            raise ValidationError("نوع گزارش نامعتبر است.")
        visible = CommunityService.list_posts(reporter)
        try:
            if target_type == 'post':
                target = visible.select_for_update().get(pk=target_id)
            else:
                post = visible.get(comments__pk=target_id)
                target = CommunityService.visible_comments(post, reporter).select_for_update().get(pk=target_id)
        except (CommunityPost.DoesNotExist, PostComment.DoesNotExist):
            raise ValidationError("محتوا در دسترس نیست.")
        if target.author_id == reporter.pk:
            raise PermissionDenied
        identity = dict(reporter=reporter, target_type=target_type, target_id=str(target.id), reason=reason)
        existing = Report.objects.filter(**identity, status__in=[
            ModerationStatus.PENDING, ModerationStatus.IN_REVIEW,
        ]).first()
        if existing:
            return existing
        return Report.objects.create(
            **identity, target_author_id=target.author_id, target_content_snapshot=snapshot(target),
            description=description.strip(), status=ModerationStatus.PENDING,
        )

    @staticmethod
    def get_moderation_queue(filter_status=ModerationStatus.PENDING):
        qs = Report.objects.all()
        if filter_status and filter_status != 'all':
            qs = qs.filter(status=filter_status)
        return qs.order_by('sla_deadline', 'created_at', 'pk')

    @staticmethod
    @transaction.atomic
    def resolve_report(report_id, moderator, action, resolution_notes=''):
        if not can_moderate(moderator):
            raise PermissionDenied
        report = locked_report(report_id)
        if moderator.pk in (report.target_author_id, report.reporter_id):
            raise PermissionDenied
        if report.status not in (ModerationStatus.PENDING, ModerationStatus.IN_REVIEW):
            raise ValidationError("این گزارش قبلاً بررسی شده است.")
        if action not in (ModerationAction.NONE, ModerationAction.CONTENT_REMOVED):
            raise ValidationError("اقدام نامعتبر است.")
        notes = explanation(resolution_notes)
        if action == ModerationAction.CONTENT_REMOVED:
            change_visibility(report)
        report.status = ModerationStatus.DISMISSED if action == ModerationAction.NONE else ModerationStatus.RESOLVED
        report.action_taken = action
        report.resolved_by = moderator
        report.resolved_at = timezone.now()
        report.resolution_notes = notes
        report.save()
        log_event(report, moderator, action, reason=report.reason, sla_hours=report.sla_hours,
                  was_sla_breached=report.resolved_at > report.sla_deadline,
                  resolution_notes=notes, target_content_snapshot=report.target_content_snapshot)
        return report

    @staticmethod
    @transaction.atomic
    def appeal(report_id, author, text):
        report = locked_report(report_id)
        if report.target_author_id != author.pk or report.action_taken != ModerationAction.CONTENT_REMOVED:
            raise PermissionDenied
        if report.appealed_at:
            raise ValidationError("اعتراض قبلاً ثبت شده است.")
        report.appeal_text = explanation(text)
        report.appealed_at = timezone.now()
        report.save()
        log_event(report, author, ModerationAction.APPEAL_SUBMITTED)
        return report

    @staticmethod
    @transaction.atomic
    def review_appeal(report_id, reviewer, decision, message):
        if not can_moderate(reviewer):
            raise PermissionDenied
        report = locked_report(report_id)
        if reviewer.pk in (report.resolved_by_id, report.reporter_id, report.target_author_id):
            raise PermissionDenied
        if not report.appealed_at or report.appeal_reviewed_at:
            raise ValidationError("اعتراض در انتظار بررسی نیست.")
        if decision not in (ModerationAction.RESTORED, ModerationAction.UPHELD):
            raise ValidationError("نتیجه نامعتبر است.")
        report.appeal_explanation = explanation(message)
        if decision == ModerationAction.RESTORED:
            change_visibility(report, restore=True)
        report.appeal_decision = decision
        report.appeal_reviewer = reviewer
        report.appeal_reviewed_at = timezone.now()
        report.save()
        log_event(report, reviewer, decision, explanation=report.appeal_explanation)
        return report
