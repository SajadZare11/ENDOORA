"""End-to-end game load check. Only for the disposable, isolated Docker stack."""
import http.client
from datetime import timedelta
import json
import os
import re
import statistics
import secrets
import socket
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from http.cookies import SimpleCookie
from threading import Barrier, Lock
from collections import Counter

db_host = os.environ.get("ENDOORA_DB_HOST", "")
if not re.fullmatch(r"skills-pg(-[0-9]+)?", db_host) or os.environ.get("SKILLS_LOAD_TEST") != "1":
    raise SystemExit("Requires an isolated skills-pg database and SKILLS_LOAD_TEST=1")
EDGE = db_host.replace("skills-pg", "skills-edge")

import django
django.setup()

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.db import connection
from django.db.models import Sum
from django.utils import timezone
from django.test import Client
from gamification.models import LearnerPrivacySettings, SkillGameRound, SkillPracticeItem, XPTransaction
from gamification.test_skill_practice import card

N = int(os.environ.get("SKILLS_PLAYERS", "100"))
if not 6 <= N <= 1000 or connection.vendor != "postgresql" or connection.settings_dict["HOST"] != db_host:
    raise SystemExit("Run with 6–1000 players in the isolated Docker stack")
# In loopback mode Nginx runs in the same isolated Docker network namespace.
# Bind real source addresses. The proxy, not the client, sets forwarding headers.
LOGIN = os.environ.get("SKILLS_LOGIN") == "1"
PROOF = LOGIN and settings.ENDOORA_POW_REQUIRED
if PROOF:
    from security.tests import _solve_challenge_for_test
LOOPBACK = LOGIN or os.environ.get("SKILLS_LOOPBACK") == "1"
SHARED_IP = os.environ.get("SKILLS_SHARED_IP") == "1"
ACTIVE = int(os.environ.get("SKILLS_ACTIVE", "0"))
if not 0 <= ACTIVE <= 60 or (ACTIVE and not LOGIN):
    raise SystemExit("SKILLS_ACTIVE accepts 0–60 additional players during password login")
ACTIVE_SPREAD = int(os.environ.get("SKILLS_ACTIVE_SPREAD", "0"))
if not 0 <= ACTIVE_SPREAD <= 150:
    raise SystemExit("SKILLS_ACTIVE_SPREAD must be between 0 and 150 seconds")
VERIFY_POOLS = os.environ.get("SKILLS_VERIFY_POOLS") == "1"
if VERIFY_POOLS and not LOGIN:
    raise SystemExit("SKILLS_VERIFY_POOLS requires SKILLS_LOGIN=1")
routes = {"login": Counter(), "api": Counter()}
upstream_seconds = []
route_lock = Lock()
if LOOPBACK:
    EDGE = "127.0.0.1"
RUN = uuid.uuid4().hex[:8]
PASSWORD = secrets.token_urlsafe(24)
# Reuse one synthetic hash during fixture setup. Every login verifies it normally.
HASH = make_password(PASSWORD) if LOGIN else None
SKILLS = ["listening", "speaking", "reading", "grammar", "writing", "vocabulary"]
RESULTS = [
    dict(score=1300, steps=[[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [2, 0, 3]]),
    dict(score=1450, accuracy=50, steps=[[0, 0]] * 3),
    dict(score=300, ending="ending-AAAAA", hearts=5, seconds=10, steps=[[0, 0]] * 5),
    dict(score=780, seconds=5, streak=2, steps=[[0, 0]] * 2),
    dict(score=1055, accuracy=85, improvement=12, steps=[[0, 1, 2, 3], [0, 0, 0, 0, 30], [20, 3, 4, 0, 50, 100, 79]]),
    dict(score=1984, seconds=12, correct=4, attempts=4, steps=[[i] for i in range(4)]),
]
ROOT = "/backend/api/gamification/skills/"
SAVE, PRACTICE = ROOT + "save/", ROOT + "practice/"
timings = []


class Player:
    def __init__(self, i, user):
        self.i = i
        self.address = f"127.1.{i // 250}.{i % 250 + 1}"
        self.user = user
        self.owner = str(self.user.pk)
        self.name = f"Test{RUN}{i}"
        self.cookies = SimpleCookie()
        if not LOGIN or i >= N:
            client = Client()
            client.force_login(self.user)
            self.cookies[settings.SESSION_COOKIE_NAME] = client.cookies[settings.SESSION_COOKIE_NAME].value
        self.csrf = ""
        self.skill = SKILLS[i % 6]
        self.level = "C1" if self.skill == "vocabulary" else "A1"
        self.start = dict(id=str(uuid.uuid4()), skill=self.skill, cefr=self.level, stage=1)
        self.result = dict(self.start, accuracy=100)
        self.result.update(RESULTS[i % 6])

    def call(self, path, **payload):
        headers = {"Host": "localhost", "Referer": "https://localhost/", "Cookie": self.cookies.output(header="", sep=";").strip(),
                   "X-CSRFToken": self.csrf, "Content-Type": "application/json"}
        if payload and path.startswith(ROOT):
            payload["owner"] = self.owner
        body = json.dumps(payload) if payload else None
        source = (self.address, 0) if LOOPBACK else None
        # Client observation window includes edge pacing plus the unchanged
        # 75s backend deadline. Elapsed time always includes the full wait.
        timeout = 230 if path.endswith("/auth/login/") else 65
        conn = http.client.HTTPConnection(EDGE, timeout=timeout, source_address=source)
        start = time.perf_counter()
        try:
            conn.request("POST" if payload else "GET", path, body, headers)
            response = conn.getresponse()
            raw = response.read()
            end = time.perf_counter()
            timings.append((response.status, end - start, len(raw), self.i, start, end))
            if VERIFY_POOLS:
                node = response.getheader("X-Test-Upstream")
                assert node, "The isolated test gateway must report its upstream"
                role = "login" if path.endswith("/auth/login/") else "api"
                with route_lock:
                    routes[role][node] += 1
                    if role == "login" and response.getheader("X-Test-Upstream-Time"):
                        upstream_seconds.append(float(response.getheader("X-Test-Upstream-Time")))
            if response.status != 200:
                raise AssertionError((self.i, path, response.status))
            for key, value in response.getheaders():
                if key.lower() == "set-cookie":
                    self.cookies.load(value)
            return json.loads(raw)
        finally:
            conn.close()

    def csrf_token(self):
        self.csrf = self.call("/backend/api/auth/csrf/")["csrf_token"]

    def challenge(self):
        challenge = self.call("/backend/api/security/pow-challenge/")
        assert challenge["required"] and challenge["maxnumber"] == settings.ENDOORA_POW_MAX_NUMBER
        self.proof = challenge

    def login(self):
        path = "/backend/api/auth/login/" if self.i % 2 else "/api/auth/login/"
        proof = {"pow_payload": self.proof} if PROOF else {}
        account = self.call(path, email=self.user.email, password=PASSWORD, **proof)
        assert account["id"] == self.owner
        assert settings.SESSION_COOKIE_NAME in self.cookies
        if SHARED_IP:
            self.address = "127.0.0.1"

    def session(self):
        self.csrf_token()
        assert self.call(SAVE)["owner"] == self.owner
        self.call(SAVE, profile=dict(nickname=self.name, avatar="🦁", visible=True))

    def begin(self):
        self.result["ticket"] = self.call(SAVE, start=self.start)["ticket"]
        c = card(self.skill, self.level)
        reply = self.call(PRACTICE, since=0, changes=[
            dict(key=c["id"], base=0, value=c),
            dict(key="draft:BOT-A1-01", base=0, value=self.name),
        ])
        assert reply["cursor"] == 2 and not reply["conflicts"]

    def finish(self):
        data = self.call(SAVE, round=self.result)
        assert data["ranked"] and data["owner"] == self.owner
        self.xp = data["data"]["progress"][self.skill][self.level]["totalXp"]
        assert self.xp > 0

    def retry(self):
        start = time.perf_counter()
        receipt = self.call(SAVE, round=self.result)
        assert receipt["ranked"] and receipt["owner"] == self.owner
        ack = time.perf_counter()
        notes = self.call(PRACTICE + "?since=0")["items"]
        practice = time.perf_counter()
        assert len(notes) == 2 and notes[1]["value"] == self.name
        current = self.call(SAVE)
        end = time.perf_counter()
        assert current["data"]["progress"][self.skill][self.level]["totalXp"] == self.xp
        assert current["revision"] == receipt["revision"] and current["data"] == receipt["data"]
        assert current["owner"] == self.owner and current["profile"] == receipt["profile"]
        self.recovery = (ack-start, practice-ack, end-practice, end-start)

    def play_during_login(self):
        # Cover the start, middle and tail of the queue, with all six games
        # represented in each group when 60 additional accounts are used.
        group = (self.i - N) * 3 // ACTIVE
        time.sleep(0.5 + group * ACTIVE_SPREAD / 2)
        self.finish()
        self.retry()
        board = self.call(ROOT + "board/?period=daily&cefr=" + self.level + "&view=" + self.skill)
        for key in ("global", self.skill):
            mine, = (r for r in board[key]["entries"] if r["isCurrentUser"])
            assert mine["name"] == self.name and mine["rank"] == board[key]["userRank"]
            assert mine["score"] == (self.xp if key == "global" else self.result["score"])

    def map_ranks(self):
        for period in ("daily", "all-time"):
            data = self.call(ROOT + "board/?period=" + period + "&cefr=" + self.level + "&view=ranks")
            assert all(not board["entries"] for board in data.values())
            assert data["global"]["userRank"] == self.expected_rank[period]
            assert data[self.skill]["userRank"] == self.skill_ranks[period]

    def full(self):
        self.board(full=True)

    def board(self, full=False):
        if not full:
            self.skill_ranks = {}
        for period in ("daily", "weekly", "all-time"):
            suffix = "" if full else "&view=" + self.skill
            data = self.call(ROOT + "board/?period=" + period + "&cefr=" + self.level + suffix)
            if not full:
                assert all(not data[k]["entries"] for k in SKILLS if k != self.skill)
                self.skill_ranks[period] = data[self.skill]["userRank"]
            else:
                assert self.skill_ranks[period] == data[self.skill]["userRank"]
            for name in ("global", self.skill):
                board = data[name]
                rank = board["userRank"]
                rows = [r for r in board["entries"] if r["isCurrentUser"]]
                assert rank and len(rows) == 1 and rows[0]["name"] == self.name
                assert rows[0]["rank"] == rank
                assert rows[0]["score"] == (self.xp if name == "global" else self.result["score"])
                if name == "global":
                    assert rank == self.expected_rank[period], (rank, self.expected_rank[period])


if os.environ.get("SKILLS_HISTORY") == "1":
    # Synthetic leaderboard history only. Test runs and XP are checked on fresh accounts.
    User = get_user_model()
    history = User.objects.bulk_create([
        User(email=f"history-{RUN}-{i}@example.invalid", password="!") for i in range(1000)
    ])
    LearnerPrivacySettings.objects.bulk_create([
        LearnerPrivacySettings(learner=user, pseudonym=f"Player{i}") for i, user in enumerate(history)
    ])
    day = timezone.localdate()
    SkillGameRound.objects.bulk_create([
        SkillGameRound(learner=user, attempt=uuid.uuid4(), skill=SKILLS[i % 6], stage=stage,
                       cefr="C1" if i % 6 == 5 else "A1", day=day, score=300+i, xp=10+i % 15,
                       seconds=10+i % 17, streak=i % 4, ranked=True)
        for i, user in enumerate(history) for stage in range(1, 11)
    ], batch_size=500)
    print("Seeded 1000 accounts and 10000 leaderboard rounds", flush=True)

accounts = get_user_model().objects.bulk_create([
    get_user_model()(email=f"load-{RUN}-{i}@example.invalid", password=HASH or "!") for i in range(N + ACTIVE)
])
players = [Player(i, user) for i, user in enumerate(accounts)]
newcomers, active = players[:N], players[N:]
print("Ready", N, "players", "password login" if LOGIN else "prepared sessions", flush=True)
with ThreadPoolExecutor(max_workers=N + ACTIVE) as pool:
    if active:
        for prepare in (Player.session, Player.begin):
            list(pool.map(prepare, active))
        time.sleep(1.5)
        print("Prepared", ACTIVE, "active games", flush=True)
    phases = ("session", "begin", "finish", "retry", "board")
    if os.environ.get("SKILLS_COMPARE") == "1":
        phases += ("map_ranks", "full")
    prelude = ("csrf_token", "challenge", "login") if PROOF else ("csrf_token", "login")
    for phase in (prelude + phases if LOGIN else phases):
        if phase == "login" and PROOF:
            # Prepare on the driver before the barrier so all password posts
            # arrive together, without charging client CPU to server latency.
            for p in newcomers:
                p.proof = _solve_challenge_for_test(p.proof)
            print("Prepared", N, "single-use challenges", flush=True)
        if phase == "finish":
            time.sleep(1.5)
        if phase == "board":
            day = timezone.localdate()
            for p in players:
                p.expected_rank = {}
            for period, days in [("daily", 0), ("weekly", 6), ("all-time", None)]:
                qs = SkillGameRound.objects.filter(ranked=True, learner__is_active=True,
                    learner__gamification_privacy__is_leaderboard_visible=True)
                if days is not None:
                    qs = qs.filter(day__range=(day - timedelta(days=days), day))
                totals = qs.values("learner_id").annotate(xp=Sum("xp")).filter(xp__gt=0).order_by("-xp", "learner_id")
                ranks = {row["learner_id"]: i for i, row in enumerate(totals, 1)}
                for p in players:
                    p.expected_rank[period] = ranks[p.user.pk]
        wave = players if phase == "login" else newcomers
        gate = Barrier(len(wave))
        def run(p):
            gate.wait(60)
            if phase == "login" and p.i >= N:
                p.play_during_login()
            else:
                getattr(p, phase)()
        before = len(timings)
        jobs = [pool.submit(run, p) for p in wave]
        errors = [j.exception() for j in jobs[:N] if j.exception()]
        samples = [r for r in timings[before:] if r[3] < N]
        durations = [r[1] for r in samples]
        print(phase, len(durations), "requests", len(errors), "errors", "p95 ms",
              round(1000 * statistics.quantiles(durations, n=100)[94]) if len(durations) > 1 else None,
              "p50 ms", round(1000 * statistics.median(durations)) if durations else None,
              "avg bytes", sum(r[2] for r in samples) // max(1, len(durations)), flush=True)
        if active and phase == "login":
            failures = [j.exception() for j in jobs[N:] if j.exception()]
            played = [r for r in timings[before:] if r[3] >= N]
            print("active during login", len(played), "requests", len(failures), "errors", flush=True)
            if failures:
                raise failures[0]
            assert len(played) == ACTIVE * 5 and len(samples) == N
            last_login = max(r[5] for r in samples)
            first_login = min(r[4] for r in samples)
            overlap = [r for r in played if first_login <= r[5] <= last_login]
            print("active requests completed during login", len(overlap),
                  "p95 ms", round(1000 * statistics.quantiles([r[1] for r in played], n=100)[94]), flush=True)
            assert len({r[3] for r in overlap}) == ACTIVE, "Some active players missed the login wave"
        if errors:
            raise errors[0]
        if phase == "login":
            print("Login start spread ms", round(1000 * (max(r[4] for r in samples) - min(r[4] for r in samples))),
                  "max elapsed ms", round(1000 * max(durations)), flush=True)
            if upstream_seconds:
                assert len(upstream_seconds) == N
                print("Login upstream p95 ms", round(1000 * statistics.quantiles(upstream_seconds, n=100)[94]), flush=True)
        if phase == "retry":
            for label, samples in zip(("receipt", "practice", "snapshot", "total"),
                                      zip(*(p.recovery for p in newcomers))):
                print("recovery", label, "p95 ms", round(1000 * statistics.quantiles(samples, n=100)[94]),
                      "p50 ms", round(1000 * statistics.median(samples)), flush=True)

ids = [p.user.pk for p in players]
rounds = SkillGameRound.objects.filter(learner_id__in=ids, ranked=True)
ledger = XPTransaction.objects.filter(learner_id__in=ids, source_event__startswith="skills:")
assert rounds.count() == ledger.count() == len(players)
assert SkillPracticeItem.objects.filter(learner_id__in=ids).count() == len(players) * 2
assert dict(ledger.values_list("learner_id", "amount")) == {p.user.pk: p.xp for p in players}
assert dict(rounds.values_list("learner_id", "xp")) == {p.user.pk: p.xp for p in players}
if VERIFY_POOLS:
    print("Upstreams", routes)
    assert len(routes["login"]) >= 2 and len(routes["api"]) >= 2
    assert routes["login"].keys().isdisjoint(routes["api"])
    for role, counts in routes.items():
        expected = {ip + ":8000" for ip in socket.gethostbyname_ex(role)[2]}
        assert set(counts) == expected, (role, counts, expected)
    assert sum(routes["login"].values()) == N
    assert sum(routes["api"].values()) == len(timings) - N
print("Verified", len(players), "unique rounds,", len(players), "XP credits,", len(timings), "HTTP requests,", sum(p.xp for p in players), "XP")
