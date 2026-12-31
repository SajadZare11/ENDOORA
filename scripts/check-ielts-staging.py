"""Disposable PostgreSQL/Redis rehearsal. All release states are test fixtures."""
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
from contextlib import contextmanager
from http.client import HTTPConnection
import os
import socket
import subprocess
import sys
from time import sleep
from math import ceil
import json
import resource
from copy import deepcopy
from pathlib import Path
from time import monotonic

import django
django.setup()
from django.conf import settings
from django.core.cache import cache
from django.db import connection, connections
from django.middleware.csrf import get_token
from django.test import RequestFactory
from rest_framework.test import APIClient
from accounts.models import User
from seed_ielts import attach_transcripts, import_set
from ielts.models import IELTSTest
from ielts.task_guidance import reference
from ielts.services import (REQUIRED_QUALITY_CHECKLIST_KEYS, publish_test,
                            review_and_approve_test, submit_test_for_review)

if not (settings.TESTING and connection.vendor == "postgresql" and
        connection.settings_dict["NAME"] == "ielts_audit" and connection.settings_dict["HOST"] == "pg"
        and settings.ENDOORA_REDIS_URL == "redis://cache:6379/9"):
    raise SystemExit("Requires the disposable audit compose project")
settings.ALLOWED_HOSTS = ["testserver"]
cache.set("audit-probe", "ready", timeout=60)
assert "redis" in settings.CACHES["default"]["BACKEND"].lower()
if cache.get("audit-probe") != "ready":
    raise RuntimeError("Redis unavailable")
root = Path("/audit")
papers = json.loads((root / "sets.json").read_text())
attach_transcripts(papers, root / "full")
assert len(papers) == 50


def user(name):
    return User.objects.get_or_create(email=name + "@audit.invalid")[0]


author, reviewer = user("author"), user("reviewer")
reviewer.is_staff = reviewer.is_superuser = True
reviewer.save()
work = []
for i, paper in enumerate(papers):
    if not i and not IELTSTest.objects.exists():
        draft = deepcopy(paper)
        tracks = next(m["sections"] for m in draft["modules"] if m["skill"] == "listening")
        for track in tracks:
            del track["transcript"]
        assert import_set(draft, author)
        wrong = deepcopy(paper)
        next(m["sections"] for m in wrong["modules"] if m["skill"] == "listening")[0]["audio_url"] = "/wrong"
        assert not import_set(wrong, author)
        assert not IELTSTest.objects.get().sections.get(section_type="listening").audio_script
    import_set(paper, author)
    test = IELTSTest.objects.get(author=author, copyright_source__startswith=f"Endoora practice set {paper['id']} –")
    if test.status == "draft":
        submit_test_for_review(test, author)
        review_and_approve_test(test, reviewer, dict.fromkeys(REQUIRED_QUALITY_CHECKLIST_KEYS, True))
        publish_test(test, reviewer)
    work.append((paper, str(test.pk), user(f"learner{i}")))
print("50 four-skill fixtures ready", flush=True)

clients = int(os.getenv("IELTS_HTTP_CLIENTS", "0"))
durations = []
by_action = defaultdict(list)


@contextmanager
def server():
    if not clients:
        yield
        return
    process = subprocess.Popen([sys.executable, "-m", "gunicorn", "--bind", "127.0.0.1:8194",
        "--workers", "2", "--threads", "4", "--timeout", "150", "endoora_api.wsgi:application"],
        env=dict(os.environ, HOME="/tmp"))
    try:
        for _ in range(300):
            if process.poll() is not None:
                raise RuntimeError("Gunicorn stopped before accepting requests")
            try:
                with socket.create_connection(("127.0.0.1", 8194), timeout=1):
                    break
            except OSError:
                sleep(.2)
        else:
            raise RuntimeError("Gunicorn startup timeout")
        yield
    finally:
        process.terminate()
        process.wait(timeout=45)


class LocalHTTP:
    """Use real session and CSRF checks. Only the login step uses a test fixture."""
    def __init__(self, learner):
        client = APIClient()
        client.force_login(learner)
        session = client.cookies[settings.SESSION_COOKIE_NAME].value
        request = RequestFactory().get("/")
        token = get_token(request)
        self.headers = {
            "Cookie": f"{settings.SESSION_COOKIE_NAME}={session}; {settings.CSRF_COOKIE_NAME}={request.META['CSRF_COOKIE']}",
            "X-CSRFToken": token, "Content-Type": "application/json",
        }

    def request(self, method, path, payload=None):
        start = monotonic()
        conn = HTTPConnection("127.0.0.1", 8194, timeout=150)
        try:
            conn.request(method, path, json.dumps(payload) if payload is not None else None, self.headers)
            response = conn.getresponse()
            body = response.read()
            duration = monotonic()-start
            durations.append(duration)
            if path == "/api/ielts/mocks/":
                action = "catalog" if method=="GET" else "start"
            elif method=="GET":
                action = "resume" if response.status==200 else "other-account"
            else:
                action = "stale" if response.status==409 else payload["action"]
            by_action[action].append(duration)
            assert response.status in (200,403,404,409), (method,path,response.status)
            self.status_code = response.status
            self.data = json.loads(body) if response.status==200 else {}
            return self
        finally:
            conn.close()

    def get(self, path):
        return self.request("GET",path)

    def post(self, path, payload, **kwargs):
        return self.request("POST",path,payload)

    def json(self):
        return self.data


def client_for(learner):
    if clients:
        return LocalHTTP(learner)
    api = APIClient()
    api.force_authenticate(learner)
    return api


def run(job):
    paper, pk, learner = job
    started = monotonic()
    api = client_for(learner)

    def post(url, payload, expected=200):
        response = api.post(url, payload, format="json")
        assert response.status_code == expected, (paper["id"], response.status_code, str(response.data)[:100])
        return response.json()

    try:
        base = "/api/ielts/mocks/"
        data = post(base, {"test": pk})
        path = base + data["id"] + "/"
        outsider = client_for(reviewer)
        assert outsider.get(path).status_code in (403, 404)
        cache.set("audit:" + path, str(learner.pk), timeout=300)
        for module in paper["modules"]:
            section = data["current"]
            skill = module["skill"]
            assert section["skill"] == skill and "audio_script" not in section
            if skill == "writing":
                assert reference(section["tasks"][0]["text"])
            answers = {}
            for task, source in zip(section["tasks"], module["sections"], strict=True):
                assert task["pages"] == source["paper_pages"]
                if skill == "listening":
                    assert task["audio"] == source["audio_url"]
                if skill in ("listening", "reading"):
                    for q, key in zip(task["questions"], source["questions"], strict=True):
                        assert "correct_answers" not in q and q["number"] == key["question_number"]
                        answers[q["id"]] = key["accepted_answers"][0]
                else:
                    answers[task["id"]] = f"Fixture response {skill} {task['part']}"
            save = dict(action="save", revision=data["revision"], answers=answers)
            revision = post(path, save)["revision"]
            post(path, save, 409)
            # Resume with a new API client and a fresh PostgreSQL connection.
            connections.close_all()
            api = client_for(learner)
            reloaded = api.get(path).json()
            assert reloaded["answers"] == answers and reloaded["deadline"] == data["deadline"]
            data = post(path, dict(action="advance", revision=revision, answers=answers))
        assert data["finished"] and len(data["sections"]) == 4
        assert cache.get("audit:" + path) == str(learner.pk)
        for skill in ("listening", "reading"):
            result = data["scores"][skill]
            assert (result["correct"], result["band"]) == (40, 9), (paper["id"], skill, result)
        assert len(data["answers"]["writing"]) == 2 and len(data["answers"]["speaking"]) == 3
        result = api.get(base).json()
        assert len(result["tests"]) == 50
        saved = next(row for row in result["history"] if row["id"] == data["id"])
        assert saved["scores"] == data["scores"] and not saved["reviewed"] and not saved["complete"]
        assert "answers" not in saved and "feedback" not in saved
        return round(monotonic() - started, 2)
    finally:
        connections.close_all()


def warm_catalog(job):
    try:
        result = client_for(job[2]).get("/api/ielts/mocks/").json()
        assert len(result["tests"])==50 and result["history"]==[]
    finally:
        connections.close_all()


with server(), ThreadPoolExecutor(max_workers=clients or 4) as pool:
    if clients and os.getenv("IELTS_HTTP_WARM") == "1":
        before = monotonic()
        list(pool.map(warm_catalog, work[:clients]))
        print("Initial authenticated catalog reads",len(durations),"elapsed",round(monotonic()-before,3),
              "slowest",round(max(durations),3),flush=True)
        durations.clear()
        by_action.clear()
    times = sorted(pool.map(run, work))
if clients:
    durations.sort()
    assert len(durations)==50*19
    print("Gunicorn clients, requests, seconds p50/p95/max", clients, len(durations),
          *(round(durations[ceil(p*len(durations))-1],3) for p in (.5,.95,1)))
    first_wave = by_action["start"][:clients]
    for name, samples in sorted(by_action.items()):
        samples.sort()
        print(name,len(samples),"seconds p50/p95/max",
              *(round(samples[ceil(p*len(samples))-1],3) for p in (.5,.95,1)))
    print("First completed starts max seconds",round(max(first_wave),3))
print("50 completed, 200 save/resume and conflict checks, 100 objective scores. Seconds p50/p95/max",
      times[24], times[47], times[-1])
print("Peak harness process RSS MiB", round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024, 1))

# Prove a hit avoids reading question content and a bulk change invalidates it.
from django.test.utils import CaptureQueriesContext
from ielts.models import IELTSQuestion
from ielts.mock_service import mock_catalog
assert len(mock_catalog()) == 50
with CaptureQueriesContext(connection) as captured:
    assert len(mock_catalog()) == 50
assert len(captured) == 1, len(captured)
item = IELTSQuestion.objects.first()
IELTSQuestion.objects.filter(pk=item.pk).update(correct_answers=[])
assert len(mock_catalog()) == 49
IELTSQuestion.objects.filter(pk=item.pk).update(correct_answers=item.correct_answers)
assert len(mock_catalog()) == 50
print("Catalog single version query, invalid answer withdrawal and restoration passed")
