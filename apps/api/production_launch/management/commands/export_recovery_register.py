"""Export a private, write-once reconciliation register on the authoritative source."""
import hashlib
import json
import os
import re

from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction
from django.utils import timezone

from accounts.models import AccountDeletionRequest, PilotInvitation
from audit.models import AuditEvent
from disaster_recovery.models import DatabaseBackupSnapshot

from .verify_restored_access import MAX_BYTES, pending_schedules, validate_register


@transaction.atomic
def capture(archive):
    if connection.vendor == "postgresql" and not connection.savepoint_ids:
        with connection.cursor() as cursor:
            cursor.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
    if not DatabaseBackupSnapshot.objects.filter(
        checksum_sha256=archive, status=DatabaseBackupSnapshot.Status.VERIFIED,
        backup_type=DatabaseBackupSnapshot.BackupType.FULL, encryption_algorithm="restic",
        verified_at__isnull=False,
    ).exists():
        raise CommandError("No verified source backup matches that archive checksum.")
    closed = set(AccountDeletionRequest.objects.filter(
        status=AccountDeletionRequest.Status.COMPLETED).values_list("user_id", flat=True))
    erased = AuditEvent.objects.filter(
        target_app="accounts", target_model="User", action=AuditEvent.Action.DELETE,
        after_summary__status="erased_and_anonymized").values_list("target_pk", flat=True)
    cancelled = AccountDeletionRequest.objects.filter(
        status=AccountDeletionRequest.Status.CANCELLED).values_list("pk", flat=True)
    invites = PilotInvitation.objects.all()
    return {
        "archive_sha256": archive,
        "pending_schedules": pending_schedules(),
        "closed_users": sorted(set(map(str, closed)).union(erased)),
        "cancelled_requests": sorted(map(str, cancelled)),
        "withdrawn_codes": sorted(invites.filter(revoked_at__isnull=False).values_list("code_digest", flat=True)),
        "redeemed_codes": sorted(invites.filter(redeemed_at__isnull=False).values_list("code_digest", flat=True)),
    }


class Command(BaseCommand):
    help = "Capture the source register for one verified archive. Keep the file under private access controls."

    def add_arguments(self, parser):
        parser.add_argument("--archive-sha256", required=True)
        parser.add_argument("--output", required=True)

    def handle(self, *args, **options):
        archive = options["archive_sha256"]
        if not re.fullmatch("[0-9a-f]{64}", archive):
            raise CommandError("Use the verified archive SHA-256.")
        started = timezone.now()
        try:
            data = validate_register(capture(archive), archive)
        except (ValueError, TypeError):
            raise CommandError("Resolve inconsistent source records before export.") from None
        raw = (json.dumps(data, sort_keys=True) + "\n").encode()
        if len(raw) > MAX_BYTES:
            raise CommandError("Register exceeds the verifier size limit. Hold for operator review.")
        try:
            fd = os.open(options["output"], os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
            with os.fdopen(fd, "wb") as stream:
                stream.write(raw)
                stream.flush()
                os.fsync(stream.fileno())
        except OSError:
            raise CommandError("Could not write a new register. Use a fresh path in a protected directory.") from None
        self.stdout.write(json.dumps({
            "register_sha256": hashlib.sha256(raw).hexdigest(), "archive_sha256": archive,
            "capture_started_at": started.isoformat(),
            "counts": {key: len(items) for key, items in data.items() if isinstance(items, list)},
        }, sort_keys=True))
