from io import StringIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.management import call_command, CommandError
from django.test import TestCase
from rest_framework.test import APIClient

from admin_dashboard.models import AdminSecurityConfig
from audit.models import AuditEvent
from core.maintenance import KEY, maintenance_state, set_maintenance
from core.models.settings import FeatureFlag


class MaintenanceTests(TestCase):
    control = "/api/admin-ops/server-ops/maintenance/"
    public = "/api/public/maintenance/"

    def setUp(self):
        self.client = APIClient()
        self.admin = get_user_model().objects.create_user("admin@example.invalid", role="administrator", is_staff=True)
        self.support = get_user_model().objects.create_user("staff@example.invalid", role="support", is_staff=True)
        self.pin = "54132678"
        AdminSecurityConfig.get_instance().set_pin(self.pin)

    def test_staff_and_public_views_and_history(self):
        self.assertEqual(self.client.get(self.public).json(), {"success": True, "isEnabled": False})
        payload = {"pin": self.pin, "isEnabled": True}
        self.client.force_authenticate(self.support)
        self.assertEqual(self.client.post(self.control, payload, format="json").status_code, 403)
        unstaffed = get_user_model().objects.create_user("unstaffed@example.invalid", role="administrator")
        self.client.force_authenticate(unstaffed)
        self.assertEqual(self.client.post(self.control, payload, format="json").status_code, 403)
        self.client.force_authenticate(self.admin)
        for value in ("false", None, 0):
            self.assertEqual(self.client.post(self.control, dict(payload, isEnabled=value), format="json").status_code, 400)
        self.assertEqual(self.client.post(self.control, dict(payload, pin="invalid"), format="json").status_code, 403)
        self.assertFalse(maintenance_state())
        for _ in range(2):
            self.assertEqual(self.client.post(self.control, payload, format="json").status_code, 200)
        self.assertTrue(self.client.get(self.control).data["config"]["isEnabled"])
        public = APIClient().get(self.public + "?bypassKey=ignored")
        self.assertEqual(public.json(), {"success": True, "isEnabled": True})
        self.assertIn("no-store", public["Cache-Control"])
        audit = AuditEvent.objects.get(target_pk=KEY, action=AuditEvent.Action.UPDATE)
        self.assertEqual(audit.actor, self.admin)
        self.assertEqual(audit.before_summary, {"enabled": False})
        self.assertEqual(audit.after_summary, {"enabled": True})
        self.assertNotIn(self.pin, audit.reason)
        self.assertEqual(self.client.post("/api/admin-ops/flags/maintenance_mode/toggle/",
                                          {"enabled": False, "reason": "test"}, format="json").status_code, 403)
        self.assertTrue(maintenance_state())

    def test_pause_only_new_work(self):
        set_maintenance(True, reason="Rehearsal")
        for path in ("auth/register/", "marketplace/bookings/", "marketplace/bookings/create_direct/",
                     "marketplace/checkout/initiate/",
                     "marketplace/offers/00000000-0000-4000-8000-000000000000/accept/"):
            response = self.client.post("/api/" + path, {}, format="json")
            self.assertEqual(response.status_code, 503, path)
            self.assertEqual(response.json()["code"], "maintenance")
            self.assertEqual(response["Retry-After"], "60")
        self.assertEqual(self.client.get("/api/auth/csrf/").status_code, 200)
        self.assertEqual(self.client.post("/api/marketplace/checkout/verify/", {}, format="json").status_code, 400)
        self.client.force_authenticate(self.support)
        self.assertEqual(self.client.get("/api/marketplace/bookings/").status_code, 200)
        set_maintenance(False, reason="Recovered")
        self.assertNotEqual(self.client.post("/api/auth/register/", {}, format="json").status_code, 503)

    def test_audit_failure_rolls_back_state(self):
        with patch("core.maintenance.AuditEvent.objects.create", side_effect=RuntimeError):
            with self.assertRaises(RuntimeError):
                set_maintenance(True, reason="Should roll back")
        self.assertFalse(FeatureFlag.objects.filter(key=KEY).exists())

    def test_emergency_control(self):
        with self.assertRaises(CommandError):
            call_command("set_maintenance_mode", "on")
        for action, expected in (("on", True), ("status", True), ("off", False)):
            out = StringIO()
            call_command("set_maintenance_mode", action, "--reason", "Incident 42", stdout=out)
            self.assertEqual(maintenance_state(), expected)
            self.assertIn("Maintenance on" if expected else "Maintenance off", out.getvalue())
        self.assertEqual(AuditEvent.objects.filter(target_pk=KEY, request_method="CLI").count(), 2)
