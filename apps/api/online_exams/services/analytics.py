"""Aggregate only finalized scores for an exam owned by the requesting teacher."""
from bisect import bisect_left
from collections import defaultdict
from decimal import Decimal

from django.db.models import Count, Sum

from ..models import ExamAnswer, ExamSubmission


def exam_analytics(exam):
    attempts = list(exam.submissions.only(
        "student_id", "status", "percentage", "total_score", "integrity_score",
    ))
    final = [attempt for attempt in attempts if attempt.has_final_grade]
    scores = [attempt.percentage for attempt in final]
    integrities = [a.integrity_score for a in attempts if a.integrity_score is not None]
    distribution = [0] * 5
    for score in scores:
        distribution[bisect_left((40, 60, 75, 85), score)] += 1

    # An omitted question earns zero points in the denominator of a graded attempt.
    rows = ExamAnswer.objects.filter(
        submission_id__in=[attempt.pk for attempt in final], exam_question__exam=exam,
    ).values("exam_question_id").annotate(earned=Sum("score_awarded"), answered=Count("pk"))
    totals = {row["exam_question_id"]: row for row in rows}
    earned = defaultdict(Decimal)
    possible = defaultdict(Decimal)
    questions = []
    for item in exam.exam_questions.select_related("question_version"):
        version = item.question_version
        kind = version.question_type
        row = totals.get(item.pk, {})
        points = row.get("earned") or Decimal(0)
        earned[kind] += points
        possible[kind] += item.points * len(final)
        questions.append({
            "id": item.pk, "order": item.order, "title_fa": version.title_fa, "title_en": version.title_en,
            "type": kind, "points": float(item.points), "answered": row.get("answered", 0),
            "mean": float(points / len(final)) if final else None,
        })

    return {
        "id": exam.pk, "title": exam.title, "pass_mark": float(exam.passing_score),
        "learners": len({attempt.student_id for attempt in attempts}), "graded": len(final),
        "pending": sum(a.status == ExamSubmission.SubmissionStatus.SUBMITTED for a in attempts),
        "average": float(sum(scores) / len(scores)) if scores else None,
        "pass_rate": 100 * sum(score >= exam.passing_score for score in scores) / len(scores) if scores else None,
        "integrity": float(sum(integrities) / len(integrities)) if integrities else None,
        "distribution": distribution,
        "by_type": {kind: float(100 * earned[kind] / maximum) for kind, maximum in possible.items() if maximum},
        "questions": questions,
    }
