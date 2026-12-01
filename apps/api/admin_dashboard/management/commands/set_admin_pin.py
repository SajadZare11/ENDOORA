from __future__ import annotations

import os
from django.core.management.base import BaseCommand, CommandError

from admin_dashboard.models import AdminSecurityConfig


class Command(BaseCommand):
    help = "Initialize or rotate the Master Admin Security PIN."

    def add_arguments(self, parser):
        parser.add_argument(
            "--pin",
            dest="pin",
            default="",
            help="6-12 digit Master Admin PIN (defaults to ENDOORA_ADMIN_MASTER_PIN env var).",
        )

    def handle(self, *args, **options):
        pin = (options.get("pin") or os.getenv("ENDOORA_ADMIN_MASTER_PIN") or "").strip()
        if not pin.isdigit() or not (6 <= len(pin) <= 12):
            raise CommandError("Supply a 6-12 digit PIN via --pin or ENDOORA_ADMIN_MASTER_PIN.")
        config = AdminSecurityConfig.get_instance()
        config.set_pin(pin)
        self.stdout.write(self.style.SUCCESS("Master Admin PIN updated cleanly."))
