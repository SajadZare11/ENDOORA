"""Account saves and competitive scores for Skills. Never accept a client XP total for ranking."""
import json
import math
from datetime import date, timedelta
from pathlib import Path

from django.contrib.auth import get_user_model
from django.db import router, transaction
from django.db.models import F, Max, Min, Subquery, Sum
from django.utils import timezone
from django.utils.cache import patch_cache_control
from rest_framework import serializers
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from .skill_board import postgres_boards
from .skill_replay import check, rounded, replay, ticket
from .models import SkillGameRound, SkillGameState
from .services import GamificationService, LeaderboardService

CAT = json.loads(Path(__file__).with_name("skill_catalog.json").read_text(encoding="utf8"))
TIERS = ("A1", "A2", "B1", "B2", "C1", "C2")
SKILLS = ("grammar", "listening", "reading", "speaking", "vocabulary", "writing")
WEIGHTS = (10, 11, 12, 14, 15, 16, 18, 20, 22, 25)
AVATARS = ("🦁", "🚀", "⚡", "💎", "🦉", "🎯", "🌟", "👩‍🚀", "🔥", "🏆")


class StartInput(serializers.Serializer):
    id = serializers.UUIDField()
    skill = serializers.ChoiceField(choices=SKILLS)
    cefr = serializers.ChoiceField(choices=TIERS)
    stage = serializers.IntegerField(min_value=1, max_value=10)


class RoundInput(StartInput):
    ticket = serializers.CharField(required=False, max_length=512)
    steps = serializers.ListField(min_length=1, max_length=1024, child=serializers.ListField(
        min_length=1, max_length=32, child=serializers.IntegerField(min_value=-1, max_value=100000)))
    score = serializers.IntegerField(min_value=1, max_value=1000000)
    accuracy = serializers.IntegerField(min_value=0, max_value=100)
    seconds = serializers.FloatField(required=False, min_value=0.1, max_value=86400)
    streak = serializers.IntegerField(required=False, min_value=1, max_value=64)
    correct = serializers.IntegerField(required=False, min_value=1, max_value=500)
    attempts = serializers.IntegerField(required=False, min_value=1, max_value=5000)
    improvement = serializers.IntegerField(required=False, min_value=0, max_value=50)
    ending = serializers.RegexField(r"^ending-[AB]{5}$", required=False)
    hearts = serializers.IntegerField(required=False, min_value=1, max_value=5)
    decisions = serializers.DictField(child=serializers.CharField(max_length=32), required=False)


def tier(data, skill, level):
    return data.setdefault("progress", {}).setdefault(skill, {}).setdefault(level, {
        "unlockedLevel": 1, "stars": {}, "highScores": {}, "bestPoints": {}, "totalXp": 0,
    })


def stories(data, level):
    return data.setdefault("adventures", {}).setdefault(level, {
        "completedStoryIds": [], "discoveredEndingsByStory": {}, "storyBestTimes": {}, "storyBestScores": {},
    })


def reading(data, e, rule):
    ending, hearts, seconds = e.get("ending"), e.get("hearts"), e.get("seconds")
    check("story" in rule and ending and hearts and seconds and seconds.is_integer())
    index = int(ending[7:].replace("A", "0").replace("B", "1"), 2)
    reward = rule["rewards"][index]
    score = reward + hearts * 10 + max(10, min(50, rounded(55 - seconds / 2)))
    check(e["score"] == score and e["accuracy"] == rounded(500 / (10 - hearts)))
    state = stories(data, e["cefr"])
    story = rule["story"]
    paths = state["discoveredEndingsByStory"].setdefault(story, [])
    if not paths:
        state["completedStoryIds"].append(story)
    xp = 0
    if ending not in paths:
        paths.append(ending)
        xp = reward
    times, scores = state["storyBestTimes"], state["storyBestScores"]
    times[story] = min(times.get(story, seconds), seconds)
    scores[story] = max(scores.get(story, 0), score)
    return (3 if hearts == 5 else 2 if hearts >= 3 else 1), xp


def bounty(data, today, level, stage):
    day = (today - date(1970, 1, 1)).days
    target = TIERS[day % 6]
    if data.get("bounty", {}).get("day") != today.isoformat():
        limit = tier(data, "writing", target)["unlockedLevel"]
        data["bounty"] = {"day": today.isoformat(), "limit": limit, "claimed": False}
    obj = data["bounty"]
    if not obj["claimed"] and level == target and stage == (day // 6) % obj["limit"] + 1:
        obj["claimed"] = True
        return 120
    return 0


def sherlock(data, level, stage, incoming):
    saved = data.setdefault("decisions", {}).setdefault(level, {})
    total = 0
    for n in range(1, stage + 1):
        key = str(n)
        choices = CAT[level][key].get("choices")
        if not choices:
            continue
        choice = incoming.get(key)
        check(choice in choices, "missing_decision")
        if n < stage:
            check(saved.get(key) == choice, "story_changed")
        elif saved.get(key) != choice:
            for later in range(n + 1, 10):
                saved.pop(str(later), None)
            saved[key] = choice
        total += choices[choice]
    check(stage < 10 or total >= 60, "case_lost")


def evaluate(data, e, today):
    skill, level, n = e["skill"], e["cefr"], e["stage"]
    rule = CAT[level][str(n)]
    points, acc, seconds = e["score"], e["accuracy"], e.get("seconds")
    timed = skill in ("grammar", "reading") or (skill == "vocabulary" and level in ("C1", "C2"))
    check((seconds is not None) == timed and (not timed or math.isfinite(seconds)))
    check(("streak" in e) == (skill == "grammar"))
    if skill == "reading":
        return reading(data, e, rule)
    check(n <= tier(data, skill, level)["unlockedLevel"], "stage_locked")
    bonus = 0
    if skill == "speaking":
        check(acc >= 30 and 450 <= points <= 4000 and points % 150 in (0, 100))
        sherlock(data, level, n, e.get("decisions", {}))
        stars = 3 if acc >= 95 and points >= 1200 else 2 if acc >= 85 else 1
    elif skill == "writing":
        improvement = e.get("improvement", 0)
        # Successful warm-up: sentence + connector (+25 combo) + typing and style.
        speed = points - acc * 5 - rule["warmup"]
        check(acc >= 60 and improvement % 2 == 0 and
              any(0 <= v <= rule["writingTime"] * 3 and v % 3 == 0 for v in (speed, speed - 25)))
        stars = 3 if acc >= 85 else 2 if acc >= 70 else 1
        bonus = improvement + (50 if stars == 3 else 0) + bounty(data, today, level, n)
    elif skill == "listening":
        check(acc and points == rule["intercept"] + rounded(acc * 2.5))
        check(any(100 - acc == 15 * a + 18 * b + 25 * c
                  for a in range(7) for b in range(6) for c in range(4)))
        stars = 3 if acc >= 70 else 2 if acc >= 40 else 1
    elif skill == "grammar":
        check(acc and 500 + 140 * e["streak"] <= points <= 15000)
        stars = 3 if acc == 100 else 2 if acc >= 70 else 1
    else:
        correct, attempts = e.get("correct", 0), e.get("attempts", 0)
        check(0 < correct <= attempts and acc == rounded(100 * correct / attempts))
        if level == "A1":
            check(correct >= 10 and attempts == rule["turns"] and acc >= 70 and points <= 150000)
        elif timed:
            check(correct == 4 and acc >= 70 and seconds >= 3 * (attempts - correct))
            check(points == max(250, rounded(2200 - min(seconds, 90) * 18)))
        else:
            check(correct >= (5 if n <= 2 else 6))
            check(155 * correct <= points <= correct * (630 + 70 * (correct + 1)) and points % 5 == 0)
        stars = 3 if acc >= 95 else 2 if acc >= 80 else 1
    return stars, rounded(rule[skill] * (acc / 100) + min(points * 0.1, 80)) + bonus


def record(user, data, e, today):
    skill, level, n = e["skill"], e["cefr"], e["stage"]
    ranked = replay(user, e, CAT[level][str(n)])
    previous_bounty = data.get("bounty", {}).copy()
    stars, xp = evaluate(data, e, today)
    if not ranked:
        xp = 0
        if skill == "writing":
            data["bounty"] = previous_bounty
    row = SkillGameRound.objects.create(
        learner=user, ranked=ranked, attempt=e["id"], skill=skill, cefr=level, stage=n, day=today,
        score=e["score"], seconds=e.get("seconds"), streak=e.get("streak", 0), xp=xp,
    )
    if xp:
        GamificationService.award_xp(
            user, xp, f"Skills {skill} {level} {n}", f"skills:{user.pk}:{row.attempt}",
            metadata={"skill": skill, "cefr": level, "stage": n},
        )
    current = tier(data, skill, level)
    if skill != "reading":
        current["unlockedLevel"] = max(current["unlockedLevel"], min(10, n + 1))
    current["totalXp"] += xp
    for field, value in (("stars", stars), ("highScores", e["accuracy"]), ("bestPoints", row.score)):
        current[field][str(n)] = max(current[field].get(str(n), 0), value)
    if skill in ("listening", "writing"):
        solved = data.setdefault(skill, {}).setdefault(level, [])
        code = CAT[level][str(n)]["tape" if skill == "listening" else "case"]
        if code not in solved:
            solved.append(code)
    if row.seconds:
        times = data.setdefault("times", {})
        key = f"{skill}_{level}_{n}"
        times[key] = min(row.seconds, times.get(key, row.seconds))
    if row.streak:
        streaks = data.setdefault("streaks", {})
        streaks[level] = max(streaks.get(level, 0), row.streak)
    key = f"{today}_{skill}_{level}"
    daily = data.setdefault("daily", {})
    daily[key] = max(daily.get(key, 0), row.score)
    daily[f"{today}_xp"] = daily.get(f"{today}_xp", 0) + xp
    if row.seconds:
        daily[key + "_time"] = min(daily.get(key + "_time", row.seconds), row.seconds)
    if row.streak:
        daily[key + "_streak"] = max(daily.get(key + "_streak", 0), row.streak)
    cutoff = (today - timedelta(days=6)).isoformat()
    data["daily"] = {k: v for k, v in daily.items() if k[:10] >= cutoff}
    return ranked


def import_private(data, old):
    """Restore pre-sync personal records once. Only new rounds enter either leaderboard."""
    for skill in SKILLS:
        for level in TIERS:
            saved = old.get("progress", {}).get(skill, {}).get(level, {})
            if not saved.get("stars"):
                continue
            current = tier(data, skill, level)
            for n in range(1, 11):
                key = str(n)
                if not saved["stars"].get(key):
                    if skill == "reading":
                        continue
                    break
                rule = CAT[level][key]
                if skill == "reading" and "story" not in rule:
                    continue
                for field, cap in (("stars", 3), ("highScores", 100), ("bestPoints", 1000000)):
                    value = saved.get(field, {}).get(key, 0)
                    check(type(value) is int and 0 <= value <= cap)
                    current[field][key] = value
                if skill != "reading":
                    current["unlockedLevel"] = min(n + 1, 10)
                if skill in ("listening", "writing"):
                    code = rule["tape" if skill == "listening" else "case"]
                    data.setdefault(skill, {}).setdefault(level, []).append(code)
                if skill == "speaking" and rule.get("choices"):
                    choice = old.get("decisions", {}).get(level, {}).get(key)
                    if choice not in rule["choices"]:
                        current["unlockedLevel"] = n
                        break
                    data.setdefault("decisions", {}).setdefault(level, {})[key] = choice
                time_key = f"{skill}_{level}_{n}"
                seconds = old.get("times", {}).get(time_key)
                if isinstance(seconds, (float, int)) and 0 < seconds <= 86400:
                    data.setdefault("times", {})[time_key] = seconds
                if skill == "reading":
                    book = rule["story"]
                    paths = old.get("adventures", {}).get(level, {}).get("discoveredEndingsByStory", {}).get(book, [])
                    check(isinstance(paths, list) and len(paths) <= 32)
                    if paths:
                        state = stories(data, level)
                        valid = {f"ending-{i:05b}".replace("0", "A").replace("1", "B") for i in range(32)}
                        check(all(item in valid for item in paths))
                        state["completedStoryIds"].append(book)
                        state["discoveredEndingsByStory"][book] = list(dict.fromkeys(paths))
                        state["storyBestScores"][book] = current["bestPoints"][key]
                        if time_key in data.get("times", {}):
                            state["storyBestTimes"][book] = seconds
            xp = saved.get("totalXp", 0)
            check(type(xp) is int and 0 <= xp <= 100000000)
            current["totalXp"] = xp


def with_profile(saves):
    return saves.annotate(
        nickname=F("learner__gamification_privacy__pseudonym"),
        visible=F("learner__gamification_privacy__is_leaderboard_visible"),
    )


def snapshot(user, state, privacy=None, ranked=None):
    if privacy is None and not getattr(state, "nickname", None):
        privacy = LeaderboardService.get_or_create_privacy_settings(user)
    nickname = privacy.pseudonym if privacy else state.nickname
    visible = privacy.is_leaderboard_visible if privacy else state.visible
    return Response({
        "owner": str(user.pk), "revision": state.revision, "data": state.data,
        **({"ranked": ranked} if ranked is not None else {}),
        "today": timezone.localdate().isoformat(),
        "profile": {"nickname": nickname, "avatar": state.data.get("avatar", AVATARS[0]),
                    "city": "", "visible": visible},
    })


def saved_snapshot(user, attempt=None):
    """Read the current save and profile in one statement, including a committed receipt if requested."""
    saves = SkillGameState.objects.using(router.db_for_write(SkillGameState)).filter(learner=user)
    if attempt is not None:
        # A miss is not proof of a new round. The writer rechecks after locking.
        saves = saves.filter(learner__skillgameround__attempt=attempt).annotate(
            ranked=F("learner__skillgameround__ranked"),
        )
    state = with_profile(saves).first()
    if state is None and attempt is not None:
        return None
    return snapshot(user, state or SkillGameState(), ranked=getattr(state, "ranked", None))


class GameThrottle(UserRateThrottle):
    rate = "90/min"
    scope = "skill_save"

    def get_cache_key(self, request, view):
        # Reading a map or a board must not exhaust the write budget.
        return f"{super().get_cache_key(request, view)}:{request.method}"


class BoardThrottle(GameThrottle):
    scope = "skill_board"


class GameView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [GameThrottle]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        patch_cache_control(response, private=True, no_store=True)
        return response


class GameSaveView(GameView):
    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else super().get_permissions()

    def get(self, request):
        user = request.user
        if not user.is_authenticated:
            return Response({"owner": None})
        return saved_snapshot(user)

    def post(self, request):
        user, payload = request.user, request.data
        check(isinstance(payload, dict) and payload.get("owner") == str(user.pk), "account_changed")
        if "start" in payload:
            form = StartInput(data=payload["start"])
            form.is_valid(raise_exception=True)
            return Response({"ticket": ticket(user, form.validated_data)})
        event = None
        if "profile" not in payload and "legacy" not in payload:
            form = RoundInput(data=payload.get("round", {}))
            form.is_valid(raise_exception=True)
            event = form.validated_data
            receipt = saved_snapshot(user, event["id"])
            if receipt is not None:
                return receipt
        return self.write_save(user, payload, event)

    @transaction.atomic
    def write_save(self, user, payload, event):
        # Lock only the save row, not the nullable profile joined for the response.
        states = SkillGameState.objects.select_for_update(of=("self",))
        if event is not None:
            prior = SkillGameRound.objects.filter(learner=user, attempt=event["id"])
            states = with_profile(states).annotate(previous=Subquery(prior.values("ranked")[:1]))
        # Keep the lock in a separate statement. A waiting retry must read
        # the previous attempt from a fresh snapshot after the first commit.
        get_user_model().objects.select_for_update().only("pk").get(pk=user.pk)
        state, created = states.get_or_create(learner=user)
        if created and event is not None:
            state = states.get(pk=state.pk)
        ranked = privacy = None
        if "legacy" in payload:
            privacy = LeaderboardService.get_or_create_privacy_settings(user)
            if state.revision:
                return snapshot(user, state, privacy)
            try:
                import_private(state.data, payload["legacy"])
            except (TypeError, AttributeError, ValueError):
                raise serializers.ValidationError({"code": "invalid_save"})
        elif "profile" in payload:
            profile = payload["profile"]
            check(isinstance(profile, dict))
            name, avatar, visible = profile.get("nickname"), profile.get("avatar"), profile.get("visible")
            check(isinstance(name, str) and 1 <= len(name.strip()) <= 25 and avatar in AVATARS)
            check(isinstance(visible, bool))
            privacy = LeaderboardService.update_privacy_settings(user, pseudonym=name, is_leaderboard_visible=visible)
            state.data["avatar"] = avatar
        else:
            if state.previous is not None:
                return snapshot(user, state, ranked=state.previous)
            ranked = record(user, state.data, event, timezone.localdate())
        state.revision += 1
        state.save(update_fields=["data", "revision"])
        return snapshot(user, state, privacy, ranked)


def ranking(rows, user_id, skill, level):
    def sort_key(pair):
        uid, row = pair
        points = -row["score"]
        seconds = row.get("bestTimeSeconds", math.inf)
        if skill == "grammar":
            return -row["bestStreak"], seconds, points, uid
        if skill == "vocabulary" and level in ("C1", "C2"):
            return seconds, points, uid
        return points, seconds, uid

    entries, rank = [], 0
    for pos, (uid, row) in enumerate(sorted(rows.items(), key=sort_key), 1):
        mine = uid == user_id
        if mine:
            rank = pos
        if pos <= 50 or mine:
            entries.append({**row, "rank": pos, "id": str(pos), "isCurrentUser": mine})
    gap = max(0, entries[0]["score"] - rows[user_id]["score"]) if rank else 0
    return {"entries": entries, "userRank": rank, "pointsToLeader": gap}


class GameBoardView(GameView):
    throttle_classes = [BoardThrottle]

    def get(self, request):
        level, period = request.query_params.get("cefr"), request.query_params.get("period")
        check(level in TIERS and period in ("daily", "weekly", "all-time"), "invalid_period")
        view = request.query_params.get("view", "all")
        check(view in (*SKILLS, "all", "ranks"), "invalid_view")
        qs = SkillGameRound.objects.filter(
            ranked=True, learner__is_active=True, learner__gamification_privacy__is_leaderboard_visible=True)
        today = timezone.localdate()
        start = today - timedelta(days=6 if period == "weekly" else 0)
        boards = postgres_boards(qs.db, request.user.pk, level, start, today, period == "all-time",
                                 WEIGHTS, SKILLS, AVATARS, view)
        if boards is not None:
            return Response(boards)
        if period != "all-time":
            qs = qs.filter(day__range=(start, today))
        fields = ("learner_id", "learner__gamification_privacy__pseudonym", "learner__skillgamestate__data__avatar")
        boards = {s: {} for s in (*SKILLS, "global")}

        def row_for(item, skill):
            avatar = item[fields[2]]
            return boards[skill].setdefault(item["learner_id"], {
                "avatar": avatar if avatar in AVATARS else AVATARS[0],
                "name": item[fields[1]], "score": 0, "bestStreak": 0,
            })

        by = "stage" if period == "all-time" else "day"
        selected = qs.filter(cefr=level)
        if view in SKILLS:
            selected = selected.filter(skill=view)
        best = selected.values(*fields, "skill", by).annotate(
            points=Max("score"), fastest=Min("seconds"), best=Max("streak"))
        for item in best.iterator():
            row = row_for(item, item["skill"])
            weight = WEIGHTS[item["stage"] - 1] if by == "stage" else 10
            row["score"] += (item["points"] * weight + 5) // 10
            row["bestStreak"] = max(row["bestStreak"], item["best"])
            if item["fastest"]:
                row["bestTimeSeconds"] = min(row.get("bestTimeSeconds", math.inf), item["fastest"])
        for item in qs.values(*fields).annotate(total=Sum("xp")).filter(total__gt=0).iterator():
            row_for(item, "global")["score"] = item["total"]
        result = {s: ranking(rows, request.user.pk, s, level) for s, rows in boards.items()}
        if view == "ranks":
            for board in result.values():
                board["entries"] = []
        return Response(result)
