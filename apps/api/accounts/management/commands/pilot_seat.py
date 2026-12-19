"""Local operator command. Never sends invitations or changes registration settings."""
from getpass import getpass
import json

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import IntegrityError, transaction
from django.utils import timezone

from accounts.models import PilotInvitation
from accounts.pilot import issue_invitation, registration_mode


class Command(BaseCommand):
    help = "Issue or revoke one seat, or show anonymous counts for the configured cohort."

    def add_arguments(self, parser):
        parser.add_argument("action", choices=("issue", "revoke", "status"))
        parser.add_argument("--seat", type=int)
        parser.add_argument("--hours", type=int)
        parser.add_argument("--role", choices=("learner", "teacher"))

    def handle(self, action, seat, hours, role, **options):
        if not settings.ENDOORA_PILOT_ID:
            raise CommandError("Configure ENDOORA_PILOT_ID first.")
        seats = PilotInvitation.objects.filter(cohort=settings.ENDOORA_PILOT_ID)
        now = timezone.now()
        if action == "status":
            unused = seats.filter(redeemed_at__isnull=True, revoked_at__isnull=True)
            self.stdout.write(json.dumps({
                "mode": registration_mode(), "limit": settings.ENDOORA_PILOT_LIMIT,
                "issued": seats.count(), "redeemed": seats.filter(redeemed_at__isnull=False).count(),
                "revoked": seats.filter(revoked_at__isnull=False).count(),
                "expired": unused.filter(expires_at__lte=now).count(),
                "pending": unused.filter(expires_at__gt=now).count(),
            }))
            return
        if seat is None or seat < 1:
            raise CommandError("Supply a positive --seat.")
        if action == "revoke":
            changed = seats.filter(seat=seat, redeemed_at__isnull=True, revoked_at__isnull=True).update(revoked_at=now)
            if not changed:
                raise CommandError("No unredeemed, unrevoked invitation for that seat.")
            self.stdout.write("Invitation revoked.")
            return
        if not role or not hours or registration_mode() != "invite":
            raise CommandError("Issue requires invitation mode, --role, --hours and --seat.")
        email = getpass("Recipient email (hidden): ")
        try:
            with transaction.atomic():
                code = issue_invitation(email, role, seat, hours)
        except (ValueError, ValidationError, IntegrityError) as exc:
            raise CommandError("Could not allocate seat. Check address, expiry and seat availability.") from exc
        self.stdout.write(code)
