from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP
import re

from django.db import transaction
from django.db.models import Count
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework import serializers
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import IsAuthenticated
from core.maintenance import maintenance_state, paused_response
from rest_framework.response import Response
from rest_framework.views import APIView

from .mock_service import (
    SKILLS, advance, available_tests, eligible, expire, mock_catalog, questions, settle_overdue_mocks, tasks,
)
from .models import FullMock, IELTSSpeakingSubmission, SpeakingRecording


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
        part_audio = task.metadata.get("audio_url", "") if isinstance(task.metadata, dict) else ""
        pages = task.metadata.get("paper_pages", []) if isinstance(task.metadata, dict) else []
        passages.append({"pages": pages,
                         "audio": part_audio if section.section_type == "listening" else "", "id": str(task.pk), "title": task.title, "text": task.content_text,
                         "image": task.media_image_url, "questions": items, "part": task.order})
    return {"skill": section.section_type, "instructions": section.instructions_en, "tasks": passages,
            "audio": section.audio_media_url if section.section_type == "listening" and not (passages and all(p["audio"] for p in passages)) else ""}


def reported_scores(mock):
    scores = {skill: mock.scores[skill] for skill in SKILLS[:2]}
    if mock.writing_band is not None and mock.speaking_band is not None:
        total = sum(Decimal(str(scores[k]["band"])) for k in SKILLS[:2]) + mock.writing_band + mock.speaking_band
        scores.update(writing=float(mock.writing_band), speaking=float(mock.speaking_band),
                      overall=float((total / 2).quantize(Decimal("1"), rounding=ROUND_HALF_UP) / 2))
        if "rubric" in mock.scores:
            scores["rubric"] = mock.scores["rubric"]
    return scores


def history_row(mock):
    row = {"id": mock.pk, "test": mock.test_id, "title": mock.test.title_en,
           "general": mock.test.test_type == "general_training",
           "started": mock.started_at, "finished": mock.finished_at,
           "reviewed": False, "complete": False}
    if not mock.finished_at or not all(mock.scores.get(k) for k in SKILLS[:2]):
        return row
    scores = reported_scores(mock)
    # Expose only aggregate scores. A review can include zeroes for missing work.
    row["scores"] = scores
    row["reviewed"] = "overall" in scores
    row["complete"] = (
        mock.recording_count == 3
        and sum(bool(text.strip()) for text in mock.answers.get("writing", {}).values()) == 2
        and all(scores[k].get("blank", 40) < 40 for k in SKILLS[:2])
    )
    return row


def receipt(mock, sections):
    data = {"id": mock.pk, "title": mock.test.title_en, "revision": mock.revision,
            "recorded": list(mock.recordings.values_list("part", flat=True))}
    if mock.finished_at:
        scores = reported_scores(mock)
        return Response({**data, "scores": scores, "feedback": mock.feedback, "finished": mock.finished_at,
                         "general": mock.test.test_type == "general_training",
                         "answers": mock.answers, "sections": [section_data(s) for s in sections]})
    section = sections[mock.section]
    return Response({**data, "current": section_data(section), "deadline": mock.deadline,
                     "now": timezone.now(), "answers": mock.answers.get(section.section_type, {})})


@method_decorator(never_cache, name="dispatch")
class MockCatalog(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        settle_overdue_mocks(learner=request.user)
        tests = mock_catalog()
        history = (FullMock.objects.filter(learner=request.user).select_related("test")
                   .only("id", "test__title_en", "test__test_type", "started_at", "finished_at",
                         "speaking_band", "writing_band", "scores", "answers")
                   .annotate(recording_count=Count("recordings")).order_by("-started_at"))
        return Response({"tests": tests, "history": [history_row(mock) for mock in history]})

    @transaction.atomic
    def post(self, request):
        test_id = serializers.UUIDField().run_validation(request.data.get("test"))
        test = get_object_or_404(available_tests().select_for_update(), pk=test_id)
        if not eligible(test):
            raise NotFound()
        # Lock and resume the same row. A separate existence check could race a final submission.
        mock = FullMock.objects.select_for_update().filter(
            learner=request.user, test=test, finished_at=None,
        ).first()
        if mock is None and maintenance_state():
            return paused_response()
        sections = list(test.sections.all())
        if mock is None:
            from django.conf import settings as django_settings
            from marketplace.entitlements import SCOPE_IELTS_PRO, consume_credit, user_has_scope
            from marketplace.models import CreditType

            if getattr(django_settings, "ENDOORA_ENFORCE_IELTS_ENTITLEMENT", not getattr(django_settings, "TESTING", False)):
                if not user_has_scope(request.user, SCOPE_IELTS_PRO):
                    try:
                        consume_credit(
                            user=request.user,
                            credit_type=CreditType.IELTS_MOCK,
                            reference_id=str(test.pk),
                            idempotency_key=f"fullmock:{request.user.pk}:{test.pk}:{timezone.now():%Y%m%d%H}",
                            reason=f"شروع آزمون ماک کامل آیلتس ({test.title_en})",
                        )
                    except ValidationError:
                        return Response(
                            {
                                "code": "ielts_entitlement_required",
                                "detail": "برای شروع آزمون ماک کامل آیلتس، اشتراک IELTS Pro یا اعتبار پکیج ماک نیاز است.",
                                "upgrade_url": "/pricing?tab=ielts",
                            },
                            status=402,
                        )
            mock = FullMock.objects.create(
                learner=request.user, test=test,
                deadline=timezone.now() + timedelta(minutes=sections[0].duration_minutes))
        expire(mock, sections)
        return receipt(mock, sections)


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
        test = available_tests().filter(pk=mock.test_id).first()
        if not test or not eligible(test):
            if mock.finished_at and not edit:
                # Retain private results without redistributing withdrawn exam material.
                return receipt(mock, [])
            raise NotFound()
        mock.test = test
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
        content = bytes(entry.content)
        size = len(content)
        response = HttpResponse(content_type=entry.content_type)
        response["X-Content-Type-Options"] = "nosniff"
        response["Content-Disposition"] = 'inline; filename="response.audio"'
        response["Accept-Ranges"] = "bytes"
        # One contiguous range covers audio seeking. Serve the full current file
        # for unsupported ranges or If-Range when we cannot verify a validator.
        match = re.fullmatch(r"bytes=([0-9]{0,18})-([0-9]{0,18})",
                             request.headers.get("Range", "").strip(), flags=re.I)
        if (request.method == "GET" and "If-Range" not in request.headers
                and match and any(match.groups())):
            first, last = match.groups()
            start = int(first) if first else max(0, size-int(last))
            end = min(size-1, int(last)) if first and last else size-1
            if start > end:
                response.status_code = 416
                response["Content-Range"] = f"bytes */{size}"
                return response
            response.status_code = 206
            response["Content-Range"] = f"bytes {start}-{end}/{size}"
            content = content[start:end+1]
        response["Content-Length"] = str(len(content))
        response.content = content
        return response

    @transaction.atomic
    def post(self, request, **kwargs):
        from security.malware import UploadSecurityError, scan_uploaded_file

        upload = request.FILES.get("audio")
        if not upload or not 128 <= upload.size <= 12 * 1024 * 1024:
            raise ValidationError("Provide an audio clip up to 12 MiB.")
        try:
            data = scan_uploaded_file(upload, max_bytes=12 * 1024 * 1024)
        except UploadSecurityError as exc:
            raise ValidationError(exc.message_en) from exc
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
