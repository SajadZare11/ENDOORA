import hashlib
import json
import os
import re
import subprocess
import time

from django.core.management.base import CommandError
from django.db import connection, transaction
from django.utils import timezone

from audit.models import AuditEvent
from disaster_recovery.models import DatabaseBackupSnapshot


DUMP_NAME = "database.dump"


def _verify_repository_dump(snapshot_id, expected_bytes):
    digest = hashlib.sha256()
    size = 0
    with subprocess.Popen(
        ["restic", "--no-cache", "dump", snapshot_id, "/" + DUMP_NAME],
        stdout=subprocess.PIPE,
        stdin=subprocess.DEVNULL,
    ) as reader:
        header = reader.stdout.read(5)
        digest.update(header)
        size += len(header)
        for block in iter(lambda: reader.stdout.read(1024 * 1024), b""):
            digest.update(block)
            size += len(block)
        if reader.wait() or header != b"PGDMP" or size != expected_bytes:
            raise CommandError("The encrypted repository failed PostgreSQL archive read-back.")
    return digest.hexdigest()


def create_repository_backup(*, verify, notes):
    """Stream a full PostgreSQL archive to the configured encrypted restic repository."""
    if connection.vendor != "postgresql":
        raise CommandError("The scheduled database backup requires PostgreSQL.")
    if not os.environ.get("RESTIC_REPOSITORY"):
        raise CommandError("Configure RESTIC_REPOSITORY for the backup worker.")
    db = connection.settings_dict
    env = os.environ.copy()
    # Use the same database as Django. The password stays out of command arguments.
    env.update(
        PGDATABASE=str(db["NAME"]),
        PGUSER=db["USER"] or "",
        PGPASSWORD=db["PASSWORD"] or "",
        PGHOST=db["HOST"] or "",
        PGPORT=str(db["PORT"] or ""),
    )
    snapshot = DatabaseBackupSnapshot.objects.create(
        status=DatabaseBackupSnapshot.Status.PENDING,
        storage_location="",
        encryption_algorithm="restic",
        metadata={"archive": DUMP_NAME, "notes": notes},
    )
    try:
        # restic commits a snapshot only if the child pg_dump exits successfully.
        result = subprocess.run(
            [
                "restic", "--no-cache", "--json", "backup", "--host", "endoora-postgres",
                "--tag", "endoora-database", "--tag", str(snapshot.pk),
                "--stdin-filename", DUMP_NAME, "--stdin-from-command", "--",
                "pg_dump", "--format=custom", "--no-owner", "--no-acl", "--no-password",
            ],
            env=env,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            check=True,
        )
        events = (json.loads(row) for row in result.stdout.splitlines() if row.strip())
        summary = next((event for event in events if event.get("message_type") == "summary"), {})
        repository_id = summary.get("snapshot_id", "")
        size = summary.get("total_bytes_processed", 0)
        if not re.fullmatch(r"[a-f0-9]{8,64}", repository_id) or size <= 5:
            raise CommandError("The repository returned an incomplete snapshot receipt.")
        snapshot.storage_location = "restic:" + repository_id
        snapshot.file_size_bytes = size
        snapshot.save(update_fields=["storage_location", "file_size_bytes"])
        if verify:
            start = time.monotonic()
            snapshot.checksum_sha256 = _verify_repository_dump(repository_id, size)
            snapshot.verification_duration_ms = round((time.monotonic() - start) * 1000)
            snapshot.verified_at = timezone.now()
            snapshot.metadata["verification"] = "authenticated archive read-back"
        snapshot.status = DatabaseBackupSnapshot.Status.VERIFIED if verify else DatabaseBackupSnapshot.Status.COMPLETED
        with transaction.atomic():
            snapshot.save()
            AuditEvent.objects.create(
                action=AuditEvent.Action.CREATE,
                target_app="disaster_recovery",
                target_model="DatabaseBackupSnapshot",
                target_pk=str(snapshot.pk),
                reason="Scheduled or operator-requested PostgreSQL repository backup",
                after_summary={
                    "status": snapshot.status,
                    "size": size,
                    "storage": snapshot.storage_location,
                    "sha256": snapshot.checksum_sha256,
                },
            )
    except Exception:
        DatabaseBackupSnapshot.objects.filter(pk=snapshot.pk).update(status=DatabaseBackupSnapshot.Status.FAILED)
        raise
    return snapshot
