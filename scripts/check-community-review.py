"""Exercise community decisions in a temporary, loopback-only stack."""
import json
import secrets

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login
from private_release_stack import private_release_stack


def main():
    expect.set_options(timeout=20000)
    with private_release_stack(__doc__, community_rehearsal=True) as (origin, run, restart), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        password = secrets.token_urlsafe(32)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
import json, sys
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from audit.admin_policy import GROUP_MODERATOR
password = json.load(sys.stdin)
create = get_user_model().objects.create_user
create("author@example.invalid", password, first_name="Author")
create("reader@example.invalid", password, first_name="Reader")
group = Group.objects.get_or_create(name=GROUP_MODERATOR)[0]
for name in ("first", "second"):
    create(name+"@example.invalid", password, is_staff=True).groups.add(group)
""", input=json.dumps(password), text=True)

        def session(name, path):
            page = fresh(browser).new_page()
            page.set_default_timeout(20000)
            login(page, origin, name + "@example.invalid", password, path, "fa")
            return page

        title = "تمرین مکالمه در کلاس"
        author = session("author", "/community")
        author.get_by_role("button", name="ارسال نوشته جدید").click()
        author.get_by_label("عنوان نوشته").fill(title)
        author.get_by_label("متن نوشته").fill("چگونه برای مکالمه در کلاس تمرین کنیم؟")
        author.get_by_role("button", name="انتشار نوشته", exact=True).click()
        expect(author.get_by_role("heading", name=title)).to_be_visible()
        reader = session("reader", "/community")
        reader.set_viewport_size({"width": 390, "height": 844})
        expect(reader.get_by_role("heading", name=title)).to_be_visible()
        assert reader.request.get(origin + "/backend/api/moderation/queue/").status == 403
        reader.get_by_text("گزارش یا مسدودسازی نویسنده نوشته", exact=True).click()
        reader.get_by_label("دلیل گزارش").select_option("spam_or_solicitation")
        reader.get_by_label("توضیح اختیاری").fill("Private report")
        reader.get_by_role("button", name="ثبت گزارش", exact=True).click()
        expect(reader.get_by_text("گزارش برای بررسی ثبت شد.", exact=True)).to_be_visible()
        reader.get_by_role("button", name="مسدود کردن Author", exact=True).click()
        expect(reader.get_by_text("هنوز نوشته‌ای در این بخش منتشر نشده است.")).to_be_visible()
        reader.reload()
        reader.locator("summary").filter(has_text="کاربران مسدودشده").click()
        reader.get_by_role("button", name="رفع مسدودیت Author").click()
        expect(reader.get_by_role("heading", name=title)).to_be_visible()
        print("PASS posting, reporting, learner queue denial and persisted block and unblock")

        first = session("first", "/operations/moderation")
        first.get_by_text("مشاهده محتوای گزارش‌شده و توضیحات خصوصی", exact=True).click()
        expect(first.get_by_text("Private report", exact=True)).to_be_visible()
        first.locator('select[name="action"]').select_option("content_removed")
        first.get_by_label("یادداشت خصوصی ناظر").fill("Internal reasoning")
        first.get_by_role("button", name="ثبت تصمیم", exact=True).click()
        expect(first.get_by_text("تصمیم نظارت ثبت شد.", exact=True)).to_be_visible()
        reader.reload()
        expect(reader.get_by_text("هنوز نوشته‌ای در این بخش منتشر نشده است.")).to_be_visible()
        author.reload()
        author.locator("summary").filter(has_text="تصمیم‌های نظارت").click()
        author.get_by_label("توضیح اعتراض").fill("این پرسش مربوط به تمرین درس است.")
        author.get_by_role("button", name="ثبت اعتراض", exact=True).click()
        expect(author.get_by_text("در انتظار بررسی اعتراض", exact=True)).to_be_visible()
        result = author.request.get(origin + "/backend/api/moderation/decisions/")
        assert result.ok and "Private report" not in result.text() and "Internal reasoning" not in result.text()
        first.get_by_role("button", name="اعتراض‌ها", exact=True).click()
        expect(first.get_by_text("پرونده‌ای در انتظار بررسی شما نیست.", exact=True)).to_be_visible()
        print("PASS removal, private decision details, author appeal and independent review requirement")

        restart()
        second = session("second", "/operations/moderation")
        second.get_by_role("button", name="اعتراض‌ها", exact=True).click()
        second.locator('select[name="action"]').select_option("restored")
        message = "نوشته آموزشی بازگردانده شد."
        second.get_by_label("توضیح برای نویسنده").fill(message)
        second.get_by_role("button", name="ثبت نتیجه اعتراض", exact=True).click()
        expect(second.get_by_text("نتیجه اعتراض برای نویسنده ثبت شد.", exact=True)).to_be_visible()
        author.reload()
        author.locator("summary").filter(has_text="تصمیم‌های نظارت").click()
        expect(author.get_by_text(message, exact=True)).to_be_visible()
        reader.reload()
        expect(reader.get_by_role("heading", name=title)).to_be_visible()
        log = second.request.get(origin + "/backend/api/moderation/audit-logs/")
        assert [entry["action"] for entry in log.json()] == ["restored", "appeal_submitted", "content_removed"]
        print("PASS restart, second reviewer, restored post, author notification and audit history")


if __name__ == "__main__":
    main()
