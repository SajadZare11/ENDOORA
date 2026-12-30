import uuid
from datetime import date, timedelta
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import SkillGameRound, XPTransaction
from .skill_games import CAT

SAVE = "/api/gamification/skills/save/"
BOARD = "/api/gamification/skills/board/"


class SkillsTests(APITestCase):
    def setUp(self):
        self.a, self.b = [get_user_model().objects.create_user(email=f"{n}@example.invalid") for n in ("a", "b")]
        self.client.force_authenticate(self.a)

    def send(self, payload, user=None, status=200):
        result = self.client.post(SAVE, {"owner": str((user or self.a).pk), **payload}, format="json")
        self.assertEqual(result.status_code, status, result.data)
        return result.data

    def play(self, skill="listening", score=1300, user=None, status=200, **kwargs):
        e = dict(skill=skill, score=score, cefr="A1", stage=1, accuracy=100, id=str(uuid.uuid4()))
        e.update(kwargs)
        if skill == "listening":
            required, words, gaps, question = CAT[e["cefr"]][str(e["stage"])]["wire"]
            steps = [[0, i, 0] for i, hit in enumerate(words) if hit][:required]
            steps += [[1, i, key] for i, (_, key) in enumerate(gaps)]
            if e["accuracy"] == 75:
                steps.append([2, 0, (question[1]+1) % question[0]])
            steps.append([2, 0, question[1]])
        elif skill == "grammar":
            steps = [[0, 0], [0, 0]]
        elif skill == "reading":
            steps = [[0, 0]] * 5
        elif skill == "speaking":
            steps = [[0, 0]] * 3
        elif skill == "writing":
            steps = [[0, 1, 2, 3], [0, 0, 0, 0, 30 if e["accuracy"] == 85 else 20], [20, 3, 4, 0, 50 if e["accuracy"] == 85 else 100, 100,
                                                        79 if e.get("improvement") else 0]]
        else:
            steps = [[i] for i in range(4)]
        e.setdefault("steps", steps)
        if "ticket" not in e and status == 200:
            with patch("gamification.skill_replay.time", return_value=timezone.now().timestamp() - 60):
                e["ticket"] = self.send({"start": e}, user)["ticket"]
        return self.send({"round": e}, user, status)

    def board(self, period="daily", level="A1"):
        resp = self.client.get(BOARD, {"period": period, "cefr": level})
        self.assertEqual(resp.status_code, 200)
        return resp.data

    def test_retry_returns_latest_private_state_in_one_read(self):
        attempt = str(uuid.uuid4())
        self.play(id=attempt)
        profile = {"nickname": "NewName", "avatar": "🦁", "visible": False}
        updated = self.send({"profile": profile})
        with self.assertNumQueries(1):
            self.assertEqual(self.client.get(SAVE).data, updated)
        with self.assertNumQueries(1):
            retry = self.play(id=attempt, ticket="already-received")
        self.assertEqual(retry, {**updated, "ranked": True})
        self.client.force_authenticate(self.b)
        event = {"id": attempt, "skill": "listening", "cefr": "A1", "stage": 1,
                 "score": 1300, "accuracy": 100, "steps": [[0,0,0], [0,1,0], [0,2,0], [1,0,0], [2,0,3]]}
        offline = self.send({"round": event}, user=self.b)
        self.assertFalse(offline["ranked"])
        self.assertEqual(offline["owner"], str(self.b.pk))
        self.assertNotEqual(offline["profile"]["nickname"], profile["nickname"])
        self.assertEqual(self.send({"round": event}, user=self.b), offline)

    def test_signed_scope_and_offline(self):
        start = dict(id=str(uuid.uuid4()), skill="listening", cefr="A1", stage=1)
        token = self.send({"start": start})["ticket"]
        self.play(status=400, ticket=token)
        self.play(status=400, ticket=token+"bad", id=start["id"])
        self.play(status=400, steps=[[0, 0, 0]] * 5)
        self.play(status=400, steps=[])
        self.play(ticket=None, status=400)
        self.assertFalse(SkillGameRound.objects.exists())
        self.send({"round": {**start, "score": 1300, "accuracy": 100,
                             "steps": [[0,0,0],[0,1,0],[0,2,0],[1,0,0],[2,0,3]]}})
        self.assertFalse(SkillGameRound.objects.get().ranked)
        self.assertEqual(self.client.get(SAVE).data["data"]["progress"]["listening"]["A1"]["unlockedLevel"], 2)
        self.assertFalse(self.board()["listening"]["entries"])
        self.assertFalse(XPTransaction.objects.exists())

    def test_rank_status_survives_expiration_and_retries(self):
        for days, ranked in [(8, False), (6, True)]:
            start = dict(id=str(uuid.uuid4()), skill="listening", cefr="A1", stage=1)
            with patch("gamification.skill_replay.time", return_value=(timezone.now() - timedelta(days=days)).timestamp()):
                token = self.send({"start": start})["ticket"]
            saved = self.play(ticket=token, id=start["id"])
            self.assertIs(saved["ranked"], ranked)
            self.assertEqual(saved["data"]["progress"]["listening"]["A1"]["totalXp"], 140 if ranked else 0)
            with patch("gamification.skill_replay.time", return_value=(timezone.now() + timedelta(days=10)).timestamp()):
                retry = self.play(ticket=token, id=start["id"])
            self.assertIs(retry["ranked"], ranked)
            self.assertEqual(saved["revision"], retry["revision"])
        self.assertEqual(XPTransaction.objects.count(), 1)

    def test_reject_inconsistent_traces(self):
        self.play("grammar", 780, seconds=5, streak=2, steps=[[0, 0]], status=400)
        self.play("reading", 300, ending="ending-AAAAB", hearts=5, seconds=10, status=400)
        self.play("speaking", 1450, accuracy=100, status=400)
        self.play("vocabulary", 1984, cefr="C1", seconds=12, correct=4, attempts=4, steps=[[0]]*4, status=400)
        self.play("writing", 1100, steps=[[0],[0],[0]], status=400)
        self.assertFalse(SkillGameRound.objects.exists())

    def test_all_six_and_unique_ending(self):
        self.play()
        self.play("vocabulary", 1984, cefr="C1", seconds=12, correct=4, attempts=4)
        self.play("grammar", 780, seconds=5, streak=2)
        self.play("writing", 1055, accuracy=85, improvement=12)
        self.play("speaking", 1450, accuracy=50)
        for _ in range(2):
            saved = self.play("reading", 300, ending="ending-AAAAA", hearts=5, seconds=10)
        state = saved["data"]
        self.assertEqual(len(state["progress"]), 6)
        self.assertEqual(state["progress"]["reading"]["A1"]["totalXp"], 200)
        self.assertEqual(state["progress"]["listening"]["A1"]["totalXp"], 140)
        self.assertEqual(state["progress"]["speaking"]["A1"]["unlockedLevel"], 2)
        self.assertEqual(state["listening"]["A1"], ["CASE-A1-01"])
        self.assertEqual(state["writing"]["A1"], ["BOT-A1-01"])
        self.assertIs(saved.pop("ranked"), True)
        self.assertEqual(self.client.get(SAVE).data, saved)
        self.assertEqual(XPTransaction.objects.filter(source_event__startswith="skills:").count(), 6)
        total = sum(t["totalXp"] for tiers in state["progress"].values() for t in tiers.values())
        self.assertEqual(self.board()["global"]["entries"][0]["score"], total)
        self.assertEqual(self.board(level="C1")["vocabulary"]["userRank"], 1)

    def test_login_scope_retries_and_invalid_results(self):
        self.play(user=self.b, status=400)
        self.play(stage=2, status=400)
        self.play(score=999999, status=400)
        self.play("reading", 300, ending="ending-XXXXX", hearts=5, seconds=10, status=400)
        self.play("writing", 500, accuracy=59, status=400)
        self.play("vocabulary", 1200, attempts=13, correct=4, status=400)
        self.play("grammar", 1000, seconds=1, streak=10, status=400)
        self.assertFalse(SkillGameRound.objects.exists())
        attempt = str(uuid.uuid4())
        self.assertEqual(self.play(id=attempt, xp=500000), self.play(id=attempt))
        self.assertEqual(SkillGameRound.objects.get().xp, 140)
        self.client.force_authenticate(self.b)
        self.assertEqual(self.client.get(SAVE).data["data"], {})
        self.play(user=self.b, id=attempt)
        self.assertEqual(SkillGameRound.objects.count(), 2)
        self.client.force_authenticate(None)
        self.assertIsNone(self.client.get(SAVE).data["owner"])
        self.assertIn(self.client.get(BOARD).status_code, (401, 403))
        self.assertIn(self.client.post(SAVE).status_code, (401, 403))

    def test_privacy_rank_and_seven_day_window(self):
        self.play(score=1238, accuracy=75)
        self.play()
        self.play(score=CAT["A1"]["2"]["intercept"]+250, stage=2)
        self.client.force_authenticate(self.b)
        self.play(user=self.b, score=1238, accuracy=75)
        names = dict(nickname="TestBeta", avatar="🦁", visible=True, city="not shared")
        self.send({"profile": names}, self.b)
        self.assertEqual(self.board()["listening"]["userRank"], 2)
        self.client.force_authenticate(self.a)
        table = self.board()["listening"]
        self.assertEqual(table["userRank"], 1)
        self.assertEqual(table["entries"][1]["name"], "TestBeta")
        for secret in ("not shared", self.b.email, str(self.b.pk)):
            self.assertNotIn(secret, str(table))
        self.assertGreater(self.board("all-time")["listening"]["entries"][0]["score"], 1300)
        SkillGameRound.objects.filter(learner=self.a).update(day=timezone.localdate()-timedelta(days=6))
        self.assertEqual(self.board()["listening"]["userRank"], 0)
        self.assertEqual(self.board("weekly")["listening"]["userRank"], 1)
        SkillGameRound.objects.filter(learner=self.a).update(day=timezone.localdate()-timedelta(days=7))
        self.assertEqual(self.board("weekly")["listening"]["userRank"], 0)
        self.client.force_authenticate(self.b)
        self.send({"profile": {**names, "visible": False}}, self.b)
        self.assertFalse(self.board()["global"]["entries"])
        self.assertNotIn("TestBeta", str(self.board("all-time")))

    def test_private_import_no_competitive_credit(self):
        tier = {"stars": {"1": 3}, "totalXp": 250, "bestPoints": {"1": 1200}}
        legacy = {"progress": {"listening": {"A1": tier}}}
        self.send({"legacy": legacy})
        self.assertFalse(self.board()["global"]["entries"])
        self.assertFalse(XPTransaction.objects.exists())
        saved = self.play()
        self.assertEqual(saved["data"]["progress"]["listening"]["A1"]["totalXp"], 390)
        self.assertEqual(self.board()["global"]["entries"][0]["score"], 140)
        self.assertIs(saved.pop("ranked"), True)
        self.assertEqual(self.send({"legacy": legacy}), saved)

    def test_sherlock_rewrite_and_final_score(self):
        decisions = {}
        for n in range(1, 10):
            choices = CAT["A1"][str(n)].get("choices")
            if choices:
                decisions[str(n)] = min(choices, key=choices.get)
            self.play("speaking", 1450, accuracy=50, stage=n, decisions=decisions)
        self.play("speaking", 1450, accuracy=50, stage=10, decisions=decisions, status=400)
        decisions["3"] = "choice-3b"
        data = self.play("speaking", 1450, accuracy=50, stage=3, decisions=decisions)["data"]
        self.assertEqual(data["decisions"]["A1"], {"3": "choice-3b"})
        self.play("speaking", 1450, accuracy=50, stage=10, decisions=decisions, status=400)

    @patch("gamification.skill_games.timezone.localdate", return_value=date(2026, 1, 1))
    def test_bounty_once(self, _):
        self.play("writing", 1100)
        self.play("writing", 1100)
        self.assertEqual(list(SkillGameRound.objects.order_by("pk").values_list("xp", flat=True)), [310, 190])
