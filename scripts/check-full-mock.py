"""Exercise a full mock, staff review and database restore on an isolated local release stack."""
import secrets
import subprocess
from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, register
from private_release_stack import private_release_stack


def progress(page, last=False):
    action = "پایان آزمون" if last else "بخش بعدی"
    button = page.get_by_role("button", name=action)
    button.click()
    dialog = page.get_by_role("dialog")
    expect(dialog).to_be_visible()
    page.keyboard.press("Escape")
    expect(button).to_be_focused()
    button.click()
    with page.expect_response(lambda r: r.request.method == "POST" and "/mocks/" in r.url
                              and r.request.post_data_json.get("action") == "advance") as response:
        dialog.get_by_role("button", name="تأیید و ادامه").click()
    assert response.value.ok, response.value.status


def restore(run):
    def db(*args):
        return run("exec", "-T", "postgres", *args, stdout=subprocess.PIPE).stdout

    db("createdb", "-U", "rehearsal", "restored")
    dump = db("pg_dump", "-U", "rehearsal", "-Fc", "form_rehearsal")
    run("exec", "-T", "postgres", "pg_restore", "--exit-on-error", "-U", "rehearsal",
        "-d", "restored", input=dump)
    query = ("SELECT id, revision, scores, feedback, md5(answers::text) FROM ielts_fullmock;"
             "SELECT part, md5(content) FROM ielts_speakingrecording ORDER BY part;")
    def records(name):
        return db("psql", "-U", "rehearsal", "-d", name, "-XAt", "-c", query)
    original = records("form_rehearsal")
    assert len(original.splitlines()) == 4 and original == records("restored")
    print("PASS PostgreSQL restore matched responses, scores, feedback and all three recordings")


def main():
    expect.set_options(timeout=15000)
    with private_release_stack(__doc__) as (origin, run, restart), sync_playwright() as pw, pw.chromium.launch(args=[
        "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--no-proxy-server",
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        reviewer_password = secrets.token_urlsafe(28)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-c", """
import sys
from ielts.test_full_mock import create_fixture
reviewer = create_fixture().reviewed_by
reviewer.set_password(sys.stdin.read())
reviewer.save()
""", input=reviewer_password.encode())
        page = fresh(browser).new_page()
        register(page, origin, "fa", secrets.token_urlsafe(25))
        page.goto(origin + "/ielts")
        page.get_by_role("link", name="آزمون کامل آیلتس", exact=True).click()
        page.get_by_role("button", name="شروع یا ادامه آزمون").click()
        expect(page.get_by_role("heading", level=1)).to_contain_text("listening")
        attempt = page.url.split("attempt=")[1]
        page.locator("audio").first.evaluate("a => a.play()")
        field = page.get_by_role("textbox", name="Answer 1", exact=True)
        field.fill("Garden")
        page.get_by_role("button", name="ذخیره پاسخ‌ها").click()
        expect(page.get_by_role("status").filter(has_text="پاسخ‌ها ذخیره شدند.")).to_be_visible()
        page.reload()
        expect(field).to_have_value("Garden")
        progress(page)
        expect(page.get_by_role("heading", level=1)).to_contain_text("reading")
        field.fill("garden!")
        page.get_by_role("textbox", name="Answer 2", exact=True).fill("Different")
        progress(page)
        print("PASS listening playback, resume, keyboard confirmation and reading")
        for part in (1, 2):
            page.get_by_role("textbox", name=f"Writing task {part}").fill(f"Written response {part}")
        progress(page)
        expect(page.get_by_role("heading", level=1)).to_contain_text("speaking")
        for part in (1, 2, 3):
            page.get_by_role("button", name=f"ضبط پاسخ {part}").click()
            stop = page.get_by_role("button", name="توقف و ذخیره صدا")
            expect(stop).to_be_visible()
            page.wait_for_timeout(1100)
            stop.click()
            expect(page.locator("audio")).to_have_count(part)
        progress(page, last=True)
        expect(page.get_by_text("listening: 1/40", exact=False)).to_be_visible()
        expect(page.get_by_text("reading: 1/40", exact=False)).to_be_visible()
        expect(page.get_by_text("در انتظار ارزیابی نگارش و گفتار")).to_be_visible()
        print("PASS both writing tasks, three recorded responses, objective scores and pending review")
        reviewer = fresh(browser).new_page()
        reviewer.goto(origin + f"/admin/ielts/fullmock/{attempt}/change/")
        reviewer.locator("#id_username").fill("reviewer@fixture.invalid")
        reviewer.locator("#id_password").fill(reviewer_password)
        reviewer.locator('input[type="submit"]').click()
        expect(reviewer.get_by_text("Written response 1")).to_be_visible()
        expect(reviewer.locator("audio")).to_have_count(3)
        for part in range(1, 4):
            expect(reviewer.get_by_label(f"Recorded response for part {part}")).to_be_visible()
        reviewer.locator("audio").first.evaluate("a => a.play()")
        reviewer.locator("#id_writing_band").fill("6.5")
        reviewer.locator("#id_speaking_band").fill("7")
        reviewer.locator("#id_feedback").fill("Example reviewer feedback")
        reviewer.locator('input[name="_save"]').click()
        expect(reviewer.locator(".success")).to_be_visible()
        restart()
        page.reload()
        expect(page.get_by_text("Example reviewer feedback")).to_be_visible()
        expect(page.get_by_text("Estimated overall band", exact=False)).to_be_visible()
        page.locator("summary").filter(has_text="speaking").click()
        page.locator("audio").last.evaluate("a => a.play()")
        print("PASS staff assessment, combined estimate and recording playback after restart")
        restore(run)
        page.goto(origin + "/ielts/clinics")
        clinic = page.locator('a[href^="/ielts/clinics/"]').first
        expect(clinic).to_be_visible()
        clinic.click()
        steps = page.get_by_role("navigation", name="مراحل کلینیک").get_by_role("button")
        expect(steps).to_have_count(3)
        steps.first.scroll_into_view_if_needed()
        expect(steps.first).to_be_in_viewport()
        steps.nth(1).click(timeout=15000)
        expect(page.get_by_role("region", name="بخش کالبدشکافی تله‌ها")).to_be_visible()
        page.set_viewport_size({"width": 375, "height": 812})
        page.reload()
        steps.nth(2).scroll_into_view_if_needed()
        expect(steps.nth(2)).to_be_in_viewport()
        steps.nth(2).focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("region", name="بخش تمرین‌های زنده")).to_be_visible()
        page.goto(origin + "/ielts/results/missing-rehearsal-result")
        expect(page.get_by_text("کارنامه مورد نظر یافت نشد")).to_be_visible()
        print("PASS clinic navigation, reload and missing local report recovery")


if __name__ == "__main__":
    main()
