from django.core.exceptions import ValidationError
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from ielts.models import (
    IELTSTest,
    IELTSTestStatus,
    IELTSTestType,
    IELTSBandDescriptor,
    IELTSTestSession,
    IELTSAttemptStatus,
    IELTSWritingSubmission,
    IELTSWritingSubmissionStatus,
    IELTSSpeakingSubmission,
    IELTSSpeakingSubmissionStatus,
    IELTSPassageTask,
    IELTSSectionType,
)
from ielts.serializers import (
    IELTSTestListSerializer,
    IELTSTestDetailSerializer,
    IELTSBandDescriptorSerializer,
    ReviewApprovalInputSerializer,
    LearnerActiveSessionSerializer,
    IELTSSessionHistorySerializer,
    StartSessionInputSerializer,
    RecordAnswerInputSerializer,
    IELTSWritingPromptSerializer,
    IELTSWritingDraftSerializer,
    IELTSWritingSubmitInputSerializer,
    IELTSWritingReportSerializer,
    IELTSWritingHistorySerializer,
    IELTSSpeakingPromptSerializer,
    IELTSSpeakingDraftSerializer,
    IELTSSpeakingSubmitInputSerializer,
    IELTSSpeakingReportSerializer,
    IELTSSpeakingHistorySerializer,
)
from ielts.writing_evaluator import count_words, evaluate_ielts_writing_submission
from ielts.speaking_evaluator import count_spoken_words, evaluate_ielts_speaking_submission
from ielts.services import (
    submit_test_for_review,
    review_and_approve_test,
    publish_test,
    clone_test_new_version,
)
from ielts.session_services import (
    start_or_resume_session,
    record_answer,
    toggle_flag,
    advance_section,
    submit_session,
    compile_full_diagnostic_report,
)


def is_editor_or_admin(user) -> bool:
    if not user or not user.is_authenticated:
        return False
    if user.is_staff or user.is_superuser:
        return True
    return getattr(user, "role", None) in [User.Role.ADMINISTRATOR, User.Role.EDITOR]


class AdminIELTSTestListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی تنها برای مدیران و ویراستاران محتوا مجاز است."}, status=status.HTTP_403_FORBIDDEN)

        status_filter = request.query_params.get("status")
        type_filter = request.query_params.get("test_type")

        qs = IELTSTest.objects.all().select_related("author", "reviewed_by").prefetch_related("sections")
        if status_filter:
            qs = qs.filter(status=status_filter)
        if type_filter:
            qs = qs.filter(test_type=type_filter)

        serializer = IELTSTestListSerializer(qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی تنها برای مدیران و ویراستاران محتوا مجاز است."}, status=status.HTTP_403_FORBIDDEN)

        serializer = IELTSTestDetailSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        test = serializer.save(
            author=request.user,
            status=IELTSTestStatus.DRAFT,
            version=1,
            is_locked=False,
        )
        return Response(IELTSTestDetailSerializer(test).data, status=status.HTTP_201_CREATED)


class AdminIELTSTestDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, test_id):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی تنها برای مدیران و ویراستاران محتوا مجاز است."}, status=status.HTTP_403_FORBIDDEN)

        test = get_object_or_404(
            IELTSTest.objects.select_related("author", "reviewed_by").prefetch_related(
                "sections__passages_tasks__question_groups__questions"
            ),
            pk=test_id,
        )
        serializer = IELTSTestDetailSerializer(test)
        return Response(serializer.data)

    def patch(self, request, test_id):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی تنها برای مدیران و ویراستاران محتوا مجاز است."}, status=status.HTTP_403_FORBIDDEN)

        test = get_object_or_404(IELTSTest, pk=test_id)
        if test.is_locked:
            return Response(
                {"detail": "این نسخه از آزمون قفل شده است و تغییر آن مجاز نیست. لطفاً یک نسخه جدید ایجاد کنید."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = IELTSTestDetailSerializer(test, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        updated_test = serializer.save()
        return Response(IELTSTestDetailSerializer(updated_test).data)


class AdminSubmitReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, test_id):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی غیرمجاز."}, status=status.HTTP_403_FORBIDDEN)

        test = get_object_or_404(IELTSTest, pk=test_id)
        try:
            submitted = submit_test_for_review(test, request.user)
            return Response(IELTSTestDetailSerializer(submitted).data)
        except ValidationError as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)


class AdminApproveReviewView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, test_id):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی غیرمجاز."}, status=status.HTTP_403_FORBIDDEN)

        test = get_object_or_404(IELTSTest, pk=test_id)
        input_serializer = ReviewApprovalInputSerializer(data=request.data)
        if not input_serializer.is_valid():
            return Response(input_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        checklist = input_serializer.validated_data["checklist"]
        notes = input_serializer.validated_data.get("notes", "")

        try:
            approved = review_and_approve_test(
                test=test,
                reviewer=request.user,
                checklist=checklist,
                notes=notes,
            )
            return Response(IELTSTestDetailSerializer(approved).data)
        except ValidationError as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)


class AdminPublishTestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, test_id):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی غیرمجاز."}, status=status.HTTP_403_FORBIDDEN)

        test = get_object_or_404(IELTSTest, pk=test_id)
        try:
            published = publish_test(test, request.user)
            return Response(IELTSTestDetailSerializer(published).data)
        except ValidationError as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)


class AdminCloneNewVersionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, test_id):
        if not is_editor_or_admin(request.user):
            return Response({"detail": "دسترسی غیرمجاز."}, status=status.HTTP_403_FORBIDDEN)

        test = get_object_or_404(
            IELTSTest.objects.prefetch_related("sections__passages_tasks__question_groups__questions"),
            pk=test_id,
        )
        new_test = clone_test_new_version(test, request.user)
        return Response(IELTSTestDetailSerializer(new_test).data, status=status.HTTP_201_CREATED)


class IELTSBandDescriptorListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        section_type = request.query_params.get("section_type")
        criteria_key = request.query_params.get("criteria_key")

        qs = IELTSBandDescriptor.objects.all()
        if section_type:
            qs = qs.filter(section_type=section_type)
        if criteria_key:
            qs = qs.filter(criteria_key=criteria_key)

        serializer = IELTSBandDescriptorSerializer(qs, many=True)
        return Response(serializer.data)


class PublicIELTSTestListView(APIView):
    """
    Public catalogue of official-like practice tests for learners.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"results": [], "practice_url": "/ielts", "units_api": "/api/ielts/units/"})


# ---------------------------------------------------------------------------
# Learner IELTS Simulator & Timed Session Views
# ---------------------------------------------------------------------------

class LearnerStartSessionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return Response({"detail": "This legacy assessment is retired.", "practice_url": "/ielts"},
                        status=status.HTTP_410_GONE)



class LearnerActiveSessionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        session = get_object_or_404(
            IELTSTestSession.objects.select_related("test").prefetch_related(
                "test__sections__passages_tasks__question_groups__questions"
            ),
            pk=session_id,
            learner=request.user,
        )
        return Response(LearnerActiveSessionSerializer(session).data)


class LearnerRecordAnswerView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        serializer = RecordAnswerInputSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        question_id = serializer.validated_data["question_id"]
        answer = serializer.validated_data["answer"]

        try:
            session = record_answer(
                session_id=session_id,
                learner=request.user,
                question_id=str(question_id),
                answer_val=answer,
            )
            return Response({
                "success": True,
                "question_id": str(question_id),
                "time_remaining_seconds": session.time_remaining_seconds,
            })
        except ValidationError as exc:
            msg = exc.message if hasattr(exc, "message") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)


class LearnerToggleFlagView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        question_id = request.data.get("question_id")
        if not question_id:
            return Response({"detail": "شناسه سوال الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

        session = toggle_flag(
            session_id=session_id,
            learner=request.user,
            question_id=str(question_id),
        )
        return Response({
            "success": True,
            "flagged_questions": session.flagged_questions,
        })


class LearnerAdvanceSectionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        session = advance_section(
            session_id=session_id,
            learner=request.user,
        )
        return Response(LearnerActiveSessionSerializer(session).data)


class LearnerSubmitSessionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        session = submit_session(
            session_id=session_id,
            learner=request.user,
        )
        return Response({
            "session_id": str(session.id),
            "status": session.status,
            "raw_score": float(session.raw_score) if session.raw_score is not None else 0.0,
            "scaled_band_score": float(session.scaled_band_score) if session.scaled_band_score is not None else 1.0,
            "completed_at": session.completed_at.isoformat() if session.completed_at else None,
        })


class LearnerSessionReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        session = get_object_or_404(
            IELTSTestSession.objects.select_related("test"),
            pk=session_id,
            learner=request.user,
        )
        if session.status not in [IELTSAttemptStatus.SUBMITTED, IELTSAttemptStatus.TIMED_OUT]:
            return Response(
                {"detail": "کارنامه تشخیصی تنها پس از اتمام و ثبت نهایی آزمون در دسترس است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        report = compile_full_diagnostic_report(session)
        return Response(report)


class LearnerSessionHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = IELTSTestSession.objects.filter(learner=request.user).select_related("test").order_by("-created_at")
        serializer = IELTSSessionHistorySerializer(qs, many=True)
        return Response(serializer.data)


# =============================================================================
# IELTS WRITING SIMULATION & AI EVALUATION VIEWS (IELTS-003 & IELTS-004)
# =============================================================================

DEFAULT_TASK1_PROMPT = {
    "id": "default-task1",
    "title": "Task 1: Renewable Energy Generation in Northern Europe",
    "content_text": (
        "The figures below show the percentage of electricity from renewable sources in three countries.\n\n"
        "Country | 2015 | 2020 | 2025\nDenmark | 51 | 68 | 82\nNorway | 97 | 98 | 96\nSweden | 56 | 60 | 71\n\n"
        "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.\n"
        "Write at least 150 words."
    ),
    "media_image_url": "",
    "word_count": 150,
    "task_type": "writing_task1_academic",
    "test_id": None,
}

DEFAULT_TASK2_PROMPT = {
    "id": "default-task2",
    "title": "Task 2: Artificial Intelligence in Primary and Secondary Education",
    "content_text": (
        "Some educators assert that incorporating artificial intelligence tutors and adaptive learning platforms into schools "
        "substantially enhances student motivation and personalizes instruction. Others contend that algorithmic learning undermines "
        "critical inquiry and diminishes vital human empathy between students and classroom teachers.\n\n"
        "Discuss both views and give your own opinion.\n"
        "Give reasons for your answer and include any relevant examples from your own knowledge or experience.\n"
        "Write at least 250 words."
    ),
    "media_image_url": "",
    "word_count": 250,
    "task_type": "writing_task2_essay",
    "test_id": None,
}


class IELTSWritingPromptsCatalogView(APIView):
    """
    Returns available Writing Task 1 and Task 2 prompts from seeded published tests or practice bank.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        prompts = []
        # Find published writing passage tasks
        tasks = IELTSPassageTask.objects.filter(
            section__section_type=IELTSSectionType.WRITING,
            section__test__status=IELTSTestStatus.PUBLISHED,
        ).select_related("section__test")

        pairs = {}
        for task in tasks:
            if task.order in (1, 2) and task.content_text.strip():
                pairs.setdefault(task.section_id, {})[task.order] = task
        for pair in pairs.values():
            if len(pair) != 2:
                continue
            for t in (pair[1], pair[2]):
                general = t.section.test.test_type == IELTSTestType.GENERAL_TRAINING
                task_type = "writing_task2_essay" if t.order == 2 else (
                    "writing_task1_general" if general else "writing_task1_academic"
                )
                prompts.append({
                    "id": str(t.id),
                    "title": t.title,
                    "content_text": t.content_text,
                    "media_image_url": t.media_image_url,
                    "word_count": t.word_count or (150 if t.order == 1 else 250),
                    "task_type": task_type,
                    "test_id": str(t.section.test.id),
                })
        if not prompts:
            prompts = [DEFAULT_TASK1_PROMPT, DEFAULT_TASK2_PROMPT]

        return Response(IELTSWritingPromptSerializer(prompts, many=True).data)


class IELTSWritingDraftView(APIView):
    """
    Autosaves or retrieves an in-progress writing draft (IELTS-003).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, submission_id=None):
        if submission_id:
            submission = get_object_or_404(
                IELTSWritingSubmission,
                pk=submission_id,
                learner=request.user,
            )
        else:
            drafts = IELTSWritingSubmission.objects.filter(
                learner=request.user, status=IELTSWritingSubmissionStatus.DRAFT,
            )
            if "practice_set" in request.query_params:
                drafts = drafts.filter(practice_set=request.query_params["practice_set"])
            submission = drafts.order_by("-updated_at").first()

        if not submission:
            return Response(
                {"detail": "پیش‌نویس فعالی یافت نشد."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(IELTSWritingDraftSerializer(submission).data)

    @transaction.atomic
    def post(self, request, submission_id=None):
        data = request.data
        sub_id = submission_id or data.get("submission_id")
        submission = None
        if sub_id:
            submission = get_object_or_404(IELTSWritingSubmission.objects.select_for_update(),
                                         pk=sub_id, learner=request.user)
            if submission.status != IELTSWritingSubmissionStatus.DRAFT:
                return Response({"detail": "Completed writing cannot be changed as a draft."}, status=409)
            if request.data.get("practice_set", submission.practice_set) != submission.practice_set:
                return Response({"detail": "Draft belongs to a different practice set."}, status=409)
        form = IELTSWritingDraftSerializer(submission, data=data, partial=True)
        form.is_valid(raise_exception=True)
        submission = form.save(learner=request.user)
        submission.task1_word_count = count_words(submission.task1_text)
        submission.task2_word_count = count_words(submission.task2_text)
        submission.save(update_fields=["task1_word_count", "task2_word_count"])
        return Response({
            "success": True, "submission_id": str(submission.id), "status": submission.status,
            "task1_word_count": submission.task1_word_count, "task2_word_count": submission.task2_word_count,
            "updated_at": submission.updated_at.isoformat(),
        })


class IELTSWritingSubmitView(APIView):
    """
    Evaluates and grades full IELTS Writing submission via multi-dimensional AI rubric (IELTS-004).
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return Response({"detail": "This legacy assessment is retired.", "practice_url": "/ielts"},
                        status=status.HTTP_410_GONE)



class IELTSWritingReportView(APIView):
    """
    Returns full diagnostic evaluation report for an evaluated submission (IELTS-004).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, submission_id):
        submission = get_object_or_404(
            IELTSWritingSubmission,
            pk=submission_id,
            learner=request.user,
        )
        return Response(IELTSWritingReportSerializer(submission).data)


class IELTSWritingHistoryView(APIView):
    """
    Candidate's past IELTS Writing attempts history.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = IELTSWritingSubmission.objects.filter(learner=request.user).order_by("-created_at")
        return Response(IELTSWritingHistorySerializer(qs, many=True).data)


class IELTSWritingTeacherReviewRequestView(APIView):
    """
    Escalates an AI-evaluated essay to a certified human IELTS examiner/teacher.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, submission_id):
        submission = get_object_or_404(
            IELTSWritingSubmission,
            pk=submission_id,
            learner=request.user,
        )
        submission.teacher_review_requested = True
        submission.save()
        return Response({
            "success": True,
            "message": "درخواست بازبینی و تصحیح توسط اگزمینر رسمی ایندورا با موفقیت ثبت شد.",
            "submission_id": str(submission.id),
        })


# =============================================================================
# IELTS SPEAKING SIMULATION & AI EVALUATION VIEWS (IELTS-005)
# =============================================================================

DEFAULT_SPEAKING_PROMPT = {
    "id": "default-speaking-sim",
    "title": "Endoora Academic Speaking Diagnostic 01",
    "test_id": None,
    "part1": {
        "title": "Part 1: Daily Habits, Neighborhood & Technology",
        "instructions": "The examiner asks general questions about your background, living area, and daily morning routines.",
        "questions": [
            "What do you enjoy most about the neighborhood where you currently reside?",
            "Has your personal morning routine altered noticeably over the past two years?",
            "Do you prefer studying or working in the early morning or late evening? Why?",
        ],
    },
    "part2": {
        "title": "Part 2: Long Turn (Cue Card)",
        "cue_card_prompt": (
            "Describe a complex practical skill you acquired independently outside of a formal educational institution.\n\n"
            "You should say:\n"
            "- What skill you acquired\n"
            "- Why you decided to pursue it independently\n"
            "- What resources or learning techniques you utilized\n\n"
            "and explain what obstacles you encountered and how you felt once you achieved proficiency."
        ),
        "bullet_points": [
            "What skill you acquired",
            "Why you decided to pursue it independently",
            "What resources or learning techniques you utilized",
            "Explain obstacles encountered and how you felt upon achieving proficiency",
        ],
        "prep_time_seconds": 60,
        "speaking_time_seconds": 120,
    },
    "part3": {
        "title": "Part 3: Discussion on Lifelong Education & Autonomous Learning",
        "instructions": "The examiner explores deeper, abstract questions regarding self-directed learning and workplace demands.",
        "questions": [
            "Why do many adults find self-directed online tutorials more productive than conventional classroom courses?",
            "In the coming decades, will demonstrable project portfolios overshadow traditional degree credentials in hiring decisions?",
            "What role should national educational systems play in supporting continuous adult upskilling?",
        ],
    },
}


class IELTSSpeakingPromptsCatalogView(APIView):
    """
    Returns available 3-part Speaking simulation prompts from seeded published tests or default bank.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        prompts = []
        # Query published speaking tasks
        tasks = IELTSPassageTask.objects.filter(
            section__section_type=IELTSSectionType.SPEAKING,
            section__test__status=IELTSTestStatus.PUBLISHED,
        ).select_related("section__test").prefetch_related("question_groups__questions")

        if tasks.exists():
            test_map = {}
            for t in tasks:
                t_id = str(t.section.test.id)
                if t_id not in test_map:
                    test_map[t_id] = {
                        "id": t_id,
                        "title": t.section.test.title_en,
                        "test_id": t_id,
                        "part1": {"title": "Part 1: Introduction", "instructions": "", "questions": []},
                        "part2": {"title": "Part 2: Long Turn (Cue Card)", "cue_card_prompt": "", "bullet_points": [], "prep_time_seconds": 60, "speaking_time_seconds": 120},
                        "part3": {"title": "Part 3: Discussion", "instructions": "", "questions": []},
                    }

                # Extract questions
                qs = []
                for g in t.question_groups.all():
                    for q in g.questions.all():
                        qs.append(q.prompt_text)

                if t.order == 1:
                    test_map[t_id]["part1"]["title"] = t.title
                    test_map[t_id]["part1"]["instructions"] = t.content_text if qs else ""
                    test_map[t_id]["part1"]["questions"] = qs or [line for line in t.content_text.splitlines() if line.strip()]
                elif t.order == 2:
                    test_map[t_id]["part2"]["title"] = t.title
                    cue, *bullets = t.content_text.split("\n- ")
                    test_map[t_id]["part2"]["cue_card_prompt"] = cue.removesuffix("\nYou should say:")
                    test_map[t_id]["part2"]["bullet_points"] = bullets or qs
                elif t.order == 3:
                    test_map[t_id]["part3"]["title"] = t.title
                    test_map[t_id]["part3"]["instructions"] = t.content_text if qs else ""
                    test_map[t_id]["part3"]["questions"] = qs or [line for line in t.content_text.splitlines() if line.strip()]

            prompts = [p for p in test_map.values() if p["part1"]["questions"]
                       and p["part2"]["cue_card_prompt"].strip() and p["part3"]["questions"]]
        if not prompts:
            prompts = [DEFAULT_SPEAKING_PROMPT]

        return Response(IELTSSpeakingPromptSerializer(prompts, many=True).data)


class IELTSSpeakingDraftView(APIView):
    """
    Autosaves or retrieves an in-progress speaking draft (IELTS-005).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, submission_id=None):
        if submission_id:
            submission = get_object_or_404(
                IELTSSpeakingSubmission,
                pk=submission_id,
                learner=request.user,
            )
        else:
            drafts = IELTSSpeakingSubmission.objects.filter(
                learner=request.user, status=IELTSSpeakingSubmissionStatus.DRAFT,
            )
            if "practice_set" in request.query_params:
                drafts = drafts.filter(practice_set=request.query_params["practice_set"])
            submission = drafts.order_by("-updated_at").first()

        if not submission:
            return Response(
                {"detail": "پیش‌نویس فعال آزمون مکالمه یافت نشد."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(IELTSSpeakingDraftSerializer(submission).data)

    @transaction.atomic
    def post(self, request, submission_id=None):
        sub_id = submission_id or request.data.get("submission_id")
        submission = None
        if sub_id:
            submission = get_object_or_404(IELTSSpeakingSubmission.objects.select_for_update(),
                                         pk=sub_id, learner=request.user)
            if submission.status != IELTSSpeakingSubmissionStatus.DRAFT:
                return Response({"detail": "Completed speaking cannot be changed as a draft."}, status=409)
            if request.data.get("practice_set", submission.practice_set) != submission.practice_set:
                return Response({"detail": "Draft belongs to a different practice set."}, status=409)
        form = IELTSSpeakingDraftSerializer(submission, data=request.data, partial=True)
        form.is_valid(raise_exception=True)
        submission = form.save(learner=request.user)
        return Response({
            "success": True, "submission_id": str(submission.id), "status": submission.status,
            "part1_words": count_spoken_words(submission.part1_transcript),
            "part2_words": count_spoken_words(submission.part2_transcript),
            "part3_words": count_spoken_words(submission.part3_transcript),
            "updated_at": submission.updated_at.isoformat(),
        })


class IELTSSpeakingSubmitView(APIView):
    """
    Evaluates and grades a candidate's complete 3-part IELTS Speaking simulation via multi-criteria AI rubric (IELTS-005).
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return Response({"detail": "This legacy assessment is retired.", "practice_url": "/ielts"},
                        status=status.HTTP_410_GONE)



class IELTSSpeakingReportView(APIView):
    """
    Returns full diagnostic evaluation report for an evaluated speaking submission (IELTS-005).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, submission_id):
        submission = get_object_or_404(
            IELTSSpeakingSubmission,
            pk=submission_id,
            learner=request.user,
        )
        return Response(IELTSSpeakingReportSerializer(submission).data)


class IELTSSpeakingHistoryView(APIView):
    """
    Candidate's past IELTS Speaking attempts history.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = IELTSSpeakingSubmission.objects.filter(learner=request.user).order_by("-created_at")
        return Response(IELTSSpeakingHistorySerializer(qs, many=True).data)


class IELTSSpeakingTeacherReviewRequestView(APIView):
    """
    Escalates an AI-evaluated speaking attempt to a certified human IELTS examiner/teacher.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, submission_id):
        submission = get_object_or_404(
            IELTSSpeakingSubmission,
            pk=submission_id,
            learner=request.user,
        )
        submission.teacher_review_requested = True
        submission.save()
        return Response({
            "success": True,
            "message": "درخواست بازبینی و تصحیح آزمون اسپیکینگ توسط اگزمینر رسمی ایندورا با موفقیت ثبت شد.",
            "submission_id": str(submission.id),
        })



