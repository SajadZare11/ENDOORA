"""Verify bilingual teacher signup, onboarding recovery and unapproved capability limits."""
import re
import secrets
from time import sleep
from playwright.sync_api import expect, sync_playwright
from private_classroom import fresh, register, login, logout, submit_and_wait
from private_release_stack import private_release_stack


def setup(page, origin, locale):
    page.goto(origin + "/onboarding?locale=" + locale)
    expect(page.locator("html")).to_have_attribute("lang", locale)
    expect(page.locator("html")).to_have_attribute("dir", "ltr" if locale == "en" else "rtl")
    for field in ("teacher-name", "teacher-experience", "teacher-city"):
        expect(page.locator("#" + field)).to_have_accessible_name(re.compile(r".+"))
    page.locator("#teacher-name").fill("Rehearsal teacher")
    page.locator("#teacher-experience").fill("3")
    page.locator("#teacher-city").fill("Shiraz")
    page.locator('form button[type="submit"]').click()
    expect(page.locator("#teacher-bio")).to_be_visible()
    page.reload()
    expect(page.locator("#teacher-bio")).to_be_visible()
    page.locator("#teacher-bio").fill("I teach English conversation and writing.")
    page.locator("#specialties").fill("Conversation, Writing")
    page.locator("#teacher-languages").fill("English, Persian")
    for check in page.locator('fieldset input[type="checkbox"]').all():
        check.check()
    page.locator('form button[type="submit"]').click()
    finish = page.get_by_role("button", name=re.compile("Complete account setup|تکمیل شروع حساب"))
    expect(finish).to_be_visible()
    page.route("**/onboarding/complete/", lambda route:route.abort(), times=1)
    finish.click()
    expect(page.locator("#onboarding-errors")).to_be_visible()
    result = submit_and_wait(page, finish, "/onboarding/complete/")
    assert result["is_completed"]
    profile = page.context.request.get(origin + "/backend/api/profiles/teacher/").json()
    assert profile["public_name"] == "Rehearsal teacher"
    assert profile["specialties"] == ["Conversation", "Writing"]
    assert profile["languages"] == ["English", "Persian"]
    assert profile["verification_intent"] and profile["availability_intent"]
    assert page.context.request.get(origin + "/backend/api/marketplace/teacher/availability/").status == 403
    print(f"PASS {locale} teacher profile, reload, interrupted completion, named controls and unapproved marketplace denial", flush=True)


def main():
    with private_release_stack(__doc__) as (origin, _, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        for locale in ("en", "fa"):
            if locale == "fa":
                sleep(60)  # Keep the shared anonymous request quota intact between full signup flows.
            page = fresh(browser).new_page()
            page.set_viewport_size({"width": 375, "height": 812})
            password = secrets.token_urlsafe(27)
            email = register(page, origin, locale, password, role="teacher")
            setup(page, origin, locale)
            logout(page)
            page.context.close()
            new = fresh(browser).new_page()
            login(new, origin, email, password, "/onboarding", locale)
            expect(new.get_by_role("heading", name=re.compile("Initial setup complete|اطلاعات اولیه تکمیل شد")).first).to_be_visible()
            assert new.context.request.get(origin + "/backend/api/marketplace/teacher/availability/").status == 403
            print(f"PASS {locale} fresh teacher sign-in recovered completion without granting marketplace access", flush=True)
            new.context.close()


if __name__ == "__main__":
    main()

