import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.test import SimpleTestCase
from core.worker_health import health, record


class WorkerHealthTests(SimpleTestCase):
    @patch("core.worker_health.time.monotonic", return_value=100000)
    def test_only_recent_successful_cycles_and_backups_pass(self, clock):
        with TemporaryDirectory() as root:
            file = Path(root) / "cycle.json"
            def ready():
                return health(file, 3900, 90300)

            self.assertFalse(ready())
            record(file, [], 99999)
            self.assertTrue(ready())
            clock.return_value += 3901
            self.assertFalse(ready())
            record(file, ["settle_overdue_mocks"], 99999)
            self.assertFalse(ready())
            record(file, [], 1)
            self.assertFalse(ready())
            for value in ("not json", "[]", json.dumps({"completed": 200000, "backup": 99999, "failures": []})):
                file.write_text(value)
                self.assertFalse(ready())
