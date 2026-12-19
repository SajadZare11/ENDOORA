import json
import unittest
from unittest.mock import patch

from scripts.check_launch_site import check_site


class SiteChecks(unittest.TestCase):
    def setUp(self):
        self.payload = {
            "/api/health": {"status": "ok", "service": "endoora-web"},
            "/backend/api/health/": {"status": "ok", "service": "endoora-api",
                                    "checks": {"database": "ok", "redis": "ok"}},
            "/api/public/maintenance": {"success": True, "isEnabled": False},
            "/backend/api/public/maintenance/": {"success": True, "isEnabled": False},
            "/backend/api/auth/register/": {"mode": "closed"},
            "/audio/skills/listening/a1-daily-001.mp3": b"ID3" + bytes(2045),
        }

    def check(self, mode="closed", status=200, cache="no-store"):
        with patch("scripts.check_launch_site.http.client.HTTPSConnection") as https:
            conn = https.return_value
            response = conn.getresponse.return_value
            response.status = status
            response.getheader.side_effect = lambda name, _: cache if name == "Cache-Control" else "audio/mpeg"

            def read(size):
                method, path = conn.request.call_args.args
                self.assertEqual(method, "GET")
                payload = self.payload[path]
                return (payload if isinstance(payload, bytes) else json.dumps(payload).encode())[:size]

            response.read.side_effect = read
            return check_site("https://site.example.invalid", mode)

    def test_exact_status_and_intended_scope(self):
        self.assertEqual(len(self.check()["checks"]), 6)
        for kwargs in ({"mode": "invite"}, {"status": 302}, {"cache": "public"}):
            with self.assertRaises(ValueError):
                self.check(**kwargs)

    def test_mismatch_and_unavailable_audio(self):
        self.payload["/backend/api/public/maintenance/"]["isEnabled"] = True
        with self.assertRaises(ValueError):
            self.check()
        self.payload["/backend/api/public/maintenance/"]["isEnabled"] = False
        self.payload["/audio/skills/listening/a1-daily-001.mp3"] = b"error"
        with self.assertRaises(ValueError):
            self.check()
        self.payload["/backend/api/health/"]["checks"]["redis"] = "error"
        with self.assertRaisesRegex(ValueError, "dependencies"):
            self.check()

    def test_requires_an_https_origin(self):
        for origin in ("http://example.invalid", "https://a@example.invalid", "https://example.invalid/path"):
            with self.assertRaises(ValueError):
                check_site(origin, "closed")
