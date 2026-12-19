"""Shared accounts and classroom fixtures for isolated release rehearsals."""
import json
import re
import subprocess
from urllib.parse import urlsplit

from playwright.sync_api import expect

TEACHER = "teacher@example.invalid"


def seed_class(run, password):
    run("exec", "-T", "api", "python", "manage.py", "import_taxonomy")
    code = """
import json, sys
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.utils import timezone
from teachers.services import TeacherClassService
from teachers.assignment_services import AssignmentService
from questions.models import Question, QuestionObjective, QuestionVersion
from taxonomy.models import TaxonomyNode
from marketplace.models import SessionBooking
User = get_user_model()
teacher = User.objects.create_user(email='teacher@example.invalid', password=sys.stdin.read(),
                                   role='teacher', is_teacher_verified=True)
learner = User.objects.get(email='learner-en@example.invalid')
group = TeacherClassService.create_class(teacher=teacher, title='Journey class', subject='English', level='B1', max_capacity=5)
invite = TeacherClassService.invite_learner(teacher, str(group.id), learner)
TeacherClassService.accept_invite(learner, invite.invite_code)
question = Question.objects.create(slug='rehearsal-writing', created_by=teacher)
version = QuestionVersion.objects.create(question=question, version_number=1, status='draft',
    question_type='short_answer', cefr_level='B1', difficulty=3, title_en='Use a comparison', title_fa='مقایسه',
    prompt_en='Compare two journeys.', prompt_fa='دو سفر را مقایسه کنید.',
    instructions_en='Type your answer.', instructions_fa='پاسخ را بنویسید.', source_title='Journey rehearsal',
    learner_payload={'placeholder':'Your answer'}, answer_key={'accepted':['shorter']}, source_origin='original',
    license_type='original', author=teacher)
objective = TaxonomyNode.objects.filter(kind=TaxonomyNode.Kind.OBJECTIVE, status=TaxonomyNode.Status.ACTIVE).first()
QuestionObjective.objects.create(version=version, objective=objective, is_primary=True)
version.publish(teacher)
assignment = AssignmentService.create_assignment_draft(teacher=teacher, class_id=str(group.pk), title='Journey writing exercise')
AssignmentService.set_assignment_questions(teacher=teacher, assignment_id=str(assignment.pk),
    questions_data=[{'question_version_id':str(version.pk),'points':10}])
AssignmentService.configure_delivery(teacher=teacher, assignment_id=str(assignment.pk),
    due_date=timezone.now()+timedelta(days=1), max_attempts=1)
AssignmentService.publish_assignment(teacher=teacher, assignment_id=str(assignment.pk))
start = timezone.now()+timedelta(days=1)
booking = SessionBooking.objects.create(learner=learner, teacher=teacher, scheduled_start=start,
    scheduled_end=start+timedelta(minutes=45), rate_toman=0, status='confirmed')
print(json.dumps({'group':str(group.pk),'assignment':str(assignment.pk),'booking':str(booking.pk)}))
"""
    result = run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", code,
                 input=password, text=True, stdout=subprocess.PIPE)
    return json.loads(result.stdout.strip().splitlines()[-1])


def fresh(browser):
    context = browser.new_context(ignore_https_errors=True, service_workers="block", permissions=["microphone"])
    context.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).hostname == "127.0.0.1" else route.abort())
    return context


def submit_and_wait(page, button, suffix, *, read_json=True):
    with page.expect_response(lambda r: r.request.method == "POST" and urlsplit(r.url).path.endswith(suffix)) as posted:
        button.click()
    response = posted.value
    if response.status == 429 and suffix == "/answers/":
        delay = int(response.headers["retry-after"])
        assert 0 <= delay <= 60, delay
        retry = page.get_by_role("button", name=re.compile("Retry saving answer|تلاش دوباره برای ذخیره"))
        expect(retry).to_be_enabled()
        page.wait_for_timeout((delay + 1) * 1000)
        with page.expect_response(lambda r: r.request.method == "POST" and r.url.endswith(suffix)) as retried:
            retry.click()
        response = retried.value
    assert response.ok, (suffix, response.status, response.text()[:250])
    return response.json() if read_json else None


def register(page, origin, locale, password, role="learner", *, invitation=None):
    email = f"{role}-{locale}@example.invalid"
    page.goto(origin + ("/en" if locale == "en" else "/"))
    url = "/auth/register" + ("?locale=en" if locale == "en" else "")
    page.locator(f'a[href="{url}"]').first.click()
    expect(page.locator("html")).to_have_attribute("lang", locale)
    expect(page.locator("html")).to_have_attribute("dir", "ltr" if locale == "en" else "rtl")
    form = page.locator("form").filter(has=page.locator("#register-email"))
    form.locator(f'input[name="role"][value="{role}"]').check()
    if invitation is not None:
        form.locator("#register-invitation").fill(invitation)
    form.locator("#register-email").fill(email)
    form.locator("#register-password").fill(password)
    for check in form.locator('input[type="checkbox"]').all():
        check.check()
    submit_and_wait(page, form.locator('[type="submit"]'), "/auth/register/", read_json=False)
    account = page.context.request.get(origin + "/backend/api/auth/me/").json()
    assert account["preferred_locale"] == locale and account["role"] == role
    return email


def login(page, origin, email, password, destination, locale):
    page.goto(origin + "/auth/login?locale=" + locale + "&next=" + destination)
    page.locator("#login-email").fill(email)
    page.locator("#login-password").fill(password)
    submit_and_wait(page, page.locator('form button[type="submit"]'), "/auth/login/", read_json=False)
    page.wait_for_url(origin + destination)


def logout(page):
    assert page.evaluate("""async () => {
        const {csrf_token} = await (await fetch('/backend/api/auth/csrf/')).json();
        return (await fetch('/backend/api/auth/logout/', {method:'POST', headers:{'X-CSRFToken':csrf_token}})).ok;
    }""")
