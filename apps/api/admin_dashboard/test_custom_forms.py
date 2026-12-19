import uuid
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import CustomForm, CustomFormSubmission


class CustomFormTests(APITestCase):
    admin_url = "/api/admin/forms"
    public_url = "/api/public/forms/test-survey"

    def setUp(self):
        self.staff = get_user_model().objects.create_user(email="operator@example.invalid", role="administrator", is_staff=True)
        self.learner = get_user_model().objects.create_user(email="learner@example.invalid")
        self.form = {
            "id": "test-form", "slug": "test-survey", "titleFa": "Survey", "status": "published",
            "fields": [{"id": "note", "type": "text", "isRequired": True, "label": "Note"},
                       {"id": "audio", "type": "voice_recording", "isRequired": False, "label": "Audio"}],
        }

    def save_form(self, **changes):
        self.client.force_authenticate(self.staff)
        response = self.client.post(self.admin_url, {"action": "save", "form": {**self.form, **changes}}, format="json")
        self.client.force_authenticate(None)
        return response

    def test_seeded_links_are_real_empty_forms(self):
        self.client.force_authenticate(self.staff)
        forms = self.client.get(self.admin_url).json()["forms"]
        self.assertEqual(len(forms), 4)
        for form in forms:
            self.assertEqual(form["submissionCount"], 0)
            public = self.client.get("/api/public/forms/" + form["slug"]).json()["form"]
            self.assertNotIn("automations", public)
            self.assertNotIn("createdBy", public)

    def test_record_and_file_are_private_and_retries_use_the_same_receipt(self):
        self.assertEqual(self.save_form(maxSubmissions=1).status_code, 200)
        request_id = str(uuid.uuid4())
        response = self.client.post(self.public_url, {
            "requestId": request_id, "answers": '{"note":"visitor answer"}',
            "attachment_audio": SimpleUploadedFile("voice.webm", b"sample audio bytes", content_type="audio/webm"),
        })
        self.assertEqual(response.status_code, 200, response.data)
        receipt = response.json()["submissionId"]
        repeat = self.client.post(self.public_url, {"requestId": request_id, "answers": {"note": "visitor answer"}}, format="json")
        self.assertEqual(repeat.json()["submissionId"], receipt)
        self.assertEqual(self.client.post(self.public_url, {"answers": {"note": "different"}}, format="json").status_code, 409)
        self.assertEqual(self.client.get(self.public_url).json()["form"]["status"], "closed")
        self.client.force_authenticate(self.staff)
        listing = self.client.get(self.admin_url + "/submissions", {"formId": "test-survey"})
        self.assertEqual(listing.json()["count"], 1)
        row = listing.json()["submissions"][0]
        self.assertEqual(row["id"], receipt)
        self.assertEqual(row["answers"], {"note": "visitor answer", "audio": "voice.webm"})
        self.assertEqual(row["webhookStatus"], "skipped")
        attachment = self.admin_url + "/attachments/" + row["attachments"]["audio"]
        response = self.client.get(attachment)
        self.assertEqual(response.content, b"sample audio bytes")
        self.assertIn("no-store", response.headers["Cache-Control"])
        self.assertIn("attachment", response.headers["Content-Disposition"])
        for user in (None, self.learner):
            self.client.force_authenticate(user)
            for url in (attachment, self.admin_url, self.admin_url + "/submissions"):
                self.assertIn(self.client.get(url).status_code, (401, 403))
            self.assertIn(self.client.post(self.admin_url, {"action": "delete", "id": self.form["id"]}).status_code, (401, 403))

    def test_invalid_missing_and_filename_only_answers_do_not_create_rows(self):
        self.assertEqual(self.save_form().status_code, 200)
        for answers in ({}, {"note": "  "}, {"note": "ok", "audio": "voice.webm"}, {"note": "ok", "extra": "junk"}):
            self.assertEqual(self.client.post(self.public_url, {"answers": answers}, format="json").status_code, 400)
        self.assertFalse(CustomFormSubmission.objects.exists())

    def test_draft_deadline_and_slug_conflict(self):
        self.assertEqual(self.save_form(status="draft").status_code, 200)
        self.assertEqual(self.client.get(self.public_url).status_code, 404)
        self.assertEqual(self.client.post(self.public_url, {}, format="json").status_code, 404)
        self.assertEqual(self.save_form(deadlineIso=(timezone.now() - timedelta(hours=1)).isoformat()).status_code, 200)
        self.assertEqual(self.client.post(self.public_url, {}, format="json").status_code, 409)
        self.assertEqual(self.save_form(id="another-form").status_code, 409)
        self.assertEqual(CustomForm.objects.get(slug="test-survey").pk, "test-form")
