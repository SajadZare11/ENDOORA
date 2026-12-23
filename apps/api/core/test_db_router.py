from __future__ import annotations

import time
from types import SimpleNamespace
from unittest.mock import patch

from django.http import HttpResponse
from django.test import RequestFactory, SimpleTestCase, override_settings

from core.db_router import (
    PrimaryPinningMiddleware,
    PrimaryReplicaRouter,
    STICKY_COOKIE_NAME,
    clear_primary_pin,
    is_primary_pinned,
    mark_replica_unhealthy,
    reset_replica_health,
)


def _fake_model(app_label: str):
    return SimpleNamespace(_meta=SimpleNamespace(app_label=app_label))


class PrimaryReplicaRouterTests(SimpleTestCase):
    def setUp(self):
        clear_primary_pin()
        reset_replica_health()
        self.router = PrimaryReplicaRouter()
        self.factory = RequestFactory()

    def tearDown(self):
        clear_primary_pin()
        reset_replica_health()

    @override_settings(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
    def test_single_node_without_replica_always_routes_to_default(self):
        self.assertEqual(self.router.db_for_read(_fake_model("courses")), "default")
        self.assertEqual(self.router.db_for_write(_fake_model("courses")), "default")
        self.assertTrue(self.router.allow_migrate("default", "courses"))
        self.assertFalse(self.router.allow_migrate("replica", "courses"))

    @override_settings(
        DATABASES={
            "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
            "replica": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
        }
    )
    def test_read_heavy_apps_route_to_replica_while_critical_apps_stay_on_primary(self):
        # Catalog / learning read-heavy apps use replica
        self.assertEqual(self.router.db_for_read(_fake_model("courses")), "replica")
        self.assertEqual(self.router.db_for_read(_fake_model("content")), "replica")
        self.assertEqual(self.router.db_for_read(_fake_model("questions")), "replica")

        # Strong-consistency apps stay on primary
        for app in ("accounts", "auth", "sessions", "online_exams", "marketplace", "ledger", "audit"):
            self.assertEqual(self.router.db_for_read(_fake_model(app)), "default")

        # force_primary hint always overrides
        self.assertEqual(self.router.db_for_read(_fake_model("courses"), force_primary=True), "default")

        # Writing pins subsequent reads in the same request to primary
        self.assertEqual(self.router.db_for_write(_fake_model("courses")), "default")
        self.assertTrue(is_primary_pinned())
        self.assertEqual(self.router.db_for_read(_fake_model("courses")), "default")

    @override_settings(
        DATABASES={
            "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
            "replica": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
        }
    )
    def test_circuit_breaker_falls_back_to_primary_when_replica_unhealthy(self):
        self.assertEqual(self.router.db_for_read(_fake_model("courses")), "replica")
        mark_replica_unhealthy(cooldown_seconds=60)
        self.assertEqual(self.router.db_for_read(_fake_model("courses")), "default")
        reset_replica_health()
        self.assertEqual(self.router.db_for_read(_fake_model("courses")), "replica")

    @override_settings(
        DATABASES={
            "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
            "replica": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
        },
        ENDOORA_DB_REPLICA_STICKY_SECONDS=5,
    )
    def test_primary_pinning_middleware_sets_and_honors_sticky_cookie(self):
        observed_dbs = []

        def view(_request):
            observed_dbs.append(self.router.db_for_read(_fake_model("courses")))
            return HttpResponse("OK")

        mw = PrimaryPinningMiddleware(view)

        # 1. Plain GET reads from replica
        res_get = mw(self.factory.get("/api/courses/"))
        self.assertEqual(observed_dbs[-1], "replica")
        self.assertNotIn(STICKY_COOKIE_NAME, res_get.cookies)

        # 2. Mutating POST pins to primary and sets sticky cookie
        res_post = mw(self.factory.post("/api/courses/1/complete/"))
        self.assertEqual(observed_dbs[-1], "default")
        self.assertIn(STICKY_COOKIE_NAME, res_post.cookies)

        # 3. Follow-up GET carrying active sticky cookie reads from primary
        req_followup = self.factory.get("/api/courses/")
        req_followup.COOKIES[STICKY_COOKIE_NAME] = res_post.cookies[STICKY_COOKIE_NAME].value
        mw(req_followup)
        self.assertEqual(observed_dbs[-1], "default")

        # 4. Expired sticky cookie falls back to replica
        req_expired = self.factory.get("/api/courses/")
        req_expired.COOKIES[STICKY_COOKIE_NAME] = f"{time.time() - 10:.3f}"
        mw(req_expired)
        self.assertEqual(observed_dbs[-1], "replica")
