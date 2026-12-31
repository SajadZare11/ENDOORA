"""Local smoke test against Next.js. Draft lookup simulates a signed-in learner with no draft."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("origin")
parser.add_argument("--limit", type=int, default=50)
parser.add_argument("--start", type=int, default=1, help="First exam number, starting at 1")
parser.add_argument("--standalone", action="store_true", help="Stub unrelated account and CMS calls when Django is offline")
args = parser.parse_args()
if urlparse(args.origin).hostname not in ("localhost", "127.0.0.1"):
    raise ValueError("This test submits answer keys to the local development server only.")
base = args.origin.rstrip("/") + "/ielts"
papers = json.loads((root / "apps/web/data/ielts/candidate.json").read_text(encoding="utf-8"))
keys = json.loads((root / "apps/api/ielts/skill_keys.json").read_text(encoding="utf-8"))


def check_grade(page, exam, skill):
    answers = {str(n): variants[0] for n, (_, variants) in enumerate(keys[exam][skill], 1)}
    for focus in [None, 31]:
        body = {"exam": exam, "skill": skill, "answers": answers}
        if focus:
            body.update(focus=focus, answers={str(focus): answers[str(focus)]})
        # Use Chromium's same-origin connection pool, as the exam room does.
        # Playwright's separate API client can reuse a socket left idle across room loads.
        assert page.url.startswith(base + "/exam/")
        response = page.evaluate("""async body => {
            const r = await fetch('/ielts/score', {method:'POST', cache:'no-store', redirect:'error',
                headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
                signal:AbortSignal.timeout(90000)});
            return {status:r.status, cache:r.headers.get('cache-control'), data:r.ok ? await r.json() : null};
        }""", body)
        assert response["status"] == 200 and "no-store" in (response["cache"] or ""), (
            exam, skill, focus, response["status"], response["cache"])
        result = response["data"]
        if focus:
            assert result["is_correct"] and result["question_number"] == focus
            assert "gradingResults" not in result
        else:
            assert result["summary"]["raw_score"] == 40 and result["summary"]["band_score"] == 9
            assert len(result["gradingResults"]) == 40
            for row in result["gradingResults"]:
                assert row["is_correct"] and row["explanation"]
                if skill == "listening":
                    assert ":" in row["transcript_timestamp"]
                else:
                    assert "undefined" not in str(row.get("passage_reference"))


def check_room(page, paper, mod):
    exam = paper["id"]
    skill = mod["skill"]
    objective = skill in ["reading", "listening"]
    path = "/exam/" + exam + "?skill=" + skill if objective else "/" + skill + "?examId=" + exam
    response = page.goto(base + path, wait_until="domcontentloaded", timeout=90000)
    assert response.ok, (path, response.status)
    first = mod["sections"][0]
    sheet = first["paper_pages"][0]
    page.wait_for_function("""url => {
        const image = document.querySelector('img[src="' + url + '"]');
        return image && image.naturalWidth > 200;
    }""", arg=sheet, timeout=45000)
    if objective:
        check_grade(page, exam, skill)
        assert page.locator('[id^="q-item-"]').count() == len(first["questions"])
        if skill == "listening":
            assert page.locator('audio').first.get_attribute("src") == first["audio_url"]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), path


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context(service_workers="block")
    errors = []
    context.on("request", lambda req: errors.append("Unexpected legacy prediction file: " + req.url)
            if urlparse(req.url).path.startswith("/twin/mocks/") else None)
    context.route("**/api/ielts/*/draft/**", lambda route: route.fulfill(status=404, json={"detail": "No draft"}))
    if args.standalone:
        for path in ("auth/me/", "dashboard/home/", "auth/register/"):
            context.route("**/api/" + path, lambda route: route.fulfill(status=401, json={"detail":"Guest"}))
        context.route("**/api/admin-ops/cms/public/", lambda route: route.fulfill(json={}))
    assert 1 <= args.start <= len(papers) and args.limit > 0
    for index, paper in enumerate(papers[args.start-1:args.start-1+args.limit], args.start-1):
        for mod in paper["modules"]:
            # A prior room's Next Fast Refresh can abort an unrelated navigation.
            # Reuse the learner session, with a fresh tab for each direct room link.
            page = context.new_page()
            page.on("pageerror", lambda exc: errors.append(str(exc)[:300]))
            page.set_viewport_size({"width": 390 if index % 2 else 1360, "height": 850})
            print(index + 1, paper["id"], mod["skill"], flush=True)
            check_room(page, paper, mod)
            page.close()
            assert not errors, errors
    print("All selected rooms and scoring checks passed.", flush=True)
    browser.close()

