"""Rehearse encrypted pilot recovery on two private disposable PostgreSQL servers."""
import argparse
import inspect
import json
import os
from pathlib import Path
import secrets
import subprocess
import tempfile
import uuid


def drill():
    # This function runs in a throwaway worker with no exposed ports or host mounts.
    import hashlib
    import json
    import os
    import secrets
    import subprocess
    import sys
    import tempfile
    import wave
    from pathlib import Path
    from datetime import timedelta

    import django
    django.setup()
    from django.contrib.sessions.models import Session
    from django.core.management import call_command
    from django.db import connection
    from django.utils import timezone
    from rest_framework.test import APIClient
    from accounts.models import AccountDeletionRequest, OneTimeCode, PilotInvitation, User
    from accounts.pilot import issue_invitation
    from courses.models import LearnerLessonProgress, Lesson
    from courses.services import CourseService
    from data_protection.services.erasure_service import execute_account_erasure
    from disaster_recovery.models import DatabaseBackupSnapshot
    from support.models import SupportTicket

    if not __debug__:
        raise RuntimeError("Rehearsal requires Python assertions.")
    assert connection.settings_dict["HOST"] == "source" and connection.settings_dict["NAME"] == "drill"
    assert os.environ["RESTIC_REPOSITORY"] == "/tmp/drill-repository"
    call_command("migrate", interactive=False, verbosity=0)
    CourseService.seed_initial_courses()
    email = "rehearsal@example.invalid"
    code = issue_invitation(email, "learner", 1, 1)
    client = APIClient()
    result = client.post("/api/auth/register/", {
        "role": "learner", "email": email, "password": secrets.token_urlsafe(24),
        "preferred_locale": "en", "accept_terms": True, "accept_privacy": True, "invitation_code": code,
    }, format="json", secure=True)
    assert result.status_code == 201, result.status_code
    student = User.objects.get(email=email)
    lesson = Lesson.objects.first()
    LearnerLessonProgress.objects.create(learner=student, lesson=lesson, is_completed=True,
                                         completed_at=timezone.now(), quiz_score=100)
    SupportTicket.objects.create(user=student, category="courses", title="Lesson saved?", description="Fixture")
    issue_invitation("withdrawn@example.invalid", "learner", 2, 1)
    leaving = User.objects.create_user("closure@example.invalid", secrets.token_urlsafe(24), role="learner")
    closure = AccountDeletionRequest.objects.create(user=leaving, scheduled_for=timezone.now()+timedelta(days=1))
    OneTimeCode.objects.create(identifier=leaving.email, requested_by=leaving, purpose="login",
                               code_hash="unusable-test-value", expires_at=timezone.now() + timedelta(hours=1))
    scheduled = User.objects.create_user("scheduled@example.invalid", secrets.token_urlsafe(24), role="learner")
    assert Session.objects.exists()
    subprocess.run(["restic", "--no-cache", "init"], check=True, stdout=subprocess.DEVNULL)
    worker_state = "/run/endoora-worker/cycle.json"
    probe = [sys.executable, "-m", "core.worker_health", worker_state,
             "--max-age", "3900", "--max-backup-age", "90300"]
    assert subprocess.run(probe, capture_output=True).returncode == 1
    subprocess.run([sys.executable, "manage.py", "run_maintenance_worker", "--once",
                    "--health-file", worker_state], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(probe, check=True)
    snapshot = DatabaseBackupSnapshot.objects.get(metadata__notes="Scheduled worker backup")
    print("PASS worker refused readiness before first cycle and passed after scheduled encrypted backup")
    assert snapshot.status == "verified" and snapshot.verified_at
    print("PASS invitation, consents, progress, ticket and encrypted archive read-back")
    # Private exercise only. Keep uploads separate from the database archive.
    # Restore into an empty directory without access to a real learner's files.
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        media = folder / "media" / "practice" / str(student.pk)
        media.mkdir(parents=True)
        with wave.open(str(media / "voice.wav"), "wb") as recording:
            recording.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
            recording.writeframes(bytes(1600))
        (media / "یادداشت.txt").write_text("تمرین آزمایشی", encoding="utf8")

        def inventory(base):
            return {item.relative_to(base): hashlib.sha256(item.read_bytes()).hexdigest()
                    for item in base.rglob("*") if item.is_file()}

        expected = inventory(folder / "media")
        assert len(expected) == 2
        result = subprocess.run(["restic", "--no-cache", "--json", "backup", "--tag", "pilot-test-media",
                                 "media"], cwd=tmp, stdout=subprocess.PIPE, check=True, text=True)
        summary = next(row for row in map(json.loads, result.stdout.splitlines())
                       if row.get("message_type") == "summary")
        media_id = summary["snapshot_id"]
        assert media_id != snapshot.storage_location.split(":")[1]
        (media / "voice.wav").write_bytes(b"later edit")
        with tempfile.TemporaryDirectory() as restored:
            subprocess.run(["restic", "--no-cache", "restore", media_id, "--target", restored],
                           stdout=subprocess.DEVNULL, check=True)
            assert inventory(Path(restored) / "media") == expected
            assert (media / "voice.wav").read_bytes() == b"later edit"
        print("PASS offline rehearsal restored both test media files and preserved the newer source edit")

    # Simulate the checkpoint clock, but do not grant any release approval in this fixture.
    pin = "f" * 64
    report = subprocess.run([sys.executable, "manage.py", "review_launch_window",
        "--started-at", (timezone.now() - timedelta(hours=1, minutes=1)).isoformat(),
        "--checkpoint-hours", "1", "--max-backup-age-minutes", "60", "--index-sha256", pin],
        env={**os.environ, "ENDOORA_RELEASE_INDEX_SHA256": pin}, capture_output=True, text=True)
    assert report.returncode != 0 and report.stdout, "Expected an explicit unsigned checkpoint hold"
    review = json.loads(report.stdout)
    assert review["blockers"] == ["missing_or_changed_authorization"], review["blockers"]
    for key in ("registrations_with_records", "new_support_tickets", "completed_lessons", "otp_records_created"):
        assert review["counts"][key] == 1, key
    assert email not in report.stdout
    print("PASS read-only checkpoint matched learner records and held the unsigned release")

    # Model changes that an older snapshot cannot contain. Only internal IDs and the scheduled time are used for repair.
    execute_account_erasure(leaving)
    call_command("pilot_seat", "revoke", seat=2)
    closure.refresh_from_db()
    withdrawn = PilotInvitation.objects.get(seat=2)
    assert closure.completed_at and withdrawn.revoked_at
    pending = AccountDeletionRequest.objects.create(user=scheduled, scheduled_for=timezone.now()+timedelta(days=7))
    receipt = [str(student.pk), str(lesson.pk), str(closure.pk), str(withdrawn.pk),
               str(scheduled.pk), str(pending.pk), pending.scheduled_for.isoformat()]
    register_file = "/tmp/drill-access.json"
    export = subprocess.run([sys.executable, "manage.py", "export_recovery_register",
        "--archive-sha256", snapshot.checksum_sha256, "--output", register_file],
        check=True, stdout=subprocess.PIPE, text=True)
    receipt_data = json.loads(export.stdout)
    assert receipt_data["counts"] == {"closed_users": 1, "cancelled_requests": 0, "pending_schedules": 1,
                                      "withdrawn_codes": 1, "redeemed_codes": 1}
    print("PASS separate source register captured closure, pending deletion and both pilot seat outcomes")
    restored_env = {**os.environ, "ENDOORA_DB_HOST": "recovered", "ENDOORA_REGISTRATION_MODE": "closed"}
    check = [sys.executable, "manage.py", "verify_restored_access", "--register", register_file,
             "--register-sha256", receipt_data["register_sha256"], "--archive-sha256", snapshot.checksum_sha256]
    with tempfile.TemporaryFile() as archive:
        subprocess.run(["restic", "--no-cache", "dump", snapshot.storage_location.split(":")[1],
                        "/database.dump"], stdout=archive, check=True)
        archive.seek(0)
        digest = hashlib.file_digest(archive, "sha256").hexdigest()
        assert digest == snapshot.checksum_sha256
        assert archive.seek(0, 2) == snapshot.file_size_bytes
        archive.seek(0)
        subprocess.run(["pg_restore", "--exit-on-error", "--single-transaction", "--no-owner", "--no-acl",
                        "--no-password", "-h", "recovered", "-U", "drill", "-d", "drill"],
                       stdin=archive, env={**os.environ, "PGPASSWORD": os.environ["ENDOORA_DB_PASSWORD"]}, check=True)
    print("PASS restored the exact verified archive on an independent local PostgreSQL server")
    first = subprocess.run(check, env=restored_env, capture_output=True, text=True)
    assert first.returncode != 0 and first.stdout, "Expected an explicit hold before reconciliation"
    failure = json.loads(first.stdout)
    assert failure["result"] == "HOLD"
    for issue in ("missing_deletion_schedules", "unexpected_deletion_schedules",
                  "unresolved_withdrawals", "unresolved_closures", "live_sessions", "unused_live_codes"):
        assert failure["issues"][issue] > 0, issue
    print("PASS access verification blocked use of unreconciled records")
    subprocess.run([sys.executable, "manage.py", "shell", "-v", "0", "-c", """
import sys
from django.db import connection, transaction
from django.contrib.sessions.models import Session
from django.utils import timezone
from accounts.models import AccountDeletionRequest, ConsentRecord, OneTimeCode, PilotInvitation, User
from accounts.pilot import registration_mode
from courses.models import LearnerLessonProgress
from data_protection.services.erasure_service import execute_account_erasure
from support.models import SupportTicket
assert connection.settings_dict["HOST"] == "recovered" and registration_mode() == "closed"
from datetime import datetime
student, lesson, closure_id, withdrawn_id, account_id, request_id, due = sys.stdin.read().split()
def verify_records():
    assert User.objects.filter(pk=student, is_active=True).exists()
    assert ConsentRecord.objects.filter(user_id=student).count() == 2
    assert LearnerLessonProgress.objects.get(learner_id=student, lesson_id=lesson, is_completed=True).quiz_score == 100
    assert SupportTicket.objects.filter(user_id=student, title="Lesson saved?").count() == 1
    assert PilotInvitation.objects.get(seat=1).redeemed_at
verify_records()
closure = AccountDeletionRequest.objects.get(pk=closure_id)
assert closure.user.is_active and not closure.completed_at
assert PilotInvitation.objects.get(pk=withdrawn_id).revoked_at is None
assert Session.objects.exists() and OneTimeCode.objects.exists()
print("PASS detected stale credentials, a reopened account and a reactivated invitation in isolation")
with transaction.atomic():
    execute_account_erasure(closure.user)
    AccountDeletionRequest.objects.create(pk=request_id, user_id=account_id, scheduled_for=datetime.fromisoformat(due))
    PilotInvitation.objects.filter(pk=withdrawn_id, redeemed_at__isnull=True).update(revoked_at=timezone.now())
    Session.objects.all().delete()
    OneTimeCode.objects.filter(consumed_at__isnull=True).update(consumed_at=timezone.now())
closure.refresh_from_db()
assert closure.completed_at and not closure.user.is_active and not closure.user.has_usable_password()
assert PilotInvitation.objects.get(pk=withdrawn_id).revoked_at
assert not Session.objects.exists() and not OneTimeCode.objects.filter(consumed_at__isnull=True).exists()
verify_records()
# Exercise an incompatible schema on the recovered server only. Never run this fixture
# against an operator-supplied database or change the application's real migrations.
from django.db import IntegrityError
from courses.models import Lesson
if connection.settings_dict["HOST"] != "recovered" or connection.settings_dict["NAME"] != "drill":
    raise RuntimeError("The schema rehearsal requires the private recovery database")
next_lesson = Lesson.objects.exclude(pk=lesson).first()
assert next_lesson is not None
table = connection.ops.quote_name(LearnerLessonProgress._meta.db_table)
with transaction.atomic(), connection.cursor() as cursor:
    cursor.execute(f"ALTER TABLE {table} ADD COLUMN drill_source text NOT NULL DEFAULT 'original'")
    cursor.execute(f"ALTER TABLE {table} ALTER COLUMN drill_source DROP DEFAULT")
    cursor.execute(f"UPDATE {table} SET drill_source = 'new-version' WHERE learner_id = %s", [student])
    assert cursor.rowcount == 1

def save_progress():
    return LearnerLessonProgress.objects.create(learner_id=student, lesson=next_lesson,
                                               is_completed=True, quiz_score=85, completed_at=timezone.now())
try:
    with transaction.atomic():
        save_progress()
except IntegrityError as error:
    assert error.__cause__.diag.column_name == "drill_source"
else:
    raise RuntimeError("The incompatible schema should reject old writes")
assert not LearnerLessonProgress.objects.filter(learner_id=student, lesson=next_lesson).exists()
with transaction.atomic(), connection.cursor() as cursor:
    cursor.execute("SET LOCAL lock_timeout = '2s'")
    cursor.execute(f"ALTER TABLE {table} ALTER COLUMN drill_source SET DEFAULT 'compatible'")
saved = save_progress()
saved.refresh_from_db()
assert saved.quiz_score == 85
verify_records()
with connection.cursor() as cursor:
    cursor.execute(f"SELECT drill_source, quiz_score FROM {table} WHERE learner_id = %s", [student])
    assert sorted(cursor.fetchall()) == [("compatible", 85), ("new-version", 100)]
print("PASS incompatible progress insert failed safely, forward fix preserved new data and allowed one retry")
print("PASS restored closure, planned deletion and revocation, retired credentials and retained other learner records")
"""], input=" ".join(receipt), text=True, check=True,
        env=restored_env)
    final = subprocess.run(check, env=restored_env, check=True, text=True, stdout=subprocess.PIPE)
    assert json.loads(final.stdout)["result"] == "CHECKS_PASSED"
    print("PASS access verification cleared only after reconciliation")
    assert student.is_active and Session.objects.exists()
    print("PASS source and recovery servers remained independent")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api-image", required=True)
    args = parser.parse_args()
    endpoint = os.environ.get("DOCKER_HOST") or subprocess.check_output(
        ["docker", "context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], text=True).strip()
    if not endpoint.startswith(("npipe:", "unix:")):
        raise SystemExit("Use a local Docker engine.")
    password = secrets.token_urlsafe(32)
    db = {"image": "postgres:17-alpine", "pull_policy": "never",
          "environment": {"POSTGRES_DB": "drill", "POSTGRES_USER": "drill", "POSTGRES_PASSWORD": password},
          "tmpfs": ["/var/lib/postgresql/data"],
          "healthcheck": {"test": ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "drill", "-d", "drill"],
                          "interval": "2s", "timeout": "5s", "retries": 60}}
    worker = {"image": args.api_image, "pull_policy": "never",
              "tmpfs": ["/run/endoora-worker:uid=1001,gid=1001,mode=0700"], "environment": {
        "DJANGO_SETTINGS_MODULE": "endoora_api.settings.production", "ENDOORA_ENV": "production",
        "ENDOORA_DJANGO_SECRET_KEY": secrets.token_urlsafe(56), "ENDOORA_ALLOWED_HOSTS": "testserver",
        "ENDOORA_DB_HOST": "source", "ENDOORA_DB_USER": "drill", "ENDOORA_DB_NAME": "drill",
        "ENDOORA_DB_PASSWORD": password, "ENDOORA_REDIS_URL": "redis://redis:6379/0",
        "ENDOORA_REGISTRATION_MODE": "invite", "ENDOORA_PILOT_LIMIT": "2", "ENDOORA_PILOT_ID": "drill",
        "ENDOORA_APPROVED_POLICY_VERSIONS": "2026-11-27-v1,2026-11-27-v1",
        "RESTIC_REPOSITORY": "/tmp/drill-repository", "RESTIC_PASSWORD": secrets.token_urlsafe(36)}}
    with tempfile.TemporaryDirectory(prefix="endoora-drill-") as tmp:
        config = Path(tmp) / "compose.json"
        config.write_text(json.dumps({"networks": {"default": {"internal": True}},
            "services": {"source": db, "recovered": db, "worker": worker,
                         "redis": {"image": "redis:8-alpine", "pull_policy": "never"}}}), encoding="utf8")
        compose = ["docker", "compose", "-p", "endoora-drill-" + uuid.uuid4().hex[:12], "-f", str(config)]
        try:
            subprocess.run([*compose, "up", "-d", "--wait", "source", "recovered", "redis"], cwd=tmp, check=True)
            subprocess.run([*compose, "run", "--rm", "-T", "worker", "python", "-u", "-"],
                           input=inspect.getsource(drill) + "\ndrill()\n", text=True, cwd=tmp, check=True)
        finally:
            subprocess.run([*compose, "down", "-v"], cwd=tmp, check=True)


if __name__ == "__main__":
    main()
