from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from rest_framework.test import APITestCase

from marketplace.models import PaymentTransaction
from offline_sync.models import OfflineDraft
from support.models import FAQCategory, FAQItem, SupportTicket
from writing_mentor.models import WritingDraft


class TicketRecordTests(APITestCase):
    base = "/api/support/"

    def setUp(self):
        create = get_user_model().objects.create_user
        self.owner = create("owner@example.invalid")
        self.other = create("other@example.invalid")
        self.agent = create("agent@example.invalid", role="support", is_staff=True)
        self.admin = create("admin@example.invalid", role="administrator", is_staff=True)
        self.client.force_login(self.owner)
        self.payment = PaymentTransaction.objects.create(
            user=self.owner, order_type="wallet_topup", status="failed", amount_toman=12000,
            amount_rial=120000, authority="private-authority", card_pan="private-card",
        )
        self.offline = OfflineDraft.objects.create(
            user=self.owner, title="private-title", content_json={"text": "private-content"},
            is_conflict=True, server_version=7, conflict_backup={"old": "private-backup"},
        )
        self.writing = WritingDraft.objects.create(learner=self.owner, text="private-writing", version=4)

    def submit(self, category, reference="", expected=201):
        response = self.client.post(self.base + "tickets/", {
            "category": category, "reference": reference, "title": "Missing", "description": "Please check",
        }, format="json")
        self.assertEqual(response.status_code, expected, response.data)
        if expected == 201:
            self.assertTrue(response.data["escalated_to_human"])
            self.assertFalse(response.data["can_check_record"])
            self.ticket = SupportTicket.objects.get(pk=response.data["id"])
            self.action = f"{self.base}queue/{self.ticket.pk}/"
            self.detail = f"{self.base}tickets/{self.ticket.pk}/"
            self.check = self.action + "record/"

    def claim(self):
        self.client.force_login(self.agent)
        self.assertEqual(self.client.post(self.action, {"action": "claim"}).status_code, 204)

    def test_picker_is_private_and_excludes_content(self):
        for category, count in [("payments", 1), ("drafts", 2)]:
            url = self.base + f"records/{category}/"
            self.client.force_login(self.owner)
            response = self.client.get(url)
            self.assertEqual(len(response.data), count)
            self.assertIn("no-store", response["Cache-Control"])
            for secret in ("private-writing", "private-backup", "private-content", "private-authority", "private-card"):
                self.assertNotIn(secret, response.content.decode())
            for actor in (self.agent, self.other, self.admin):
                self.client.force_login(actor)
                self.assertEqual(self.client.get(url).data, [])
            self.client.logout()
            self.assertEqual(self.client.get(url).status_code, 403)

    def test_reject_wrong_owner_category_and_invalid_keys(self):
        for category, ref in [("payments", f"payment:{self.payment.pk}"),
                              ("drafts", f"offline:{self.offline.pk}"),
                              ("drafts", f"writing:{self.writing.pk}")]:
            self.client.force_login(self.other)
            self.submit(category, ref, 400)
            self.client.force_login(self.owner)
            self.submit("technical", ref, 400)
        self.submit("drafts", "writing:" + "9" * 50, 400)
        self.submit("payments", "payment:bad", 400)
        self.assertFalse(SupportTicket.objects.exists())

    def test_payment_only_assignee_can_check_live_status_and_access_is_audited(self):
        self.submit("payments", f"payment:{self.payment.pk}")
        self.assertEqual(self.client.post(self.check).status_code, 404)
        self.client.force_login(self.agent)
        self.assertEqual(self.client.post(self.check).status_code, 404)
        self.claim()
        self.assertTrue(self.client.get(self.detail).data["can_check_record"])
        result = self.client.post(self.check, {"reference": f"offline:{self.offline.pk}"})
        self.assertEqual(set(result.data), {"status", "updated_at"})
        self.assertIn("ناموفق", result.data["status"])
        self.assertIn("no-store", result["Cache-Control"])
        self.payment.status = "paid"
        self.payment.save()
        self.assertIn("موفق", self.client.post(self.check).data["status"])
        self.assertEqual(self.ticket.messages.filter(
            is_internal=True, sender_user=self.agent, body__contains="بررسی کرد"
        ).count(), 2)
        self.client.force_login(self.owner)
        self.assertNotIn("بررسی کرد", self.client.get(self.detail).content.decode())
        self.client.force_login(self.admin)
        self.assertEqual(self.client.post(self.check).status_code, 404)
        self.client.post(self.action, {"action": "release"})
        self.client.force_login(self.agent)
        self.assertEqual(self.client.post(self.check).status_code, 404)
        self.claim()
        self.client.post(self.detail + "messages/", {"body": "Checked"})
        self.assertEqual(self.client.post(self.action, {"action": "close"}).status_code, 204)
        self.assertEqual(self.client.post(self.check).status_code, 404)

    def test_conflict_and_deleted_draft(self):
        self.submit("drafts", f"offline:{self.offline.pk}")
        self.claim()
        result = self.client.post(self.check)
        self.assertEqual(set(result.data), {"status", "updated_at", "version"})
        self.assertEqual(result.data["version"], 7)
        self.assertIn("تداخل", result.data["status"])
        self.assertNotIn("private-", self.client.get(self.detail).content.decode())
        self.offline.delete()
        self.assertEqual(self.client.post(self.check).status_code, 204)
        self.assertFalse(self.client.get(self.detail).data["can_check_record"])

    def test_writing_status_rechecks_ownership_and_single_link_constraint(self):
        self.submit("drafts", f"writing:{self.writing.pk}")
        self.claim()
        with self.assertRaises(IntegrityError), transaction.atomic():
            SupportTicket.objects.filter(pk=self.ticket.pk).update(offline_draft=self.offline)
        result = self.client.post(self.check)
        self.assertEqual(result.data["version"], 4)
        self.assertNotIn("private-writing", result.content.decode())
        WritingDraft.objects.filter(pk=self.writing.pk).update(learner=self.other)
        self.assertEqual(self.client.post(self.check).status_code, 204)

    def test_missing_without_record_still_goes_to_human(self):
        FAQItem.objects.create(category=FAQCategory.objects.create(title="FAQ", slug="faq"),
                               question="Missing", answer="Please check")
        self.submit("drafts")
        self.assertIsNone(self.ticket.cited_faq)
        self.claim()
        self.assertFalse(self.client.get(self.detail).data["can_check_record"])
        self.assertEqual(self.client.post(self.check).status_code, 204)
