"""Disposable PostgreSQL/Redis rehearsal. All release states are test fixtures."""
from concurrent.futures import ThreadPoolExecutor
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


def run(job):
    paper, pk, learner = job
    started = monotonic()
    api = APIClient()
    api.force_authenticate(learner)

    def post(url, payload, expected=200):
        response = api.post(url, payload, format="json")
        assert response.status_code == expected, (paper["id"], response.status_code, str(response.data)[:100])
        return response.json()

    try:
        base = "/api/ielts/mocks/"
        data = post(base, {"test": pk})
        path = base + data["id"] + "/"
        outsider = APIClient()
        outsider.force_authenticate(reviewer)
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
            api = APIClient()
            api.force_authenticate(learner)
            reloaded = api.get(path).json()
            assert reloaded["answers"] == answers and reloaded["deadline"] == data["deadline"]
            data = post(path, dict(action="advance", revision=revision, answers=answers))
        assert data["finished"] and len(data["sections"]) == 4
        assert cache.get("audit:" + path) == str(learner.pk)
        for skill in ("listening", "reading"):
            result = data["scores"][skill]
            assert (result["correct"], result["band"]) == (40, 9), (paper["id"], skill, result)
        assert len(data["answers"]["writing"]) == 2 and len(data["answers"]["speaking"]) == 3
        return round(monotonic() - started, 2)
    finally:
        connections.close_all()


with ThreadPoolExecutor(max_workers=4) as pool:
    times = sorted(pool.map(run, work))
print("50 completed, 200 save/resume and conflict checks, 100 objective scores. Seconds p50/p95/max",
      times[24], times[47], times[-1])
print("Peak API process RSS MiB", round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024, 1))
