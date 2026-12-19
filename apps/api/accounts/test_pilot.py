from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier
from unittest import skipUnless
from io import StringIO
import json
from unittest.mock import patch

from django.core.management import call_command, CommandError
from django.db import IntegrityError, connection, connections
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase, APITransactionTestCase

from .models import ConsentRecord, PilotInvitation, User
from .pilot import issue_invitation


@override_settings(ENDOORA_REGISTRATION_MODE="invite", ENDOORA_PILOT_ID="test-cohort", ENDOORA_PILOT_LIMIT=2,
                   ENDOORA_TERMS_VERSION="terms", ENDOORA_PRIVACY_VERSION="privacy",
                   ENDOORA_REQUIRE_APPROVED_POLICIES=True, ENDOORA_APPROVED_POLICY_VERSIONS="terms,privacy")
class PilotTests(APITestCase):
    path = "/api/auth/register/"
    email = "learner@example.invalid"

    def setUp(self):
        # Registration attempts in one case must not consume another case's throttle budget.
        methods = sorted(key for key in dir(type(self)) if key.startswith("test_"))
        self.client.defaults["REMOTE_ADDR"] = f"192.0.2.{methods.index(self._testMethodName) + 1}"

    def submit(self, **changes):
        payload = dict(email=self.email, role="learner", password="Private-test!482QZ",
                       preferred_locale="en", accept_terms=True, accept_privacy=True)
        return self.client.post(self.path, {**payload, **changes}, format="json")

    def command(self, *args):
        out = StringIO()
        call_command("pilot_seat", *args, stdout=out)
        return out.getvalue().strip()

    def test_invitation_for_exact_recipient_and_role_only(self):
        response = self.client.get(self.path)
        self.assertEqual(response.json(), {"mode": "invite"})
        self.assertIn("no-store", response["Cache-Control"])
        code = issue_invitation(self.email.upper(), "learner", 1, 24)
        for data in ({}, {"invitation_code": "x" * 32}, {"invitation_code": ["bad"]},
                     {"invitation_code": code, "role": "teacher"},
                     {"invitation_code": code, "email": "other@example.invalid"}):
            self.assertEqual(self.submit(**data).status_code, 403)
        self.assertEqual(self.submit(invitation_code=code, accept_privacy=False).status_code, 400)
        self.assertFalse(User.objects.exists())
        self.assertFalse(ConsentRecord.objects.exists())
        self.assertEqual(self.submit(invitation_code=code).status_code, 201)
        self.assertEqual(ConsentRecord.objects.count(), 2)
        self.assertEqual(self.submit(invitation_code=code).status_code, 403)
        self.assertEqual(json.loads(self.command("status"))["redeemed"], 1)
        with self.assertRaises(CommandError):
            self.command("revoke", "--seat", "1")

    def test_expiry_capacity_and_configuration(self):
        code = issue_invitation(self.email, "learner", 2, 1)
        for kwargs in ({"ENDOORA_PILOT_ID": "other"}, {"ENDOORA_PILOT_LIMIT": 1}):
            with self.settings(**kwargs):
                self.assertEqual(self.submit(invitation_code=code).status_code, 403)
        for kwargs in ({"ENDOORA_PILOT_LIMIT": 0}, {"ENDOORA_PILOT_ID": ""},
                       {"ENDOORA_REGISTRATION_MODE": "invalid"}, {"ENDOORA_REGISTRATION_MODE": "closed"},
                       {"ENDOORA_APPROVED_POLICY_VERSIONS": ""}):
            with self.settings(**kwargs):
                self.assertEqual(self.client.get(self.path).json(), {"mode": "closed"})
                self.assertEqual(self.submit(invitation_code=code).status_code, 503)
        PilotInvitation.objects.update(expires_at=timezone.now() - timedelta(minutes=1))
        self.assertEqual(self.submit(invitation_code=code).status_code, 403)
        self.assertEqual(json.loads(self.command("status"))["expired"], 1)
        with self.settings(ENDOORA_REGISTRATION_MODE="public"):
            self.assertEqual(self.submit().status_code, 201)

    @patch("accounts.management.commands.pilot_seat.getpass", return_value=email)
    def test_issue_and_revoke(self, _prompt):
        args = ("issue", "--role", "learner", "--hours", "2", "--seat")
        code = self.command(*args, "1")
        self.assertEqual(len(code), 32)
        self.assertNotIn(self.email, str(PilotInvitation.objects.values().get()))
        self.assertNotIn(code, str(PilotInvitation.objects.values().get()))
        for seat in ("0", "1", "3"):
            with self.assertRaises(CommandError):
                self.command(*args, seat)
        self.command("revoke", "--seat", "1")
        self.assertEqual(self.submit(invitation_code=code).status_code, 403)
        self.assertEqual(json.loads(self.command("status"))["revoked"], 1)

    def test_existing_email_is_a_conflict_and_does_not_spend_seat(self):
        existing = User.objects.create_user(email=self.email, password="Original!672-h")
        code = issue_invitation(self.email, "learner", 1, 1)
        self.assertEqual(self.submit(invitation_code=code, email=self.email.upper()).status_code, 409)
        self.assertIsNone(PilotInvitation.objects.get().redeemed_at)
        self.assertFalse(ConsentRecord.objects.exists())
        self.assertEqual(User.objects.get().pk, existing.pk)

    def test_registration_rotates_session_and_reads_subscription_once(self):
        from django.test.utils import CaptureQueriesContext
        from django.contrib.sessions.models import Session
        session = self.client.session
        session["anon"] = True
        session.save()
        old = session.session_key
        code = issue_invitation(self.email, "learner", 1, 1)
        with CaptureQueriesContext(connection) as queries:
            response = self.submit(invitation_code=code)
        self.assertEqual(response.status_code, 201)
        self.assertNotEqual(self.client.session.session_key, old)
        self.assertFalse(Session.objects.filter(session_key=old).exists())
        self.assertEqual(response.data["is_premium"], response.data["capabilities"]["is_premium"])
        self.assertEqual(sum("marketplace_subscriptiongrant" in q["sql"] for q in queries), 1)
        self.assertEqual(self.client.get("/api/auth/me/").json()["email"], self.email)

    def test_failed_account_write_does_not_spend_seat(self):
        code = issue_invitation(self.email, "learner", 1, 1)
        with patch.object(User.objects, "create_user", side_effect=IntegrityError("duplicate")):
            self.assertEqual(self.submit(invitation_code=code).status_code, 409)
        self.assertIsNone(PilotInvitation.objects.get().redeemed_at)
        self.assertEqual(self.submit(invitation_code=code).status_code, 201)


@skipUnless(connection.vendor == "postgresql", "Requires PostgreSQL concurrent writes")
@override_settings(ENDOORA_REGISTRATION_MODE="invite", ENDOORA_PILOT_ID="concurrent", ENDOORA_PILOT_LIMIT=1)
class ConcurrentRedemptionTests(APITransactionTestCase):
    def test_only_one_request_can_claim_a_seat(self):
        email = "single-seat@example.invalid"
        data = dict(email=email, role="learner", password="Pilot-only!9182", accept_terms=True,
                    accept_privacy=True, invitation_code=issue_invitation(email, "learner", 1, 12))
        barrier = Barrier(2, timeout=15)

        def register(host):
            try:
                client = APIClient(REMOTE_ADDR=host)
                barrier.wait()
                return client.post("/api/auth/register/", data, format="json").status_code
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            codes = list(pool.map(register, ["192.0.2.91", "192.0.2.92"]))
        self.assertEqual(sorted(codes), [201, 403])
        self.assertEqual(User.objects.filter(email=email).count(), 1)
        self.assertEqual(ConsentRecord.objects.filter(user__email=email).count(), 2)
