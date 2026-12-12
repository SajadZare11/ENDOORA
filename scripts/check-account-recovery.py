"""Rehearse password recovery and learner onboarding using a private captured mailbox."""
import json
import re
import secrets
import subprocess
from playwright.sync_api import expect, sync_playwright
from private_classroom import fresh, register, login, submit_and_wait
from private_release_stack import private_release_stack


def mailbox_code(run, address):
    command = """
import email, json, re, sys
from pathlib import Path
address = sys.stdin.read()
for path in sorted(Path('/tmp/endoora-mail').glob('*'), key=lambda p:p.stat().st_mtime, reverse=True):
    message = email.message_from_bytes(path.read_bytes())
    if message['To'] == address:
        body = message.get_payload(decode=True).decode(message.get_content_charset() or 'utf-8')
        match = re.search(r'(?<!\\d)\\d{6}(?!\\d)', body)
        if match:
            print(json.dumps(match.group(0)))
            break
else:
    raise RuntimeError('No captured recovery email')
"""
    result = run("exec", "-T", "api", "python", "-c", command,
                 input=address, text=True, stdout=subprocess.PIPE)
    return json.loads(result.stdout)


def recovery(browser, original, origin, run, email, password, locale):
    page = fresh(browser).new_page()
    page.goto(origin + "/auth/forgot-password?locale=" + locale)
    expect(page.locator("html")).to_have_attribute("lang", locale)
    page.locator("#reset-email").fill(email)
    response = submit_and_wait(page, page.locator('button[type="submit"]'), "/otp/request/")
    assert response["status"] == "sent" and "debug_code" not in response
    code = mailbox_code(run, email)
    page.locator("#reset-code").fill(code)
    page.locator("#new-password").fill("123456789012")
    page.locator("#confirm-new-password").fill("123456789012")
    with page.expect_response(lambda r:r.url.endswith("/password-reset/confirm/")) as rejected:
        page.locator('button[type="submit"]').click()
    assert rejected.value.status == 400
    assert rejected.value.json()["code"] == "password_policy_failed"
    new_password = secrets.token_urlsafe(27)
    page.locator("#new-password").fill(new_password)
    page.locator("#confirm-new-password").fill(new_password)
    result = submit_and_wait(page, page.locator('button[type="submit"]'), "/password-reset/confirm/")
    assert result["reset"]
    assert original.context.request.get(origin + "/backend/api/auth/me/").status in (401, 403)
    login(page, origin, email, new_password, "/onboarding", locale)
    print(f"PASS {locale} captured email, password-policy retry, reset and previous-session invalidation", flush=True)
    return page


def onboarding(page, origin, locale):
    expect(page.locator("html")).to_have_attribute("lang", locale)
    expect(page.locator("html")).to_have_attribute("dir", "ltr" if locale == "en" else "rtl")
    page.locator("#learner-goal").select_option("general_english")
    age = page.locator("#learner-age")
    age.select_option(index=age.locator("option").count()-1)
    page.locator("#learner-level").select_option("B1")
    page.locator('form button[type="submit"]').click()
    expect(page.locator("#daily-minutes")).to_be_visible()
    page.reload()
    expect(page.locator("#daily-minutes")).to_be_visible()
    page.locator("#daily-minutes").fill("25")
    page.locator("#timezone").fill("Asia/Tehran")
    page.locator('fieldset input[type="checkbox"]').first.check()
    page.locator('form button[type="submit"]').click()
    finish = page.get_by_role("button", name=re.compile("Complete account setup|تکمیل شروع حساب"))
    expect(finish).to_be_visible()
    page.route("**/onboarding/complete/", lambda route:route.abort(), times=1)
    finish.click()
    expect(page.locator("#onboarding-errors")).to_be_visible()
    result = submit_and_wait(page, finish, "/onboarding/complete/")
    assert result["is_completed"]
    page.reload()
    expect(page.get_by_role("heading", name=re.compile("Initial setup complete|اطلاعات اولیه تکمیل شد")).first).to_be_visible()
    profile = page.context.request.get(origin + "/backend/api/profiles/learner/").json()
    assert profile["goal"] == "general_english" and profile["preferred_daily_minutes"] == 25
    assert profile["timezone"] == "Asia/Tehran"
    print(f"PASS {locale} onboarding persisted across reload, retried interrupted completion and retained profile", flush=True)


def main():
    with private_release_stack(__doc__, email_capture=True) as (origin, run, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        for locale in ("en", "fa"):
            if locale == "fa":
                # Both complete signup/recovery flows share one IP and the anonymous CSRF quota.
                # Keep the production limits intact and allow their one-minute window to expire.
                from time import sleep
                sleep(60)
            original = fresh(browser).new_page()
            password = secrets.token_urlsafe(27)
            email = register(original, origin, locale, password)
            page = recovery(browser, original, origin, run, email, password, locale)
            onboarding(page, origin, locale)
            original.context.close()
            page.context.close()


if __name__ == "__main__":
    main()

