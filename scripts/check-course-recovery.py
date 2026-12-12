"""Rehearse progress recovery and review scheduling with disposable learner accounts."""
import re
import secrets

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login, logout, register, submit_and_wait
from private_release_stack import private_release_stack


def seed(run):
    code = """
from courses.services import CourseService
from django.contrib.auth import get_user_model
from django.utils import timezone
from srs.models import SrsItem
CourseService.seed_initial_courses()
student = get_user_model().objects.get(email="learner-en@example.invalid")
SrsItem.objects.create(learner=student, term="itinerary", meaning_fa="برنامه سفر",
    example_sentence="I checked my itinerary.", due_at=timezone.now())
"""
    run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", code)


def home(page, origin):
    response = page.context.request.get(origin + "/backend/api/dashboard/home/", max_redirects=0)
    assert response.ok, response.status
    return response.json()


def complete(page, origin, slug, correct, percent, locale):
    course = "/courses/" + slug
    page.goto(origin + "/courses")
    expect(page.locator("html")).to_have_attribute("lang", locale)
    expect(page.locator("html")).to_have_attribute("dir", "ltr" if locale == "en" else "rtl")
    page.locator(f'a[href="{course}"]').first.click()
    lesson = page.locator(f'a[href^="{course}/lessons/"]').first
    lesson_path = lesson.get_attribute("href")
    lesson.click()
    page.wait_for_url(origin + lesson_path)
    expect(page.locator("html")).to_have_attribute("lang", locale)
    page.get_by_role("button", name=re.compile("Formative Quiz|آزمون سنجش")).first.click()
    page.get_by_role("button", name=re.compile(correct)).click()
    page.route("**/complete/", lambda route: route.abort(), times=1)
    page.get_by_role("button", name=re.compile("Finish lesson|پایان درس")).click()
    retry = page.get_by_role("button", name=re.compile("Retry saving|تلاش دوباره برای ذخیره"))
    expect(retry).to_be_visible()
    before = home(page, origin)
    assert not before["active_course"]
    result = submit_and_wait(page, retry, "/complete/")
    assert result["progress_percent"] == percent and result["quiz_score"] == 100, result
    assert result["awarded_xp"] == 25
    expect(page.get_by_text(re.compile("Lesson saved to your account|نتیجه در حساب شما"))).to_be_visible()
    page.reload()
    expect(page.get_by_text(re.compile(r"(Completed|تکمیل شده) · 100%"))).to_be_visible()
    page.goto(origin + course)
    expect(page.get_by_text(re.compile("Course progress|پیشرفت دوره"))).to_contain_text(f"{percent}%")
    page.goto(origin + "/dashboard")
    expect(page.locator(f'a[href="{course}"]').first).to_be_visible()
    after = home(page, origin)
    assert after["active_course"]["progress_percent"] == percent
    assert after["xp"] == before["xp"] + 25
    print(f"PASS {slug} retry, quiz, reload, syllabus and dashboard at {percent}%, 25 XP", flush=True)
    return lesson_path


def review(page, origin):
    page.goto(origin + "/review")
    expect(page.get_by_role("heading", name="itinerary")).to_be_visible()
    page.get_by_role("button", name=re.compile("Show Meaning|نمایش معنی")).click()
    good = page.get_by_role("button", name=re.compile(r"Good \(1d\)|خوب \(1 روز\)"))
    page.route("**/srs/review/", lambda route: route.abort(), times=1)
    good.click()
    expect(page.get_by_text(re.compile("Save not confirmed|ذخیره تأیید نشد"))).to_be_visible()
    assert home(page, origin)["srs_due_count"] == 1
    result = submit_and_wait(page, good, "/review/")
    assert result["card"]["repetition"] == 1 and result["new_interval_days"] == 1
    expect(page.get_by_role("heading", name=re.compile("Review Session Complete|مرور نوبت امروز"))).to_be_visible()
    assert home(page, origin)["srs_due_count"] == 0
    print("PASS one interrupted review, one recorded rating, next interval one day", flush=True)


def main():
    password = secrets.token_urlsafe(27)
    with private_release_stack(__doc__) as (origin, run, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        first, second = (fresh(browser).new_page() for _ in range(2))
        email = register(first, origin, "en", password)
        register(second, origin, "fa", password)
        seed(run)
        path = complete(first, origin, "konkur-english-vision-mastery", "I am going to visit", 50, "en")
        assert home(second, origin)["active_course"] is None
        assert not second.context.request.get(origin + "/backend/api" + path + "/").json()["is_completed"]
        assert not second.context.request.get(origin + "/backend/api/srs/today/").json()
        review(first, origin)
        logout(first)
        first.context.close()
        new = fresh(browser).new_page()
        login(new, origin, email, password, "/dashboard", "en")
        expect(new.locator('a[href="/courses/konkur-english-vision-mastery"]').first).to_be_visible()
        assert home(new, origin)["active_course"]["progress_percent"] == 50
        new.goto(origin + path)
        expect(new.get_by_text(re.compile(r"(Completed|تکمیل شده) · 100%"))).to_be_visible()
        new.goto(origin + "/review")
        expect(new.get_by_text(re.compile("No cards are due|اکنون کارتی"))).to_be_visible()
        print("PASS clean browser recovered saved progress and scheduling, second account isolated", flush=True)
        complete(second, origin, "ielts-academic-speaking-and-writing-mastery", "Thesis statement", 100, "fa")


if __name__ == "__main__":
    main()
