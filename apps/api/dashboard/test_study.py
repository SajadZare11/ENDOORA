from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient


class StudyCheckpointTests(TestCase):
    url = "/api/dashboard/study/"

    def setUp(self):
        self.client = APIClient()
        self.user = get_user_model().objects.create_user(email="study@example.test", role="learner")
        self.base = dict(owner=str(self.user.pk), stages={}, goal=15, goal_updated=0, days={}, practice=None)

    def sync(self, **updates):
        return self.client.post(self.url, {**self.base, **updates}, format="json")

    def test_account_isolation(self):
        self.assertIn(self.sync().status_code, (401, 403))
        self.client.force_login(self.user)
        self.assertEqual(self.sync(owner="other").status_code, 409)
        self.sync(stages={"u1-n1": 3})
        other = get_user_model().objects.create_user(email="other@example.test", role="learner")
        self.client.force_login(other)
        self.assertEqual(self.sync(owner=str(other.pk)).data["stages"], {})

    def test_only_recent_submitted_placement_levels_are_compared(self):
        from placement.models import PlacementResult, PlacementSession

        self.client.force_login(self.user)
        for level, status in [("A1", "submitted"), ("A2", "submitted"),
                              ("B1", "submitted"), ("C1", "active")]:
            session = PlacementSession.objects.create(
                user=self.user, status=status, expires_at=timezone.now()
            )
            PlacementResult.objects.create(
                user=self.user, session=session, endoora_index=30, cefr_level=level
            )
        result = self.sync().data
        self.assertEqual(result["placement"], "B1")
        self.assertEqual([r["cefr_level"] for r in result["assessments"]], ["B1", "A2"])

    def test_two_devices_and_late_offline_updates(self):
        self.client.force_login(self.user)
        day = timezone.localdate().isoformat()
        practice = dict(skill="reading", level="A2", queue=[0, 1, 2], size=5, answers=[False, True], updated=5)
        self.assertEqual(self.sync(stages={"u1-n1": 3}, goal=30, goal_updated=8, practice=practice,
                                   days={day: ["lesson"]}).status_code, 200)
        self.client = APIClient()
        self.client.force_login(self.user)
        self.assertEqual(self.sync().data["practice"], practice)
        self.sync(stages={"u1-n1": 1, "u1-n2": 2}, days={day: ["words"]},
                  goal=5, goal_updated=3, practice={**practice, "updated": 3, "answers": []})
        result = self.sync().data
        self.assertEqual(result["stages"], {"u1-n1": 3, "u1-n2": 2})
        self.assertEqual(result["days"], {day: ["lesson", "words"]})
        self.assertEqual(result["goal"], 30)
        self.assertEqual(result["practice"], practice)

    def test_activity_does_not_confuse_placement_credit_with_completed_lessons(self):
        from placement.models import PlacementResult, PlacementSession

        self.client.force_login(self.user)
        for level in ("B1", "A2"):
            session = PlacementSession.objects.create(user=self.user, status="submitted", expires_at=timezone.now())
            PlacementResult.objects.create(user=self.user, session=session, endoora_index=30, cefr_level=level)
        result = self.sync(stages={"u1-n1": 3}).data
        self.assertEqual(result["placement_credit"], "B1")
        self.assertEqual(result["placement"], "A2")
        self.assertEqual(result["lessons"], {})
        self.assertEqual(self.sync(lessons={"u1-n1": 1}).status_code, 400)
        self.sync(stages={"u7-n1": 2}, lessons={"u7-n1": 2000})
        self.sync(stages={"u7-n1": 1, "u7-n2": 1}, lessons={"u7-n1": 1000, "u7-n2": 3000})
        self.assertEqual(self.sync().data["lessons"], {"u7-n1": 2000, "u7-n2": 3000})

    def workspace(self, **fields):
        return self.client.post(self.url + "workspace/", {"owner": str(self.user.pk), **fields}, format="json")

    def test_private_drafts_and_conflicts(self):
        self.client.force_login(self.user)
        key = "prompt-b1-travel"
        self.assertEqual(self.workspace(prompt=key, text="  Hi!", revision=0).data["revision"], 1)
        self.assertNotIn("workspace", self.sync(goal=10, goal_updated=5).data)
        self.assertEqual(self.workspace(prompt=key).data["text"], "  Hi!")
        self.assertTrue(self.workspace(prompt=key, text="stale", revision=0).data["conflict"])
        self.assertEqual(self.workspace(prompt="prompt-a1-intro").data["text"], "")
        self.assertEqual(self.workspace(prompt=key, owner="other").status_code, 409)
        other = get_user_model().objects.create_user(email="second@example.test", role="learner")
        self.client.force_login(other)
        self.assertEqual(self.workspace(prompt=key).status_code, 409)
        self.assertEqual(self.workspace(prompt=key, owner=str(other.pk)).data["text"], "")

    def test_card_merge_and_reset(self):
        self.client.force_login(self.user)
        now = timezone.now().isoformat()
        card = dict(wordId="a1-book", level="A1", boxLevel=2, intervalDays=3,
                    addedAt=now, nextReviewAt=now, consecutiveSuccesses=2, lapseCount=0,
                    totalReviews=2, isMastered=False)
        entry = dict(wordId=card["wordId"], level="A1", updated=123, card=card)
        self.assertEqual(self.workspace(cards=[entry]).status_code, 200)
        self.sync()
        self.assertEqual(self.workspace(cards=[]).data["cards"][0]["card"]["boxLevel"], 2)
        self.workspace(cards=[dict(entry, updated=124, card=None)])
        self.assertIsNone(self.workspace(cards=[entry]).data["cards"][0]["card"])
        self.assertEqual(self.workspace(cards=[dict(entry, level="C1")]).status_code, 400)

    def test_malformed_bookmarks(self):
        self.client.force_login(self.user)
        for bad in [dict(stages={"u16-n1": 1}), dict(goal=80), dict(practice={"skill": "unknown"}), dict(days={"x": ["invalid"]})]:
            self.assertEqual(self.sync(**bad).status_code, 400)
