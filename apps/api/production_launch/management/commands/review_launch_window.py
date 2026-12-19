"""Read-only, cumulative launch observations. No action or approval is implicit."""
import json
import re
from datetime import datetime, timedelta

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction
from django.db.models import Count, Exists, F, OuterRef, Q
from django.utils import timezone

from accounts.models import ConsentRecord, OneTimeCode
from accounts.pilot import registration_mode
from core.maintenance import maintenance_state
from courses.models import LearnerLessonProgress
from disaster_recovery.models import DatabaseBackupSnapshot
from ielts.models import FullMock
from marketplace.models import (
    PaymentOrderType, PaymentTransaction, PaymentTransactionStatus, WalletTransaction, WalletTransactionType,
)
from online_exams.models import ExamSubmission
from production_launch.models import ProductionLaunchSignoff
from support.models import SupportTicket, TicketStatus

from .check_cutover import work_counts


def payment_findings(start, now):
    # Include callbacks for orders initiated before the change. Never mix live and sandbox payments.
    window = PaymentTransaction.objects.filter(
        Q(updated_at__range=(start, now)) | Q(verified_at__range=(start, now)))
    live = window.filter(is_sandbox=False)
    paid = live.filter(status=PaymentTransactionStatus.PAID)
    settled = PaymentTransaction.objects.filter(
        is_sandbox=False, status__in=[PaymentTransactionStatus.PAID, PaymentTransactionStatus.REFUNDED],
        gateway_provider=OuterRef("gateway_provider"), ref_id=OuterRef("ref_id")).exclude(pk=OuterRef("pk"))
    deposits = WalletTransaction.objects.filter(
        reference_id=OuterRef("ref_id"), transaction_type=WalletTransactionType.DEPOSIT)
    matching = deposits.filter(wallet__user_id=OuterRef("user_id"), amount_toman=OuterRef("amount_toman"))
    topups = paid.filter(order_type=PaymentOrderType.WALLET_TOPUP)
    subscriptions = paid.filter(order_type=PaymentOrderType.SUBSCRIPTION_PLAN)
    bookings = paid.filter(order_type=PaymentOrderType.BOOKING_SESSION)
    refunds = live.filter(status=PaymentTransactionStatus.REFUNDED)
    issues = {
        "invalid_paid_receipt": paid.filter(
            Q(verified_at=None) | Q(verified_at__gt=now) | Q(ref_id=None) | Q(ref_id="") |
            Q(authority=None) | Q(authority="") | Q(amount_toman__lte=0) |
            ~Q(amount_rial=F("amount_toman") * 10) | ~Q(order_type__in=PaymentOrderType.values)).count(),
        "duplicate_payment_reference": paid.exclude(ref_id="").filter(Exists(settled)).count(),
        "unmatched_wallet_deposit": topups.filter(~Exists(matching) | Exists(deposits[1:])).count(),
        "unmatched_subscription": subscriptions.exclude(
            subscription_grant__isnull=False, subscription_grant__revoked_at=None,
            subscription_grant__days=F("subscription_days"), subscription_grant__paid_at=F("verified_at"),
            subscription__user_id=F("user_id")).count(),
        "unmatched_booking": bookings.exclude(
            booking__is_paid=True, booking__learner_id=F("user_id"),
            booking__escrow__total_amount_toman=F("amount_toman")).count(),
        "unmatched_subscription_refund": refunds.filter(
            order_type=PaymentOrderType.SUBSCRIPTION_PLAN).filter(
                Q(subscription_grant__revoked_at=None) | Q(subscription_grant__refund_reference="")).count(),
    }
    return {
        "live_paid": paid.count(), "live_refunded": refunds.count(),
        "live_failed": live.filter(status=PaymentTransactionStatus.FAILED).count(),
        "sandbox_changed": window.filter(is_sandbox=True).count(),
    }, issues


def observations(start, now, max_age, pin):
    counts, issues = payment_findings(start, now)
    registration = ConsentRecord.objects.filter(source="registration", accepted_at__range=(start, now))
    required = registration.values("user_id").annotate(
        terms=Count("pk", filter=Q(consent_type="terms", version=settings.ENDOORA_TERMS_VERSION)),
        privacy=Count("pk", filter=Q(consent_type="privacy", version=settings.ENDOORA_PRIVACY_VERSION)))
    issues["registration_consent_mismatch"] = required.exclude(terms=1, privacy=1).count()
    codes = OneTimeCode.objects.filter(created_at__range=(start, now))
    counts.update({
        "registrations_with_records": required.count(),
        "otp_records_created": codes.count(), "otp_records_consumed": codes.filter(consumed_at__lte=now).count(),
        "completed_lessons": LearnerLessonProgress.objects.filter(
            is_completed=True, completed_at__range=(start, now)).count(),
        "exam_submissions": ExamSubmission.objects.filter(submitted_at__range=(start, now)).count(),
        "finished_ielts_mocks": FullMock.objects.filter(finished_at__range=(start, now)).count(),
        "new_support_tickets": SupportTicket.objects.filter(created_at__range=(start, now)).count(),
        "open_support_tickets": SupportTicket.objects.exclude(
            status__in=[TicketStatus.RESOLVED, TicketStatus.CLOSED]).count(),
    })
    pending = work_counts(now, now)
    issues["overdue_deletions"] = pending["due_closures"]
    blockers = [key for key, count in issues.items() if count]
    if maintenance_state() or registration_mode() == "closed":
        blockers.append("admission_paused")
    signoff = ProductionLaunchSignoff.objects.filter(
        confirmation_hash=pin, checklist_version="candidate-v2").select_related(
            "authorized_by").order_by("-signed_at").first()
    actor = signoff.authorized_by if signoff else None
    if (not actor or not actor.is_active or not (actor.is_superuser or
            (actor.is_staff and actor.role == "administrator")) or signoff.signed_at > start or
            signoff.status != ProductionLaunchSignoff.Status.CONDITIONAL):
        blockers.append("missing_or_changed_authorization")
    backups = DatabaseBackupSnapshot.objects.filter(
        created_at__gte=start, backup_type=DatabaseBackupSnapshot.BackupType.FULL,
        encryption_algorithm="restic", metadata__notes="Scheduled worker backup")
    latest = backups.order_by("-created_at", "-pk").first()
    counts["failed_scheduled_backups"] = backups.filter(status=DatabaseBackupSnapshot.Status.FAILED).count()
    if not latest or (latest.status != DatabaseBackupSnapshot.Status.VERIFIED or not latest.verified_at
                      or not latest.created_at <= latest.verified_at <= now or now - latest.created_at > max_age
                      or latest.file_size_bytes <= 5 or not re.fullmatch("restic:[a-f0-9]{8,64}", latest.storage_location)
                      or not re.fullmatch("[a-f0-9]{64}", latest.checksum_sha256)):
        blockers.append("scheduled_backup_missing_stale_or_unverified")
    return {
        "result": "HOLD" if blockers else "REVIEW_REQUIRED", "blockers": blockers,
        "counts": counts, "discrepancies": issues, "in_progress": pending,
        "latest_scheduled_backup": latest.created_at.isoformat() if latest else None,
        "external_checks": ["failed_signups", "delivery_receipts", "gateway_and_refunds", "alert_receipt",
                            "save_errors", "capacity", "support_coverage", "off_host_restore", "incident_review"],
    }


class Command(BaseCommand):
    help = "Review cumulative launch data at 1, 24 or 72 hours without changing any records."

    def add_arguments(self, parser):
        parser.add_argument("--started-at", required=True, help="Actual launch timestamp with UTC offset")
        parser.add_argument("--checkpoint-hours", type=int, choices=[1, 24, 72], required=True)
        parser.add_argument("--max-backup-age-minutes", type=int, required=True)
        parser.add_argument("--index-sha256", required=True)

    @transaction.atomic
    def handle(self, *args, **options):
        pin = options["index_sha256"]
        if not re.fullmatch("[a-f0-9]{64}", pin) or pin != settings.ENDOORA_RELEASE_INDEX_SHA256:
            raise CommandError("Use the reviewed index SHA-256 for the deployed configuration.")
        now = timezone.now()
        hours = options["checkpoint_hours"]
        try:
            start = datetime.fromisoformat(options["started_at"].replace("Z", "+00:00"))
            age = timedelta(minutes=options["max_backup_age_minutes"])
            if timezone.is_naive(start) or age <= timedelta(0) or start + timedelta(hours=hours) > now:
                raise ValueError
        except (ValueError, OverflowError):
            raise CommandError("Check the UTC offset, elapsed checkpoint and positive backup age limit.") from None
        if connection.vendor == "postgresql" and not connection.savepoint_ids:
            with connection.cursor() as cursor:
                cursor.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
        report = observations(start, now, age, pin)
        report.update(index_sha256=pin, started_at=start.isoformat(), checkpoint_hours=hours, checked_at=now.isoformat())
        self.stdout.write(json.dumps(report, sort_keys=True))
        if report["blockers"]:
            raise CommandError("Hold expansion. Investigate the listed discrepancies before the next decision.")
