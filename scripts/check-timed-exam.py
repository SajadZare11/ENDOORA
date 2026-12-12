"""Rehearse a timed written and spoken exam in disposable HTTPS containers."""
import io
import re
import secrets
from xml.etree import ElementTree
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright

from private_classroom import TEACHER, fresh, login, logout, register, seed_class, submit_and_wait
from private_release_stack import private_release_stack


TEXT = "The second journey took longer because our train was delayed."
FEEDBACK = ["Good comparison.", "Clear pronunciation."]


def prepare(run, password):
    group = seed_class(run, password)["group"]
    code = """
import sys
from django.contrib.auth import get_user_model
from teachers.services import TeacherClassService
from questions.models import Question, QuestionObjective, QuestionVersion
from taxonomy.models import TaxonomyNode

teacher = get_user_model().objects.get(email='teacher@example.invalid')
learner = get_user_model().objects.get(email='learner-fa@example.invalid')
invite = TeacherClassService.invite_learner(teacher, sys.stdin.read(), learner)
TeacherClassService.accept_invite(learner, invite.invite_code)
objective = TaxonomyNode.objects.filter(kind=TaxonomyNode.Kind.OBJECTIVE, status=TaxonomyNode.Status.ACTIVE).first()
for kind, title in [('long_writing', 'نگارش سفر'), ('speaking', 'گفتار سفر')]:
    question = Question.objects.create(slug='timed-' + kind, created_by=teacher)
    version = QuestionVersion.objects.create(question=question, version_number=1, status='draft',
        question_type=kind, cefr_level='B1', difficulty=3, title_en='Journey ' + kind, title_fa=title,
        prompt_en='Compare your journeys.', prompt_fa='دو سفر خود را مقایسه کنید.',
        instructions_en='Describe differences.', instructions_fa='تفاوت‌ها را توصیف کنید.',
        source_title='Timed rehearsal', learner_payload={'placeholder':'Your answer'},
        rubric={'criteria':['Clarity']}, source_origin='original', license_type='original', author=teacher)
    QuestionObjective.objects.create(version=version, objective=objective, is_primary=True)
    version.publish(teacher)
"""
    run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", code, input=group, text=True)


def button(page, name):
    return page.get_by_role("button", name=re.compile(name))


def publish(teacher, origin, password):
    login(teacher, origin, TEACHER, password, "/teacher/online-exams/create", "fa")
    teacher.locator('input[placeholder*="Top Notch"]').fill("Journey timed exam")
    teacher.locator('select[aria-label="تخصیص به کلاس"]').select_option(label="Journey class")
    button(teacher, "۲. تنظیمات").click()
    teacher.get_by_text("حالت تمرینی (Practice)", exact=True).click()
    button(teacher, "۳. مرور سوالات").click()
    for title in ("نگارش سفر", "گفتار سفر"):
        teacher.get_by_role("checkbox", name=re.compile(title)).check()
    exam = submit_and_wait(teacher, button(teacher, "ذخیره و ساخت آزمون"), "/online-exams/")
    teacher.wait_for_url(origin + "/teacher/online-exams/" + exam["id"])
    submit_and_wait(teacher, button(teacher, "انتشار عمومی آزمون"), "/publish/")
    print("PASS teacher created and published a timed class exam with two bank questions", flush=True)
    return exam


def complete(page, lobby, api):
    page.goto(lobby)
    attempt = submit_and_wait(page, button(page, "ورود به آزمون و شروع زمان"), "/submissions/")
    assert attempt["time_limit_expires_at"]
    receipt = api + "submissions/" + attempt["id"] + "/"
    page.wait_for_url(lobby + "/take")
    page.route("**/answers/", lambda route: route.abort(), times=1)
    essay = page.locator("textarea")
    essay.fill(TEXT)
    retry = button(page, "تلاش دوباره برای ذخیره")
    expect(retry).to_be_visible()
    page.reload()
    expect(essay).to_have_value(TEXT)
    submit_and_wait(page, retry, "/answers/")
    saved = page.context.request.get(receipt).json()
    assert len(saved["answers"]) == 1 and saved["answers"][0]["student_response"]["text"] == TEXT
    page.goto(lobby)
    button(page, "ادامه آزمون").click()
    expect(essay).to_have_value(TEXT)
    assert page.context.request.get(receipt).json()["time_limit_expires_at"] == attempt["time_limit_expires_at"]
    print("PASS failed write, reload, retry and resume kept the answer and original deadline", flush=True)
    button(page, "سوال بعدی").click()
    button(page, "شروع ضبط صدا").click()
    stop = button(page, "توقف ضبط")
    expect(stop).to_be_visible()
    page.wait_for_timeout(1600)
    stop.click()
    submit_and_wait(page, button(page, "ارسال پاسخ صوتی برای مدرس"), "/answers/")
    page.once("dialog", lambda dialog: dialog.accept())
    submitted = submit_and_wait(page, button(page, "اتمام و ثبت نهایی آزمون"), "/submit/")
    assert submitted["submitted_at"] and len(submitted["answers"]) == 2
    expect(page.get_by_text(attempt["id"], exact=True)).to_be_visible()
    duplicate = page.evaluate("""async url => {
        const {csrf_token} = await (await fetch('/backend/api/auth/csrf/')).json();
        return (await fetch(url, {method:'POST', headers:{'X-CSRFToken':csrf_token}})).json();
    }""", receipt + "submit/")
    assert duplicate["submitted_at"] == submitted["submitted_at"]
    return attempt["id"], receipt


def grade(teacher, origin, exam_id, attempt_id, api):
    detail = origin + "/teacher/online-exams/" + exam_id
    teacher.goto(detail)
    button(teacher, "پاسخ‌نامه‌ها و نتایج").click()
    teacher.locator(f'a[href$="/submissions/{attempt_id}"]').click()
    expect(teacher.get_by_text(TEXT, exact=True)).to_be_visible()
    audio = teacher.locator("audio")
    expect(audio).to_be_visible()
    playback = audio.evaluate("node => node.src")
    assert playback.startswith(origin + "/")
    recording = teacher.context.request.get(playback)
    assert recording.ok and len(recording.body()) > 1000
    teacher.wait_for_function("document.querySelector('audio').readyState >= 1")
    audio.evaluate("node => node.play()")
    teacher.wait_for_function("document.querySelector('audio').currentTime > 0")
    audio.evaluate("node => node.pause()")
    for i, score in enumerate(("8", "9")):
        teacher.locator('input[type="number"]').nth(i).fill(score)
        teacher.locator('input[placeholder*="نکات قوت"]').nth(i).fill(FEEDBACK[i])
        with teacher.expect_response(lambda r: r.request.method == "GET" and r.url.endswith("/" + attempt_id + "/")) as refreshed:
            button(teacher, "ثبت نمره").nth(i).click()
        result = refreshed.value.json()
        assert (result["status"] == "manually_graded") == (i == 1)
    assert float(result["total_score"]) == 17 and float(result["max_possible_score"]) == 20
    teacher.goto(detail + "/analytics")
    expect(teacher.get_by_role("table")).to_be_visible()
    expect(teacher.get_by_role("row")).to_have_count(3)
    report = teacher.context.request.get(api + "analytics/").json()
    assert report["average"] == 85 and report["graded"] == 1
    assert sorted(report["by_type"].values()) == [80, 90]
    with teacher.expect_download() as excel:
        teacher.locator('a[href$="/export_excel/"]').click()
    with ZipFile(io.BytesIO(excel.value.path().read_bytes())) as book:
        summary = ElementTree.fromstring(book.read("xl/worksheets/sheet1.xml"))
        row = next(row for row in summary.iterfind(".//{*}row") if "learner-en@example.invalid" in "".join(row.itertext()))
        assert float(row.find("{*}c[@r='D" + row.attrib["r"] + "']/{*}v").text) == 17
    with teacher.expect_download() as pdf:
        teacher.locator('a[href$="/export_pdf_summary/"]').click()
    assert pdf.value.path().read_bytes().startswith(b"%PDF")
    print("PASS audio playback, two grades, real analytics, 17/20 workbook and PDF export", flush=True)
    return playback


def expire_second_attempt(page, run, api):
    attempt = submit_and_wait(page, button(page, "ورود به آزمون و شروع زمان"), "/submissions/")
    expect(page.locator("textarea")).to_have_value("")
    with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/answers/")) as saved:
        page.locator("textarea").fill("A different learner's response.")
    assert saved.value.ok
    # Shorten only this disposable test attempt, then let the actual countdown run.
    code = """
import sys
from datetime import timedelta
from django.utils import timezone
from online_exams.models import ExamSubmission
attempt = ExamSubmission.objects.get(pk=sys.stdin.read(), student__email='learner-fa@example.invalid')
attempt.time_limit_expires_at = timezone.now() + timedelta(seconds=6)
attempt.save(update_fields=['time_limit_expires_at'])
"""
    run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", code,
        input=attempt["id"], text=True)
    with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith("/submit/")) as submitted:
        page.reload()
    assert submitted.value.ok
    expect(page.get_by_text(attempt["id"], exact=True)).to_be_visible()
    receipt = page.context.request.get(api + "submissions/" + attempt["id"] + "/").json()
    assert receipt["is_late"] and receipt["submitted_at"]
    assert len(receipt["answers"]) == 1 and receipt["answers"][0]["student_response"]["text"] == "A different learner's response."
    print("PASS second learner's timer submitted only their saved response at expiry", flush=True)


def main():
    password = secrets.token_urlsafe(27)
    with private_release_stack(__doc__) as (origin, run, _), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
        "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
    ]) as browser:
        learner = fresh(browser).new_page()
        other = fresh(browser).new_page()
        register(learner, origin, "en", password)
        second = register(other, origin, "fa", password)
        other.context.close()
        prepare(run, password)
        teacher = fresh(browser).new_page()
        teacher.on("dialog", lambda dialog: dialog.accept())
        exam = publish(teacher, origin, password)
        api = origin + "/backend/api/online-exams/" + exam["id"] + "/"
        path = "/exam/" + exam["access_code"]
        attempt_id, receipt = complete(learner, origin + path, api)
        playback = grade(teacher, origin, exam["id"], attempt_id, api)
        learner.reload()
        for message in FEEDBACK:
            expect(learner.get_by_text(message, exact=True)).to_be_visible()
        expect(learner.get_by_text("17 / 20", exact=True)).to_be_visible()
        learner.evaluate("id => sessionStorage.setItem('exam_' + id + '_draft', 'previous user')", attempt_id)
        logout(learner)
        login(learner, origin, second, password, path, "fa")
        expect(button(learner, "ورود به آزمون و شروع زمان")).to_be_visible()
        assert not learner.evaluate("id => sessionStorage.getItem('exam_' + id + '_draft')", attempt_id)
        for url in (receipt, playback, api + "export_excel/", api + "analytics/", api + "export_pdf_summary/"):
            assert learner.context.request.get(url).status in (403, 404)
        print("PASS released feedback and shared-device isolation of drafts, results, audio and export", flush=True)
        expire_second_attempt(learner, run, api)
        report = teacher.context.request.get(api + "analytics/").json()
        assert report["learners"] == 2 and report["pending"] == 1
        assert report["average"] == 85 and report["graded"] == 1 and report["pass_rate"] == 100
        teacher.goto(origin + "/teacher/online-exams/" + exam["id"])
        submit_and_wait(teacher, button(teacher, "بستن آزمون"), "/close/")
        learner.goto(origin + path)
        expect(learner.get_by_text("این آزمون بسته شده است.")).to_be_visible()
        print("PASS pending work excluded from grades, teacher closure shown to learner", flush=True)


if __name__ == "__main__":
    main()
