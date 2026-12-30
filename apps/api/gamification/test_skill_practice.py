from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest import skipUnless

from django.contrib.auth import get_user_model
from django.db import connection, connections
from rest_framework.test import APIClient, APITestCase, APITransactionTestCase

from .models import SkillGameRound, SkillPracticeItem, XPTransaction
from .skill_practice import DRAFT_KEYS, SKILLS, TIERS

URL = "/api/gamification/skills/practice/"
DRAFT = "draft:BOT-A1-01"


def change(key, value, base=0):
    return {"key": key, "value": value, "base": base}


def card(skill="grammar", tier="A1"):
    return {
        "id": f"game:{tier}:{skill}:1:cue", "category": skill, "categoryLabelFa": "تمرین",
        "sourceTitle": "A1", "originalMistake": "They ___ here.", "correctedText": "are",
        "explanationFa": "جمع", "boxLevel": 1, "intervalDays": 1, "nextReviewAt": "2026-03-16T10:00:00.000Z",
        "createdAt": "2026-03-16T10:00:00.000Z", "totalReviews": 0, "consecutiveSuccesses": 0,
        "lapseCount": 1, "isMastered": False,
    }


class PracticeTests(APITestCase):
    def setUp(self):
        self.user, self.other = [get_user_model().objects.create_user(email=n+"@example.invalid") for n in ("a", "b")]
        self.client.force_authenticate(self.user)

    def sync(self, *changes, since=0, owner=None, status=200):
        response = self.client.post(URL, {
            "owner": str((owner or self.user).pk), "since": since, "changes": changes,
        }, format="json")
        self.assertEqual(response.status_code, status, response.data)
        self.assertIn("no-store", response.headers["Cache-Control"])
        return response.data

    def test_all_tiers_and_cases(self):
        cards = [card(skill, tier) for tier in TIERS for skill in SKILLS]
        batch = [change(c["id"], c) for c in cards]
        self.assertEqual(len(self.sync(*batch)["items"]), 36)
        self.assertEqual(len(DRAFT_KEYS), 60)
        for key in DRAFT_KEYS:
            self.sync(change(key, "   اول\nSecond line!  "))
        self.assertEqual(self.sync()["cursor"], 96)
        self.assertEqual(len(self.sync(since=36)["items"]), 60)
        self.assertEqual(self.sync(since=96)["items"], [])
        self.assertFalse(SkillGameRound.objects.exists())
        self.assertFalse(XPTransaction.objects.exists())

    def test_retry_review_delete_and_stale_device(self):
        item = card()
        first = change(item["id"], item)
        self.sync(first)
        self.assertEqual(self.sync(first)["cursor"], 1)
        reviewed = dict(item, boxLevel=2, intervalDays=3, totalReviews=1, consecutiveSuccesses=1,
                        lastReviewedAt=item["createdAt"], nextReviewAt="2026-03-19T10:00:00.000Z")
        self.sync(change(item["id"], reviewed, 1))
        saved = self.sync(first, change(DRAFT, "New text"))
        self.assertEqual(saved["conflicts"], [item["id"]])
        self.assertEqual(saved["items"][0]["value"], reviewed)
        self.sync(change(DRAFT, None, 3), change(item["id"], None, 2))
        stale = self.sync(change(DRAFT, "stale text", 3), first)
        self.assertEqual(set(stale["conflicts"]), {DRAFT, item["id"]})
        self.assertEqual([row["value"] for row in stale["items"]], [None, None])
        self.assertEqual(stale["cursor"], 5)
        self.assertEqual(self.sync(change(DRAFT, "fresh", 4))["cursor"], 6)

    def test_private_and_not_in_game_save(self):
        text = "Private draft 9432"
        self.sync(change(DRAFT, text))
        self.assertNotIn(text, str(self.client.get("/api/gamification/skills/save/").data))
        self.client.force_authenticate(self.other)
        self.sync(change(DRAFT, "wrong account"), status=400)
        self.assertEqual(self.sync(owner=self.other)["items"], [])
        self.client.force_authenticate(None)
        self.assertIn(self.client.post(URL, {}, format="json").status_code, [401, 403])

    def test_private_incremental_pull(self):
        self.sync(change(DRAFT, "first"))
        self.sync(change(DRAFT, "second", 1))
        reply = self.client.get(URL, {"since": 1})
        self.assertIn("no-store", reply.headers["Cache-Control"])
        self.assertEqual(reply.data["items"], [{"key": DRAFT, "revision": 2, "value": "second"}])
        self.assertEqual(self.client.get(URL, {"since": 2}).data["items"], [])
        self.assertEqual(self.client.get(URL, {"since": -1}).status_code, 400)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(URL).data["items"], [])
        self.client.force_authenticate(None)
        self.assertIn(self.client.get(URL).status_code, (401, 403))

    def test_restore_cursor_includes_tombstone_and_resets_future_cursor(self):
        self.sync(change(DRAFT, "first"))
        self.sync(change(DRAFT, None, 1))
        with self.assertNumQueries(1):
            result = self.client.get(URL).data
        self.assertEqual(result["cursor"], 2)
        self.assertEqual(result["items"], [{"key": DRAFT, "revision": 2, "value": None}])
        self.assertEqual(self.client.get(URL, {"since": 8}).data, result)
        with self.assertNumQueries(1):
            current = self.client.get(URL, {"since": 2}).data
        self.assertEqual(current, {**result, "items": []})

    def test_bad_batch_is_atomic(self):
        c = card()
        for bad in [change(DRAFT, "x"*12001), change("draft:wrong", "text"),
                    change(DRAFT, "bad\x00"), change("seed:1", c), change(c["id"], dict(c, category="reading")),
                    change(c["id"], dict(c, boxLevel=5)), change(c["id"], dict(c, nextReviewAt="invalid")),
                    change(c["id"], dict(c, transcript="extra"))]:
            self.sync(change("draft:BOT-A1-02", "valid"), bad, status=400)
        self.sync(change(DRAFT, "a"), change(DRAFT, "b"), status=400)
        self.assertFalse(SkillPracticeItem.objects.exists())


@skipUnless(connection.vendor == "postgresql", "Requires row locks")
class ConcurrentPracticeTests(APITransactionTestCase):
    def test_two_devices_edit_at_once(self):
        user = get_user_model().objects.create_user(email="both@example.invalid")
        start = Barrier(2)

        def edit(text):
            try:
                client = APIClient()
                client.force_authenticate(user)
                start.wait(timeout=10)
                reply = client.post(URL, {"owner": str(user.pk), "since": 0,
                                          "changes": [change(DRAFT, text)]}, format="json")
                self.assertEqual(reply.status_code, 200)
                return reply.data
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            replies = list(pool.map(edit, ("first", "second")))
        self.assertEqual(sum(bool(r["conflicts"]) for r in replies), 1)
        self.assertEqual(replies[0]["items"], replies[1]["items"])
        self.assertEqual(SkillPracticeItem.objects.get().revision, 1)
