from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP

from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework import serializers
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import FullMock, IELTSSpeakingSubmission, IELTSTest, SpeakingRecording
from .scoring import calculate_ielts_band
from .services import REQUIRED_QUALITY_CHECKLIST_KEYS, evaluate_ielts_answer

SKILLS = ("listening", "reading", "writing", "speaking")


def available_tests():
    return IELTSTest.objects.filter(status="published", is_locked=True, reviewed_at__isnull=False,
                                    author__isnull=False, reviewed_by__isnull=False).prefetch_related(
        "sections__passages_tasks__question_groups__questions"
    )


def tasks(section):
    return section.passages_tasks.all()


def questions(section):
    return [q for task in tasks(section) for group in task.question_groups.all() for q in group.questions.all()]


def eligible(test):
    if test.author_id == test.reviewed_by_id or len(test.copyright_source.strip()) < 10:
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
        if any(q.max_score != 1 or not q.correct_answers or not q.prompt_text.strip() for q in items):
            return False
    for section, count in zip(sections[2:], (2, 3)):
        if [task.order for task in tasks(section)] != list(range(1, count + 1)):
            return False
        if any(not task.content_text.strip() for task in tasks(section)):
            return False
    return True


def section_data(section):
    passages = []
    for task in tasks(section):
        items = []
        for group in task.question_groups.all():
            for question in group.questions.all():
                items.append({
                    "id": str(question.pk), "number": question.question_number, "prompt": question.prompt_text,
                    "instructions": group.instructions, "options": question.options or group.heading_options,
                    "multiple": group.question_type == "multiple_choice_multiple",
                })
        passages.append({"id": str(task.pk), "title": task.title, "text": task.content_text,
                         "image": task.media_image_url, "questions": items, "part": task.order})
    return {"skill": section.section_type, "instructions": section.instructions_en, "tasks": passages,
            "audio": section.audio_media_url if section.section_type == "listening" else ""}


def grade_objective(mock, section):
    answers = mock.answers.get(section.section_type, {})
    correct = sum(evaluate_ielts_answer(q, answers.get(str(q.pk), ""))[0] for q in questions(section))
    return {"correct": correct, "total": 40,
            "band": float(calculate_ielts_band(correct, 40, section.section_type, mock.test.test_type))}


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


def receipt(mock, sections):
    data = {"id": mock.pk, "title": mock.test.title_en, "revision": mock.revision,
            "recorded": list(mock.recordings.values_list("part", flat=True))}
    if mock.finished_at:
        scores = dict(mock.scores)
        if mock.writing_band is not None and mock.speaking_band is not None:
            total = sum(Decimal(str(scores[k]["band"])) for k in SKILLS[:2]) + mock.writing_band + mock.speaking_band
            scores.update(writing=float(mock.writing_band), speaking=float(mock.speaking_band),
                          overall=float((total / 2).quantize(Decimal("1"), rounding=ROUND_HALF_UP) / 2))
        return Response({**data, "scores": scores, "feedback": mock.feedback, "finished": mock.finished_at,
                         "answers": mock.answers, "sections": [section_data(s) for s in sections]})
    section = sections[mock.section]
    return Response({**data, "current": section_data(section), "deadline": mock.deadline,
                     "now": timezone.now(), "answers": mock.answers.get(section.section_type, {})})


@method_decorator(never_cache, name="dispatch")
class MockCatalog(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tests = [{"id": t.pk, "title": t.title_en, "minutes": sum(s.duration_minutes for s in t.sections.all())}
                 for t in available_tests() if eligible(t)]
        history = FullMock.objects.filter(learner=request.user).order_by("-started_at").values(
            "id", "test__title_en", "started_at", "finished_at", "reviewer_id")
        return Response({"tests": tests, "history": [
            {"id": h["id"], "title": h["test__title_en"], "started": h["started_at"],
             "finished": h["finished_at"], "reviewed": bool(h["reviewer_id"])} for h in history
        ]})

    @transaction.atomic
    def post(self, request):
        test_id = serializers.UUIDField().run_validation(request.data.get("test"))
        test = get_object_or_404(available_tests().select_for_update(), pk=test_id)
        if not eligible(test):
            raise NotFound()
        sections = list(test.sections.all())
        mock, _ = FullMock.objects.select_for_update().get_or_create(
            learner=request.user, test=test, finished_at=None,
            defaults={"deadline": timezone.now() + timedelta(minutes=sections[0].duration_minutes)})
        expire(mock, sections)
        return receipt(mock, sections)


def expire(mock, sections):
    now = timezone.now()
    while not mock.finished_at and mock.deadline <= now:
        advance(mock, sections, now, expired=True)


class Edit(serializers.Serializer):
    revision = serializers.IntegerField(min_value=0)
    action = serializers.ChoiceField(choices=["save", "advance"])
    answers = serializers.DictField()


@method_decorator(never_cache, name="dispatch")
class MockAttempt(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def get(self, request, pk):
        return self.process(request, pk, edit=False)

    @transaction.atomic
    def post(self, request, pk):
        return self.process(request, pk, edit=True)

    def process(self, request, pk, edit):
        mock = get_object_or_404(FullMock.objects.select_for_update(), pk=pk, learner=request.user)
        test = get_object_or_404(available_tests(), pk=mock.test_id)
        if not eligible(test):
            raise NotFound()
        sections = list(test.sections.all())
        expire(mock, sections)
        if edit:
            form = Edit(data=request.data)
            form.is_valid(raise_exception=True)
            data = form.validated_data
            if mock.finished_at or data["revision"] != mock.revision:
                return Response({"detail": "Reload the current section."}, status=409)
            section = sections[mock.section]
            allowed = {str(q.pk): q.group.question_type == "multiple_choice_multiple" for q in questions(section)}
            if mock.section >= 2:
                allowed = {str(task.pk): False for task in tasks(section)}
            for key, value in data["answers"].items():
                if key not in allowed or allowed[key] != isinstance(value, list):
                    raise ValidationError("Invalid response for this section.")
                values = value if isinstance(value, list) else [value]
                if len(values) > 40 or any(not isinstance(v, str) or len(v) > (20000 if mock.section >= 2 else 500)
                                           for v in values):
                    raise ValidationError("Invalid response length or format.")
            mock.answers[section.section_type] = data["answers"]
            if data["action"] == "advance":
                advance(mock, sections, timezone.now())
            else:
                mock.revision += 1
                mock.save(update_fields=["revision", "answers"])
                return Response({"revision": mock.revision})
        return receipt(mock, sections)


@method_decorator(never_cache, name="dispatch")
class Recording(APIView):
    permission_classes = [IsAuthenticated]

    def parent(self, request, kind, pk, part, write=False):
        if part not in (1, 2, 3):
            raise NotFound()
        model = FullMock if kind == "mock" else IELTSSpeakingSubmission
        query = model.objects.select_for_update() if write else model.objects.all()
        if write or kind != "mock" or not (request.user.is_staff and request.user.has_perm("ielts.change_fullmock")):
            query = query.filter(learner=request.user)
        else:
            from django.db.models import Q
            query = query.filter(Q(learner=request.user) | Q(finished_at__isnull=False))
        obj = get_object_or_404(query, pk=pk)
        if write:
            if kind == "mock":
                if obj.section != 3 or obj.finished_at or obj.deadline <= timezone.now():
                    raise ValidationError("Speaking section is closed.")
            elif obj.status != "draft":
                raise ValidationError("Draft is closed.")
        return {kind: obj, "part": part}

    def get(self, request, **kwargs):
        entry = get_object_or_404(SpeakingRecording, **self.parent(request, **kwargs))
        response = HttpResponse(bytes(entry.content), content_type=entry.content_type)
        response["X-Content-Type-Options"] = "nosniff"
        response["Content-Disposition"] = 'inline; filename="response.audio"'
        return response

    @transaction.atomic
    def post(self, request, **kwargs):
        upload = request.FILES.get("audio")
        if not upload or not 128 <= upload.size <= 12 * 1024 * 1024:
            raise ValidationError("Provide an audio clip up to 12 MiB.")
        data = upload.read()
        mime = upload.content_type.split(";")[0].lower()
        signatures = {"audio/webm": data.startswith(b"\x1aE\xdf\xa3") and b"webm" in data[:128],
                      "audio/ogg": data.startswith(b"OggS"), "audio/mp4": data[4:8] == b"ftyp",
                      "audio/wav": data.startswith(b"RIFF") and data[8:12] == b"WAVE"}
        if not signatures.get(mime):
            raise ValidationError("Unsupported recording.")
        parent = self.parent(request, write=True, **kwargs)
        SpeakingRecording.objects.update_or_create(**parent, defaults={"content": data, "content_type": mime})
        if "submission" in parent:
            parent["submission"].save(update_fields=["updated_at"])
        return Response({"part": parent["part"]})

    @transaction.atomic
    def delete(self, request, **kwargs):
        SpeakingRecording.objects.filter(**self.parent(request, write=True, **kwargs)).delete()
        return Response(status=204)
