"""Compare a quarantined restore with an independently held register. Never repair data."""
from datetime import timezone as datetime_timezone
import hashlib
import json
from pathlib import Path
import re
from uuid import UUID

from django.contrib.sessions.models import Session
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from accounts.models import AccountDeletionRequest, OneTimeCode, PilotInvitation, User
from accounts.pilot import registration_mode
from profiles.models import DataExportRequest


MAX_BYTES = 8 * 1024 * 1024


def unique_fields(pairs):
    data = dict(pairs)
    if len(data) != len(pairs):
        raise ValueError("Repeated register field")
    return data


def read_register(path, expected, archive):
    if not re.fullmatch("[0-9a-f]{64}", archive):
        raise ValueError("Invalid archive digest")
    with Path(path).open("rb") as stream:
        raw = stream.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError("Invalid register digest or size")
    return validate_register(json.loads(raw, object_pairs_hook=unique_fields), archive)


def pending_schedules():
    pending = AccountDeletionRequest.objects.filter(status=AccountDeletionRequest.Status.PENDING)
    rows = pending.values_list("pk", "user_id", "scheduled_for").iterator()
    return sorted(
        hashlib.sha256(f"{pk}:{user}:{due.astimezone(datetime_timezone.utc).isoformat()}".encode()).hexdigest()
        for pk, user, due in rows
    )


def validate_register(data, archive):
    fields = {"pending_schedules", "closed_users", "cancelled_requests", "withdrawn_codes", "redeemed_codes"}
    if set(data) != fields | {"archive_sha256"} or data["archive_sha256"] != archive:
        raise ValueError("Wrong archive or fields")
    for key in fields:
        values = data[key]
        if not isinstance(values, list) or len(values) != len(set(values)):
            raise ValueError("Invalid register list")
        for value in values:
            if not isinstance(value, str):
                raise ValueError("Invalid register entry")
            if key.endswith("_codes") or key == "pending_schedules":
                if not re.fullmatch("[0-9a-f]{64}", value):
                    raise ValueError("Use SHA-256 digests only")
            elif str(UUID(value)) != value:
                raise ValueError("Use canonical UUIDs")
    if set(data["withdrawn_codes"]).intersection(data["redeemed_codes"]):
        raise ValueError("Contradictory invitation state")
    return data


def matches(query, key, ids):
    return sum(query.filter(**{key + "__in": ids[i:i+400]}).count() for i in range(0, len(ids), 400))


def compare_access(register):
    now = timezone.now()
    closed = register["closed_users"]
    # Only counts leave the process. Missing identities require manual reconciliation.
    safe = User.objects.filter(is_active=False, deactivated_at__isnull=False,
                               email__endswith="@deleted.endoora.ir", password__startswith="!")
    cancelled = AccountDeletionRequest.objects.filter(
        status=AccountDeletionRequest.Status.CANCELLED, cancelled_at__isnull=False)
    withdrawn = PilotInvitation.objects.filter(revoked_at__isnull=False, redeemed_at__isnull=True)
    used = PilotInvitation.objects.filter(redeemed_at__isnull=False, revoked_at__isnull=True)
    expected = set(register["pending_schedules"])
    actual = set(pending_schedules())
    return {
        "missing_deletion_schedules": len(expected - actual),
        "unexpected_deletion_schedules": len(actual - expected),
        "registration_open": int(registration_mode() != "closed"),
        "unresolved_closures": len(closed) - matches(safe, "pk", closed),
        "remaining_exports": matches(DataExportRequest.objects.all(), "user_id", closed),
        "pending_deletions_for_closed_users": matches(AccountDeletionRequest.objects.filter(
            status=AccountDeletionRequest.Status.PENDING), "user_id", closed),
        "unresolved_cancellations": len(register["cancelled_requests"]) -
            matches(cancelled, "pk", register["cancelled_requests"]),
        "unresolved_withdrawals": len(register["withdrawn_codes"]) -
            matches(withdrawn, "code_digest", register["withdrawn_codes"]),
        "unresolved_redemptions": len(register["redeemed_codes"]) -
            matches(used, "code_digest", register["redeemed_codes"]),
        "live_sessions": Session.objects.filter(expire_date__gt=now).count(),
        "unused_live_codes": OneTimeCode.objects.filter(consumed_at__isnull=True, expires_at__gt=now).count(),
    }


class Command(BaseCommand):
    help = "Check a quarantined restore against a separately reviewed access register. No database writes."

    def add_arguments(self, parser):
        parser.add_argument("--register", required=True)
        parser.add_argument("--register-sha256", required=True)
        parser.add_argument("--archive-sha256", required=True)

    def handle(self, *args, **options):
        try:
            register = read_register(options["register"], options["register_sha256"], options["archive_sha256"])
        except (OSError, ValueError, TypeError, RecursionError):
            raise CommandError("Unusable recovery register. Check its format, digest and archive binding.") from None
        issues = compare_access(register)
        self.stdout.write(json.dumps({"result": "HOLD" if any(issues.values()) else "CHECKS_PASSED",
                                     "issues": issues}, sort_keys=True))
        if any(issues.values()):
            raise CommandError("Keep the restored system isolated and reconcile access.")
