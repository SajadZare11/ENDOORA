"""Exercise private cohort admission and real listening delivery on disposable local images."""
import hashlib
import json
import re
import secrets
import subprocess
from statistics import median
from time import perf_counter

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login
from private_course import complete, home
from private_release_stack import ROOT, private_release_stack


def check_audio(page, origin):
    folder = ROOT / "apps/web/public/audio/skills/listening"
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf8"))
    assert len(manifest) == 18
    page.goto(origin + "/skills/listening")
    lesson = "a1-daily-001"
    path = "/skills/listening/" + lesson
    expect(page.locator(f'a[href="{path}"]').first).to_be_attached()
    page.goto(origin + path)
    play = page.get_by_role("button", name="شروع پخش", exact=True)
    expect(play).to_be_visible()
    start = perf_counter()
    play.click()
    slider = page.get_by_role("slider", name="نوار زمان صوت")
    expect(slider).not_to_have_value("0")
    elapsed = (perf_counter() - start) * 1000
    page.get_by_role("button", name="توقف پخش", exact=True).click()
    assert page.evaluate("""() => performance.getEntriesByType("resource")
        .some(r => r.name.endsWith("/a1-daily-001.mp3"))""")
    print(f"LOCAL click to first positive player position {elapsed:.1f} ms")
    total = 0
    catalogue = (ROOT / "apps/web/lib/phonetics/arpabet-g2p.ts").read_text(encoding="utf8")
    references = set(re.findall(r"""['"](/audio/reference/[a-z0-9_]+[.]mp3)['"]""", catalogue))
    assert len(references) == 13
    tracks = [(item["primaryAudioUrl"], item["durationSeconds"]) for item in manifest.values()]
    tracks.extend((url, None) for url in sorted(references))
    for key, item in manifest.items():
        assert re.fullmatch(r"[abc][12]-[a-z]+-[0-9]{3}", key)
        url = item["primaryAudioUrl"]
        assert url == f"/audio/skills/listening/{key}.mp3"
    for url, expected_duration in tracks:
        body = (ROOT / "apps/web/public" / url.lstrip("/")).read_bytes()
        response = page.request.get(origin + url, max_redirects=0)
        assert response.status == 200 and "audio/mpeg" in response.headers["content-type"], (url, response.status)
        assert hashlib.sha256(response.body()).digest() == hashlib.sha256(body).digest(), url
        total += len(body)
        duration = page.evaluate("""async url => {
          const buffer = await (await fetch(url)).arrayBuffer();
          const context = new OfflineAudioContext(1, 1, 24000);
          return (await context.decodeAudioData(buffer)).duration;
        }""", url)
        assert duration > 0, url
        if expected_duration is not None:
            assert abs(duration - expected_duration) <= 1.5, (url, duration, expected_duration)
    sample = origin + manifest[lesson]["primaryAudioUrl"]
    partial = page.request.get(sample, headers={"Range": "bytes=0-1023"})
    assert partial.status == 206 and len(partial.body()) == 1024, partial.status
    for name in ("a1-01.mp3", "manifest.json"):
        assert page.request.get(origin + "/audio/skills/listening/" + name).status == 404, name
    print(f"PASS {len(manifest)} listening and {len(references)} pronunciation files, {total} bytes, decode, durations, range and exclusions")


def sample_local_reads(page):
    # Fixed loopback URLs, four parallel GETs per round. Never send writes or accept a remote target.
    assert re.fullmatch(r"https://127[.]0[.]0[.]1:[0-9]+/skills/listening/a1-daily-001", page.url)
    samples = page.evaluate("""async () => {
      const routes = ["/help", "/en/placement", "/skills/listening/a1-daily-001",
                      "/audio/skills/listening/a1-daily-001.mp3"];
      const results = Object.fromEntries(routes.map(route => [route, []]));
      for (let round = 0; round < 20; round++) {
        await Promise.all(routes.map(async route => {
          const start = performance.now();
          const response = await fetch(route, {cache: "no-store", redirect: "error"});
          const data = await response.arrayBuffer();
          if (response.status !== 200 || !data.byteLength) throw Error(route + " " + response.status);
          results[route].push(performance.now() - start);
        }));
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      return results;
    }""")
    for route, timings in samples.items():
        assert len(timings) == 20
        print(f"LOCAL {route} n=20 parallel=4 p50={median(timings):.1f}ms p95={sorted(timings)[18]:.1f}ms")


def check_registration(browser, origin, run):
    seed = """
from accounts.pilot import issue_invitation
print(issue_invitation("pilot@example.invalid", "learner", 1, 1))
"""
    result = run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", seed,
                 text=True, stdout=subprocess.PIPE)
    code = result.stdout.strip().splitlines()[-1]
    assert len(code) == 32
    page = fresh(browser).new_page()
    page.goto(origin + "/")
    expect(page.get_by_role("link", name="ثبت‌نام با دعوت‌نامه").first).to_be_visible()
    page.get_by_role("link", name="ثبت‌نام با دعوت‌نامه").first.click()
    expect(page.get_by_label("کد دعوت", exact=True)).to_be_visible()
    page.goto(origin + "/en")
    page.get_by_role("link", name="Join with invitation").first.click()
    expect(page.locator("#register-invitation")).to_be_visible()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    page.locator("#register-email").fill("pilot@example.invalid")
    page.locator("#register-password").fill(secrets.token_urlsafe(24))
    form = page.locator("form").filter(has=page.locator("#register-email"))
    for box in form.locator('input[type="checkbox"]').all():
        box.check()
    submit = form.locator('[type="submit"]')
    expect(submit).to_be_disabled()
    for value, status in (("x" * 32, 403), (code, 201)):
        page.locator("#register-invitation").fill(value)
        with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/auth/register/")) as reply:
            submit.click()
        assert reply.value.status == status, reply.value.status
        if status == 403:
            expect(form.get_by_role("alert")).to_contain_text("valid invitation")
    reply.value.finished()
    me = page.request.get(origin + "/backend/api/auth/me/").json()
    assert me["email"] == "pilot@example.invalid" and me["role"] == "learner"
    assert len(page.request.get(origin + "/backend/api/auth/consents/").json()) == 2
    status = run("exec", "-T", "api", "python", "manage.py", "pilot_seat", "status",
                 text=True, stdout=subprocess.PIPE)
    assert json.loads(status.stdout.strip().splitlines()[-1])["redeemed"] == 1
    print("PASS bilingual invitation entry, rejected wrong code, signed-in learner, consent and seat count")
    return page, me["id"]


def pilot_lesson(browser, learner, origin, run):
    # Only synthetic accounts in the isolated stack. No messages leave the local queue.
    password = secrets.token_urlsafe(24)
    run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
import sys
from accounts.models import User
from courses.services import CourseService
CourseService.seed_initial_courses()
User.objects.create_user("pilot-agent@example.invalid", sys.stdin.read(), role="support",
                         is_staff=True, preferred_locale="fa")
""", input=password, text=True)
    path = complete(learner, origin, "konkur-english-vision-mastery", "I am going to visit", 50, "en")
    before = home(learner, origin)
    title = "Pilot lesson save"
    reply = "پیشرفت این درس ثبت شده است."
    tickets = origin + "/backend/api/support/tickets/"
    token = learner.request.get(origin + "/backend/api/auth/csrf/").json()["csrf_token"]
    created = learner.request.post(tickets, data={
        "title": title, "category": "courses", "description": "Did my interrupted lesson save?",
    }, headers={"Origin": origin, "X-CSRFToken": token})
    assert created.status == 201, created.status
    ticket = tickets + created.json()["id"] + "/"
    operator = fresh(browser).new_page()
    login(operator, origin, "pilot-agent@example.invalid", password, "/operations/support", "fa")
    operator.get_by_role("button", name=title).click()
    operator.get_by_role("button", name="پذیرش درخواست", exact=True).click()
    expect(operator.get_by_text("درخواست به شما واگذار شد.", exact=True)).to_be_visible()
    operator.get_by_label("پاسخ برای کاربر", exact=True).fill(reply)
    operator.get_by_role("button", name="ارسال پاسخ به کاربر", exact=True).click()
    expect(operator.get_by_text(reply, exact=True)).to_be_visible()
    operator.get_by_text("پایان پیگیری", exact=True).click()
    operator.get_by_role("button", name="تأیید بستن درخواست", exact=True).click()
    expect(operator.get_by_text("درخواست بسته شد.", exact=True)).to_be_visible()
    operator.context.close()
    print("PASS invited learner saved a lesson and support claimed, replied and closed the case")
    return path, before["xp"], ticket, reply


def check_saved_records(learner, origin, receipt):
    path, xp, ticket, reply = receipt
    after = home(learner, origin)
    assert after["xp"] == xp and after["active_course"]["progress_percent"] == 50
    assert learner.request.get(origin + "/backend/api" + path + "/").json()["is_completed"]
    detail = learner.request.get(ticket).json()
    assert detail["status"] == "closed" and "assigned_to" not in detail
    assert reply in json.dumps(detail["messages"], ensure_ascii=False)
    print("PASS lesson completion, XP and learner-visible support resolution survived restart")


def check_practice(learner, origin):
    learner.goto(origin + "/leitner")
    def level_button(code):
        return learner.locator("button[aria-pressed]").filter(
            has=learner.get_by_text(code, exact=True)).first
    for code in ("A1", "A2", "B1", "B2", "C1", "C2"):
        button = level_button(code)
        expect(button).to_contain_text("0 از " + ("32" if code == "A1" else "10"))
        button.click()
        expect(button).to_have_attribute("aria-pressed", "true")
    learner.get_by_role("button", name=re.compile("شروع درس جدید")).first.click()
    learner.get_by_role("button", name=re.compile("نمایش کلمه")).click()
    expect(learner.get_by_text("فروکش کردن", exact=False).first).to_be_visible()
    learner.get_by_role("button", name=re.compile("یاد گرفتم")).click()
    learner.reload()
    expect(level_button("C2")).to_contain_text("1 از 10")
    expect(level_button("A1")).to_contain_text("0 از 32")
    print("PASS six starter levels, no invented progress and one C2 card saved locally after reload")


def check_mobile(browser, origin):
    page = fresh(browser).new_page()
    page.set_viewport_size({"width": 360, "height": 800})
    path = origin + "/auth/register?locale=en"
    page.route("**/auth/register/", lambda route: route.abort())
    page.goto(path)
    expect(page.get_by_text("Registration status is unavailable.", exact=False).first).to_be_visible()
    expect(page.locator("#register-email")).to_have_count(0)
    page.unroute("**/auth/register/")
    retry = page.get_by_role("button", name="Try again", exact=True)
    retry.focus()
    page.keyboard.press("Enter")
    field = page.locator("#register-invitation")
    expect(field).to_be_visible()
    for lang in ("en", "fa"):
        if lang == "fa":
            page.goto(origin + "/auth/register?locale=fa")
            expect(field).to_be_visible()
        expect(page.locator("html")).to_have_attribute("lang", lang)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), lang
        field.focus()
        page.keyboard.press("Tab")
        expect(page.locator("#register-email")).to_be_focused()
        metrics = page.evaluate("""() => {
          const files = performance.getEntriesByType("resource");
          return {scripts: files.filter(f => f.initiatorType === "script").reduce((n,f) => n + f.transferSize, 0),
                  models: files.filter(f => f.name.includes("/models/")).length};
        }""")
        assert metrics["models"] == 0
        print(f"LOCAL {lang} mobile signup script transfer {metrics['scripts']} bytes")
    page.context.close()
    print("PASS disconnected signup recovery, mobile reflow and keyboard order in both languages")


def main():
    expect.set_options(timeout=20000)
    with private_release_stack(__doc__, pilot_rehearsal=True) as (origin, run, restart), \
            sync_playwright() as pw, pw.chromium.launch(args=[
                "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
            ]) as browser:
        learner, account_id = check_registration(browser, origin, run)
        guest = fresh(browser).new_page()
        check_audio(guest, origin)
        sample_local_reads(guest)
        receipt = pilot_lesson(browser, learner, origin, run)
        restart()
        current = learner.request.get(origin + "/backend/api/auth/me/")
        assert current.ok and current.json()["id"] == account_id
        assert len(learner.request.get(origin + "/backend/api/auth/consents/").json()) == 2
        print("PASS the same session, account and consent records survived the API and web restart")
        check_saved_records(learner, origin, receipt)
        check_mobile(browser, origin)
        check_practice(learner, origin)


if __name__ == "__main__":
    main()
