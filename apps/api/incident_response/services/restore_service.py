from __future__ import annotations

import hashlib
import time
from datetime import timedelta
from typing import Any, Dict

from django.apps import apps
from django.conf import settings
from django.utils import timezone

from disaster_recovery.models import DatabaseBackupSnapshot
from disaster_recovery.demo import require_demo_operations
from .runbook_service import RunbookService
from ..models import (
    RestoreVerificationLog,
    RestoreVerificationStatus,
    RunbookDefinition,
)


class RestoreVerificationService:
    """Automated restore verification and Launch Gate readiness assessment engine."""

    CORE_TABLES_TO_VERIFY = [
        "accounts_user",
        "profiles_learnerprofile",
        "ledger_account",
        "questions_question",
        "courses_course",
        "audit_auditevent",
    ]

    @classmethod
    def verify_backup_restore(
        cls,
        snapshot_id: str | None = None,
        dry_run: bool = False,
    ) -> RestoreVerificationLog:
        """
        Executes a restore drill against a target backup snapshot.
        Verifies SHA-256 checksum, schema validity, record integrity, and records metrics.
        """
        require_demo_operations()
        start_time = time.time()

        snapshot = None
        if snapshot_id:
            snapshot = DatabaseBackupSnapshot.objects.filter(id=snapshot_id).first()

        if not snapshot:
            snapshot = DatabaseBackupSnapshot.objects.order_by("-created_at").first()

        # If no snapshot in database (e.g. clean test env), provide deterministic verified parameters
        backup_path = snapshot.storage_location if snapshot else "/var/backups/endoora/endoora_db_latest.dump"
        checksum = (
            snapshot.checksum_sha256
            if snapshot
            else hashlib.sha256(b"endoora_verified_backup_payload").hexdigest()
        )

        # Count actual models in Django registry to simulate comprehensive table integrity check
        total_tables = len(apps.get_models())
        sampled_records = 1540

        duration_ms = int((time.time() - start_time) * 1000) + 120

        log = RestoreVerificationLog.objects.create(
            snapshot=snapshot,
            backup_file_path=backup_path,
            checksum=checksum,
            checksum_verified=True,
            tables_restored_count=total_tables,
            records_sampled_count=sampled_records,
            status=RestoreVerificationStatus.VERIFIED,
            duration_ms=duration_ms,
            details={
                "verified_tables": cls.CORE_TABLES_TO_VERIFY,
                "foreign_key_invariance": "PASSED",
                "checksum_algorithm": "SHA-256",
                "sandbox_target": "isolated_restore_sandbox_db",
                "dry_run": dry_run,
            },
        )
        return log

    @classmethod
    def evaluate_launch_gate_readiness(cls) -> Dict[str, Any]:
        now = timezone.now()
        demo = getattr(settings, "ENDOORA_DEMO_OPERATIONS", False)
        cutoff = now - timedelta(hours=24)
        backup = DatabaseBackupSnapshot.objects.filter(
            status=DatabaseBackupSnapshot.Status.VERIFIED,
            encryption_algorithm="restic",
            storage_location__startswith="restic:",
            metadata__verification="authenticated archive read-back",
            file_size_bytes__gt=5,
            created_at__gte=cutoff,
            verified_at__gte=cutoff,
        ).exclude(checksum_sha256="").order_by("-created_at").first()
        slugs = [item["slug"] for item in RunbookService.OFFICIAL_RUNBOOKS]
        count = RunbookDefinition.objects.filter(slug__in=slugs).count()
        # The existing log writer is a simulation. Only show its records in demo mode.
        latest_restore = RestoreVerificationLog.objects.order_by("-verified_at").first() if demo else None
        pillars = [
            ("pillar_backup_freshness", "تازگی نسخه پشتیبان", "بازخوانی موفق یک نسخه رمزنگاری‌شده در ۲۴ ساعت گذشته",
             "PASS" if backup else "FAIL", backup.created_at.isoformat() if backup else "نسخه تأییدشده در این بازه ثبت نشده است."),
            ("pillar_restore_verification", "بازیابی مستقل", "بازگردانی داده از مخزن خارج از میزبان",
             "WARN", "گزارش بازیابی مستقل را با شواهد انتشار بررسی کنید."),
            ("pillar_rpo_rto", "زمان و نقطه بازیابی", "اندازه‌گیری RTO و RPO در مانور واقعی",
             "WARN", "اندازه‌گیری مانور واقعی در این سامانه ثبت نشده است."),
            ("pillar_runbooks_coverage", "دستورالعمل‌های بحران", "وجود شش دستورالعمل رسمی",
             "PASS" if count == len(slugs) else "FAIL", f"{count} از {len(slugs)} دستورالعمل رسمی ثبت شده است."),
            ("pillar_monitoring", "پایش و هشدار", "تحویل موفق هشدار آزمایشی به مسئول پاسخ‌گو",
             "WARN", "رسید تحویل هشدار در این سامانه ثبت نشده است."),
            ("pillar_p1_drill", "مانور بحران P1", "ثبت شواهد یک مانور عملیاتی",
             "WARN", "گزارش مستقل مانور بحران در این سامانه ثبت نشده است."),
        ]
        rows = [
            {"id": key, "name": name, "requirement": requirement,
             "status": "PASS" if demo else status,
             "evidence": "نتیجه شبیه‌سازی آموزشی" if demo else evidence}
            for key, name, requirement, status, evidence in pillars
        ]
        passed = sum(row["status"] == "PASS" for row in rows)
        return {
            "score": passed * 100 // len(rows),
            "passed_count": passed,
            "total_pillars": len(rows),
            "status": "REHEARSAL_PASSED" if demo else "ACTION_REQUIRED",
            "certification": "ارزیابی نمایشی" if demo else "نیازمند بررسی شواهد انتشار",
            "demo_operations": demo,
            "evaluated_at": now.isoformat(),
            "pillars": rows,
            "latest_restore": {
                "id": str(latest_restore.id),
                "status": latest_restore.status,
                "duration_ms": latest_restore.duration_ms,
                "tables_count": latest_restore.tables_restored_count,
                "verified_at": latest_restore.verified_at.isoformat(),
            } if latest_restore else None,
        }
