from __future__ import annotations


import uuid
from pathlib import Path
from typing import Any, Dict, List

from django.apps import apps
from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.utils import timezone

from .golden_flow_runner import inspect_services
from .candidate_evidence import evaluate_candidate
from ..models import GoldenFlowVerificationLog, ProductionLaunchSignoff


class LaunchGateChecklistEvaluator:
    """
    Evaluates the comprehensive 10-Point Master Launch Readiness Matrix for Endoora.
    Performs real dependency, database, cache, security, and storage checks.
    """

    @classmethod
    def evaluate_readiness(cls) -> Dict[str, Any]:
        now = timezone.now()

        total_models = len(apps.get_models())

        # Check 1: Real Database Connectivity & Migrations
        db_ok = True
        db_evidence = ""
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
            from django.db.migrations.executor import MigrationExecutor
            executor = MigrationExecutor(connection)
            unapplied = executor.migration_plan(executor.loader.graph.leaf_nodes())
            if unapplied:
                db_ok = False
                db_evidence = f"تعداد {len(unapplied)} مهاجرت اعمال‌نشده در پایگاه‌داده وجود دارد."
            else:
                db_evidence = f"پایگاه‌داده متصل است و تمامی {total_models} مدل فعال بدون مهاجرت معلق هستند."
        except Exception as exc:
            db_ok = False
            db_evidence = f"خطای اتصال یا بازرسی پایگاه‌داده: {exc}"

        latest_log = None
        if db_ok:
            try:
                latest_log = GoldenFlowVerificationLog.objects.order_by("-rehearsed_at").first()
            except Exception:
                db_ok = False
                db_evidence = "دسترسی به تاریخچه بررسی‌ها ممکن نیست."
        if latest_log and (not latest_log.flow_results or not all(
            isinstance(item, dict) and item.get("evidence") == "Django application registry only"
            for item in latest_log.flow_results
        )):
            latest_log = None

        # Check 2: Real Cache & Dependency Availability
        cache_ok = True
        cache_evidence = ""
        try:
            test_key = f"launch_gate_cache_test_{uuid.uuid4().hex[:8]}"
            cache.set(test_key, "active", timeout=10)
            val = cache.get(test_key)
            cache.delete(test_key)
            if val != "active":
                cache_ok = False
                cache_evidence = "سرویس کش (Redis/Cache) مقدار تست را بازنگرداند."
            else:
                cache_evidence = "آزمون خواندن و نوشتن کش انجام شد."
        except Exception as exc:
            cache_ok = False
            cache_evidence = f"خطای دسترسی به سرویس کش: {exc}"

        # Check 3: Security Hardening & Critical Settings
        sec_ok = True
        sec_issues = []
        secret_key = getattr(settings, "SECRET_KEY", "")
        if not secret_key or (
            getattr(settings, "ENDOORA_ENV", "") == "production"
            and (
                secret_key.startswith("django-insecure-")
                or secret_key == "unsafe-local-development-key"
            )
        ):
            sec_ok = False
            sec_issues.append("کلید امنیتی SECRET_KEY ناامن است")

        if getattr(settings, "ENDOORA_ENV", "") == "production":
            if getattr(settings, "DEBUG", False):
                sec_ok = False
                sec_issues.append("DEBUG در پروداکشن فعال است")
            if getattr(settings, "ZARINPAL_SANDBOX", False):
                sec_ok = False
                sec_issues.append("درگاه آزمایشی در پروداکشن فعال است")
            if getattr(settings, "ENDOORA_OTP_PROVIDER", "") == "mock":
                sec_ok = False
                sec_issues.append("ارائه‌دهنده پیامک mock در پروداکشن فعال است")
            allowed_hosts = getattr(settings, "ALLOWED_HOSTS", [])
            if not allowed_hosts or "*" in allowed_hosts:
                sec_ok = False
                sec_issues.append("ALLOWED_HOSTS نامحدود یا خالی است")
            cors_origins = getattr(settings, "CORS_ALLOWED_ORIGINS", [])
            if any("localhost" in o or "127.0.0.1" in o for o in cors_origins):
                sec_ok = False
                sec_issues.append("دامنه localhost در CORS پروداکشن وجود دارد")

        sec_evidence = f"مغایرت‌های امنیتی شناسایی شد: {', '.join(sec_issues)}" if not sec_ok else "ممیزی امنیتی، کوکی‌های HttpOnly و کلیدهای محرمانه تایید شدند."

        # Check 4: Storage Accessibility & Disaster Recovery Directory
        storage_ok = True
        storage_evidence = ""
        try:
            base_dir = getattr(settings, "BASE_DIR", None) or Path(__file__).resolve().parents[2]
            storage_path = getattr(settings, "ENDOORA_BACKUP_STORAGE_PATH", "vault/backups")
            target_dir = Path(storage_path) if Path(storage_path).is_absolute() else (base_dir / storage_path)
            target_dir.mkdir(parents=True, exist_ok=True)
            test_probe = target_dir / f".probe_{uuid.uuid4().hex[:6]}"
            test_probe.write_text("ok")
            test_probe.unlink()
            storage_evidence = "ایجاد و حذف فایل آزمایشی در مسیر پشتیبان انجام شد."
        except Exception as exc:
            storage_ok = False
            storage_evidence = f"عدم امکان دسترسی یا نوشتن در مسیر ذخیره‌سازی: {exc}"

        def installed(*labels):
            return all(label in apps.app_configs for label in labels)

        groups = inspect_services()
        flows_ok = all(row["status"] == "PASS" for row in groups)
        diagnostics = [
            ("check_01_database_migrations", "Architecture & Data", "اتصال و مهاجرت پایگاه داده", db_ok, db_evidence),
            ("check_02_unit_tests", "Quality Assurance", "خواندن و نوشتن کش", cache_ok, cache_evidence),
            ("check_03_security_hardening", "Security & Privacy", "تنظیمات پایه سرور", sec_ok,
             sec_evidence if not sec_ok else "تنظیمات بررسی‌شده خطایی نشان ندادند."),
            ("check_04_disaster_recovery", "Infrastructure & HA", "دسترسی نوشتن در مسیر پشتیبان", storage_ok, storage_evidence),
            ("check_05_ai_gateway_budget", "AI Subsystem", "ماژول هوش مصنوعی", installed("ai_gateway"), "ai_gateway"),
            ("check_06_observability_apm", "Observability", "ماژول‌های پایش", installed("observability", "audit"), "observability, audit"),
            ("check_07_product_analytics", "Analytics & Telemetry", "ماژول تحلیل", installed("analytics"), "analytics"),
            ("check_08_pwa_resilience", "PWA & Resilience", "ماژول همگام‌سازی", installed("offline_sync"), "offline_sync"),
            ("check_09_incident_runbooks", "Incident Response", "ماژول رخدادها", installed("incident_response"), "incident_response"),
            ("check_10_golden_flows", "Service prerequisites", "پیش‌نیازهای هفت مسیر", flows_ok,
             ", ".join(step["description"] for row in groups for step in row["steps"])),
        ]
        checklist = [
            {"id": key, "category": category, "name": name, "status": "PASS" if ok else "FAIL",
             "requirement": "ثبت ماژول در سرور" if i >= 4 else name, "evidence": evidence}
            for i, (key, category, name, ok, evidence) in enumerate(diagnostics)
        ]
        passed_count = sum(1 for c in checklist if c["status"] == "PASS")
        score = int((passed_count / len(checklist)) * 100)

        blockers = evaluate_candidate(now)
        if score != 100:
            blockers.append("بررسی فنی سرور کامل نشده است.")
        confirmation_hash = settings.ENDOORA_RELEASE_INDEX_SHA256 if not blockers else ""
        latest_signoff = None
        if confirmation_hash:
            latest_signoff = ProductionLaunchSignoff.objects.filter(
                confirmation_hash=confirmation_hash, checklist_version="candidate-v2"
            ).order_by("-signed_at").first()

        return {
            "score": score,
            "release_eligible": not blockers,
            "release_blockers": blockers,
            "passed_count": passed_count,
            "total_checks": len(checklist),
            "status": "REHEARSAL_PASSED" if score == 100 else "ACTION_REQUIRED",
            "certification": "LAUNCH-001 diagnostic rehearsal",
            "evaluated_at": now.isoformat(),
            "confirmation_hash": confirmation_hash,
            "checks": checklist,
            "latest_rehearsal": {
                "id": str(latest_log.id) if latest_log else None,
                "score": latest_log.score if latest_log else 0,
                "passed_flows": latest_log.passed_flows if latest_log else 0,
                "total_flows": latest_log.total_flows if latest_log else 0,
                "duration_ms": latest_log.duration_ms if latest_log else 0,
                "rehearsed_at": latest_log.rehearsed_at.isoformat() if latest_log else None,
            },
            "latest_signoff": {
                "id": str(latest_signoff.id),
                "engineer_name": latest_signoff.engineer_name,
                "role": latest_signoff.role,
                "status": latest_signoff.status,
                "confirmation_hash": latest_signoff.confirmation_hash,
                "signed_at": latest_signoff.signed_at.isoformat(),
            } if latest_signoff else None,
        }
