from __future__ import annotations

import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from .models import AccountDeletionRequest, OneTimeCode, User
from .phone import normalize_iranian_mobile
from .providers import OtpDeliveryError, get_otp_provider


def policy_versions_approved() -> bool:
    terms = settings.ENDOORA_TERMS_VERSION
    privacy = settings.ENDOORA_PRIVACY_VERSION
    versions = f"{terms},{privacy}"
    return bool(terms and privacy and "day07" not in versions
                and getattr(settings, "ENDOORA_APPROVED_POLICY_VERSIONS", "") == versions)


def normalize_identifier(identifier: str) -> str:
    value = identifier.strip()
    if "@" in value:
        return value.lower()
    normalized = normalize_iranian_mobile(value)
    if normalized is None:
        raise ValidationError("A phone number or email address is required.")
    return normalized


@transaction.atomic
def issue_otp(
    identifier: str,
    purpose: str,
    *,
    requested_by: User | None = None,
) -> tuple[OneTimeCode, str | None]:
    normalized = normalize_identifier(identifier)

    if purpose == OneTimeCode.Purpose.PHONE_VERIFY:
        if requested_by is None or requested_by.phone != normalized:
            raise ValidationError(
                "The phone number must match the authenticated account."
            )

    if purpose == OneTimeCode.Purpose.EMAIL_VERIFY:
        if requested_by is None or requested_by.email != normalized:
            raise ValidationError(
                "The email address must match the authenticated account."
            )

    now = timezone.now()
    OneTimeCode.objects.filter(
        identifier=normalized,
        purpose=purpose,
        consumed_at__isnull=True,
    ).update(consumed_at=now)

    raw_code = f"{secrets.randbelow(1_000_000):06d}"
    ttl_seconds = int(getattr(settings, "ENDOORA_OTP_TTL_SECONDS", 300))

    record = OneTimeCode.objects.create(
        identifier=normalized,
        purpose=purpose,
        code_hash=make_password(raw_code),
        requested_by=requested_by,
        expires_at=now + timedelta(seconds=ttl_seconds),
    )

    provider = get_otp_provider()
    delivery = provider.send(normalized, raw_code, purpose)
    if not delivery or not delivery.accepted:
        raise OtpDeliveryError("Failed to deliver verification code.")

    debug_code = (
        raw_code
        if settings.DEBUG and getattr(settings, "ENDOORA_OTP_PROVIDER", "mock") == "mock"
        else None
    )
    return record, debug_code


def verify_otp(
    identifier: str,
    purpose: str,
    raw_code: str,
    *,
    expected_user: User | None = None,
) -> OneTimeCode:
    normalized = normalize_identifier(identifier)

    record = None
    is_valid = False

    with transaction.atomic():
        record = (
            OneTimeCode.objects.select_for_update()
            .filter(
                identifier=normalized,
                purpose=purpose,
                consumed_at__isnull=True,
            )
            .order_by("-created_at")
            .first()
        )
        if record is None:
            raise ValidationError("The code is invalid, expired, consumed, or has too many attempts.")

        if expected_user is not None and record.requested_by_id != expected_user.pk:
            raise ValidationError("The code does not belong to this account.")

        is_valid = record.verify(raw_code)

        if is_valid:
            if purpose == OneTimeCode.Purpose.PHONE_VERIFY and record.requested_by_id:
                user = User.objects.select_for_update().get(pk=record.requested_by_id)
                if user.phone == normalized:
                    user.phone_verified_at = timezone.now()
                    user.save(update_fields=["phone_verified_at"])

            if purpose == OneTimeCode.Purpose.EMAIL_VERIFY and record.requested_by_id:
                user = User.objects.select_for_update().get(pk=record.requested_by_id)
                if user.email == normalized:
                    user.email_verified_at = timezone.now()
                    user.save(update_fields=["email_verified_at"])

    # If verification failed (wrong code, expired, exhausted, etc.),
    # the atomic block above has already committed the updated attempts count.
    if not is_valid:
        raise ValidationError("The code is invalid, expired, consumed, or has too many attempts.")

    return record


@transaction.atomic
def deactivate_account(user: User) -> None:
    user.is_active = False
    user.deactivated_at = timezone.now()
    user.save(update_fields=["is_active", "deactivated_at"])


@transaction.atomic
def request_account_deletion(user: User, reason_code: str = "") -> AccountDeletionRequest:
    # Use the same lock order as cancellation and the scheduled worker.
    user = User.objects.select_for_update().get(pk=user.pk)
    pending = user.deletion_requests.filter(
        status=AccountDeletionRequest.Status.PENDING
    ).first()
    if pending:
        return pending

    delay_days = int(getattr(settings, "ENDOORA_ACCOUNT_DELETE_DELAY_DAYS", 7))
    return AccountDeletionRequest.objects.create(
        user=user,
        reason_code=reason_code.strip()[:64],
        scheduled_for=timezone.now() + timedelta(days=delay_days),
    )


@transaction.atomic
def cancel_account_deletion(user: User) -> AccountDeletionRequest | None:
    user = User.objects.select_for_update().get(pk=user.pk)
    pending = (
        user.deletion_requests.select_for_update()
        .filter(status=AccountDeletionRequest.Status.PENDING)
        .first()
    )
    if pending is None:
        return None

    # Also cancel duplicates left by older simultaneous submissions.
    pending.status = AccountDeletionRequest.Status.CANCELLED
    pending.cancelled_at = timezone.now()
    user.deletion_requests.filter(status=AccountDeletionRequest.Status.PENDING).update(
        status=pending.status, cancelled_at=pending.cancelled_at,
    )
    return pending
