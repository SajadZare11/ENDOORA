"""The offline package builder must never approve pending reports or replace a review."""
from datetime import datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import runpy
import tempfile
import unittest


prepare = runpy.run_path(str(Path(__file__).with_name("prepare-candidate-evidence.py")))["prepare"]


class PackageTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name) / "review"
        self.context = {"candidate": {"git_sha": "a" * 40}, "scope": {"community_closed": True},
                        "checks": ["role_matrix", "devices"]}
        prepare(self.context, self.folder, False)
        fields = json.loads((self.folder / "devices.json").read_bytes())
        self.assertEqual(fields["ios_safari"], "")
        self.update("devices", **{key: "fixture" for key in
                    ("android_domestic_mobile", "ios_safari", "desktop_keyboard_screen_reader",
                     "cold_warm_start", "media_start", "script_model_transfer")})

    def update(self, name, **values):
        path = self.folder / (name + ".json")
        record = json.loads(path.read_bytes())
        record.update(values)
        path.write_text(json.dumps(record), encoding="utf-8")

    def test_pending_mixed_and_modified_reports(self):
        with self.assertRaises(FileExistsError):
            prepare(self.context, self.folder, False)
        with self.assertRaises(ValueError):
            prepare(self.context, self.folder, True)
        now = datetime.now(timezone.utc)
        stamp = (now - timedelta(minutes=5)).isoformat().replace("+00:00", "Z")
        self.update("review", reviewer="fixture", blockers=[], built_at=stamp, reviewed_at=stamp,
                    expires_at=(now + timedelta(days=1)).isoformat())
        with self.assertRaises(ValueError):
            prepare(self.context, self.folder, True)
        for check in self.context["checks"]:
            self.update(check, owner="fixture", tested_at=stamp, result="PASS", observations="synthetic")
        self.update("devices", candidate={"git_sha": "b" * 40})
        with self.assertRaises(ValueError):
            prepare(self.context, self.folder, True)
        index = self.folder / "index.json"
        self.assertFalse(index.exists())
        self.update("devices", candidate=self.context["candidate"])
        prepare(self.context, self.folder, True)
        original = index.read_bytes()
        self.assertEqual(json.loads(original)["reports"], {
            name: hashlib.sha256((self.folder / (name + ".json")).read_bytes()).hexdigest()
            for name in self.context["checks"]
        })
        self.update("devices", observations="changed after review")
        with self.assertRaises(FileExistsError):
            prepare(self.context, self.folder, True)
        self.assertEqual(index.read_bytes(), original)

    def test_review_and_report_timestamps(self):
        now = datetime.now(timezone.utc)

        def at(minutes):
            return (now + timedelta(minutes=minutes)).isoformat()

        for name in self.context["checks"]:
            self.update(name, tested_at=at(-30), result="PASS", observations="fixture", owner="tester")
        valid = dict(reviewer="reviewer", blockers=[], built_at=at(-60), reviewed_at=at(-10), expires_at=at(60))
        for change in (dict(expires_at=at(-1)), dict(reviewed_at=at(10)), dict(built_at=at(-5)),
                       dict(built_at="2026-01-01T09:00:00")):
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.update("review", **{**valid, **change})
                prepare(self.context, self.folder, True)
        self.update("review", **valid)
        for stamp in (at(-61), at(-9), "invalid", "2026-01-01T09:00:00"):
            with self.subTest(stamp=stamp), self.assertRaises(ValueError):
                self.update("devices", tested_at=stamp)
                prepare(self.context, self.folder, True)
        self.assertFalse((self.folder / "index.json").exists())
        local = (now - timedelta(minutes=30)).astimezone(timezone(timedelta(hours=3, minutes=30)))
        self.update("devices", tested_at=local.isoformat())
        prepare(self.context, self.folder, True)
        self.assertTrue((self.folder / "index.json").exists())

    def test_capacity_requires_measurements_within_budget(self):
        context = {**self.context, "checks": ["capacity"]}
        folder = self.folder / "load"
        prepare(context, folder, False)
        report = folder / "capacity.json"
        template = json.loads(report.read_bytes())
        self.assertIsNone(template["peak_concurrent"])
        now = datetime.now(timezone.utc)
        review = folder / "review.json"
        review.write_text(json.dumps(dict(json.loads(review.read_bytes()), reviewer="QA", blockers=[],
            built_at=(now - timedelta(hours=1)).isoformat(), reviewed_at=now.isoformat(),
            expires_at=(now + timedelta(hours=1)).isoformat())), encoding="utf8")
        data = dict(template, owner="tester", tested_at=now.isoformat(), result="PASS",
                    observations="synthetic", workload_mix="exam and media", route_percentiles="test",
                    resource_metrics="test", restart_reconciliation="test", duration_seconds=90,
                    forecast_concurrent=20, buffer_concurrent=5, peak_concurrent=25, requests=1000,
                    errors=1, max_error_percent=0.1, p50_ms=20, p95_ms=60, max_p95_ms=80)
        for change in ({"errors": 2}, {"peak_concurrent": 24}, {"p95_ms": 81}, {"requests": 0},
                       {"p95_ms": 19}, {"p50_ms": False}, {"restart_reconciliation": ""}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                report.write_text(json.dumps({**data, **change}), encoding="utf8")
                prepare(context, folder, True)
        self.assertFalse((folder / "index.json").exists())
        report.write_text(json.dumps(data), encoding="utf8")
        prepare(context, folder, True)
        self.assertTrue((folder / "index.json").exists())

    def test_public_needs_pilot_cycle(self):
        context = {**self.context, "scope": {"registration": "public"}}
        with self.assertRaisesRegex(ValueError, "pilot cycle"):
            prepare(context, self.folder, True)

    def test_reject_invalid_names(self):
        for name in ("../other", "review", "index", "/etc", "role_matrix"):
            with self.assertRaises(ValueError):
                prepare({**self.context, "checks": ["role_matrix", name]}, self.folder, True)
