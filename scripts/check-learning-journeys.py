"""Run bilingual learner and teacher journeys in a disposable local release stack."""
import json
import re
import secrets
from pathlib import Path
from time import sleep
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from private_classroom import TEACHER, fresh, login, logout, register, seed_class, submit_and_wait
from private_release_stack import private_release_stack

FEEDBACK = "Your comparison is clear. Add an example in the second paragraph."


def check_recordings(browser, origin):
    bank = Path(__file__).resolve().parents[1] / "data/placement/core-items.json"
    items = json.loads(bank.read_text(encoding="utf-8-sig"))
    urls = {item["audio_url"] for item in items if item.get("audio_url")}
    assert urls, "The placement bank has no listening recordings"
    context = fresh(browser)
    try:
        for url in sorted(urls):
            assert url.startswith("/audio/placement/"), url
            response = context.request.get(origin + url, headers={"Range": "bytes=0-43"}, max_redirects=0)
            header = response.body()[:44]
            assert response.ok and header[:4] == b"RIFF" and header[8:12] == b"WAVE", (url, response.status)
            response.dispose()
    finally:
        context.close()
    print(f"PASS all {len(urls)} placement recordings served over HTTPS", flush=True)


def placement(page, origin, locale):
    def failed_request(response):
        path = urlsplit(response.url).path
        if response.status >= 400 and path.startswith("/backend/api/"):
            print(f"Placement {locale}: {response.status} {path} retry-after={response.headers.get('retry-after')}", flush=True)

    page.on("response", failed_request)
    page.goto(origin + "/placement/report")
    expect(page.locator('a[href="/placement/demo"]').last).to_be_visible()
    page.goto(origin + "/placement/demo?start=1")
    expect(page.locator("html")).to_have_attribute("lang", locale)
    choice = page.locator('button[aria-pressed][dir="ltr"]').first
    next_button = page.get_by_role("button", name=re.compile("Next question|سوال بعدی"))
    finish = page.get_by_role("button", name=re.compile("Submit and Generate|ثبت نهایی و صدور"))
    selected = 0
    listening_checked = False
    recording_checked = False
    card = page.locator("[data-question-id]")
    while selected < 65:
        page.wait_for_selector('button[aria-pressed][dir="ltr"], button[aria-expanded][class*="fallback"], textarea', state="attached")
        current = card.get_attribute("data-question-id")
        if choice.is_visible():
            if page.locator("audio").count() and not listening_checked:
                source = page.locator("audio").first.evaluate("audio => audio.currentSrc || audio.src")
                if source:
                    audio = page.context.request.get(source, headers={"Range":"bytes=0-31"})
                    assert audio.ok and audio.body()[:4] == b"RIFF", (audio.status, source)
                    listening_checked = True
            if selected == 0:
                pattern = "**/answers/"
                page.route(pattern, lambda route: route.abort(), times=1)
                choice.click()
                retry = page.get_by_role("button", name=re.compile("Retry saving answer|تلاش دوباره برای ذخیره"))
                expect(retry).to_be_visible()
                submit_and_wait(page, retry, "/answers/")
                # Exercise a bounded automatic resume, including hosts that do not hit a real rate limit.
                if locale == "fa":
                    page.route("**/placement/questions/", lambda route: route.fulfill(
                        status=429, headers={"Retry-After": "1"}, json={"detail": "Test backoff"}), times=1)
                page.reload()
                if locale == "fa":
                    expect(page.get_by_text("درخواست‌ها زیاد است.", exact=False)).to_be_visible(timeout=15000)
                expect(choice).to_have_attribute("aria-pressed", "true", timeout=80000)
                assert card.get_attribute("data-question-id") == current
                print(f"PASS {locale} restored the same saved placement answer after reload", flush=True)
            else:
                submit_and_wait(page, choice, "/answers/")
        elif page.locator("textarea").count() and not page.locator("button[aria-expanded]").filter(has_text=re.compile("response|متنی")).count():
            editor = page.locator("textarea").last
            editor.fill("I learn best by writing a short passage each day and comparing it with a revised answer the following morning.")
            expect(finish if finish.is_visible() else next_button).to_be_disabled()
            submit_and_wait(page, page.get_by_role("button", name=re.compile("Confirm & save writing|تایید و ثبت پیش")), "/answers/")
        else:
            if locale == "en" and not recording_checked:
                page.get_by_role("button", name="Start recording", exact=True).click()
                stop = page.get_by_role("button", name="Stop recording", exact=True)
                expect(stop).to_be_visible(timeout=15000)
                page.wait_for_timeout(1200)
                stop.click()
                expect(page.locator('audio[src^="blob:"]')).to_be_visible()
                recording_checked = True
            else:
                page.get_by_role("button", name=re.compile("mic is unavailable|صورت عدم دسترسی به میکروفون")).click()
            page.locator("textarea").last.fill("My favorite part of studying English is speaking with a friend about our plans.")
            submit_and_wait(page, page.get_by_role("button", name=re.compile("Save spoken response text|ذخیره متن پاسخ گفتاری")), "/answers/")
        selected += 1
        if finish.is_visible():
            receipt = submit_and_wait(page, finish, "/submit/")
            break
        try:
            if selected == 15:
                page.evaluate("""() => {
                    const original = window.fetch;
                    const gate = new Promise(resolve => { window.releaseSection = resolve; });
                    window.fetch = async (...args) => {
                        if (String(args[0]).endsWith("/advance/")) {
                            window.fetch = original;
                            await gate;
                        }
                        return original.apply(window, args);
                    };
                }""")
            next_button.click(timeout=6500)
            if selected == 15:
                expect(next_button).to_be_disabled()
                expect(choice).to_be_disabled()
                page.evaluate("window.releaseSection()")
            expect(card).not_to_have_attribute("data-question-id", current, timeout=15000)
        except Exception:
            print(f"Navigation stopped at {current} in {locale}: {page.locator('main').first.inner_text()[:2400]}", flush=True)
            raise
        sleep(3)  # Each answer uses a CSRF request and an authenticated write.
    else:
        raise AssertionError("Placement did not finish")
    report_link = page.locator('a[href^="/placement/report?session="]').first
    with page.expect_response(lambda r: r.url.endswith("/summary/")) as loaded:
        report_link.click()
    summary = loaded.value.json()
    assert summary["is_submitted"] and summary["total_answered"] == selected, (selected, summary["total_answered"])
    totals = {name: section["answered"] for name, section in summary["sections"].items()}
    assert totals == {"grammar": 15, "vocabulary": 15, "reading": 5, "listening": 5, "speaking": 5, "writing": 5}, totals
    assert listening_checked, "Listening audio was not verified"
    assert recording_checked or locale == "fa", "Recording playback was not verified"
    expect(page.locator("html")).to_have_attribute("lang", locale)
    with page.expect_response(lambda r: urlsplit(r.url).path.endswith("/learner-twin/path/")) as recommended:
        page.locator('main a[href="/path"]').first.click()
    path = recommended.value.json()
    assert path["placement_completed"] and path["next_best_step_href"]
    page.get_by_role("button", name=re.compile("Curriculum & Classes|کتاب آموزشی")).click()
    activity = page.get_by_role("link", name=re.compile("Start Recommended Action|شروع اقدام پیشنهادی"))
    expect(activity).to_have_attribute("href", path["next_best_step_href"])
    activity.click()
    page.wait_for_url(origin + path["next_best_step_href"])
    assert page.context.request.get(page.url, max_redirects=0).ok, path["next_best_step_href"]
    print(f"PASS {locale}: {selected} confirmed answers, six sections, listening file, retry, report and recommended activity", flush=True)
    return receipt["id"]


def classroom(browser, learner, origin, fixture, password):
    assignment = fixture["assignment"]
    booking = "/bookings/" + fixture["booking"]
    flags = learner.request.get(origin + "/backend/api/marketplace/wallet/").json()
    assert flags["booking_sales_open"] is False and flags["wallet_topups_open"] is False
    learner.goto(origin + "/account?tab=wallet")
    expect(learner.get_by_text("شارژ کیف پول فعلاً فعال نیست.")).to_be_visible(timeout=15000)
    expect(learner.get_by_label("مبلغ شارژ به تومان")).to_have_count(0)
    for query in ("wallet_topup&amount=50000", "booking_session&order_id=" + fixture["booking"]):
        learner.goto(origin + "/checkout?order_type=" + query)
        expect(learner.get_by_role("status").filter(has_text="فعلاً فعال نیست")).to_be_visible(timeout=15000)
        expect(learner.get_by_role("button", name="انتقال به درگاه امن پرداخت")).to_be_disabled()
    print("PASS production defaults close booking sales and wallet top-ups", flush=True)
    learner.goto(origin + "/bookings")
    expect(learner.locator(f'a[href="{booking}"]')).to_be_visible()
    learner.goto(origin + "/assignments")
    with learner.expect_response(lambda response: response.url.endswith(f"/assignments/{assignment}/start/")) as started:
        learner.locator(f'a[href="/assignments/{assignment}"]').click()
    response = started.value
    assert response.ok, (response.status, response.text()[:1000])
    print("Classroom question types:", [q["question_type"] for q in response.json()["questions"]], flush=True)
    learner.locator('input[type="text"][placeholder]').last.fill("shorter")
    learner.once("dialog", lambda dialog: dialog.accept())
    submitted = submit_and_wait(learner, learner.get_by_role("button", name=re.compile("ارسال نهایی|ثبت نهایی")), "/submit/")
    attempt = submitted["id"]
    teacher = fresh(browser).new_page()
    login(teacher, origin, TEACHER, password, "/bookings", "fa")
    expect(teacher.locator(f'a[href="{booking}"]')).to_be_visible()
    teacher.goto(origin + "/teacher/assignments/" + assignment)
    teacher.get_by_role("row").last.get_by_role("button").click()
    teacher.locator('#gradeScoreInput').fill("8")
    teacher.locator('#gradeFeedbackInput').fill(FEEDBACK)
    submit_and_wait(teacher, teacher.get_by_role("button", name=re.compile("ثبت نمره و بازخورد")), "/grade/")
    learner.goto(origin + "/assignments")
    learner.get_by_role("button", name=re.compile("تکمیل شده و نمرات")).click()
    learner.locator(f'a[href="/assignments/{assignment}/results/{attempt}"]').click()
    expect(learner.get_by_text(FEEDBACK, exact=True)).to_be_visible()
    learner.reload()
    expect(learner.get_by_text(FEEDBACK, exact=True)).to_be_visible()
    teacher.context.close()
    print("PASS learner and teacher saw their booking; learner submitted, teacher graded, learner reopened feedback", flush=True)
    return attempt


def main():
    password = secrets.token_urlsafe(27)
    with private_release_stack(__doc__) as (origin, run, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
        "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
    ]) as browser:
        check_recordings(browser, origin)
        learners = {}
        for locale in ("en", "fa"):
            context = fresh(browser)
            page = context.new_page()
            register(page, origin, locale, password)
            learners[locale] = page
        fixture = seed_class(run, password)
        attempt = classroom(browser, learners["en"], origin, fixture, password)
        other = learners["fa"].context.request.get(origin + "/backend/api/teachers/attempts/" + attempt + "/")
        assert other.status == 404
        for locale, page in learners.items():
            email = f"learner-{locale}@example.invalid"
            receipt = placement(page, origin, locale)
            logout(page)
            page.context.close()
            page = fresh(browser).new_page()
            login(page, origin, email, password, "/placement/report", locale)
            expect(page.locator('main a[href="/path"]').first).to_be_visible()
            expect(page.locator("html")).to_have_attribute("lang", locale)
            summary = page.context.request.get(origin + "/backend/api/placement/sessions/latest-completed/").json()
            assert summary["session_id"] == receipt
            page.context.close()
        print("PASS fresh sign-ins recovered both placement reports; other learner cannot read private feedback", flush=True)


if __name__ == "__main__":
    main()
