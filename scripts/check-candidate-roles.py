"""Verify real Next/Django role flows in a disposable, loopback-only release stack."""
import secrets
import statistics
import struct
import time
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login
from private_release_stack import private_release_stack


def post(page, origin, path, body):
    # Django rotates this cookie at login. Read it from the isolated browser context.
    token = next(cookie["value"] for cookie in page.context.cookies(origin)
                 if cookie["name"] == "endoora_csrftoken")
    return page.request.post(origin + path, data=body, headers={"Origin": origin, "X-CSRFToken": token})


def public_checks(page, origin):
    page.set_viewport_size({"width": 390, "height": 844})
    for path, lang in (("/", "fa"), ("/en", "en")):
        response = page.goto(origin + path)
        assert response.status == 200 and urlsplit(page.url).path == path
        expect(page.locator("html")).to_have_attribute("lang", lang)
        assert page.title().strip()
        # The account menu appears only after the session query finishes.
        signup = "/auth/register" if lang == "fa" else "/auth/register?locale=en"
        expect(page.locator(f'header a[href="{signup}"]').first).to_be_attached()
        placement = "/placement" if lang == "fa" else "/en/placement"
        expect(page.locator(f'main a[href="{placement}"]').first).to_be_visible()
        target = page.request.get(origin + placement)
        assert target.ok and urlsplit(target.url).path.rstrip("/") == placement, target.url
        canonical = page.locator('link[rel="canonical"]').get_attribute("href")
        assert urlsplit(canonical).path.rstrip("/") == path.rstrip("/"), canonical
        for locale, expected in (("fa-IR", ""), ("en", "/en")):
            alternate = page.locator(f'link[hreflang="{locale}"]').get_attribute("href")
            assert urlsplit(alternate).path.rstrip("/") == expected, alternate
        expect(page.locator("main #how")).to_be_visible()
        expect(page.locator("main #waitlist")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), path
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement !== document.body")
        page.goto(origin + ("/help" if lang == "fa" else "/en/help"))
        questions = page.locator("main details summary")
        expect(questions).to_have_count(5)
        item = page.locator("main details").nth(1)
        expect(item).to_have_js_property("open", False)
        questions.nth(1).focus()
        page.keyboard.press("Enter")
        expect(item).to_have_js_property("open", True)
    sitemap = page.request.get(origin + "/sitemap.xml")
    assert sitemap.ok and 'hreflang="fa-IR"' in sitemap.text() and 'hreflang="en"' in sitemap.text()
    assert "/legal/" not in sitemap.text()
    robots = page.request.get(origin + "/robots.txt")
    assert robots.ok and "Disallow: /legal/" in robots.text()
    assert page.request.get(origin + "/missing-candidate-page").status == 404
    manifest = page.request.get(origin + "/manifest.webmanifest")
    assert manifest.ok and manifest.json()["icons"]
    for icon in manifest.json()["icons"]:
        assert icon["src"].startswith("/icons/")
        response = page.request.get(origin + icon["src"])
        body = response.body()
        assert response.ok and body.startswith(b"\x89PNG"), icon["src"]
        assert struct.unpack(">II", body[16:24]) == tuple(map(int, icon["sizes"].split("x"))), icon["src"]
    print("PASS public FA/EN routes, keyboard entry, mobile reflow, metadata, 404, sitemap and PNG dimensions")
    page.goto(origin + "/auth/register?locale=en")
    expect(page.get_by_text("Registration is paused.", exact=False).first).to_be_attached()
    expect(page.locator("#register-email")).to_have_count(0)
    assert page.request.get(origin + "/backend/api/auth/register/").json() == {"mode": "closed"}
    csrf = page.request.get(origin + "/backend/api/auth/csrf/")
    assert csrf.ok
    signup = post(page, origin, "/backend/api/auth/register/", {
        "email": "closed@example.invalid", "role": "learner", "password": secrets.token_urlsafe(24),
        "preferred_locale": "en", "accept_terms": True, "accept_privacy": True,
    })
    assert signup.status == 503 and signup.json()["code"] == "registration_paused", signup.status
    print("PASS closed signup form, registration mode and refusal of CSRF-valid registration")
    page.goto(origin + "/support")
    expect(page.get_by_text("Saturday 09–12 Asia/Tehran")).to_be_visible()
    expect(page.locator('a[href="mailto:coverage@example.invalid"]')).to_be_visible()
    assert page.request.get(origin + "/api/admin/users").status in (401, 403)
    assert page.request.get(origin + "/backend/api/support/queue/").status in (401, 403)


def main():
    expect.set_options(timeout=20000)
    with private_release_stack(__doc__, release_defaults=True, coverage_rehearsal=True, public_routes=True) as (
        origin, run, restart
    ), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        password = secrets.token_urlsafe(32)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
import sys
from accounts.models import User
password = sys.stdin.read()
for role in ("learner", "teacher", "support", "editor", "administrator"):
    User.objects.create_user(role + "@example.invalid", password, role=role,
        is_staff=role in ("editor", "support", "administrator"), preferred_locale="en" if role=="teacher" else "fa")
""", input=password, text=True)
        guest = fresh(browser).new_page()
        public_checks(guest, origin)

        def session(role, destination):
            page = fresh(browser).new_page()
            login(page, origin, role + "@example.invalid", password, destination, "en" if role == "teacher" else "fa")
            return page

        learner = session("learner", "/support")
        teacher = session("teacher", "/support")
        agent = session("support", "/operations/support")
        editor = session("editor", "/operator/content")
        admin = session("administrator", "/operations/launch")
        expect(admin.get_by_role("heading", name="موارد باز پیش از انتشار")).to_be_visible()
        expect(admin.get_by_role("button", name="ثبت تأیید مشروط")).to_be_disabled()
        assert post(admin, origin, "/backend/api/launch/signoff/", {"engineer_name": "Test"}).status == 409
        for page in (learner, teacher, agent, editor):
            for route in ("/api/admin/users", "/backend/api/admin-ops/users/", "/backend/api/launch/status/"):
                response = page.request.get(origin + route)
                assert response.status in (401, 403), (route, response.status)
        tickets = "/backend/api/support/tickets/"
        assert learner.request.get(origin + tickets).json() == []
        response = post(teacher, origin, tickets, {"title": "Private class question", "category": "courses",
                                                   "description": "Synthetic private example"})
        assert response.status == 201, response.status
        detail = tickets + response.json()["id"] + "/"
        assert learner.request.get(origin + detail).status == 404
        assert agent.request.get(origin + detail).ok
        assert agent.request.get(origin + "/backend/api/admin-ops/cms/").status == 403
        assert editor.request.get(origin + "/backend/api/support/queue/").status == 403
        print("PASS empty learner account, teacher ticket isolation, support access and blocked release signoff")

        editor.get_by_label("عنوان انگلیسی").fill("Verified test headline")
        editor.get_by_role("button", name="ذخیره پیش‌نویس").click()
        expect(editor.get_by_text("پیش‌نویس ذخیره شد.")).to_be_visible()
        public = origin + "/backend/api/admin-ops/cms/public/"
        assert "Verified test headline" not in guest.request.get(public).text()
        editor.get_by_role("button", name="انتشار در سایت").click()
        expect(editor.get_by_text("نسخه جدید منتشر شد.")).to_be_visible()
        assert guest.request.get(public).json()["content"]["hero"]["titleEn"] == "Verified test headline"
        guest.goto(origin + "/en")
        expect(guest.locator("main h1").first).to_have_text("Verified test headline")
        print("PASS editor draft isolation and public English homepage publication")

        users = "/api/admin/users"
        lookup = origin + users + "?search=learner%40example.invalid"
        result = admin.request.get(lookup)
        assert result.ok and len(result.json()["users"]) == 1, result.status
        user_id = result.json()["users"][0]["id"]
        unsupported = post(admin, origin, users, {"userId": user_id, "action": "issue_strike"})
        assert unsupported.status == 400 and unsupported.json()["success"] is False
        action = {"userId": user_id, "action": "toggle_active"}
        assert post(agent, origin, users, action).status == 403
        assert admin.request.get(lookup).json()["users"][0]["isActive"]
        disabled = post(admin, origin, users, action)
        assert disabled.ok and disabled.json()["user"]["isActive"] is False, disabled.status
        assert learner.request.get(origin + tickets).status in (401, 403)
        reactivated = post(admin, origin, users, action)
        assert reactivated.ok and reactivated.json()["user"]["isActive"], reactivated.status
        assert learner.request.get(origin + tickets).status in (401, 403)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
from accounts.models import User
from audit.models import AuditEvent
owner = User.objects.get(email="learner@example.invalid")
assert owner.is_active
events = AuditEvent.objects.filter(target_pk=str(owner.pk), target_model="User",
    actor__email="administrator@example.invalid")
assert {row["is_active"] for row in events.values_list("after_summary", flat=True)} == {True, False}
assert AuditEvent.objects.filter(actor__email="editor@example.invalid", target_model="SiteCmsSnapshot").exists()
""")
        print("PASS unsupported strike refused, authorized deactivation and reactivation, old session rejected, audit persisted")
        practice = fresh(browser).new_page()
        practice.goto(origin + "/placement/demo?guest=1")
        card = practice.locator("[data-question-id]")
        choice = card.locator('button[aria-pressed][dir="ltr"]').first
        expect(choice).to_be_visible()
        first = card.get_attribute("data-question-id")
        choice.click()
        expect(choice).to_have_attribute("aria-pressed", "true")
        practice.reload()
        expect(choice).to_have_attribute("aria-pressed", "true")
        assert first and card.get_attribute("data-question-id") == first
        practice.context.close()
        print("PASS guest placement practice and same-tab answer recovery while registration is closed")
        timings = []
        for _ in range(20):
            time.sleep(0.35)  # Pace requests independently of host speed.
            start = time.perf_counter()
            response = admin.request.get(lookup)
            assert response.ok, response.status
            timings.append((time.perf_counter() - start) * 1000)
        print("LOCAL sequential account lookup n=20 p50=%.1fms p95=%.1fms" %
              (statistics.median(timings), sorted(timings)[18]))


if __name__ == "__main__":
    main()
