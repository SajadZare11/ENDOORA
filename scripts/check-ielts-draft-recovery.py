"""Verify saved IELTS writing and speaking transcripts without invoking retired scoring."""
import re
import secrets
from playwright.sync_api import expect, sync_playwright
from private_classroom import fresh, register, login, logout, submit_and_wait
from private_release_stack import private_release_stack

TEXT = {
    "writing": "The chart shows a steady increase in travel. Overall, train journeys became more common over the period.",
    "speaking": "I enjoy travelling by train because I can read and talk with friends during the journey.",
}

def open_room(page, origin, kind, draft=None):
    page.goto(origin + "/ielts/" + kind + ("?draftId=" + draft if draft else ""))
    if kind == "speaking":
        dialog = page.get_by_role("dialog")
        expect(dialog).to_be_visible()
        expect(dialog.get_by_role("checkbox")).not_to_be_checked()
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        expect(page.get_by_role("button", name=re.compile("شروع ضبط صدای"))).to_have_count(0)
    field = page.get_by_role("textbox", name=re.compile("Writing task 1 response|Speaking transcript part 1"))
    expect(field).to_be_visible()
    expect(field).to_have_attribute("lang", "en")
    if kind == "speaking":
        expect(field).to_be_focused()
    return field


def check_recording(page, origin, draft):
    page.add_init_script("""
        const media = navigator.mediaDevices;
        const getMedia = media.getUserMedia.bind(media);
        window.micTracks = [];
        media.getUserMedia = async options => {
            const stream = await getMedia(options);
            window.micTracks.push(...stream.getAudioTracks());
            return stream;
        };
    """)
    page.goto(origin + "/ielts/speaking?draftId=" + draft)
    page.get_by_role("button", name="ادامه با امکان ضبط صدا").click()
    assert page.evaluate("window.micTracks.length") == 0
    start = page.get_by_role("button", name=re.compile("شروع ضبط صدای"))
    stop = page.get_by_role("button", name=re.compile("توقف ضبط"))
    for number in (1, 2):
        start.click()
        expect(stop).to_be_visible()
        page.wait_for_function("window.micTracks.at(-1)?.readyState === 'live'")
        previous = page.locator("audio[src^='blob:']").evaluate_all("els => els.map(el => el.src)")
        expect(stop).to_contain_text("00:01")
        stop.click()
        page.wait_for_function("""old => [...document.querySelectorAll('audio')].some(
            a => a.src.startsWith('blob:') && !old.includes(a.src) && a.readyState >= 1)""", arg=previous)
        assert page.evaluate("window.micTracks.length") == number
        assert page.evaluate("window.micTracks.every(track => track.readyState === 'ended')")
        page.locator("audio[src^='blob:']").first.evaluate("audio => audio.play()")
        expect(page.get_by_role("textbox", name=re.compile("Speaking transcript part 1"))).to_have_value(TEXT["speaking"])
    print("PASS two simulated recordings played, microphone released, existing transcript preserved", flush=True)
    saved_path = "/backend/api/ielts/speaking/draft/" + draft + "/audio/1/"
    with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith(saved_path)) as uploaded:
        page.get_by_role("button", name=re.compile("Save audio")).click()
    assert uploaded.value.ok, uploaded.value.status
    expect(page.locator("audio[src^='/backend/']")).to_be_visible()
    limited = []
    def check_limit(response):
        if response.status == 429:
            limited.append(int(response.headers.get("retry-after", "60")))
    page.on("response", check_limit)
    page.goto(origin + "/ielts/history")
    for _ in range(3):
        limited.clear()
        page.goto(origin + "/ielts/speaking?draftId=" + draft)
        page.locator("dialog[open], [role=alert] p").first.wait_for(timeout=15000)
        if not limited:
            break
        page.wait_for_timeout((max(limited) + 1) * 1000)
    page.remove_listener("response", check_limit)
    page.get_by_role("button", name="ادامه با امکان ضبط صدا").click()
    page.locator("audio[src^='/backend/']").evaluate("audio => audio.play()")
    print("PASS saved audio reopened and played from the learner account", flush=True)
    page.evaluate("""() => {
        navigator.mediaDevices.getUserMedia = async () => {
            throw new DOMException('Permission denied', 'NotAllowedError');
        };
    }""")
    start.click()
    expect(page.get_by_role("alert").filter(has_text="ضبط صدا ممکن نشد")).to_be_visible()
    expect(stop).to_have_count(0)
    expect(page.get_by_role("textbox", name=re.compile("Speaking transcript part 1"))).to_be_editable()
    print("PASS denied microphone access leaves the transcript editable", flush=True)


def check_reviewed_unit(page, origin, run):
    page.goto(origin + "/ielts")
    with page.expect_response(lambda r: r.url.endswith("/api/ielts/units/")) as catalog:
        page.get_by_role("link", name="تمرین‌های بازبینی‌شده", exact=True).click()
    assert catalog.value.ok, catalog.value.status
    expect(page.get_by_text("تمرین جدید پس از بازبینی منتشر می‌شود.")).to_be_visible(timeout=15000)
    run("exec", "-T", "api", "python", "manage.py", "shell", "-c", """
from django.core.management import call_command
from accounts.models import User
from ielts.practice_content import UNITS, revision
reviewer = User.objects.create_superuser("fixture@example.invalid", None)
call_command("review_practice", "publish", "rooftop-v1", reviewer=reviewer.email,
             digest=revision(UNITS["rooftop-v1"]))
""")
    page.goto(origin + "/ielts/practice")
    unit_link = page.get_by_role("link", name=re.compile("rooftop garden", re.I))
    expect(unit_link).to_have_attribute("href", "/ielts/unit/rooftop-v1", timeout=15000)
    unit_link.click()
    groups = page.get_by_role("group").filter(has=page.get_by_role("radio"))
    expect(groups).to_have_count(6)
    first = groups.first.get_by_role("radio").first
    first.focus()
    page.keyboard.press("Space")
    expect(first).to_be_checked()
    save = page.get_by_role("button", name="ذخیرهٔ پیش‌نویس")
    receipt = submit_and_wait(page, save, "/units/rooftop-v1/")
    assert receipt["saved"] and receipt["revision"] == 1 and receipt["result"] is None
    page.reload()
    expect(first).to_be_checked()
    for index in range(1, 6):
        groups.nth(index).get_by_role("radio").first.check()
    finish = page.get_by_role("button", name="پایان و بررسی پاسخ‌ها")
    receipt = submit_and_wait(page, finish, "/units/rooftop-v1/")
    assert receipt["saved"] and receipt["result"]["total"] == 6
    page.reload()
    expect(page.get_by_role("heading", name="نتیجهٔ این تمرین")).to_be_visible()
    expect(first).to_be_disabled()
    print("PASS empty catalog, fixture publication, keyboard selection, save, resume and persistent practice result", flush=True)


def main():
    with private_release_stack(__doc__) as (origin, run, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--no-proxy-server",
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        page = fresh(browser).new_page()
        password = secrets.token_urlsafe(27)
        email = register(page, origin, "fa", password)
        ids = {}
        for kind in ("writing", "speaking"):
            field = open_room(page, origin, kind)
            page.route("**/" + kind + "/draft/", lambda route: route.abort(), times=1)
            field.fill(TEXT[kind])
            expect(page.get_by_text(re.compile("ذخیره تأیید نشد"))).to_be_visible(timeout=12000)
            result = submit_and_wait(page, page.get_by_role("button", name="تلاش دوباره برای ذخیره"), "/draft/")
            ids[kind] = result["submission_id"]
            posts = []
            def track_saves(request):
                if request.method == "POST" and request.url.endswith("/draft/"):
                    posts.append(request)
            page.on("request", track_saves)
            field = open_room(page, origin, kind, ids[kind])
            expect(field).to_have_value(TEXT[kind])
            page.wait_for_timeout(3000)
            assert not posts, "Opening an existing draft triggered a write"
            page.remove_listener("request", track_saves)
            with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/draft/")) as cleared:
                field.fill("")
            assert cleared.value.ok and cleared.value.json()["submission_id"] == ids[kind]
            field = open_room(page, origin, kind, ids[kind])
            expect(field).to_have_value("")
            print(f"PASS {kind} read-only reopen and clearing last answer", flush=True)
            updated = TEXT[kind] + " This is my saved revision."
            with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/draft/")) as saved:
                field.fill(updated)
            assert saved.value.ok, saved.value.text()
            assert saved.value.json()["submission_id"] == ids[kind]
            TEXT[kind] = updated
            expect(page.get_by_role("note").first).to_contain_text("scoring are currently unavailable")
            print(f"PASS {kind} interrupted autosave, retry, reload and subsequent edit stayed on the same draft", flush=True)
        logout(page)
        page.context.close()
        page = fresh(browser).new_page()
        login(page, origin, email, password, "/dashboard", "fa")
        for kind in ("writing", "speaking"):
            page.goto(origin + "/ielts/history")
            section = page.get_by_role("combobox").first
            if section.input_value() != kind:
                section.select_option(kind)
            resume = page.get_by_role("link", name="ادامه پیش‌نویس")
            expect(resume).to_have_attribute("href", f"/ielts/{kind}?draftId={ids[kind]}")
            resume.click()
            if kind == "speaking":
                page.get_by_role("button", name=re.compile("بدون میکروفون")).click()
            field = page.get_by_role("textbox", name=re.compile("Writing task 1 response|Speaking transcript part 1"))
            expect(field).to_have_value(TEXT[kind])
        print("PASS clean sign-in and history links recovered both saved responses", flush=True)
        check_recording(page, origin, ids["speaking"])
        other = fresh(browser).new_page()
        register(other, origin, "en", secrets.token_urlsafe(27))
        for kind in ("writing", "speaking"):
            response = other.context.request.get(origin + f"/backend/api/ielts/{kind}/draft/{ids[kind]}/")
            assert response.status == 404, response.status
            other.goto(origin + f"/ielts/{kind}?draftId={ids[kind]}")
            expect(other.get_by_role("alert").filter(has_text="بارگذاری پیش‌نویس ممکن نشد")).to_be_visible()
            expect(other.get_by_role("textbox", name=re.compile("Writing task|Speaking transcript"))).to_have_count(0)
        clip = other.context.request.get(origin + f"/backend/api/ielts/speaking/draft/{ids['speaking']}/audio/1/")
        assert clip.status == 404, clip.status
        print("PASS second learner cannot read either private draft or recording", flush=True)
        check_reviewed_unit(other, origin, run)


if __name__ == "__main__":
    main()

