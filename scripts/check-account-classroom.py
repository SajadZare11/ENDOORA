"""Local account, wallet and teacher report release checks. No external gateway requests."""
import re
import secrets

from playwright.sync_api import expect, sync_playwright
from private_classroom import TEACHER, fresh, login, register, seed_class
from private_release_stack import private_release_stack


def wallet(page, origin, booking):
    page.goto(origin + "/account?tab=avatar")
    picker = page.get_by_role("button", name="تغییر نماد پروفایل")
    picker.click()
    expect(page.get_by_role("dialog")).to_be_visible()
    page.keyboard.press("Escape")
    expect(picker).to_be_focused()
    page.get_by_role("button", name="کیف پول و تراکنش").click()
    topup = page.get_by_label("مبلغ شارژ به تومان")
    topup.fill("50000")
    page.get_by_role("button", name="شارژ از طریق زرین‌پال").click()
    expect(page.locator("#checkout-topup")).to_have_value("50000")
    page.locator("#checkout-topup").fill("9999")
    expect(page.get_by_role("button", name="انتقال به درگاه امن پرداخت")).to_be_disabled()
    print("PASS account dialog focus, wallet navigation and minimum amount")

    page.goto(origin + "/checkout?order_type=booking_session&order_id=" + booking)
    page.locator('label:has(input[value="wallet"])').click()
    pay = page.get_by_role("button", name="تایید و کسر از موجودی کیف پول")
    requests = []

    def lose_first_response(route):
        payload = route.request.post_data_json
        assert payload["gateway_provider"] == "wallet" and payload["amount_toman"] == 50000
        requests.append(payload["idempotency_key"])
        if len(requests) == 1:
            response = route.fetch()
            assert response.status == 201, response.status
            route.abort()
        else:
            route.continue_()

    page.route("**/checkout/initiate/", lose_first_response)
    pay.click()
    expect(page.get_by_role("alert").filter(has_text=re.compile(".+")).first).to_be_visible()
    pay.click()
    expect(page.get_by_role("heading", name="پرداخت با موفقیت انجام شد")).to_be_visible()
    assert len(requests) == 2 and requests[0] and requests[0] == requests[1]
    page.reload()
    expect(page.get_by_role("heading", name="پرداخت با موفقیت انجام شد")).to_be_visible()
    api = origin + "/backend/api/marketplace/"
    assert page.request.get(api + "wallet/").json()["wallet"]["balance_toman"] == 50000
    invoices = page.request.get(api + "billing/invoices/").json()["invoices"]
    assert len(invoices) == 1 and invoices[0]["status"] == "paid"
    page.goto(origin + "/account/billing")
    receipt = page.get_by_role("button", name="مشاهده رسید")
    receipt.click()
    expect(page.get_by_role("dialog")).to_contain_text("paid")
    page.keyboard.press("Escape")
    expect(receipt).to_be_focused()
    print("PASS lost checkout response, one wallet debit, verified receipt, reload and billing history")


def reports(page, origin, group, learner):
    page.goto(origin + "/teacher/account")
    page.get_by_role("button", name=re.compile("اشتراک و سهمیه|Subscription and daily")).click()
    expect(page.get_by_text(re.compile("تغییر طرح در حال حاضر|Plan changes are currently"))).to_be_visible()
    url = origin + "/teacher/classes?tab=report"
    page.goto(url)
    expect(page.get_by_text(re.compile("ابتدا نمرات مهارت|Record skill scores"))).to_be_visible()
    expect(page.locator("#report-comment")).to_have_count(0)
    print("PASS teacher upgrade unavailable, unassessed report held")
    page.goto(origin + f"/teacher/classes/{group}/students/{learner}")
    page.get_by_role("button", name=re.compile("ویرایش نمرات|^✏️ Score")).click()
    modal = page.get_by_role("dialog")
    expect(modal.locator("#reading")).to_have_value("")
    modal.locator("#reading").fill("0")
    modal.locator("#score-notes").fill("Reading task completed with no correct answers.")
    with page.expect_response(lambda r: r.url.endswith("/score-skills/")) as saved:
        modal.locator('[type="submit"]').click()
    assert saved.value.ok, saved.value.status
    assert saved.value.json()["skill_scores_history"][-1]["scores"] == {"reading": 0}
    page.goto(url)
    page.locator("#report-comment").fill("Review the reading passage together.")
    save = page.get_by_role("button", name=re.compile("ثبت در پرونده زبان|Save to student dossier"))
    with page.expect_response(lambda r: r.url.endswith("/report-card/dispatch/")) as dispatched:
        save.click()
    assert dispatched.value.ok and dispatched.value.json()["milestone"]["score"] == 0
    expect(save).to_be_disabled()
    page.route("**/report-card/", lambda route: route.abort(), times=1)
    page.reload()
    retry = page.get_by_role("alert").get_by_role("button", name=re.compile("تلاش دوباره|Retry"))
    expect(retry).to_be_visible()
    expect(page.locator("#report-comment")).to_have_count(0)
    retry.click()
    expect(page.locator("#report-comment")).to_have_value("")
    print("PASS recorded zero, no invented skills, saved report and recovery from interrupted report load")


def classroom_handout(teacher, student, origin, group):
    page_url = origin + "/classroom/" + group
    teacher.goto(page_url)
    expect(teacher.get_by_role("alert").filter(has_text="پیکربندی نشده")).to_be_visible()
    with teacher.expect_response(lambda r: r.url.endswith("/live-classes/token/")) as retried:
        teacher.get_by_role("button", name="تلاش مجدد برای اتصال").click()
    assert retried.value.status == 503
    expect(teacher.get_by_role("alert").filter(has_text="پیکربندی نشده")).to_be_visible()
    print("PASS unavailable classroom provider and retry")

    path = f"/backend/api/live-classes/{group}/whiteboard-pdf/"
    # Generate two real canvas snapshots without a camera or an external meeting.
    uploaded = teacher.evaluate("""async path => {
        const body = new FormData();
        for (const color of ['red', 'blue']) {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            const image = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
            body.append('slides', image, color + '.jpg');
        }
        const {csrf_token} = await (await fetch('/backend/api/auth/csrf/')).json();
        const response = await fetch(path, {method: 'POST', headers: {'X-CSRFToken': csrf_token}, body});
        return [response.status, await response.json()];
    }""", path)
    assert uploaded[0] == 201 and uploaded[1]["page_count"] == 2, uploaded[0]
    handout = student.request.get(origin + path).json()
    assert handout["page_count"] == 2 and handout["pdf_url"] == uploaded[1]["pdf_url"]
    url = origin + handout["pdf_url"]
    pdf = student.request.get(url)
    assert pdf.ok and pdf.headers["content-type"] == "application/pdf"
    assert "no-store" in pdf.headers["cache-control"]
    assert pdf.body().startswith(b"%PDF-") and b"/Count 2" in pdf.body()
    print("PASS two canvas slides saved and downloaded as a private PDF")
    return url


def main():
    expect.set_options(timeout=20000)
    with private_release_stack(__doc__, wallet_rehearsal=True) as (origin, run, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        student = fresh(browser).new_page()
        password = secrets.token_urlsafe(30)
        register(student, origin, "en", password)
        learner = student.request.get(origin + "/backend/api/auth/me/").json()["id"]
        fixture = seed_class(run, password)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-c", """
from marketplace.models import SessionBooking
from marketplace.services import deposit_to_wallet
booking = SessionBooking.objects.get()
booking.rate_toman = 50000
booking.is_paid = False
booking.save()
deposit_to_wallet(booking.learner, amount_toman=100000)
""")
        student.set_viewport_size({"width": 375, "height": 812})
        wallet(student, origin, fixture["booking"])
        teacher = fresh(browser).new_page()
        login(teacher, origin, TEACHER, password, "/bookings", "fa")
        reports(teacher, origin, fixture["group"], learner)
        handout = classroom_handout(teacher, student, origin, fixture["group"])
        student.goto(origin + "/account?tab=security")
        student.route("**/auth/logout/", lambda route: route.abort(), times=1)
        signout = student.get_by_role("button", name="خروج از نشست فعلی")
        signout.click()
        expect(student.get_by_text(re.compile("خروج تأیید نشد"))).to_be_visible()
        assert student.request.get(origin + "/backend/api/auth/me/").ok
        signout.click()
        student.wait_for_url("**/auth/login*")
        assert student.request.get(origin + "/backend/api/auth/me/").status in (401, 403)
        assert student.request.get(handout, max_redirects=0).status in (401, 403)
        print("PASS failed sign-out kept session visible and retry invalidated session")


if __name__ == "__main__":
    main()
