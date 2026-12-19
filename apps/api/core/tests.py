from __future__ import annotations

import os
from pathlib import Path
from unittest.mock import patch

from django.conf import settings
from django.test import RequestFactory, SimpleTestCase, override_settings
from django.urls import reverse
from rest_framework.test import APIClient

from endoora_api.settings.base import validated_timezone


class HealthEndpointTests(SimpleTestCase):
    def setUp(self) -> None:
        self.client = APIClient()

    def test_liveness_is_public_and_ok(self) -> None:
        response = self.client.get(reverse("liveness"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["service"], "endoora-api")

    @patch("core.views._database_ok", return_value=True)
    @patch("core.views._redis_ok", return_value=True)
    def test_health_is_200_when_dependencies_are_ready(self, _redis, _database) -> None:
        response = self.client.get(reverse("health"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    @patch("core.views._database_ok", return_value=True)
    @patch("core.views._redis_ok", return_value=False)
    def test_health_is_503_when_dependency_is_down(self, _redis, _database) -> None:
        response = self.client.get(reverse("health"))
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["status"], "degraded")


    @override_settings(CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache",
                                          "LOCATION": "test-health-budgets"}})
    @patch("core.views._database_ok", return_value=True)
    @patch("core.views._redis_ok", return_value=True)
    def test_guest_and_probe_limits_are_independent(self, _redis, _database):
        from django.contrib.auth.models import AnonymousUser
        from django.core.cache import cache
        from security.throttles import RoleBasedThrottle

        cache.clear()
        self.addCleanup(cache.clear)
        guest = RequestFactory().get("/")
        guest.user = AnonymousUser()
        for _ in range(30):
            self.assertTrue(RoleBasedThrottle().allow_request(guest, None))
        self.assertFalse(RoleBasedThrottle().allow_request(guest, None))
        self.assertEqual(self.client.get(reverse("health")).status_code, 200)
        for _ in range(29):
            self.assertEqual(self.client.get(reverse("liveness")).status_code, 200)
        self.assertEqual(self.client.get(reverse("health")).status_code, 429)
        self.assertEqual(_database.call_count, 1)
        self.assertEqual(_redis.call_count, 1)
        other = "192.0.2.11"
        self.assertEqual(self.client.get(reverse("health"), REMOTE_ADDR=other).status_code, 200)
        guest.META["REMOTE_ADDR"] = other
        for _ in range(30):
            self.assertTrue(RoleBasedThrottle().allow_request(guest, None))
        self.assertFalse(RoleBasedThrottle().allow_request(guest, None))


class TimezoneValidationTests(SimpleTestCase):
    def test_default_timezone_is_asia_tehran(self) -> None:
        with patch.dict(os.environ, {}, clear=False):
            os.environ.pop("ENDOORA_TIMEZONE", None)
            self.assertEqual(validated_timezone(), "Asia/Tehran")

    def test_invalid_timezone_is_rejected(self) -> None:
        with patch.dict(os.environ, {"ENDOORA_TIMEZONE": "Not/A_Real_Zone"}):
            with self.assertRaises(RuntimeError):
                validated_timezone()


class DockerAndStoragePathsConfigurationTests(SimpleTestCase):
    """F10 verification: static and media paths are standardized and non-variable."""

    def test_static_and_media_urls_and_roots_configured(self) -> None:
        self.assertTrue(settings.STATIC_URL.startswith("/"))
        self.assertTrue(settings.MEDIA_URL.startswith("/"))
        self.assertIsNotNone(settings.STATIC_ROOT)
        self.assertIsNotNone(settings.MEDIA_ROOT)

        static_root_str = str(settings.STATIC_ROOT)
        media_root_str = str(settings.MEDIA_ROOT)

        # Disallow home-directory paths (~, /home) that can vary by environment
        self.assertFalse(static_root_str.startswith("~"))
        self.assertFalse("/home/" in static_root_str.replace("\\", "/"))
        self.assertFalse(media_root_str.startswith("~"))
        self.assertFalse("/home/" in media_root_str.replace("\\", "/"))


class TrustedHttpsProxyHandlingTests(SimpleTestCase):
    """F11 verification: trusted reverse proxy headers, HTTPS detection, and no redirect loops."""

    @override_settings(
        SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"),
        USE_X_FORWARDED_HOST=True,
        USE_X_FORWARDED_PORT=True,
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=["endoora.ir", "www.endoora.ir", "testserver", "localhost", "127.0.0.1"],
    )
    def test_request_over_trusted_https_proxy_is_recognized_as_secure(self) -> None:
        factory = RequestFactory()
        req = factory.get(
            "/api/liveness/",
            HTTP_X_FORWARDED_PROTO="https",
            HTTP_X_FORWARDED_HOST="endoora.ir",
            HTTP_X_FORWARDED_PORT="443",
        )
        self.assertTrue(req.is_secure())
        self.assertEqual(req.get_host(), "endoora.ir")
        self.assertEqual(req.scheme, "https")

    @override_settings(
        SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"),
        USE_X_FORWARDED_HOST=True,
        USE_X_FORWARDED_PORT=True,
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=["endoora.ir", "www.endoora.ir", "testserver", "localhost", "127.0.0.1"],
    )
    def test_https_request_does_not_trigger_ssl_redirect_loop(self) -> None:
        client = APIClient()
        # When request comes via nginx with HTTPS header, it must return 200 (not a 301 loop)
        res = client.get(
            reverse("liveness"),
            HTTP_X_FORWARDED_PROTO="https",
            HTTP_X_FORWARDED_HOST="endoora.ir",
            SERVER_NAME="endoora.ir",
        )
        self.assertEqual(res.status_code, 200)

    @override_settings(
        SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"),
        USE_X_FORWARDED_HOST=True,
        USE_X_FORWARDED_PORT=True,
        SECURE_SSL_REDIRECT=True,
        ALLOWED_HOSTS=["endoora.ir", "www.endoora.ir", "testserver", "localhost", "127.0.0.1"],
    )
    def test_http_request_without_https_header_redirects_to_https(self) -> None:
        client = APIClient()
        res = client.get(
            reverse("liveness"),
            HTTP_X_FORWARDED_PROTO="http",
            HTTP_X_FORWARDED_HOST="endoora.ir",
            SERVER_NAME="endoora.ir",
        )
        # Plain HTTP must redirect to HTTPS
        self.assertEqual(res.status_code, 301)
        self.assertTrue(res["Location"].startswith("https://endoora.ir/"))


class MaintenanceWorkerCommandTests(SimpleTestCase):
    @patch("core.management.commands.run_maintenance_worker.call_command")
    def test_maintenance_worker_once_executes_scheduled_jobs(self, mock_call_command) -> None:
        from django.core.management import call_command as invoke_cmd

        invoke_cmd("run_maintenance_worker", once=True)
        invoked = [c.args[0] for c in mock_call_command.call_args_list]
        self.assertEqual(
            invoked,
            [
                "cleanup_expired_audio",
                "purge_expired_data",
                "purge_stale_drafts",
                "settle_overdue_mocks",
                "generate_analytics_rollup",
                "run_database_backup",
            ],
        )

    @patch("core.management.commands.run_maintenance_worker.call_command",
           side_effect=[RuntimeError("transient"), None, None, None, None, None])
    def test_maintenance_worker_continues_when_one_job_fails(self, mock_call_command) -> None:
        from django.core.management import call_command as invoke_cmd

        from django.core.management.base import CommandError
        from tempfile import TemporaryDirectory
        from core.worker_health import health

        with TemporaryDirectory() as root:
            receipt = Path(root) / "health"
            with self.assertRaisesRegex(CommandError, "cleanup_expired_audio"):
                invoke_cmd("run_maintenance_worker", once=True, health_file=str(receipt))
            self.assertFalse(health(receipt, 3900, 90300))
        self.assertEqual(mock_call_command.call_count, 6)

    @patch("core.management.commands.run_maintenance_worker.call_command",
           side_effect=[None, None, None, None, None, RuntimeError("backup failed")])
    def test_once_fails_when_the_backup_fails(self, mock_call_command):
        from django.core.management import call_command

        with self.assertRaisesRegex(RuntimeError, "backup failed"):
            call_command("run_maintenance_worker", once=True)
