from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from audit.admin_policy import GROUP_SUPPORT
from support.models import SupportTicket, TicketStatus
from support.services import TicketService


class TicketQueueTests(APITestCase):
    queue = "/api/support/queue/"
    tickets = "/api/support/tickets/"

    def setUp(self):
        create = get_user_model().objects.create_user
        self.learner = create("owner@example.invalid")
        self.other = create("other@example.invalid")
        self.editor = create("editor@example.invalid", role="editor", is_staff=True)
        self.agent = create("agent@example.invalid", role="support", is_staff=True)
        self.peer = create("peer@example.invalid", is_staff=True)
        self.peer.groups.add(Group.objects.get_or_create(name=GROUP_SUPPORT)[0])
        self.admin = create("admin@example.invalid", role="administrator", is_staff=True)
        self.client.force_login(self.learner)
        new = self.client.post(self.tickets, {
            "title": "Missing receipt", "description": "Where is the receipt?", "category": "payments",
        }, format="json")
        self.assertEqual(new.status_code, 201)
        self.pk = new.data["id"]
        self.detail = f"{self.tickets}{self.pk}/"
        self.reply = self.detail + "messages/"
        self.action = f"{self.queue}{self.pk}/"

    def act(self, action, expected=204):
        response = self.client.post(self.action, {"action": action}, format="json")
        self.assertEqual(response.status_code, expected, response.data)

    def test_customer_and_operator_history(self):
        self.client.force_login(self.agent)
        self.assertEqual(self.client.get(self.tickets).data, [])
        queue = self.client.get(self.queue)
        self.assertIn("no-store", queue["Cache-Control"])
        self.assertEqual(queue.data["results"][0]["assignment"], "free")
        self.assertEqual(self.client.post(self.reply, {"body": "Before claiming"}).status_code, 404)
        self.act("claim")
        self.act("claim")
        self.assertEqual(self.client.get(self.queue).data["results"][0]["assignment"], "mine")
        self.assertEqual(self.client.post(self.reply, {"body": "Private", "is_internal": True},
                                          format="json").status_code, 201)
        self.act("close", 409)
        self.assertEqual(self.client.post(self.reply, {"body": "Here is the receipt."}).status_code, 201)
        self.client.force_login(self.learner)
        self.assertEqual(self.client.post(self.reply, {"body": "Please check again."}).status_code, 201)
        self.client.force_login(self.agent)
        self.act("close", 409)
        self.assertEqual(self.client.post(self.reply, {"body": "Checked."}).status_code, 201)
        self.act("close")
        self.act("close", 409)
        self.assertEqual(self.client.get(self.queue).data["count"], 0)
        staff_messages = self.client.get(self.detail).data["messages"]
        self.assertEqual(len([m for m in staff_messages if m["is_internal"]]), 2)
        self.client.force_login(self.learner)
        detail = self.client.get(self.detail).data
        self.assertEqual(detail["status"], TicketStatus.CLOSED)
        self.assertNotIn("assigned_to", detail)
        self.assertEqual(detail["messages"], [m for m in staff_messages if not m["is_internal"]])
        self.assertIn("بسته", detail["messages"][-1]["body"])
        self.assertEqual(self.client.post(self.reply, {"body": "Late"}).status_code, 409)
        self.assertEqual(self.client.post(self.detail + "escalate/").status_code, 409)

    def test_queue_and_ticket_boundaries(self):
        for user in (self.other, self.editor, self.learner):
            self.client.force_login(user)
            self.assertEqual(self.client.get(self.queue).status_code, 403)
            self.act("claim", 403)
            if user != self.learner:
                self.assertEqual(self.client.get(self.detail).status_code, 404)
                self.assertEqual(self.client.post(self.reply, {"body": "Unrelated"}).status_code, 404)
        self.assertEqual(self.client.post(self.reply, {"body": "Note", "is_internal": True},
                                          format="json").status_code, 404)
        self.assertEqual(self.client.post(self.reply, {"body": "  "}).status_code, 400)
        with self.assertRaises(PermissionError):
            TicketService.handle(self.pk, self.editor, "claim")

    def test_competing_claim_and_reassignment(self):
        self.client.force_login(self.agent)
        self.act("claim")
        self.client.force_login(self.peer)
        self.assertEqual(self.client.get(self.queue).data["count"], 0)
        self.assertEqual(self.client.get(self.detail).status_code, 404)
        self.act("claim", 404)
        self.act("release", 404)
        self.act("close", 404)
        self.assertEqual(self.client.post(self.reply, {"body": "Wrong owner"}).status_code, 404)
        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(self.queue).data["results"][0]["assignment"], "other")
        self.act("release")
        self.client.force_login(self.peer)
        self.act("claim")
        self.assertEqual(SupportTicket.objects.get(pk=self.pk).assigned_to, self.peer)
        self.act("release")
        self.assertIsNone(SupportTicket.objects.get(pk=self.pk).assigned_to)
