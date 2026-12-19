"""Server-side registration policy and single-use pilot seats."""
import hashlib
import re
import secrets
from datetime import timedelta

from django.conf import settings
from django.core.validators import validate_email
from django.utils import timezone
from django.utils.crypto import salted_hmac

from .models import PilotInvitation, User
from .services import policy_versions_approved


def registration_mode():
    if getattr(settings, "ENDOORA_REQUIRE_APPROVED_POLICIES", False) and not policy_versions_approved():
        return "closed"
    if settings.ENDOORA_REGISTRATION_MODE == "public":
        return "public"
    if (settings.ENDOORA_REGISTRATION_MODE == "invite"
            and re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", settings.ENDOORA_PILOT_ID)
            and 0 < settings.ENDOORA_PILOT_LIMIT <= 2147483647):
        return "invite"
    return "closed"


def _recipient(email):
    return salted_hmac("endoora.pilot.recipient", email.strip().lower(), algorithm="sha256").hexdigest()


def issue_invitation(email, role, seat, hours):
    validate_email(email.strip())
    if (registration_mode() != "invite" or role not in (User.Role.LEARNER, User.Role.TEACHER)
            or not 1 <= seat <= settings.ENDOORA_PILOT_LIMIT or not 1 <= hours <= 24 * 30):
        raise ValueError("Check invitation mode, role, cohort, seat and expiry (1–720 hours).")
    code = secrets.token_urlsafe(24)
    PilotInvitation.objects.create(
        cohort=settings.ENDOORA_PILOT_ID, seat=seat, role=role, recipient_digest=_recipient(email),
        code_digest=hashlib.sha256(code.encode()).hexdigest(),
        expires_at=timezone.now() + timedelta(hours=hours),
    )
    return code


def redeem_invitation(code, email, role):
    """Call within the account and consent transaction. The conditional update serializes competing claims."""
    if not isinstance(code, str) or not re.fullmatch(r"[A-Za-z0-9_-]{32}", code.strip()):
        return False
    now = timezone.now()
    return PilotInvitation.objects.filter(
        cohort=settings.ENDOORA_PILOT_ID, seat__lte=settings.ENDOORA_PILOT_LIMIT, role=role,
        code_digest=hashlib.sha256(code.strip().encode()).hexdigest(), recipient_digest=_recipient(email),
        redeemed_at__isnull=True, revoked_at__isnull=True, expires_at__gt=now,
    ).update(redeemed_at=now) == 1
