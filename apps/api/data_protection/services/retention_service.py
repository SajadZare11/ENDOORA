from __future__ import annotations
import time
from datetime import timedelta
from django.db import transaction
from django.utils import timezone
from data_protection.models import DataPurgeLog
from data_protection.services.erasure_service import execute_account_erasure
from accounts.models import AccountDeletionRequest, OneTimeCode, User
from voice_lab.models import VoiceRecording
from voice_lab.services import VoicePipelineService
from profiles.models import DataExportRequest

def run_retention_purge(dry_run: bool = False, operator=None, trigger: str = "automated_cron") -> dict:
    start_time = time.time()
    
    cutoff = timezone.now()
    due = AccountDeletionRequest.objects.filter(
        status=AccountDeletionRequest.Status.PENDING, scheduled_for__lte=cutoff,
    )
    candidates = due.order_by().values_list("user_id", flat=True).distinct()
    accounts_erased_count = candidates.count() if dry_run else 0
    if not dry_run:
        for user_id in candidates.iterator():
            with transaction.atomic():
                user = User.objects.select_for_update().filter(pk=user_id).first()
                # The customer may have cancelled while the worker waited for this lock.
                if user is None or not due.select_for_update().filter(user_id=user_id).exists():
                    continue
                execute_account_erasure(user, reason="Scheduled deletion grace period elapsed", operator=operator)
                accounts_erased_count += 1

    # 2. Expired Audio Recordings
    if dry_run:
        audio_purged_count = VoiceRecording.objects.filter(is_deleted=False, expires_at__lte=timezone.now()).count()
    else:
        audio_purged_count = VoicePipelineService().delete_expired_audio()

    # 3. Stale OTP Codes
    # created > 30 days ago or consumed > 7 days ago
    stale_otps = OneTimeCode.objects.filter(
        created_at__lt=timezone.now() - timedelta(days=30)
    ) | OneTimeCode.objects.filter(
        consumed_at__lt=timezone.now() - timedelta(days=7)
    )
    otps_purged_count = stale_otps.count()
    if not dry_run:
        stale_otps.delete()
        
    # 4. Stale Data Export Requests
    stale_exports = DataExportRequest.objects.filter(
        status=DataExportRequest.Status.COMPLETED,
        completed_at__lt=timezone.now() - timedelta(hours=48)
    )
    exports_purged_count = stale_exports.count()
    if not dry_run:
        stale_exports.delete()
        
    duration_ms = int((time.time() - start_time) * 1000)
    status = "dry_run" if dry_run else "completed"
    
    if not dry_run:
        DataPurgeLog.objects.create(
            trigger=trigger,
            operator=operator,
            accounts_erased=accounts_erased_count,
            audio_files_purged=audio_purged_count,
            stale_otps_purged=otps_purged_count,
            stale_exports_purged=exports_purged_count,
            duration_ms=duration_ms,
            status=status
        )
        
    return {
        "dry_run": dry_run,
        "accounts_erased": accounts_erased_count,
        "audio_files_purged": audio_purged_count,
        "stale_otps_purged": otps_purged_count,
        "stale_exports_purged": exports_purged_count,
        "duration_ms": duration_ms,
        "executed_at": timezone.now().isoformat(),
        "status": status,
    }
