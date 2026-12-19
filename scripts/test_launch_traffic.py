import json
from pathlib import Path
import subprocess
import unittest
from unittest.mock import Mock, patch

from scripts.check_learner_cohort import traffic

from scripts.launch_traffic import summarize, timestamp


class TrafficTests(unittest.TestCase):
    def test_incomplete_or_failed_traffic_never_clears(self):
        start = timestamp("2026-12-18T10:00:00+03:30")
        end = timestamp("2026-12-18T11:00:00+03:30")
        def line(status, at=start):
            return json.dumps(dict(event="endoora_access", route="exam_save", method="POST",
                                   status=status, seconds=0.135, time=at.isoformat()))
        self.assertEqual(summarize([], start, end)["result"], "HOLD")
        rows = [line(429), line(499), line(503), line(500, end), "legacy raw data"]
        report = summarize(rows, start, end)
        self.assertEqual(report["rejected_lines"], 1)
        self.assertNotIn("legacy", str(report))
        self.assertEqual(report["groups"]["POST exam_save"],
                         {"requests": 3, "4xx": 2, "5xx": 1, "429": 1, "499": 1, "503": 1, "max_ms": 135})
        self.assertEqual(summarize([line(503)], start, end)["result"], "HOLD")
        self.assertEqual(summarize([line(201)], start, end)["result"], "REVIEW_REQUIRED")

    @patch("builtins.print")
    def test_class_checks_every_period_and_refuses_missing_saves(self, _):
        def event(route, status=200, method="GET"):
            return json.dumps(dict(event="endoora_access", route=route, method=method, status=status,
                                   seconds=0.135, time="2026-12-19T10:00:00+03:30")).encode()

        def run_for(*rows):
            return Mock(return_value=Mock(stdout=b"\n".join(rows)))

        health = event("health")
        save = event("lesson_save", method="POST")
        denied = event("support", status=404)
        startup = traffic(run_for(health), "startup", [])
        with self.assertRaisesRegex(RuntimeError, "gateway errors"):
            traffic(run_for(health, event("health", 502)), "restart", startup)
        with self.assertRaisesRegex(RuntimeError, "history changed"):
            traffic(run_for(save), "class", startup)
        with self.assertRaisesRegex(RuntimeError, "Incomplete save log"):
            traffic(run_for(health, *([save] * 31)), "class", startup)
        active = traffic(run_for(health, *([save] * 32)), "class", startup)
        restart = traffic(run_for(*active, health), "restart", active)
        traffic(run_for(*restart, *([save] * 56), *([denied] * 16)), "resumed", restart)
        with self.assertRaisesRegex(RuntimeError, "Unexpected request failures"):
            traffic(run_for(*restart, *([save] * 56), *([denied] * 15), event("login", 403)), "resumed", restart)

    def test_local_gateway_records_route_groups_without_identifiers(self):
        config = Path("infra/nginx/nginx.conf").read_text(encoding="utf-8")
        script = '''set -eu
cat >/tmp/launch.conf <<'CONF'
''' + config + '''
CONF
cat >/etc/nginx/conf.d/test.conf <<'SERVER'
server {
    listen 127.0.0.1:8200;
    location / { return 200 "ok"; }
    location /backend/api/auth/register/ { return 503; }
}
SERVER
nginx -t -c /tmp/launch.conf
nginx -c /tmp/launch.conf
for path in /backend/api/auth/register/ /api/auth/otp/request/ /api/auth/login /backend/api/courses/example-private/lessons/xyz/complete/ /backend/api/online-exams/demo/submissions/xyz/answers/ /backend/api/online-exams/demo/submissions/xyz/submit/ /backend/api/marketplace/checkout/verify/ /backend/api/support/tickets/xyz/ /unknown; do
    wget -q -O /dev/null --header "Referer: https://example.invalid/example-private" --post-data=data "http://127.0.0.1:8200$path?token=example-private" || [ "$path" = /backend/api/auth/register/ ]
done
nginx -s quit -c /tmp/launch.conf
'''
        result = subprocess.run(["docker", "run", "--pull", "never", "--network", "none", "--rm",
                                 "-i", "--entrypoint", "sh", "nginx:1.27-alpine"],
                                input=script.encode("utf-8"), capture_output=True, timeout=180)
        self.assertEqual(result.returncode, 0, result.stderr[-700:])
        self.assertNotIn(b"example-private", result.stdout)
        self.assertNotIn(b"127.0.0.1", result.stdout)
        report = summarize(result.stdout.splitlines(), timestamp("2000-01-01T00:00:00Z"),
                           timestamp("2100-01-01T00:00:00Z"))
        self.assertEqual(report["rejected_lines"], 0)
        self.assertEqual(report["groups"]["POST registration"]["503"], 1)
        self.assertEqual(set(report["groups"]), {"POST " + group for group in
            ("registration", "otp_request", "login", "lesson_save", "exam_save", "exam_submit",
             "payment_verify", "support", "other")})
