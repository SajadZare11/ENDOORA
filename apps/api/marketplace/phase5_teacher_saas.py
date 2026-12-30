"""
Phase 5: Teacher Pro / Institute SaaS Quotas & Monthly Parent/School Progress Reports.
======================================================================================
Tiers:
- Free Teacher Panel: up to 5 active unique students + up to 2 active online exams (draft/published)
- Teacher Pro (290,000 Toman/mo, scope `teacher:pro`): up to 30 active unique students + unlimited exams + monthly parent/school reports
- Institute Pro (990,000 Toman/mo, scope `institute:pro`): unlimited active students + unlimited exams + monthly reports & school branding
"""
from __future__ import annotations

from datetime import timedelta
from typing import Any, Dict, List

from django.conf import settings
from django.db import models
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from marketplace.entitlements import (
    SCOPE_INSTITUTE_PRO,
    SCOPE_TEACHER_PRO,
    user_has_scope,
)

FREE_TEACHER_ACTIVE_STUDENTS_LIMIT = 5
TEACHER_PRO_ACTIVE_STUDENTS_LIMIT = 30
FREE_TEACHER_ACTIVE_EXAMS_LIMIT = 2


def get_teacher_saas_tier(teacher) -> str:
    """Resolve teacher's active SaaS tier: 'institute_pro' | 'teacher_pro' | 'free'."""
    if not teacher or not getattr(teacher, "is_authenticated", False):
        return "free"
    if getattr(teacher, "is_staff", False) or getattr(teacher, "is_superuser", False):
        return "institute_pro"
    if user_has_scope(teacher, SCOPE_INSTITUTE_PRO):
        return "institute_pro"
    if user_has_scope(teacher, SCOPE_TEACHER_PRO):
        return "teacher_pro"
    return "free"


def count_teacher_active_students(teacher) -> int:
    """Count distinct learners currently active across all classes managed by this teacher."""
    from teachers.models import LinkStatus, TeacherLearnerLink

    return (
        TeacherLearnerLink.objects.filter(
            teacher=teacher,
            status=LinkStatus.ACTIVE,
        )
        .values("learner_id")
        .distinct()
        .count()
    )


def count_teacher_active_exams(teacher) -> int:
    """Count active (draft or published) online exams created by this teacher."""
    from online_exams.models import OnlineExam

    return OnlineExam.objects.filter(
        teacher=teacher,
        status__in=[OnlineExam.ExamStatus.DRAFT, OnlineExam.ExamStatus.PUBLISHED],
    ).count()


def get_teacher_saas_quota(teacher) -> Dict[str, Any]:
    """Return full SaaS tier, live usage counts, limits, and upgrade metadata for a teacher."""
    tier = get_teacher_saas_tier(teacher)
    active_students = count_teacher_active_students(teacher)
    active_exams = count_teacher_active_exams(teacher)

    if tier == "institute_pro":
        student_limit = None
        exam_limit = None
        tier_label_fa = "پنل آموزشگاه و مدرسه (Institute Pro)"
    elif tier == "teacher_pro":
        student_limit = TEACHER_PRO_ACTIVE_STUDENTS_LIMIT
        exam_limit = None
        tier_label_fa = "پنل مدرس حرفه‌ای (Teacher Pro)"
    else:
        student_limit = FREE_TEACHER_ACTIVE_STUDENTS_LIMIT
        exam_limit = FREE_TEACHER_ACTIVE_EXAMS_LIMIT
        tier_label_fa = "نسخه رایگان پنل مدرس"

    return {
        "tier": tier,
        "tier_label_fa": tier_label_fa,
        "active_students_count": active_students,
        "active_students_limit": student_limit,
        "active_students_remaining": None if student_limit is None else max(0, student_limit - active_students),
        "active_exams_count": active_exams,
        "active_exams_limit": exam_limit,
        "active_exams_remaining": None if exam_limit is None else max(0, exam_limit - active_exams),
        "can_export_parent_reports": tier in ("teacher_pro", "institute_pro"),
        "can_use_institute_branding": tier == "institute_pro",
        "upgrade_url": "/pricing?tab=b2b",
    }


def enforce_teacher_student_limit(teacher, learner=None) -> None:
    """
    Enforce active student cap (5 free / 30 Teacher Pro / unlimited Institute Pro).
    If `learner` is already an active student of this teacher in another class, do NOT block.
    Controlled by ENDOORA_ENFORCE_TEACHER_SAAS_LIMITS (default True).
    """
    if not getattr(settings, "ENDOORA_ENFORCE_TEACHER_SAAS_LIMITS", True):
        return
    if not teacher or getattr(teacher, "is_staff", False) or getattr(teacher, "is_superuser", False):
        return

    from teachers.models import LinkStatus, TeacherLearnerLink

    if learner is not None:
        already_active = TeacherLearnerLink.objects.filter(
            teacher=teacher,
            learner=learner,
            status=LinkStatus.ACTIVE,
        ).exists()
        if already_active:
            return

    quota = get_teacher_saas_quota(teacher)
    limit = quota["active_students_limit"]
    if limit is not None and quota["active_students_count"] >= limit:
        tier_name = quota["tier_label_fa"]
        next_plan = "پنل مدرس حرفه‌ای (تا ۳۰ شاگرد — ۲۹۰ هزار تومان/ماه)" if quota["tier"] == "free" else "پنل آموزشگاه (شاگرد نامحدود — ۹۹۰ هزار تومان/ماه)"
        raise ValidationError(
            {
                "code": "teacher_student_limit_reached",
                "detail": (
                    f"سقف مجاز شاگردان فعال شما در {tier_name} ({limit} شاگرد) تکمیل شده است. "
                    f"برای افزودن شاگردان بیشتر، به {next_plan} ارتقا دهید."
                ),
                "quota": quota,
                "upgrade_url": "/pricing?tab=b2b",
            }
        )


def enforce_teacher_exam_limit(teacher) -> None:
    """
    Enforce active online exam cap (2 free / unlimited Teacher Pro & Institute Pro).
    Controlled by ENDOORA_ENFORCE_TEACHER_SAAS_LIMITS (default True).
    """
    if not getattr(settings, "ENDOORA_ENFORCE_TEACHER_SAAS_LIMITS", True):
        return
    if not teacher or getattr(teacher, "is_staff", False) or getattr(teacher, "is_superuser", False):
        return

    quota = get_teacher_saas_quota(teacher)
    limit = quota["active_exams_limit"]
    if limit is not None and quota["active_exams_count"] >= limit:
        raise ValidationError(
            {
                "code": "teacher_exam_limit_reached",
                "detail": (
                    f"در نسخه رایگان پنل مدرس حداکثر {limit} آزمون آنلاین فعال می‌توانید داشته باشید "
                    "(آزمون‌های بسته یا بایگانی‌شده جزو سقف نیستند). برای ساخت نامحدود آزمون آنلاین، "
                    "پنل مدرس حرفه‌ای (۲۹۰ هزار تومان/ماه) را فعال کنید."
                ),
                "quota": quota,
                "upgrade_url": "/pricing?tab=b2b",
            }
        )


def build_monthly_parent_progress_report(
    teacher,
    *,
    class_id: str | None = None,
    days: int = 30,
) -> Dict[str, Any]:
    """
    Generate a structured monthly/term progress report for parents & school principals.
    Aggregates real class sessions, online exam scores, homework/assignment completion,
    and produces a ready-to-send Persian summary per student.
    """
    from online_exams.models import ExamSubmission
    from teachers.models import (
        AssignmentAttempt,
        AttemptStatus,
        ClassSession,
        LinkStatus,
        SessionStatus,
        TeacherClass,
        TeacherLearnerLink,
    )

    if getattr(teacher, "role", "") != "teacher" and not (teacher.is_staff or teacher.is_superuser):
        raise PermissionDenied("فقط مدرسان به گزارش ماهانه پیشرفت دانش‌آموزان دسترسی دارند.")

    safe_days = max(7, min(180, int(days or 30)))
    now = timezone.now()
    since = now - timedelta(days=safe_days)

    classes_qs = TeacherClass.objects.filter(teacher=teacher).order_by("-created_at")
    classes_list = [
        {
            "id": str(c.id),
            "title": c.title,
            "code": c.code,
            "level": c.level,
            "subject": c.subject,
        }
        for c in classes_qs
    ]

    links_qs = (
        TeacherLearnerLink.objects.select_related("learner", "teacher_class")
        .filter(teacher=teacher, status=LinkStatus.ACTIVE)
        .order_by("teacher_class__title", "learner__first_name")
    )
    if class_id:
        links_qs = links_qs.filter(teacher_class_id=class_id)

    students_rows: List[Dict[str, Any]] = []
    all_exam_scores: List[float] = []
    total_sessions_completed = 0
    total_assignments_completed = 0

    for link in links_qs:
        learner = link.learner
        cls = link.teacher_class
        learner_name = (learner.get_full_name() or "").strip() or learner.email

        # Sessions completed for this class in period
        sessions_count = ClassSession.objects.filter(
            teacher_class=cls,
            status=SessionStatus.COMPLETED,
            scheduled_start__gte=since,
        ).count()
        total_sessions_completed += sessions_count

        # Online exam submissions by this learner for this teacher's exams in period
        subs = list(
            ExamSubmission.objects.select_related("exam")
            .filter(
                student=learner,
                exam__teacher=teacher,
                submitted_at__gte=since,
            )
            .order_by("-submitted_at")
        )
        exam_percentages: List[float] = []
        latest_exam_title = ""
        latest_exam_pct = None
        for idx, sub in enumerate(subs):
            max_pts = float(getattr(sub, "max_possible_score", 0) or 0)
            score_val = float(getattr(sub, "total_score", 0) or 0)
            pct = round((score_val / max_pts) * 100, 1) if max_pts > 0 else round(score_val, 1)
            exam_percentages.append(pct)
            all_exam_scores.append(pct)
            if idx == 0:
                latest_exam_title = sub.exam.title if sub.exam else ""
                latest_exam_pct = pct

        avg_exam_pct = round(sum(exam_percentages) / len(exam_percentages), 1) if exam_percentages else None

        # Assignments submitted/graded in period
        attempts_qs = AssignmentAttempt.objects.filter(
            learner=learner,
            assignment__teacher_class=cls,
            started_at__gte=since,
        )
        assignments_done = attempts_qs.filter(
            status__in=[AttemptStatus.SUBMITTED, AttemptStatus.GRADED]
        ).count()
        total_assignments_completed += assignments_done

        # Simple, clear status badge for parents & school principals
        if avg_exam_pct is not None and avg_exam_pct >= 80:
            status_fa = "عالی و آماده امتحان"
            status_level = "excellent"
        elif avg_exam_pct is not None and avg_exam_pct >= 60:
            status_fa = "در مسیر پیشرفت خوب"
            status_level = "good"
        elif avg_exam_pct is not None:
            status_fa = "نیازمند تمرین بیشتر"
            status_level = "needs_attention"
        elif assignments_done > 0 or sessions_count > 0:
            status_fa = "فعال در کلاس و تکالیف"
            status_level = "good"
        else:
            status_fa = "در انتظار شروع فعالیت"
            status_level = "pending"

        exam_summary_text = (
            f"میانگین آزمون‌های آنلاین: {avg_exam_pct}٪ ({len(exam_percentages)} آزمون)"
            if avg_exam_pct is not None
            else "هنوز آزمون آنلاینی در این بازه ثبت نشده"
        )
        parent_message_fa = (
            f"سلام وقت بخیر 🌱\n"
            f"گزارش پیشرفت {safe_days} روزه «{learner_name}» در کلاس {cls.title} (ایندورا):\n"
            f"• وضعیت کلی: {status_fa}\n"
            f"• جلسات برگزارشده کلاس: {sessions_count} جلسه\n"
            f"• تکالیف انجام‌شده: {assignments_done} تکلیف\n"
            f"• {exam_summary_text}\n"
            f"با تشکر — {teacher.get_full_name() or 'مدرس ایندورا'}"
        )

        students_rows.append(
            {
                "learner_id": str(learner.id),
                "learner_name": learner_name,
                "learner_email": learner.email,
                "class_id": str(cls.id),
                "class_title": cls.title,
                "class_level": cls.level,
                "sessions_completed": sessions_count,
                "assignments_completed": assignments_done,
                "exams_taken": len(exam_percentages),
                "avg_exam_percent": avg_exam_pct,
                "latest_exam_title": latest_exam_title,
                "latest_exam_percent": latest_exam_pct,
                "status_fa": status_fa,
                "status_level": status_level,
                "parent_message_fa": parent_message_fa,
            }
        )

    class_avg_exam = round(sum(all_exam_scores) / len(all_exam_scores), 1) if all_exam_scores else None
    quota = get_teacher_saas_quota(teacher)

    return {
        "generated_at": now.isoformat(),
        "period_days": safe_days,
        "teacher_name": teacher.get_full_name() or teacher.email,
        "saas_quota": quota,
        "classes": classes_list,
        "summary": {
            "total_students": len(students_rows),
            "total_sessions_completed": total_sessions_completed,
            "total_assignments_completed": total_assignments_completed,
            "class_avg_exam_percent": class_avg_exam,
            "needs_attention_count": sum(1 for r in students_rows if r["status_level"] == "needs_attention"),
        },
        "students": students_rows,
    }
