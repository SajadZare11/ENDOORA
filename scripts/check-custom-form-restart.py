"""Exercise form submission and operator retrieval on a disposable loopback-only Linux stack.

Requires local Docker images, OpenSSL, and Python Playwright with Chromium installed.
Pass --help for the image options. This script never accepts a host URL or a database URL.
"""
import secrets
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
from private_release_stack import private_release_stack


VISITOR_NAME = "Restart rehearsal applicant"
OPERATOR = "rehearsal-operator@example.invalid"
DOCUMENT = b"Endoora private form attachment\n"


def browser_proof(origin, password, restart):
    with sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
        "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
    ]) as browser:
        guest = browser.new_context(ignore_https_errors=True, service_workers="block", permissions=["microphone"])
        guest.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).hostname == "127.0.0.1" else route.abort())
        page = guest.new_page()
        page.set_default_timeout(20000)
        page.goto(origin + "/f/teacher-recruitment")
        form = page.locator("form").filter(has=page.locator('input[type="file"]'))
        form.locator('input[type="text"]').fill(VISITOR_NAME)
        form.locator('input[type="email"]').fill("rehearsal-applicant@example.invalid")
        form.locator('input[type="radio"]').first.check()
        form.locator('input[type="file"]').set_input_files({"name": "document.txt", "mimeType": "text/plain", "buffer": DOCUMENT})
        with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/api/public/forms/teacher-recruitment")) as posted:
            form.locator('button[type="submit"]').click()
        response = posted.value
        assert response.ok, (response.status, response.text()[:300])
        receipt = response.json()["submissionId"]
        page.get_by_role("heading", name="پاسخ شما با موفقیت ثبت شد").wait_for()
        assert guest.request.get(origin + "/api/admin/forms/submissions").status in (401, 403)

        page.goto(origin + "/f/ielts-placement-oral")
        form = page.locator("form").filter(has=page.locator('input[type="tel"]'))
        form.locator('input[type="text"]').fill("Voice rehearsal")
        form.locator('input[type="tel"]').fill("09120000000")
        form.locator("select").select_option(index=1)
        page.evaluate("""() => {
            const create = URL.createObjectURL;
            window.previewFiles = new Map();
            URL.createObjectURL = file => {
                const url = create.call(URL, file);
                window.previewFiles.set(url, file);
                return url;
            };
        }""")
        form.get_by_role("button", name="شروع ضبط صدا با میکروفون", exact=False).click()
        stop = form.locator('button').filter(has_text="توقف")
        stop.wait_for()
        page.wait_for_timeout(2000)  # Record after microphone access has been granted.
        stop.click()
        preview = form.locator("audio")
        preview.wait_for()
        captured = bytes(preview.evaluate("""async audio => {
            const file = window.previewFiles.get(audio.src);
            return Array.from(new Uint8Array(await file.arrayBuffer()));
        }"""))
        assert len(captured) > 1000, f"Short microphone capture: {len(captured)} bytes"
        with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/api/public/forms/ielts-placement-oral")) as recorded:
            form.locator('button[type="submit"]').click()
        assert recorded.value.ok, (recorded.value.status, recorded.value.text()[:300])
        voice_receipt = recorded.value.json()["submissionId"]
        print("PASS visitor submitted a document and a recorded audio response", flush=True)

        restart()
        staff = browser.new_context(ignore_https_errors=True, service_workers="block")
        staff.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).hostname == "127.0.0.1" else route.abort())
        operator = staff.new_page()
        operator.goto(origin + "/auth/login?next=/operator/content")
        operator.locator("#login-email").fill(OPERATOR)
        operator.locator("#login-password").fill(password)
        with operator.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/auth/login/")) as signed_in:
            operator.locator('form button[type="submit"]').click()
        assert signed_in.value.ok, (signed_in.value.status, signed_in.value.text()[:200])
        operator.wait_for_url(origin + "/operator/content")
        operator.locator('a[href="/operator/forms"]').click()
        operator.get_by_role("button", name="صندوق ورودی پاسخ‌ها", exact=False).click()
        operator.get_by_role("row").filter(has_text=receipt).get_by_role("button").click()
        operator.get_by_text(VISITOR_NAME, exact=True).wait_for()
        link = operator.get_by_role("link", name="دانلود فایل", exact=False)
        with operator.expect_download() as downloading:
            link.click()
        assert downloading.value.path().read_bytes() == DOCUMENT
        assert guest.request.get(origin + link.get_attribute("href")).status in (401, 403)
        rows = staff.request.get(origin + "/api/admin/forms/submissions?formId=ielts-placement-oral").json()["submissions"]
        audio = next(row for row in rows if row["id"] == voice_receipt)["attachments"]["f_speaking_audio"]
        actual_audio = staff.request.get(origin + "/api/admin/forms/attachments/" + audio)
        assert actual_audio.ok, actual_audio.status
        assert actual_audio.body() == captured, "Stored audio differs from the visitor's recording"
        print("PASS operator reopened the original receipt and downloaded identical document and audio bytes", flush=True)
        print("PASS anonymous visitor denied access to the inbox and private attachment", flush=True)


def main():
    with private_release_stack(__doc__) as (origin, run, restart):
        password = secrets.token_urlsafe(28)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c",
            "import sys; from django.contrib.auth import get_user_model; "
            f"get_user_model().objects.create_user(email='{OPERATOR}', password=sys.stdin.read(), role='administrator', is_staff=True)",
            input=password, text=True)
        browser_proof(origin, password, restart)


if __name__ == "__main__":
    main()
