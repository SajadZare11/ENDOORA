"""Shared lesson save and recovery assertions for disposable local accounts."""
import re

from playwright.sync_api import expect

from private_classroom import submit_and_wait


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
