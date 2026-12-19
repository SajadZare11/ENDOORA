from __future__ import annotations

import json
from django.core.management.base import BaseCommand
from observability.services import telemetry_service


class Command(BaseCommand):
    help = "Inspect connection checks and recorded alerts. This process has no web traffic sample."

    def add_arguments(self, parser) -> None:
        parser.add_argument(
            "--json",
            action="store_true",
            help="Output metrics as structured JSON.",
        )

    def handle(self, *args, **options) -> None:
        overview = telemetry_service.get_observability_overview()
        alerts = overview["alerts_summary"]
        if options["json"]:
            self.stdout.write(json.dumps(overview, ensure_ascii=False, indent=2))
            return

        self.stdout.write("ENDOORA PRODUCTION OBSERVABILITY")
        self.stdout.write(f"Environment: {overview['environment']} | {overview['status']}")
        self.stdout.write(f"Database: {overview['database_pool']['status']} | Redis: {overview['redis_cache']['status']}")
        self.stdout.write("Web traffic, uptime and worker health are not measured by this command.")
        self.stdout.write(f"Active alerts: {alerts['active_count']} | Acknowledged: {alerts['acknowledged_count']}")
