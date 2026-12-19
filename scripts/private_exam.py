"""Create and publish a two-question exam in a disposable classroom."""
import re

from private_classroom import TEACHER, login, seed_class, submit_and_wait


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
