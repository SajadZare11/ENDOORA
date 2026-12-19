"""Fixed sixteen-learner rehearsal. Only the disposable loopback stack can be targeted."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from http.client import HTTPSConnection
from http.cookies import SimpleCookie
import json
from math import ceil
import secrets
import ssl
from statistics import median
import subprocess
from threading import Barrier
from time import monotonic, sleep
from urllib.parse import urlsplit

if __package__:
    from .launch_traffic import summarize
    from .private_release_stack import private_release_stack
else:
    from launch_traffic import summarize
    from private_release_stack import private_release_stack


SEATS = 16
API = "/backend/api/"
TICKETS = API + "support/tickets/"
SLUG = "konkur-english-vision-mastery"


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def shell(run, code):
    result = run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", code,
                 text=True, stdout=subprocess.PIPE)
    return json.loads(result.stdout.strip().splitlines()[-1])


def seed(run):
    return shell(run, f"""
import json
from accounts.pilot import issue_invitation
from courses.models import Lesson
from courses.services import CourseService
CourseService.seed_initial_courses()
lesson = Lesson.objects.get(module__course__slug='{SLUG}', module__order=1, order=1)
codes = [issue_invitation(f"cohort-{{i}}@example.invalid", "learner", i, 1) for i in range(1, {SEATS}+1)]
print(json.dumps(dict(lesson=str(lesson.pk), codes=codes)))
""")


class Session:
    def __init__(self, origin, context, number, code):
        target = urlsplit(origin)
        require(target.port and origin == f"https://127.0.0.1:{target.port}", "Loopback HTTPS only")
        self.origin, self.context, self.port = origin, context, target.port
        self.number = number
        self.email = f"cohort-{number}@example.invalid"
        self.locale = "fa" if number % 2 else "en"
        self.code = code
        self.cookies = {}
        self.score = 100 if number % 2 else 0

    def request(self, path, body=None, expected=(200,), *, audio=False, capture=False):
        headers = {"Cache-Control": "no-store", "Origin": self.origin,
                   "Cookie": "; ".join(f"{k}={v}" for k, v in self.cookies.items())}
        if body is not None:
            headers.update({"Content-Type": "application/json", "X-CSRFToken": self.cookies["endoora_csrftoken"]})
        if audio:
            headers["Range"] = "bytes=0-2047"
        connection = HTTPSConnection("127.0.0.1", self.port, context=self.context, timeout=30)
        try:
            connection.request("POST" if body is not None else "GET", path,
                               None if body is None else json.dumps(body), headers)
            response = connection.getresponse()
            raw = response.read()
            require(response.status in expected, f"seat {self.number} HTTP {response.status}")
            if capture:
                for key, value in response.getheaders():
                    if key.lower() == "set-cookie":
                        for name, cookie in SimpleCookie(value).items():
                            self.cookies[name] = cookie.value
            if audio:
                require(response.getheader("Content-Type", "").startswith("audio/") and len(raw) == 2048
                        and (raw.startswith(b"ID3") or raw[0] == 255 and raw[1] & 224 == 224), "Invalid audio")
                return
            return json.loads(raw)
        finally:
            connection.close()

    def register(self):
        self.request(API + "auth/csrf/", capture=True)
        record = self.request(API + "auth/register/", {
            "role": "learner", "email": self.email, "password": secrets.token_urlsafe(27),
            "preferred_locale": self.locale, "accept_terms": True, "accept_privacy": True,
            "invitation_code": self.code,
        }, (201,), capture=True)
        require(record["email"] == self.email and record["preferred_locale"] == self.locale, "Wrong account")
        return self.cookies["endoora_sessionid"]


def wave(name, jobs):
    # All worker threads line up before any request starts. Report actual overlapping intervals.
    barrier = Barrier(len(jobs), timeout=30)

    def perform(job):
        action, learner = job
        barrier.wait()
        start = monotonic()
        result = action(learner)
        return start, monotonic(), result

    with ThreadPoolExecutor(max_workers=len(jobs)) as pool:
        futures = [pool.submit(perform, job) for job in jobs]
        rows = [future.result() for future in futures]
    elapsed = sorted(1000 * (end - begin) for begin, end, _ in rows)
    overlap = max(sum(begin <= point < end for begin, end, _ in rows) for point, _, _ in rows)
    print(f"LOCAL {name} n={len(rows)} overlap={overlap} median={median(elapsed):.1f}ms "
          f"p95={elapsed[ceil(.95 * len(rows))-1]:.1f}ms max={max(elapsed):.1f}ms", flush=True)
    require(overlap > 1, "Requests did not overlap")
    return [result for _, _, result in rows]


def audit(run):
    counts = shell(run, """
import json
from accounts.models import User, PilotInvitation, ConsentRecord
from courses.models import LearnerLessonProgress
from gamification.models import XPTransaction
from support.models import SupportTicket
users = User.objects.filter(email__startswith="cohort-")
progress = LearnerLessonProgress.objects.filter(learner__in=users, is_completed=True)
points = XPTransaction.objects.filter(learner__in=users, source_event__startswith="lesson_completed_")
print(json.dumps(dict(users=users.count(), seats=PilotInvitation.objects.filter(redeemed_at__isnull=False).count(),
    consents=ConsentRecord.objects.filter(user__in=users, source="registration").count(),
    lessons=progress.count(), awards=points.count(), recipients=points.order_by().values("learner").distinct().count(),
    tickets=SupportTicket.objects.filter(user__in=users).count())))
""")
    print("DATABASE", json.dumps(counts, sort_keys=True), flush=True)
    require(counts == dict(users=SEATS, seats=SEATS, consents=2*SEATS, lessons=SEATS,
                           awards=SEATS, recipients=SEATS, tickets=SEATS), "Unreconciled learner records")


def traffic(run, phase, previous):
    """Report only classified totals. Require a continuous log across the restart."""
    output = run("logs", "--no-color", "--no-log-prefix", "nginx",
                 stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout
    events = [line for line in output.splitlines() if line.startswith(b"{")]
    require(events[:len(previous)] == previous, "Gateway event history changed")
    summary = summarize(events[len(previous):], datetime.min.replace(tzinfo=timezone.utc),
                        datetime.max.replace(tzinfo=timezone.utc))
    groups = summary["groups"]
    totals = {key: sum(row[key] for row in groups.values()) for key in ("requests", "4xx", "5xx", "429", "499")}
    print("GATEWAY", phase, json.dumps(totals, sort_keys=True), summary["result"], flush=True)
    require(summary["result"] != "HOLD", f"Review gateway errors or missing records during {phase}")
    denied = SEATS if phase == "resumed" else 0
    require(totals["4xx"] == groups.get("GET support", {}).get("4xx", 0) == denied
            and not totals["429"] and not totals["499"], f"Unexpected request failures during {phase}")
    if phase in ("class", "resumed"):
        saves = 2 * SEATS if phase == "class" else SEATS + 10 * (SEATS // 4)
        require(groups.get("POST lesson_save", {}).get("requests") == saves, "Incomplete save log")
    return events


def exercise(origin, run, restart, cert):
    events = traffic(run, "startup", [])
    fixture = seed(run)
    context = ssl.create_default_context(cafile=str(cert))
    learners = [Session(origin, context, i, code) for i, code in enumerate(fixture["codes"], 1)]
    lesson = API + f"courses/{SLUG}/lessons/{fixture['lesson']}/"

    def all_seats(name, action):
        return wave(name, [(action, learner) for learner in learners])

    def audio(learner):
        learner.request("/audio/skills/listening/a1-daily-001.mp3", expected=(206,), audio=True)

    def complete(learner):
        result = learner.request(lesson + "complete/", {"answers": [1 if learner.score else 0]})
        require(result["quiz_score"] == learner.score and result["progress_percent"] == 50,
                "Unexpected score or completion")
        return result["awarded_xp"]

    def ticket(learner):
        data = learner.request(TICKETS, {"category": "courses", "title": f"Practice {learner.number}",
                                         "description": "Did my practice lesson save?"}, (201,))
        return TICKETS + data["id"] + "/"

    def inspect_lesson(learner):
        data = learner.request(lesson)
        require(data["is_completed"] and data["quiz_score"] == learner.score, "Lost or mixed score")

    def inspect_dashboard(learner):
        data = learner.request(API + "dashboard/home/")
        require(data["active_course"]["progress_percent"] == 50 and data["xp"] == learner.before + 25,
                "Dashboard points or progress do not reconcile")

    # The shared address is limited to ten signups per minute.
    require(len(learners) == SEATS, "Wrong cohort size")
    sessions = []
    for group in (learners[:8], learners[8:]):
        if sessions:
            print("Waiting for the next registration window", flush=True)
            sleep(62)
        sessions.extend(wave("register+csrf", [(Session.register, learner) for learner in group]))
    require(len(set(sessions)) == SEATS, "Missing or shared learner session")
    for learner, data in zip(learners, all_seats("dashboard", lambda s: s.request(API + "dashboard/home/")), strict=True):
        learner.before = data["xp"]
    all_seats("audio", audio)
    awards = wave("lesson+retry", [(complete, learner) for learner in learners for _ in range(2)])
    for i in range(0, len(awards), 2):
        require(sorted(awards[i:i+2]) == [0, 25], "Duplicate or missing completion award")
    tickets = all_seats("support-create", ticket)
    require(len(set(tickets)) == SEATS, "Missing support receipt")
    print("PASS 16 separate sessions, paired saves, one award per learner and distinct tickets", flush=True)
    audit(run)
    events = traffic(run, "class", events)
    print("Restarting web and API while learner sessions remain open", flush=True)
    start = monotonic()
    restart()
    print(f"LOCAL restart-to-ready {monotonic()-start:.1f}s", flush=True)
    events = traffic(run, "restart", events)
    sleep(max(0, 62 - (monotonic()-start)))
    all_seats("reopen", inspect_lesson)
    all_seats("dashboard-after", inspect_dashboard)
    require(all_seats("repeat-save", complete) == [0] * SEATS, "Replayed completion awarded points")
    for learner, record in zip(learners, all_seats("support-own", lambda s: s.request(tickets[s.number-1])), strict=True):
        require(record["title"] == f"Practice {learner.number}", "Incorrect ticket owner")
    all_seats("support-denied", lambda s: s.request(tickets[s.number % SEATS], expected=(403, 404)))
    # Keep a mixed class active for another two minutes. Space API bursts so the
    # shared classroom address stays within the normal limits, without changing settings.
    def check_ticket(learner):
        result = learner.request(tickets[learner.number - 1])
        require(result["title"] == f"Practice {learner.number}", "Ticket mismatch during mixed activity")

    def retry(learner):
        require(complete(learner) == 0, "Retry awarded extra points")

    actions = [inspect_dashboard, inspect_lesson, check_ticket, retry]
    for step in range(1, 11):
        sleep(12)
        jobs = [(actions[(s.number + step) % len(actions)], s) for s in learners]
        wave(f"mixed-{step}", jobs + [(audio, s) for s in learners])
    audit(run)
    traffic(run, "resumed", events)
    print("PASS mixed traffic, 160 authenticated requests plus 160 audio ranges", flush=True)
    print("PASS restart retained scores, progress, sessions and tickets, denied other learners' tickets", flush=True)


def main():
    with private_release_stack(__doc__, pilot_rehearsal=True, pilot_seats=SEATS, with_certificate=True) as stack:
        exercise(*stack)


if __name__ == "__main__":
    main()
