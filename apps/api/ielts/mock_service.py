"""Shared exam eligibility, scoring and deadline rules for requests and scheduled work."""
from datetime import timedelta
from threading import Lock

from django.db import transaction
from django.utils import timezone

from .models import FullMock, IELTSQuestionType, IELTSTest
from .scoring import calculate_ielts_band
from .services import REQUIRED_QUALITY_CHECKLIST_KEYS, grade_question_set, has_answer, normalize_ielts_answer

SKILLS = ("listening", "reading", "writing", "speaking")
_catalog_build = Lock()


def _catalog_version():
    """PostgreSQL row versions also change on bulk edits that skip model hooks."""
    from django.db import connection
    from .models import IELTSSection, IELTSPassageTask, IELTSQuestionGroup, IELTSQuestion

    if connection.vendor != "postgresql" or connection.in_atomic_block:
        return None
    # Read all five version sets in one snapshot. Only fixed model metadata is
    # used as SQL identifiers. Neither answer text nor learner rows enter the key.
    queries = []
    for model in (IELTSTest, IELTSSection, IELTSPassageTask, IELTSQuestionGroup, IELTSQuestion):
        table = connection.ops.quote_name(model._meta.db_table)
        pk = connection.ops.quote_name(model._meta.pk.column)
        queries.append(f"(SELECT md5(string_agg({pk}::text || ':' || xmin::text, ',' ORDER BY {pk})) FROM {table})")
    with connection.cursor() as cursor:
        cursor.execute("SELECT " + ", ".join(queries))
        return ".".join(value or "empty" for value in cursor.fetchone())


def mock_catalog():
    """Reuse only the public listing. Starting and grading always revalidate the paper."""
    from django.core.cache import cache

    version = _catalog_version()
    if version:
        key = "ielts:mock-catalog:v1:" + version
        hit = cache.get(key)
        if hit is not None:
            return hit
    else:
        return _build_catalog()
    # Only one thread per worker should materialize the question tree on a
    # cold miss. Recheck the version if another thread has been building it.
    with _catalog_build:
        version = _catalog_version()
        key = "ielts:mock-catalog:v1:" + version
        hit = cache.get(key)
        if hit is not None:
            return hit
        tests = _build_catalog()
        if version == _catalog_version():
            cache.set(key, tests, timeout=120)
        return tests


def _build_catalog():
    return [{"id": t.pk, "title": t.title_en, "minutes": sum(s.duration_minutes for s in t.sections.all())}
            for t in available_tests() if eligible(t)]


def available_tests():
    return IELTSTest.objects.filter(status="published", is_locked=True, reviewed_at__isnull=False,
                                    author__isnull=False, reviewed_by__isnull=False).prefetch_related(
        "sections__passages_tasks__question_groups__questions"
    )


def tasks(section):
    return section.passages_tasks.all()


def questions(section):
    return [q for task in tasks(section) for group in task.question_groups.all() for q in group.questions.all()]


def valid_question(question):
    kind = question.group.question_type
    if kind not in IELTSQuestionType.values or kind.startswith(("writing_", "speaking_")):
        return False
    if question.max_score != 1 or not question.prompt_text.strip():
        return False
    answers = question.correct_answers
    if not isinstance(answers, list) or not answers or any(not isinstance(a, str) for a in answers):
        return False
    keys = {normalize_ielts_answer(a) for a in answers}
    if "" in keys:
        return False
    # Match the choice identifiers rendered by QuestionInput.
    options = question.options or question.group.heading_options
    if not isinstance(options, list):
        return False
    if not options:
        return kind not in ("multiple_choice_single", "multiple_choice_multiple")
    choices = set()
    for option in options:
        if isinstance(option, str):
            identifier = option.split(". ", 1)[0].split(") ", 1)[0]
        elif isinstance(option, dict) and isinstance(option.get("text"), str) and option["text"].strip():
            identifier = option.get("id")
        else:
            return False
        if not isinstance(identifier, str) or len(identifier) > 500:
            return False
        key = normalize_ielts_answer(identifier)
        if not key or key in choices:
            return False
        choices.add(key)
    if kind == "multiple_choice_multiple":
        return 2 <= len(keys) <= 40 and keys.issubset(choices)
    return bool(keys & choices)


def eligible(test):
    if test.author_id == test.reviewed_by_id or len(test.copyright_source.strip()) < 10:
        return False
    if not isinstance(test.quality_checklist, dict):
        return False
    if not all(test.quality_checklist.get(k) is True for k in REQUIRED_QUALITY_CHECKLIST_KEYS):
        return False
    sections = list(test.sections.all())
    if tuple(s.section_type for s in sections) != SKILLS or any(not s.duration_minutes for s in sections):
        return False
    if not sections[0].audio_media_url or not sections[0].audio_script.strip():
        return False
    for section in sections[:2]:
        items = questions(section)
        if sorted(q.question_number for q in items) != list(range(1, 41)):
            return False
        if not all(valid_question(q) for q in items):
            return False
    for section, count in zip(sections[2:], (2, 3)):
        if [task.order for task in tasks(section)] != list(range(1, count + 1)):
            return False
        if any(not task.content_text.strip() for task in tasks(section)):
            return False
    return True


def grade_objective(mock, section):
    answers = mock.answers.get(section.section_type, {})
    breakdown = []
    for task in tasks(section):
        items = [q for group in task.question_groups.all() for q in group.questions.all()]
        marks = [correct for correct, _ in grade_question_set(items, answers).values()]
        blank = sum(not has_answer(answers.get(str(q.pk))) for q in items)
        breakdown.append({"part": task.order, "total": len(items), "correct": sum(marks), "blank": blank})
    correct = sum(row["correct"] for row in breakdown)
    blank = sum(row["blank"] for row in breakdown)
    total = sum(row["total"] for row in breakdown)
    band = calculate_ielts_band(correct, total, section.section_type, mock.test.test_type, attempted=blank < total)
    return {"correct": correct, "total": total, "blank": blank, "parts": breakdown, "band": float(band)}


def advance(mock, sections, now, expired=False):
    base = mock.deadline if expired else now
    mock.section += 1
    if mock.section == len(SKILLS):
        mock.finished_at = base
        mock.scores = {s.section_type: grade_objective(mock, s) for s in sections[:2]}
    else:
        mock.deadline = base + timedelta(minutes=sections[mock.section].duration_minutes)
    mock.revision += 1
    mock.save()


def expire(mock, sections):
    now = timezone.now()
    while not mock.finished_at and mock.deadline <= now:
        advance(mock, sections, now, expired=True)


def settle_overdue_mocks(*, learner=None):
    """Catch up using the original deadlines, even when the browser never returns."""
    due = FullMock.objects.filter(finished_at=None, deadline__lte=timezone.now())
    if learner is not None:
        due = due.filter(learner=learner)
    changed = 0
    tests = available_tests().filter(pk__in=due.values("test_id"))
    for test in tests.iterator(chunk_size=20):
        if not eligible(test):
            continue
        sections = list(test.sections.all())
        attempts = due.filter(test=test)
        for pk in attempts.values_list("pk", flat=True).iterator():
            with transaction.atomic():
                # Another worker or the learner may have advanced since the scan.
                mock = attempts.select_for_update().filter(pk=pk).first()
                if mock is not None:
                    mock.test = test
                    expire(mock, sections)
                    changed += 1
    return changed
