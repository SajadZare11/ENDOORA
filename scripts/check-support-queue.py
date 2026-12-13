"""Check a learner and a support agent on the isolated HTTPS release stack."""
import json
import secrets

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login
from private_release_stack import private_release_stack


def main():
    expect.set_options(timeout=15000)
    with private_release_stack(__doc__, release_defaults=True) as (origin, run, restart), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        password = secrets.token_urlsafe(32)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
import json, sys
from django.contrib.auth import get_user_model
password = json.load(sys.stdin)
get_user_model().objects.create_user("learner@example.invalid", password)
get_user_model().objects.create_user("agent@example.invalid", password, role="support", is_staff=True)
""", input=json.dumps(password), text=True)
        learner = fresh(browser).new_page()
        operator = fresh(browser).new_page()
        assert learner.request.get(origin + "/backend/api/community/posts/").status == 404
        token = learner.request.get(origin + "/backend/api/auth/csrf/").json()["csrf_token"]
        signup = learner.request.post(origin + "/backend/api/auth/register/", data={},
                                      headers={"X-CSRFToken": token, "Origin": origin})
        assert signup.status == 503 and "registration_paused" in signup.text(), signup.status
        learner.goto(origin + "/community")
        expect(learner.get_by_role("heading", name="انجمن فعلاً در دسترس نیست")).to_be_visible()
        expect(learner.locator('main a[href="/support"]').first).to_be_visible()
        print("PASS default publication and registration pause with support link")
        title = "پیگیری رسید پرداخت"
        reply = "رسید در بخش تراکنش‌ها ثبت شده است."
        note = "Private rehearsal note"
        login(learner, origin, "learner@example.invalid", password, "/support", "fa")
        assert learner.request.get(origin + "/backend/api/support/queue/").status == 403
        learner.locator('input[name="title"]').fill(title)
        learner.locator('select[name="category"]').select_option("payments")
        learner.locator('textarea[name="description"]').fill("رسید را پیدا نمی‌کنم.")
        learner.get_by_role("button", name="ثبت درخواست", exact=True).click()
        expect(learner.get_by_text("درخواست ثبت شد.", exact=True)).to_be_visible()
        login(operator, origin, "agent@example.invalid", password, "/operations/support", "fa")
        operator.get_by_role("button", name=title).click()
        operator.get_by_role("button", name="پذیرش درخواست", exact=True).click()
        expect(operator.get_by_text("درخواست به شما واگذار شد.", exact=True)).to_be_visible()
        operator.get_by_text("یادداشت خصوصی کارشناسان", exact=True).click()
        operator.get_by_label("متن یادداشت خصوصی").fill(note)
        operator.get_by_role("button", name="ثبت یادداشت خصوصی", exact=True).click()
        expect(operator.get_by_text(note, exact=True)).to_be_visible()
        print("PASS customer account, support queue, claim and private note")
        restart()
        operator.reload()
        operator.get_by_role("button", name=title).click()
        expect(operator.get_by_text(note, exact=True)).to_be_visible()
        operator.get_by_label("پاسخ برای کاربر", exact=True).fill(reply)
        operator.get_by_role("button", name="ارسال پاسخ به کاربر", exact=True).click()
        expect(operator.get_by_text(reply, exact=True)).to_be_visible()
        operator.get_by_text("پایان پیگیری", exact=True).click()
        operator.get_by_role("button", name="تأیید بستن درخواست", exact=True).click()
        expect(operator.get_by_text("درخواست بسته شد.", exact=True)).to_be_visible()
        expect(operator.get_by_role("button", name=title)).to_have_count(0)
        learner.reload()
        with learner.expect_response(lambda r: "/support/tickets/" in r.url and
                                     not r.url.endswith("/tickets/") and r.request.method == "GET") as result:
            learner.get_by_role("button", name=title).click()
        detail = result.value.json()
        assert detail["status"] == "closed" and "assigned_to" not in detail
        assert note not in result.value.text() and all(not m["is_internal"] for m in detail["messages"])
        expect(learner.get_by_text(reply, exact=False)).to_be_visible()
        expect(learner.get_by_text("برای پیگیری بیشتر درخواست تازه‌ای ثبت کنید.", exact=True)).to_be_visible()
        expect(learner.locator('textarea[name="body"]')).to_have_count(0)
        print("PASS restart, persisted assignment, public reply, closure and learner history without private notes")


if __name__ == "__main__":
    main()
