"""Check a learner and a support agent on the isolated HTTPS release stack."""
import json
import secrets

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login, submit_and_wait
from private_release_stack import private_release_stack


def verify_data_controls(learner, operator, origin, run, note, reply):
    learner.goto(origin + "/account?tab=data")
    learner.get_by_role("button", name="رد همه موارد اختیاری").click()
    expect(learner.get_by_text("مخالفت شما با هر سه مورد ثبت شد.")).to_be_visible()
    prefs = learner.request.get(origin + "/backend/api/privacy/preferences/").json()
    policy = learner.request.get(origin + "/backend/api/privacy/policy/").json()
    assert policy["active_policy_version"] is None
    assert prefs["policy_version"] == policy["configured_privacy_version"]
    for key in ("analytics_processing", "marketing_communications", "ai_model_training_telemetry"):
        assert prefs[key] is False
    assert operator.request.get(origin + "/backend/api/privacy/ops/telemetry/").status == 403
    with learner.expect_download() as download, learner.expect_response(
        lambda r: "/privacy/export/" in r.url and r.url.endswith("/download/")
    ) as exported:
        learner.get_by_role("button", name="دریافت خروجی داده‌ها").click()
    assert "no-store" in exported.value.headers["cache-control"]
    assert operator.request.get(exported.value.url).status == 404
    data = json.loads(download.value.path().read_bytes())["data"]
    assert data["account"]["email"] == "learner@example.invalid"
    assert data["privacy_preferences"]["analytics_processing"] is False
    assert data["privacy_preferences"]["policy_version"] == prefs["policy_version"]
    history = [m["body"] for t in data["support"] for m in t["messages"]]
    assert reply in history and note not in history and not any("بررسی کرد" in m for m in history)
    print("PASS refusal and downloaded JSON with isolated customer history")

    def schedule():
        learner.get_by_placeholder("DELETE", exact=True).fill("DELETE")
        submit_and_wait(learner, learner.get_by_role("button", name="ثبت درخواست حذف حساب"),
                        "/auth/deletion-request/")
        expect(learner.get_by_placeholder("KEEP", exact=True)).to_be_visible()

    schedule()
    learner.get_by_placeholder("KEEP", exact=True).fill("KEEP")
    submit_and_wait(learner, learner.get_by_role("button", name="لغو درخواست حذف حساب"),
                    "/auth/deletion-request/cancel/")
    learner.reload()
    expect(learner.get_by_placeholder("DELETE", exact=True)).to_be_visible()
    schedule()
    # Advance synthetic deadlines inside the disposable stack only.
    run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
from datetime import timedelta
from django.core.files.base import ContentFile
from django.core.management import call_command
from django.utils import timezone
from accounts.models import User
from offline_sync.models import OfflineDraft
from voice_lab.models import VoiceRecording
user = User.objects.get(email="learner@example.invalid")
past = timezone.now() - timedelta(days=61)
user.data_export_requests.update(completed_at=past)
draft = OfflineDraft.objects.create(user=user, is_archived=True)
OfflineDraft.objects.filter(pk=draft.pk).update(server_updated_at=past)
audio = VoiceRecording.objects.create(learner=user, expires_at=past, retention_policy="7_days")
audio.audio_file.save("rehearsal.webm", ContentFile(b"synthetic audio"))
name, storage = audio.audio_file.name, audio.audio_file.storage
call_command("purge_stale_drafts", dry_run=True)
call_command("purge_expired_data", dry_run=True)
assert storage.exists(name) and OfflineDraft.objects.filter(pk=draft.pk).exists()
call_command("purge_stale_drafts")
assert not OfflineDraft.objects.filter(pk=draft.pk).exists()
assert OfflineDraft.objects.filter(user=user, is_archived=False).exists()
assert user.deletion_requests.filter(status="pending").update(scheduled_for=past) == 1
""")
    assert learner.request.get(exported.value.url).status == 410
    run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
from django.core.management import call_command
from accounts.models import User
from voice_lab.models import VoiceRecording
user = User.objects.get(email="learner@example.invalid")
recording = VoiceRecording.objects.get(learner=user)
name, storage = recording.audio_file.name, recording.audio_file.storage
call_command("purge_expired_data")
assert not storage.exists(name)
assert user.deletion_requests.filter(status="completed").exists()
assert not user.data_export_requests.exists()
""")
    assert learner.request.get(origin + "/backend/api/privacy/preferences/").status in (401, 403)
    assert operator.request.get(origin + "/backend/api/support/queue/").status == 200
    print("PASS cancellation, expiry, archive and audio cleanup, closure and session rejection")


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
from marketplace.models import PaymentTransaction
from offline_sync.models import OfflineDraft
owner = get_user_model().objects.create_user("learner@example.invalid", password)
PaymentTransaction.objects.create(user=owner, order_type="wallet_topup", status="failed",
    amount_toman=12000, amount_rial=120000, authority="private-gateway-data")
OfflineDraft.objects.create(user=owner, title="private-draft-title", server_version=7,
    is_conflict=True, content_json={"text": "private-essay"})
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
        reply = "وضعیت پرداخت ناموفق ثبت شده است. در صورت کسر وجه، پیگیری مالی لازم است."
        note = "Private rehearsal note"
        login(learner, origin, "learner@example.invalid", password, "/support", "fa")
        assert learner.request.get(origin + "/backend/api/support/queue/").status == 403
        learner.locator('input[name="title"]').fill(title)
        learner.locator('select[name="category"]').select_option("payments")
        learner.get_by_role("button", name="نمایش تراکنش‌های اخیر").click()
        learner.locator('select[name="reference"]').select_option(index=1)
        learner.locator('textarea[name="description"]').fill("رسید را پیدا نمی‌کنم.")
        learner.get_by_role("button", name="ثبت درخواست", exact=True).click()
        expect(learner.get_by_text("درخواست ثبت شد.", exact=True)).to_be_visible()
        login(operator, origin, "agent@example.invalid", password, "/operations/support", "fa")
        operator.get_by_role("button", name=title).click()
        check = operator.get_by_role("button", name="بررسی وضعیت", exact=True)
        expect(check).to_have_count(0)
        operator.get_by_role("button", name="پذیرش درخواست", exact=True).click()
        expect(operator.get_by_text("درخواست به شما واگذار شد.", exact=True)).to_be_visible()
        with operator.expect_response(lambda r: r.url.endswith("/record/")) as payment:
            check.click()
        assert set(payment.value.json()) == {"status", "updated_at"}
        expect(operator.get_by_text("ناموفق / انصراف", exact=False)).to_be_visible()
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
        print("PASS failed payment, restart, assignment, reply, closure and private history")

        draft_title = "آخرین تغییرات نگارش پیدا نمی‌شود"
        learner.locator('input[name="title"]').fill(draft_title)
        learner.locator('select[name="category"]').select_option("drafts")
        learner.get_by_role("button", name="نمایش پیش‌نویس‌های اخیر").click()
        learner.locator('select[name="reference"]').select_option(index=1)
        learner.locator('textarea[name="description"]').fill("ذخیره انجام نشد.")
        learner.get_by_role("button", name="ثبت درخواست", exact=True).click()
        expect(learner.get_by_role("heading", name=draft_title)).to_be_visible()
        expect(learner.get_by_text("برای بررسی کارشناس ارجاع شد.", exact=True)).to_be_visible()
        operator.reload()
        operator.get_by_role("button", name=draft_title).click()
        operator.get_by_role("button", name="پذیرش درخواست", exact=True).click()
        with operator.expect_response(lambda r: r.url.endswith("/record/")) as draft:
            check.click()
        assert set(draft.value.json()) == {"status", "version", "updated_at"}
        assert draft.value.json()["version"] == 7
        expect(operator.get_by_text("تداخل نسخه‌ها", exact=False)).to_be_visible()
        expect(operator.get_by_text("private-draft-title", exact=False)).to_have_count(0)
        expect(operator.get_by_text("private-essay", exact=False)).to_have_count(0)
        operator.get_by_role("button", name="بازگرداندن به صف", exact=True).click()
        expect(operator.get_by_text("درخواست به صف بازگشت.", exact=True)).to_be_visible()
        expect(check).to_have_count(0)
        print("PASS draft conflict, limited status fields and release")
        verify_data_controls(learner, operator, origin, run, note, reply)


if __name__ == "__main__":
    main()
