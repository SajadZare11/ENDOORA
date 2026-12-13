from django.core.management.base import BaseCommand, CommandError

from core.maintenance import maintenance_state, set_maintenance


class Command(BaseCommand):
    help = "Show or change the maintenance pause. Requires a working database."

    def add_arguments(self, parser):
        parser.add_argument("action", choices=["status", "on", "off"])
        parser.add_argument("--reason", default="")

    def handle(self, action, reason, **options):
        if action == "status":
            enabled = maintenance_state()
        else:
            reason = reason.strip()
            if not 1 <= len(reason) <= 500:
                raise CommandError("Supply an incident or change reference with --reason (up to 500 characters).")
            enabled = set_maintenance(action == "on", reason=reason)
        self.stdout.write("Maintenance on" if enabled else "Maintenance off")
