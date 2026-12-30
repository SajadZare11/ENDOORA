from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from datetime import timedelta
from unittest import skipUnless
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from django.db import connection, connections
from django.http import HttpResponse
from django.test import RequestFactory
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase, APITransactionTestCase

from security.middleware import IPRateLimitMiddleware
from .models import Badge, LearnerLevel, SkillGameRound, LearnerPrivacySettings, XPTransaction
from .services import BadgeService, GamificationService
from .skill_games import BoardThrottle

ROOT = "/api/gamification/skills/"


class LoadIsolationTests(APITestCase):
    def setUp(self):
        self.a, self.b = [get_user_model().objects.create_user(email=f"{name}@example.invalid")
                          for name in ("a", "b")]

    def test_catalog_hot_path_and_edited_badges(self):
        BadgeService.seed_default_badges()
        Badge.objects.filter(slug="first-mission").update(is_active=False, xp_reward=17)
        Badge.objects.filter(slug="first-writing").delete()
        BadgeService.seed_default_badges()
        self.assertTrue(Badge.objects.filter(slug="first-writing").exists())
        with self.assertNumQueries(1):
            BadgeService.seed_default_badges()
        badge = Badge.objects.get(slug="first-mission")
        self.assertFalse(badge.is_active)
        self.assertEqual(badge.xp_reward, 17)

    def test_level_upsert_preserves_ledger_and_duplicate_semantics(self):
        for event, amount, total in [("one", 90, 90), ("two", 80, 170), ("two", 80, 170)]:
            GamificationService.award_xp(self.a, amount, "Skills", f"skills:{self.a.pk}:{event}")
            level = LearnerLevel.objects.get(learner=self.a)
            self.assertEqual(level.total_xp, total)
            self.assertEqual(level.current_level, 1 if total < 100 else 2)
        self.assertEqual(XPTransaction.objects.filter(learner=self.a).count(), 2)

    def test_shared_ip_and_guest_limits(self):
        gate = IPRateLimitMiddleware(lambda req: HttpResponse("ok"))
        gate.limit = 1
        req = RequestFactory().get(ROOT+"board/", REMOTE_ADDR="192.0.2.99")
        req.user = self.a
        self.assertEqual(gate(req).status_code, 200)
        self.assertEqual(gate(req).status_code, 429)
        req.user = self.b
        self.assertEqual(gate(req).status_code, 200)
        req.user = AnonymousUser()
        self.assertEqual(gate(req).status_code, 200)
        req.COOKIES["endoora_sessionid"] = "not-a-session"
        self.assertEqual(gate(req).status_code, 429)
        req.path_info = "/api/auth/login/"
        req.user = self.a
        self.assertEqual(gate(req).status_code, 429)

    @patch.object(BoardThrottle, "rate", "1/min")
    def test_board_limit_cannot_deny_save_or_sync(self):
        self.client.force_authenticate(self.a)
        board = ROOT+"board/?period=daily&cefr=A1"
        self.assertEqual(self.client.get(board).status_code, 200)
        blocked = self.client.get(board)
        self.assertEqual(blocked.status_code, 429)
        self.assertGreater(int(blocked.headers["Retry-After"]), 0)
        self.assertEqual(self.client.get(ROOT+"practice/").status_code, 200)
        self.assertEqual(self.client.get(ROOT+"save/").status_code, 200)
        payload = {"owner": str(self.a.pk), "start": {
            "skill": "listening", "cefr": "A1", "stage": 1, "id": str(uuid4()),
        }}
        self.assertIn("ticket", self.client.post(ROOT+"save/", payload, format="json").data)
        self.client.force_authenticate(self.b)
        self.assertEqual(self.client.get(board).status_code, 200)

    @skipUnless(connection.vendor == "postgresql", "PostgreSQL window functions")
    def test_sql_matches_reference_for_ties_weights_and_private_profiles(self):
        today = timezone.localdate()
        users = [self.a, self.b] + [get_user_model().objects.create_user(email=f"u{i}@example.invalid")
                                   for i in range(53)]
        LearnerPrivacySettings.objects.bulk_create([
            LearnerPrivacySettings(learner=user, pseudonym=f"test{i}", is_leaderboard_visible=i != 1)
            for i, user in enumerate(users)
        ], ignore_conflicts=True)
        LearnerPrivacySettings.objects.filter(learner=self.b).update(is_leaderboard_visible=False)
        SkillGameRound.objects.bulk_create([
            SkillGameRound(learner=user, attempt=uuid4(), skill=skill, cefr=tier, day=today-timedelta(days=days),
                           stage=stage, score=100+i*10+stage, seconds=10+i%3, streak=i%4, xp=5+i, ranked=days != 1)
            for i, user in enumerate(users)
            for skill, tier in [("listening","A1"), ("grammar","A1"), ("vocabulary","C1"), ("reading","A1")]
            for days, stage in [(0, 1), (0, 2), (1, 3), (4, 2), (10, 4)]
        ])
        self.client.force_authenticate(self.a)
        for level in ("A1", "C1"):
            for period in ("daily", "weekly", "all-time"):
                url = ROOT + f"board/?cefr={level}&period={period}"
                with patch("gamification.skill_games.postgres_boards", return_value=None):
                    reference = self.client.get(url).json()
                actual = self.client.get(url).json()
                self.assertEqual(actual, reference)
                self.assertEqual(actual["global"]["userRank"], 54)
                self.assertEqual(len(actual["global"]["entries"]), 51)
                selected = self.client.get(url + "&view=grammar").json()
                compact = self.client.get(url + "&view=ranks").json()
                for skill, board in actual.items():
                    self.assertEqual(compact[skill], {**board, "entries": []})
                    if skill in ("grammar", "global"):
                        self.assertEqual(selected[skill], board)
                    else:
                        self.assertFalse(selected[skill]["entries"])
        self.assertEqual(self.client.get(url + "&view=unknown").status_code, 400)


@skipUnless(connection.vendor == "postgresql", "Requires row locks")
class ConcurrentScoreTests(APITransactionTestCase):
    def test_six_simultaneous_copies_credit_one_round(self):
        player = get_user_model().objects.create_user(email="score@example.invalid")
        owner = str(player.pk)
        stage = {"id": str(uuid4()), "skill": "listening", "cefr": "A1", "stage": 1}
        self.client.force_authenticate(player)
        with patch("gamification.skill_replay.time", return_value=timezone.now().timestamp() - 30):
            receipt = self.client.post(ROOT+"save/", {"owner": owner, "start": stage}, format="json").data
        event = dict(stage, ticket=receipt["ticket"], score=1300, accuracy=100,
                     steps=[[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [2, 0, 3]])
        gate = Barrier(6)

        def submit(_):
            try:
                api = APIClient()
                api.force_authenticate(player)
                gate.wait(timeout=15)
                response = api.post(ROOT+"save/", {"owner": owner, "round": event}, format="json")
                self.assertEqual(response.status_code, 200)
                return response.data["data"]["progress"]["listening"]["A1"]["totalXp"]
            finally:
                connections.close_all()

        with ThreadPoolExecutor(6) as pool:
            self.assertEqual(list(pool.map(submit, range(6))), [140] * 6)
        self.assertEqual(SkillGameRound.objects.filter(learner=player).count(), 1)
        self.assertEqual(XPTransaction.objects.get(learner=player, source_event__startswith="skills:").amount, 140)

    @patch("gamification.skill_board.shared", return_value=True)
    def test_cached_rank_invalidated_on_commit_and_live_privacy_checked(self, _):
        player = get_user_model().objects.create_user(email="cached@example.invalid")
        other = get_user_model().objects.create_user(email="viewer@example.invalid")
        privacy, _ = LearnerPrivacySettings.objects.update_or_create(
            learner=player, defaults={"pseudonym": "Private Test", "is_leaderboard_visible": True})
        self.client.force_authenticate(other)
        url = ROOT+"board/?cefr=A1&period=daily"

        def ranks():
            return self.client.get(url).json()["global"]["entries"]

        self.assertEqual(ranks(), [])
        SkillGameRound.objects.create(learner=player, attempt=uuid4(), skill="listening", cefr="A1",
                                      stage=1, score=1300, xp=140, day=timezone.localdate())
        self.assertEqual(ranks()[0]["score"], 140)
        self.client.force_authenticate(player)
        self.assertTrue(ranks()[0]["isCurrentUser"])
        mine = self.client.get(url + "&view=ranks").json()["global"]
        self.assertEqual(mine, {"entries": [], "userRank": 1, "pointsToLeader": 0})
        selected = self.client.get(url + "&view=listening").json()
        self.assertEqual(len(selected["listening"]["entries"]), 1)
        self.assertTrue(selected["global"]["entries"][0]["isCurrentUser"])
        self.client.force_authenticate(other)
        self.assertFalse(ranks()[0]["isCurrentUser"])
        # A bulk update skips signals. A cached numeric rank still must not reveal the name.
        LearnerPrivacySettings.objects.filter(pk=privacy.pk).update(is_leaderboard_visible=False)
        self.assertEqual(ranks(), [])
        self.client.force_authenticate(player)
        self.assertEqual(self.client.get(url + "&view=ranks").json()["global"]["userRank"], 0)
        privacy.is_leaderboard_visible = True
        privacy.save()
        self.assertEqual(ranks()[0]["name"], "Private Test")
