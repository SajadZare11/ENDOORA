"""Final pre-change checks. This command never changes admission, payments or a release."""
from datetime import timedelta
import json
import re

from django.core.management.base import BaseCommand, CommandError
from django.db.models import Q
from django.utils import timezone

from accounts.models import AccountDeletionRequest
from accounts.pilot import registration_mode
from disaster_recovery.models import DatabaseBackupSnapshot
from ielts.models import FullMock, IELTSAttemptStatus, IELTSTestSession
from marketplace.models import BookingStatus, PaymentTransaction, PaymentTransactionStatus, SessionBooking
from online_exams.models import ExamSubmission
from placement.models import PlacementSession
from production_launch.models import ProductionLaunchSignoff
from production_launch.services.candidate_evidence import evaluate_candidate
from production_launch.services.launch_gate_checklist import LaunchGateChecklistEvaluator
from profiles.models import DataExportRequest
from support.models import SupportTicket, TicketStatus
from teachers.models import AssignmentAttempt, AttemptStatus, ClassSession, SessionStatus


def work_counts(now, end):
    overlap = Q(scheduled_start__lt=end, scheduled_end__gt=now)
    return {
        "payments": PaymentTransaction.objects.filter(status__in=[
            PaymentTransactionStatus.INITIATED, PaymentTransactionStatus.PENDING]).count(),
        "bookings": SessionBooking.objects.filter(Q(status=BookingStatus.IN_PROGRESS) |
            (overlap & Q(status__in=[BookingStatus.CONFIRMED, BookingStatus.RESCHEDULE_REQUESTED]))).count(),
        "classes": ClassSession.objects.filter(overlap, status=SessionStatus.SCHEDULED).count(),
        "exams": ExamSubmission.objects.filter(submitted_at__isnull=True, status__in=[
            ExamSubmission.SubmissionStatus.IN_PROGRESS, ExamSubmission.SubmissionStatus.TIMED_OUT]).count(),
        "ielts_full_mocks": FullMock.objects.filter(finished_at__isnull=True).count(),
        "ielts": IELTSTestSession.objects.filter(status=IELTSAttemptStatus.IN_PROGRESS).count(),
        "placements": PlacementSession.objects.filter(status=PlacementSession.Status.ACTIVE, expires_at__gt=now).count(),
        "assignments": AssignmentAttempt.objects.filter(status=AttemptStatus.IN_PROGRESS).count(),
        "exports": DataExportRequest.objects.filter(status__in=[
            DataExportRequest.Status.PENDING, DataExportRequest.Status.PROCESSING]).count(),
        "due_closures": AccountDeletionRequest.objects.filter(
            status=AccountDeletionRequest.Status.PENDING, scheduled_for__lt=end).count(),
    }


def recovery_point(now, age, archive_sha256):
    latest = DatabaseBackupSnapshot.objects.filter(
        backup_type=DatabaseBackupSnapshot.BackupType.FULL, encryption_algorithm="restic"
    ).order_by("-created_at", "-pk").first()
    if not latest:
        return "missing_backup"
    if (latest.status != DatabaseBackupSnapshot.Status.VERIFIED or not latest.verified_at
            or not latest.created_at <= latest.verified_at <= now or latest.file_size_bytes <= 5
            or not re.fullmatch("restic:[0-9a-f]{8,64}", latest.storage_location)
            or latest.checksum_sha256 != archive_sha256):
        return "unverified_or_mismatched_latest_backup"
    if now - latest.created_at > age:
        return "stale_backup"
    return None


class Command(BaseCommand):
    help = "Check a proposed change window. A pass does not authorize or perform deployment."

    def add_arguments(self, parser):
        parser.add_argument("--mode", choices=["invite", "public"], required=True)
        parser.add_argument("--index-sha256", required=True)
        parser.add_argument("--archive-sha256", required=True)
        parser.add_argument("--max-backup-age-minutes", type=int, required=True)
        parser.add_argument("--window-minutes", type=int, required=True)

    def handle(self, *args, **options):
        for key in ("index_sha256", "archive_sha256"):
            if not re.fullmatch("[0-9a-f]{64}", options[key]):
                raise CommandError("Supply lowercase SHA-256 values from the reviewed release and backup receipts.")
        try:
            age = timedelta(minutes=options["max_backup_age_minutes"])
            window = timedelta(minutes=options["window_minutes"])
            if min(age, window) <= timedelta(0):
                raise ValueError
            now = timezone.now()
            end = now + window
        except (ValueError, OverflowError):
            raise CommandError("Use a positive change window and backup age in minutes.") from None

        score = LaunchGateChecklistEvaluator.evaluate_readiness()
        blockers = []
        if registration_mode() != options["mode"]:
            blockers.append("registration_scope")
        if not score["release_eligible"] or score["confirmation_hash"] != options["index_sha256"]:
            blockers.append("candidate_or_evidence")
        elif evaluate_candidate(end):
            blockers.append("evidence_expires_during_change")
        signoff = score["latest_signoff"]
        if not signoff or signoff["status"] != ProductionLaunchSignoff.Status.CONDITIONAL:
            blockers.append("missing_or_revoked_signoff")
        elif not ProductionLaunchSignoff.objects.filter(
            Q(authorized_by__is_superuser=True) |
            Q(authorized_by__is_staff=True, authorized_by__role="administrator"),
            pk=signoff["id"], authorized_by__is_active=True, signed_at__lte=now,
            status=ProductionLaunchSignoff.Status.CONDITIONAL,
            checklist_version="candidate-v2", confirmation_hash=options["index_sha256"],
        ).exists():
            blockers.append("signoff_not_current")
        backup_error = recovery_point(now, age, options["archive_sha256"])
        if backup_error:
            blockers.append(backup_error)
        work = work_counts(now, end)
        blockers.extend(name for name, count in work.items() if count)
        backlog = SupportTicket.objects.exclude(status__in=[TicketStatus.CLOSED, TicketStatus.RESOLVED]).count()
        self.stdout.write(json.dumps({
            "result": "HOLD" if blockers else "CHECKS_PASSED", "mode": registration_mode(),
            "checked_at": now.isoformat(), "window_end": end.isoformat(), "blockers": blockers,
            "work": work, "open_support_tickets": backlog,
        }, sort_keys=True))
        if blockers:
            raise CommandError("Hold the change. Resolve or reschedule around the reported blockers.")
