"""Small fixed local workload for a two-seat invitation cohort. Never accepts a target URL."""
import secrets
from statistics import median
import subprocess

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, logout, register
from private_exam import prepare, publish
from private_release_stack import private_release_stack


def enroll(browser, origin, run, password):
    issue = """
from accounts.pilot import issue_invitation
for n, lang in enumerate(("en", "fa"), 1):
    print(issue_invitation("learner-" + lang + "@example.invalid", "learner", n, 1))
"""
    result = run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", issue,
                 text=True, stdout=subprocess.PIPE)
    pages = []
    for lang, code in zip(("en", "fa"), result.stdout.strip().splitlines()[-2:], strict=True):
        assert len(code) == 32
        page = fresh(browser).new_page()
        register(page, origin, lang, password, invitation=code)
        pages.append(page)
    print("PASS two independent invited learners, English and Persian")
    return pages


def pause(run, enabled):
    run("exec", "-T", "api", "python", "manage.py", "set_maintenance_mode",
        "on" if enabled else "off", "--reason", "local-exam-rehearsal")


def open_exam(page, origin, exam, *, paused=False):
    page.goto(origin + "/exam/" + exam["access_code"])
    lobby = "/backend/api/online-exams/"
    assert not page.request.get(origin + lobby + "by-code/" + exam["access_code"] + "/").json()["questions"]
    token = page.request.get(origin + "/backend/api/auth/csrf/").json()["csrf_token"]
    submissions = origin + lobby + exam["id"] + "/submissions/"
    if paused:
        start = page.get_by_role("button", name="ورود به آزمون و شروع زمان")
        expect(start).to_be_visible()
        with page.expect_response(lambda response: response.url == submissions and response.request.method == "POST") as sent:
            start.click()
        result = sent.value
        assert result.status == 503 and result.json()["code"] == "maintenance", result.status
        expect(page.get_by_role("alert").filter(has_text="به دلیل تعمیرات")).to_be_visible()
        expect(start).to_be_enabled()
        expect(page.locator('a[href="/maintenance"]').first).to_be_visible()
        return
    result = page.request.post(submissions, data={"access_code": exam["access_code"], "resume": True},
                               headers={"Origin": origin, "X-CSRFToken": token})
    assert result.ok, result.status
    attempt = result.json()
    assert attempt["time_limit_expires_at"]
    payload = page.request.get(origin + lobby + "by-code/" + exam["access_code"] + "/").json()
    writing = [q for q in payload["questions"] if q["question_type"] == "long_writing"]
    assert len(writing) == 1, [q["question_type"] for q in payload["questions"]]
    question = writing[0]
    return {"receipt": submissions + attempt["id"] + "/", "question": question["id"], "token": token,
            "deadline": attempt["time_limit_expires_at"]}


def check_web(page, origin, checks, current):
    if not checks:
        return
    assert page.url.startswith(origin + "/")
    for side, expected in checks.items():
        # Use the already-open learner tab and bypass its browser cache.
        for name, digest in expected.items():
            result = page.evaluate("""async path => {
                const res = await fetch('/_next/static/' + path, {cache: 'no-store', redirect: 'error'});
                const sha = await crypto.subtle.digest('SHA-256', await res.arrayBuffer());
                return {status: res.status, type: res.headers.get('content-type'),
                    retained: res.headers.get('x-endoora-asset'), cache: res.headers.get('cache-control'),
                    hash: Array.from(new Uint8Array(sha), n => n.toString(16).padStart(2, '0')).join('')};
            }""", name)
            assert result["status"] == 200 and result["hash"] == digest, (side, name, result)
            assert ("javascript" if name.endswith(".js") else "text/css") in result["type"]
            assert "immutable" in result["cache"]
            assert result["retained"] == (None if side == current else "retained"), (side, name, result)
    for name in ("absent-local-test.js", "absent-local-test.js.map"):
        response = page.request.get(origin + "/_next/static/chunks/" + name)
        assert response.status == 404 and "immutable" not in response.headers.get("cache-control", "")
    fresh_tab = page.context.new_page()
    try:
        fresh_tab.goto(origin + "/maintenance")
        expect(fresh_tab.get_by_role("heading", name="Endoora is undergoing maintenance")).to_be_visible()
    finally:
        fresh_tab.close()
    print(f"PASS {current} web loaded in a fresh tab and served both builds to an open learner tab")


def check_rollback(rollback, pages, attempts, stamps, origin):
    with rollback() as checks:
        if checks is None:
            return
        check_web(pages[0], origin, checks, "previous")
        assert pages[0].request.get(origin + "/api/public/maintenance").json()["isEnabled"] is True
        assert stamps == verify(pages, attempts, 5, final=True)
        tickets = origin + "/backend/api/support/tickets/"
        case = pages[0].request.post(tickets, data={
            "category": "courses", "title": "Recovery check", "description": "Is my final answer saved?",
        }, headers={"Origin": origin, "X-CSRFToken": attempts[0]["token"]})
        assert case.status == 201, case.status
        ticket = tickets + case.json()["id"] + "/"
        print("PASS rollback stack read both submissions and saved a support case")
    check_web(pages[0], origin, checks, "candidate")
    assert stamps == verify(pages, attempts, 5, final=True)
    assert pages[0].request.get(origin + "/api/public/maintenance").json()["isEnabled"] is True
    assert pages[0].request.get(ticket).json()["title"] == "Recovery check"
    assert pages[1].request.get(ticket).status in (403, 404)
    print("PASS candidate stack retained the support case, ownership and both original receipts")


def batch(pages, attempts, step):
    # Schedule both browsers before awaiting either. Each has its own CSRF and session cookies.
    for index, (page, attempt) in enumerate(zip(pages, attempts, strict=True)):
        page.evaluate("""({receipt, question, token, step, index}) => {
          if (location.hostname !== "127.0.0.1" || new URL(receipt).origin !== location.origin)
            throw Error("Local rehearsal only");
          const request = async (kind, url, data) => {
            const start = performance.now();
            const response = await fetch(url, {cache: "no-store", redirect: "error",
              ...(data ? {method: "POST", headers: {"Content-Type": "application/json", "X-CSRFToken": token},
                           body: JSON.stringify(data)} : {})});
            const bytes = await response.arrayBuffer();
            if (!response.ok || !bytes.byteLength) throw Error(kind + " HTTP " + response.status);
            return [kind, performance.now() - start];
          };
          window.batchResult = Promise.all([
            step === "submit" ? request("submit", receipt + "submit/", {}) :
              request("autosave", receipt + "answers/", {exam_question_id: question,
                student_response: {text: "Learner " + index + " revision " + step}}),
            request("support", "/backend/api/support/tickets/"),
            request("audio", "/audio/skills/listening/a1-daily-001.mp3")
          ]).catch(error => ({failure: error.message}));
        }""", {**attempt, "step": step, "index": index})
    for page in pages:
        result = page.evaluate("window.batchResult")
        assert isinstance(result, list), result
        yield from result


def verify(pages, attempts, revision, *, final=False):
    stamps = []
    for n, page in enumerate(pages):
        saved = page.request.get(attempts[n]["receipt"]).json()
        assert len(saved["answers"]) == 1
        assert saved["answers"][0]["student_response"]["text"] == f"Learner {n} revision {revision}"
        assert bool(saved.get("submitted_at")) == final
        stamps.append(saved.get("submitted_at"))
        assert page.request.get(attempts[1-n]["receipt"]).status in (403, 404)
    return stamps


def check_shared_culture(page, origin, password):
    """Reuse one browser profile across two real invited sessions and a sign-out."""
    route = origin + "/skills/culture/a2-capstone"
    notes = page.locator("#capstone-notes")
    saved = page.get_by_role("button", name="✓ اجرا شد")
    first = "Shared PC rehearsal, first notebook"
    second = "Shared PC rehearsal, second notebook"

    def open_notes(expected, completed):
        page.goto(route)
        expect(notes).to_be_visible()
        expect(page.locator("div[inert] #capstone-notes")).to_have_count(0)
        expect(notes).to_be_editable()
        expect(notes).to_have_value(expected)
        expect(saved).to_have_count(completed)

    def sign_in(locale):
        token = page.request.get(origin + "/backend/api/auth/csrf/").json()["csrf_token"]
        email = f"learner-{locale}@example.invalid"
        response = page.request.post(origin + "/backend/api/auth/login/",
            headers={"Origin": origin, "X-CSRFToken": token}, data={"email": email, "password": password})
        assert response.ok, response.status
        assert page.request.get(origin + "/backend/api/auth/me/").json()["email"] == email

    open_notes("", 0)
    notes.fill(first)
    page.get_by_role("button", name="ثبت انجام سناریو").first.click()
    open_notes(first, 1)
    logout(page)
    open_notes("", 0)
    notes.fill("temporary guest")
    open_notes("temporary guest", 0)
    sign_in("fa")
    open_notes("", 0)
    notes.fill(second)
    open_notes(second, 0)
    logout(page)
    open_notes("", 0)
    sign_in("en")
    open_notes(first, 1)
    print("PASS one browser kept two learners' culture notebooks and guest work separate")


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions for the learner and rollback checks")
    expect.set_options(timeout=20000)
    with private_release_stack(__doc__, pilot_rehearsal=True, rollback_rehearsal=True) as (origin, run, restart, rollback), \
            sync_playwright() as pw, pw.chromium.launch(args=[
                "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
            ]) as browser:
        password = secrets.token_urlsafe(27)
        pages = enroll(browser, origin, run, password)
        prepare(run, password)
        teacher = fresh(browser).new_page()
        teacher.on("dialog", lambda dialog: dialog.accept())
        exam = publish(teacher, origin, password)
        pause(run, True)
        open_exam(pages[0], origin, exam, paused=True)
        pages[1].goto(origin + "/placement/demo?start=1")
        expect(pages[1].get_by_role("alert").filter(has_text="به دلیل تعمیرات")).to_be_visible()
        print("PASS exam lobby and placement explain maintenance without spending an attempt")
        pause(run, False)
        attempts = [open_exam(p, origin, exam) for p in pages]
        pause(run, True)
        print("PASS paused a new exam, then admitted both learners after reopening")
        timings = {}
        for step in range(6):
            for name, elapsed in batch(pages, attempts, step):
                timings.setdefault(name, []).append(elapsed)
            if step == 2:
                verify(pages, attempts, step)
                restart()
                assert pages[0].request.get(origin + "/api/public/maintenance").json()["isEnabled"] is True
                for page, attempt in zip(pages, attempts, strict=True):
                    resumed = page.request.post(attempt["receipt"].rsplit("/", 2)[0] + "/",
                        data={"access_code": exam["access_code"], "resume": True},
                        headers={"Origin": origin, "X-CSRFToken": attempt["token"]})
                    assert resumed.ok, resumed.status
                    assert attempt["receipt"].endswith("/" + resumed.json()["id"] + "/")
                    assert resumed.json()["time_limit_expires_at"] == attempt["deadline"]
                verify(pages, attempts, step)
                print("PASS in-progress answers survived restart with both sessions isolated")
        for name, elapsed in batch(pages, attempts, "submit"):
            timings.setdefault(name, []).append(elapsed)
        stamps = verify(pages, attempts, 5, final=True)
        list(batch(pages, attempts, "submit"))
        assert stamps == verify(pages, attempts, 5, final=True)
        print("PASS concurrent saves, audio, support reads and final submission retries with unchanged receipts")
        check_rollback(rollback, pages, attempts, stamps, origin)
        pause(run, False)
        check_shared_culture(pages[0], origin, password)
        for name, times in timings.items():
            print(f"LOCAL {name} n={len(times)} p50={median(times):.1f}ms max={max(times):.1f}ms")


if __name__ == "__main__":
    main()
