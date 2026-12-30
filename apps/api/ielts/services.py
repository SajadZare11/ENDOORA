import re
from decimal import Decimal
from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from ielts.models import (
    IELTSTest,
    IELTSTestStatus,
    IELTSSection,
    IELTSPassageTask,
    IELTSQuestionGroup,
    IELTSQuestion,
    MANDATORY_IELTS_DISCLAIMER,
)


REQUIRED_QUALITY_CHECKLIST_KEYS = [
    "zero_copyright_infringement",
    "cefr_calibrated",
    "answer_key_verified",
    "audio_script_verified",
    "typo_and_formatting_checked",
]


def submit_test_for_review(test: IELTSTest, user) -> IELTSTest:
    """
    Submits a draft test to the editorial review queue.
    """
    if test.is_locked:
        raise ValidationError("آزمون قفل شده است و امکان تغییر وضعیت آن وجود ندارد.")

    if test.status != IELTSTestStatus.DRAFT:
        raise ValidationError("تنها آزمون‌های در وضعیت پیش‌نویس (Draft) قابل ارسال برای بازبینی هستند.")

    if not test.sections.exists():
        raise ValidationError("آزمون باید حداقل دارای یک بخش (Section) باشد.")

    has_questions = IELTSQuestion.objects.filter(group__passage_task__section__test=test).exists()
    if not has_questions:
        raise ValidationError("آزمون باید حداقل شامل یک سوال طراحی‌شده باشد.")

    if not test.copyright_source or len(test.copyright_source.strip()) < 10:
        raise ValidationError("ثبت منبع اصالت و عدم نقض کپی‌رایت (حداقل ۱۰ کاراکتر) پیش از ارسال الزامی است.")

    test.status = IELTSTestStatus.IN_REVIEW
    test.save(update_fields=["status", "updated_at"])
    return test


def review_and_approve_test(
    test: IELTSTest,
    reviewer,
    checklist: dict,
    notes: str = "",
) -> IELTSTest:
    """
    Two-Person Review Gate:
    Enforces that reviewer is distinct from the author, checks quality checklist, and approves the test.
    """
    if test.status != IELTSTestStatus.IN_REVIEW:
        raise ValidationError("تنها آزمون‌های در صف بازبینی (In Review) قابل بررسی و تأیید هستند.")

    # Two-Person Review Gate check
    if test.author_id and test.author_id == reviewer.id:
        raise ValidationError(
            "نقض قانون بازبینی دونفره (Two-Person Review): "
            "طراح یا مؤلف آزمون نمی‌تواند بازبین و تأییدکننده آزمون خود باشد."
        )

    # Validate quality checklist
    for key in REQUIRED_QUALITY_CHECKLIST_KEYS:
        if not checklist.get(key):
            raise ValidationError(
                f"تکمیل و تأیید تمام بندهای چک‌لیست کیفی الزامی است. بند '{key}' تأیید نشده است."
            )

    test.reviewed_by = reviewer
    test.reviewed_at = timezone.now()
    test.review_notes = notes
    test.quality_checklist = checklist
    test.status = IELTSTestStatus.APPROVED
    test.save(update_fields=["reviewed_by", "reviewed_at", "review_notes", "quality_checklist", "status", "updated_at"])
    return test


def publish_test(test: IELTSTest, user) -> IELTSTest:
    """
    Publishes an approved test and permanently locks its content for learner attempt consistency.
    """
    if test.status != IELTSTestStatus.APPROVED:
        raise ValidationError(
            "امکان انتشار آزمون بدون طی مرحله بازبینی و دریافت تأییدیه رسمی بازبین مستقل وجود ندارد."
        )

    if not test.reviewed_by_id or not test.reviewed_at:
        raise ValidationError("آزمون فاقد امضا یا تاریخچه بازبینی معتبر است.")

    if test.author_id and test.author_id == test.reviewed_by_id:
        raise ValidationError("نویسنده و بازبین آزمون نمی‌توانند شخص یکسانی باشند.")

    if not test.copyright_source or len(test.copyright_source.strip()) < 10:
        raise ValidationError("تأییدیه عدم نقض کپی‌رایت و اصالت متن آزمون ثبت نشده است.")

    # Trademark disclaimer verification
    disclaimer = (test.disclaimer_label or "").lower()
    if "not official ielts" not in disclaimer and "غیررسمی" not in disclaimer:
        raise ValidationError("درج بیانیه سلب مسئولیت قانونی 'شبیه‌ساز غیررسمی آیلتس' الزامی است.")

    test.status = IELTSTestStatus.PUBLISHED
    test.is_locked = True
    test.save(update_fields=["status", "is_locked", "updated_at"])
    return test


@transaction.atomic
def clone_test_new_version(test: IELTSTest, new_author) -> IELTSTest:
    """
    Clones a published or locked test into a brand-new editable DRAFT version (version + 1).
    Ensures complete isolation so existing learner test attempts remain unmodified.
    """
    new_version_num = test.version + 1

    new_test = IELTSTest.objects.create(
        title_en=test.title_en,
        title_fa=test.title_fa,
        test_type=test.test_type,
        version=new_version_num,
        status=IELTSTestStatus.DRAFT,
        author=new_author,
        reviewed_by=None,
        reviewed_at=None,
        review_notes="",
        is_locked=False,
        quality_checklist={},
        copyright_source=test.copyright_source,
        disclaimer_label=test.disclaimer_label or MANDATORY_IELTS_DISCLAIMER,
        total_duration_minutes=test.total_duration_minutes,
        difficulty_level=test.difficulty_level,
    )

    for section in test.sections.all().order_by("order"):
        new_section = IELTSSection.objects.create(
            test=new_test,
            section_type=section.section_type,
            order=section.order,
            duration_minutes=section.duration_minutes,
            instructions_en=section.instructions_en,
            instructions_fa=section.instructions_fa,
            audio_media_url=section.audio_media_url,
            audio_script=section.audio_script,
        )

        for pt in section.passages_tasks.all().order_by("order"):
            new_pt = IELTSPassageTask.objects.create(
                section=new_section,
                order=pt.order,
                title=pt.title,
                content_text=pt.content_text,
                media_image_url=pt.media_image_url,
                word_count=pt.word_count,
                metadata=dict(pt.metadata or {}),
            )

            for qg in pt.question_groups.all().order_by("order"):
                new_qg = IELTSQuestionGroup.objects.create(
                    passage_task=new_pt,
                    question_type=qg.question_type,
                    order=qg.order,
                    instructions=qg.instructions,
                    heading_options=list(qg.heading_options or []),
                )

                for q in qg.questions.all().order_by("question_number"):
                    IELTSQuestion.objects.create(
                        group=new_qg,
                        question_number=q.question_number,
                        prompt_text=q.prompt_text,
                        options=list(q.options or []),
                        correct_answers=list(q.correct_answers or []),
                        explanation=q.explanation,
                        max_score=q.max_score,
                    )

    return new_test


def normalize_ielts_answer(text: str) -> str:
    """
    Normalizes candidate answer string for robust comparison:
    strips whitespace, lowercases, collapses multi-spaces, removes trailing punctuation.
    """
    if not text:
        return ""
    cleaned = str(text).strip().lower()
    cleaned = re.sub(r"\s+", " ", cleaned)
    cleaned = re.sub(r"[.,;!?]+$", "", cleaned)
    return cleaned.strip()


def _practice_text(value: str) -> str:
    """Match the practice room's text, punctuation and digit conventions."""
    value = value.strip().lower().translate(str.maketrans(
        "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩٫‘’\x60“”–—", "01234567890123456789.''\x27\"\"--", "£$€"
    ))
    punctuation = ",#!%&*;:{}=_~()\"'?،؟"
    value = re.sub(r"\s+", " ", value.lstrip(punctuation).rstrip("." + punctuation)).strip()
    return re.sub(r"^(the|a|an)\s+", "", value)


def _paper_answer(value: str) -> str:
    """Match the web booklet rules without discarding meaningful symbols or digits."""
    value = value.strip().lower().translate(str.maketrans(
        "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩٫٬‘’–—", "01234567890123456789.,''--"
    ))
    return re.sub(r"^0([0-9])[:.]([0-5][0-9])(?=\s*(?:pm|am)?$)", r"\1:\2", re.sub(r"\s+", " ", value))


def _same_text(answer: str, key: str) -> bool:
    if not answer or not key:
        return False
    if answer == key:
        return True
    if ":" in answer or ":" in key:
        clock = r"([0-9]{1,2})[:.]([0-5][0-9])"
        a, b = re.fullmatch(clock, answer), re.fullmatch(clock, key)
        return bool(a and b and int(a[1]) == int(b[1]) and a[2] == b[2])
    number = r"-?[0-9]+(?:\.[0-9]+)?"
    return bool(re.fullmatch(number, answer) and re.fullmatch(number, key) and Decimal(answer) == Decimal(key))


def has_answer(value) -> bool:
    if isinstance(value, list):
        return any(has_answer(item) for item in value)
    return value is not None and bool(str(value).strip())


def evaluate_ielts_answer(question: IELTSQuestion, candidate_answer: str | list) -> tuple[bool, Decimal]:
    """
    Evaluates a candidate answer against acceptable variants in question.correct_answers.
    Returns (is_correct, score).
    """
    if not candidate_answer:
        return False, Decimal("0.00")

    task = getattr(question.group, "passage_task", None)
    if (getattr(task, "metadata", None) or {}).get("paper_pages"):
        answer = _paper_answer(candidate_answer) if isinstance(candidate_answer, str) else ""
        match = bool(answer) and any(answer == _paper_answer(key) for key in question.correct_answers)
        return match, (question.max_score if match else Decimal("0.00"))

    acceptable = {normalize_ielts_answer(ans) for ans in question.correct_answers} - {""}
    kind = question.group.question_type
    multiple = kind == "multiple_choice_multiple"
    if kind in {"true_false_not_given", "yes_no_not_given"}:
        variants = {"ng": "not given", "notgiven": "not given", "t": "true", "f": "false", "y": "yes", "n": "no"}
        acceptable.update(k for k, v in variants.items() if v in acceptable)
    elif not multiple and not question.options and not question.group.heading_options:
        if isinstance(candidate_answer, list):
            if len(candidate_answer) != 1:
                return False, Decimal("0.00")
            candidate_answer = candidate_answer[0]
        raw = str(candidate_answer).strip()
        keys = [str(key) for key in question.correct_answers]
        if keys and all(re.fullmatch(r"[A-Z]", key) for key in keys):
            match = raw.upper() in keys
            return match, (question.max_score if match else Decimal("0.00"))
        if re.search(r"\bone word\b", question.group.instructions, re.I):
            value = re.sub(r"^[£$€]\s*", "", raw)
            if re.search(r"\s", value) and raw.lower() not in {key.strip().lower() for key in keys}:
                return False, Decimal("0.00")
            units = re.findall(r"[£$€%]", raw)
            if units and (len(units) > 1 or (units[0] not in question.prompt_text and not any(units[0] in key for key in keys))):
                return False, Decimal("0.00")
        answer = _practice_text(raw)
        is_match = any(_same_text(answer, _practice_text(str(key))) for key in question.correct_answers)
        return is_match, (question.max_score if is_match else Decimal("0.00"))
    if isinstance(candidate_answer, list):
        values = [normalize_ielts_answer(item) for item in candidate_answer]
        if multiple:
            is_match = bool(acceptable) and len(values) == len(acceptable) and set(values) == acceptable
        else:
            is_match = len(values) == 1 and values[0] in acceptable
    else:
        is_match = (not multiple or len(acceptable) == 1) and normalize_ielts_answer(candidate_answer) in acceptable
    return is_match, (question.max_score if is_match else Decimal("0.00"))


def answer_candidates(items):
    """Use the same allowed keys for marking and for the post-submission report."""
    from collections import defaultdict

    groups = defaultdict(list)
    by_id = {}
    for q in items:
        task = q.group.passage_task
        meta = task.metadata if isinstance(task.metadata, dict) else {}
        first = meta.get("any_order", {}).get(str(q.question_number))
        if first:
            group_id = (task.pk, first)
            groups[group_id].append(q)
            by_id[q.pk] = groups[group_id]
        else:
            by_id[q.pk] = [q]
    return by_id


def grade_question_set(items, answers, *, candidates=None):
    """Use each key once. For duplicates, award credit to the earlier box consistently."""
    items = sorted(items, key=lambda q: q.question_number)
    if candidates is None:
        candidates = answer_candidates(items)

    marks = {}
    used = set()
    for q in items:
        value = answers.get(str(q.pk))
        marks[q.pk] = (False, Decimal("0.00"))
        for candidate in candidates[q.pk]:
            if candidate.pk not in used and evaluate_ielts_answer(candidate, value)[0]:
                marks[q.pk] = (True, q.max_score)
                used.add(candidate.pk)
                break
    return marks
