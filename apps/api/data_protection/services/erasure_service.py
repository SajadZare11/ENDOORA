from __future__ import annotations
from django.db import transaction
from django.utils import timezone
from accounts.models import User, OneTimeCode
from audit.models import AuditEvent
from accounts.models import AccountDeletionRequest
from voice_lab.services import VoicePipelineService
from profiles.models import DataExportRequest, LearnerProfile, TeacherProfile
from data_protection.models import PrivacyConsentPreference
from support.models import SupportTicket

@transaction.atomic
def execute_account_erasure(user: User, reason: str = "", operator: User | None = None) -> dict:
    original_id = str(user.id)
    
    # Scramble User PII
    user.email = f"deleted_{user.id.hex[:12]}@deleted.endoora.ir"
    user.email_verified_at = None
    user.is_teacher_verified = False
    user.marketplace_eligible = False
    user.paid_class_eligible = False
    user.phone = None
    user.phone_verified_at = None
    user.first_name = ""
    user.last_name = ""
    user.set_unusable_password()
    user.is_active = False
    user.deactivated_at = timezone.now()
    user.save()
    
    LearnerProfile.objects.filter(user=user).update(
        goal="other", preferred_days=[], age_band="", current_estimate="unknown",
        preferred_daily_minutes=None, timezone="",
    )
    TeacherProfile.objects.filter(user=user).update(
        public_name="", bio="", experience_years=None, specialties=[], city="", languages=[],
        headline="", hourly_rate_toman=None, video_intro_url="", education=[], certifications=[],
        availability_intent=False, verification_intent=False,
    )
    PrivacyConsentPreference.objects.filter(user=user).update(
        client_ip="", user_agent="", analytics_processing=False,
        marketing_communications=False, ai_model_training_telemetry=False,
    )
    DataExportRequest.objects.filter(user=user).delete()
    SupportTicket.objects.filter(user=user).update(payment=None, offline_draft=None, writing_draft=None)
    SupportTicket.objects.filter(assigned_to=user).update(assigned_to=None)

    voice = VoicePipelineService()
    for recording_id in user.voice_recordings.values_list("pk", flat=True).iterator():
        voice.delete_recording(user, recording_id)
    user.voice_recordings.update(stt_transcript="", corrected_transcript="", scenario_id="", session_id="")

    # Purge pending one-time codes
    OneTimeCode.objects.filter(requested_by=user).delete()
    
    # Update all pending AccountDeletionRequest for user
    AccountDeletionRequest.objects.filter(user=user, status=AccountDeletionRequest.Status.PENDING).update(
        status=AccountDeletionRequest.Status.COMPLETED,
        completed_at=timezone.now()
    )
    
    # Record immutable AuditEvent
    AuditEvent.objects.create(
        actor=operator or user,
        action=AuditEvent.Action.DELETE,
        target_app="accounts",
        target_model="User",
        target_pk=original_id,
        reason=f"Account erasure executed under SEC-002: {reason or 'Scheduled deletion'}",
        before_summary={"status": "active"},
        after_summary={"status": "erased_and_anonymized"},
    )
    
    return {
        "user_id": original_id,
        "erased_at": timezone.now().isoformat(),
        "status": "erased"
    }
