from django.core.management.base import BaseCommand

from ielts.mock_service import settle_overdue_mocks


class Command(BaseCommand):
    help = "Advance or finish overdue IELTS mocks using saved responses."

    def handle(self, *args, **options):
        changed = settle_overdue_mocks()
        self.stdout.write(f"Advanced {changed} overdue IELTS attempts.")
