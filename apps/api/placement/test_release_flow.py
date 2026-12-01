import uuid
from pathlib import Path
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import Client, TestCase, override_settings
from django.urls import reverse

from placement.models import PlacementResult, PlacementSession
from placement.views import read_bank


class ReleaseFlowTests(TestCase):
    def setUp(self):
        self.learner = get_user_model().objects.create_user(email="learner@example.test")
        self.client = Client(enforce_csrf_checks=True)
        self.client.force_login(self.learner)
        self.token = self.client.get("/api/auth/csrf/").json()["csrf_token"]

    def post(self, url, data=None):
        return self.client.post(url, data or {}, content_type="application/json", HTTP_X_CSRFTOKEN=self.token)

    def test_grade_resume_finalize_and_owner(self):
        create = "/api/placement/sessions/"
        sid = self.post(create).json()["id"]
        session = f"{create}{sid}/"
        item = next(i for i in read_bank() if i["section"] == "grammar")
        public = next(i for i in self.client.get("/api/placement/questions/").json() if i["id"] == item["id"])
        self.assertNotIn("correct_option", public)
        for expected in [False, True]:
            option = next(o for o in public["options"] if (o == item["correct_option"]) == expected)
            payload = {"question_key": item["id"], "idempotency_key": str(uuid.uuid4()),
                       "answer_value": {"selected_option": option}}
            self.assertEqual(self.post(session + "answers/", payload).json()["is_correct"], expected)
            self.assertEqual(self.post(session + "answers/", payload).status_code, 200)
            self.assertEqual(self.post(create).json()["answer_grades"][item["id"]], expected)
        self.assertEqual(self.post(create).json()["answers_count"], 1)
        for suffix, payload in [("advance/", {"section": "completed"}), ("submit/", {})]:
            with patch("placement.views.CORE_ITEMS_PATH", Path("/missing/corpus.json")):
                self.assertEqual(self.post(session + suffix, payload).status_code, 503)
            self.assertEqual(PlacementSession.objects.get(pk=sid).status, "active")
            self.assertFalse(PlacementResult.objects.filter(session_id=sid).exists())
        self.assertEqual(self.post(session + "submit/").status_code, 200)
        self.assertEqual(self.post(session + "submit/").status_code, 200)
        result = PlacementResult.objects.get(session_id=sid)
        latest = create + "latest-completed/"
        self.assertEqual(self.client.get(latest).json()["endoora_index"], result.endoora_index)
        self.assertEqual(self.client.get(latest).json()["session_id"], sid)
        other = get_user_model().objects.create_user(email="other@example.test")
        self.client.force_login(other)
        self.assertEqual(self.client.get(latest).status_code, 404)
        self.assertEqual(self.client.get(session + "summary/").status_code, 404)

    @override_settings(ENDOORA_PUBLIC_ORIGIN="https://merchant.example")
    @patch("marketplace.services.initiate_checkout", return_value={})
    def test_checkout_uses_configured_return_address(self, initiate):
        url = reverse("marketplace_checkout_initiate")
        result = self.post(url, {"order_type": "wallet_topup", "amount_toman": 20000,
                                 "callback_url": "https://other.example/return"})
        self.assertEqual(result.status_code, 201)
        self.assertEqual(initiate.call_args.kwargs["callback_url"], "https://merchant.example/checkout/callback")
