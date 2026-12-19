from __future__ import annotations

import logging
import signal
import time

from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError

from core.worker_health import record

logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = "Runs periodic Endoora maintenance tasks (audio cleanup, PII purge, stale drafts, analytics rollup, DB backup)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--interval",
            type=int,
            default=3600,
            help="Seconds between cleanup cycles (default: 3600).",
        )
        parser.add_argument(
            "--backup-interval",
            type=int,
            default=86400,
            help="Seconds between database backup cycles (default: 86400).",
        )
        parser.add_argument("--health-file", help="Private worker receipt for the container health check.")
        parser.add_argument(
            "--once",
            action="store_true",
            help="Execute one maintenance cycle and exit.",
        )

    def handle(self, *args, **options):
        interval = max(30, int(options["interval"]))
        backup_interval = max(300, int(options["backup_interval"]))
        run_once = bool(options["once"])

        stop_requested = False

        def _handle_signal(_signum, _frame):
            nonlocal stop_requested
            stop_requested = True

        signal.signal(signal.SIGTERM, _handle_signal)
        signal.signal(signal.SIGINT, _handle_signal)

        path = options["health_file"]
        record(path, ["starting"], None)
        last_backup_at = None

        while True:
            failures = []
            now = time.monotonic()
            for cmd in (
                "cleanup_expired_audio",
                "purge_expired_data",
                "purge_stale_drafts",
                "settle_overdue_mocks",
                "generate_analytics_rollup",
            ):
                try:
                    call_command(cmd)
                except Exception:
                    failures.append(cmd)
                    logger.exception("Maintenance command %s failed", cmd)

            if last_backup_at is None or (now - last_backup_at) >= backup_interval:
                try:
                    call_command("run_database_backup", verify=True, notes="Scheduled worker backup")
                    last_backup_at = now
                except Exception:
                    failures.append("run_database_backup")
                    logger.exception("Scheduled run_database_backup failed")
                    if run_once:
                        record(path, failures, last_backup_at)
                        raise

            record(path, failures, last_backup_at)
            if run_once and failures:
                raise CommandError("Maintenance failed: " + ", ".join(failures))
            if run_once or stop_requested:
                break

            # Measure from the cycle start so job duration does not accumulate as schedule drift.
            next_cycle = now + interval
            if last_backup_at is not None and "run_database_backup" not in failures:
                next_cycle = min(next_cycle, last_backup_at + backup_interval)
            while not stop_requested:
                remaining = next_cycle - time.monotonic()
                if remaining <= 0:
                    break
                time.sleep(min(5, remaining))
