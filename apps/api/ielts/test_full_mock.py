from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.http import HttpResponse
from django.test import RequestFactory, TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from security.middleware import InputSanitizationMiddleware
from .models import (FullMock, IELTSTest, IELTSSection, IELTSPassageTask, IELTSQuestionGroup,
                     IELTSQuestion, IELTSSpeakingSubmission)
from .services import (REQUIRED_QUALITY_CHECKLIST_KEYS, evaluate_ielts_answer, publish_test,
                       review_and_approve_test, submit_test_for_review)
from .scoring import calculate_ielts_band


def create_fixture():
    author = User.objects.create_user("author@fixture.invalid", None)
    reviewer = User.objects.create_superuser("reviewer@fixture.invalid", None)
    test = IELTSTest.objects.create(title_en="Rehearsal only", title_fa="تمرین", author=author,
                                    copyright_source="Synthetic workflow fixture, temporary test database only")
    for index, skill in enumerate(("listening", "reading", "writing", "speaking"), 1):
        section = IELTSSection.objects.create(test=test, section_type=skill, order=index, duration_minutes=10,
                                               audio_media_url="/audio/practice/repair-v1.mp3", audio_script="Test recording")
        for order in range(1, {"writing": 2, "speaking": 3}.get(skill, 1) + 1):
            task = IELTSPassageTask.objects.create(section=section, order=order, title=f"{skill} {order}",
                                                   content_text="Describe a garden.")
            if index > 2:
                continue
            group = IELTSQuestionGroup.objects.create(passage_task=task, instructions="Complete the answer",
                                                       question_type="sentence_completion")
            IELTSQuestion.objects.bulk_create([
                IELTSQuestion(group=group, question_number=n, prompt_text=f"Answer {n}", correct_answers=["Garden"])
                for n in range(1, 41)])
    submit_test_for_review(test, author)
    review_and_approve_test(test, reviewer, dict.fromkeys(REQUIRED_QUALITY_CHECKLIST_KEYS, True))
    publish_test(test, reviewer)
    return test


class FullMockTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.test = create_fixture()
        cls.owner = User.objects.create_user("owner@fixture.invalid", None)
        cls.other = User.objects.create_user("other@fixture.invalid", None)

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.base = "/api/ielts/mocks/"

    def start(self):
        result = self.client.post(self.base, {"test": str(self.test.pk)}, format="json")
        self.assertEqual(result.status_code, 200)
        self.url = f"{self.base}{result.data['id']}/"
        return result.data

    def test_drafts_do_not_cross_sets_or_accounts(self):
        for kind, field in (("writing", "task1_text"), ("speaking", "part1_transcript")):
            url = f"/api/ielts/{kind}/draft/"
            self.client.force_authenticate(self.owner)
            for key in ("first", "second"):
                result = self.client.post(url, {"practice_set": key, field: key}, format="json")
                self.assertEqual(result.status_code, 200)
            first = self.client.get(url, {"practice_set": "first"})
            self.assertEqual(first.data[field], "first")
            self.assertEqual(self.client.get(url).data[field], "second")
            self.assertEqual(self.client.get(url, {"practice_set": "third"}).status_code, 404)
            mismatch = {"submission_id": first.data["id"], "practice_set": "second", field: "changed"}
            self.assertEqual(self.client.post(url, mismatch, format="json").status_code, 409)
            self.client.force_authenticate(self.other)
            self.assertEqual(self.client.get(url, {"practice_set": "first"}).status_code, 404)

    def test_general_prompts_and_incomplete_pairs(self):
        IELTSTest.objects.filter(pk=self.test.pk).update(test_type="general_training")
        url = "/api/ielts/writing/prompts/"
        self.assertEqual([p["task_type"] for p in self.client.get(url).data],
                         ["writing_task1_general", "writing_task2_essay"])
        IELTSPassageTask.objects.filter(section__test=self.test, section__section_type="writing",
                                        order=2).update(content_text="")
        self.assertEqual(self.client.get(url).data[0]["id"], "default-task1")

    def test_audio_per_part_without_script_leak(self):
        from .serializers import LearnerSafeSectionSerializer
        self.assertNotIn("audio_script", LearnerSafeSectionSerializer(self.test.sections.first()).data)
        IELTSPassageTask.objects.filter(section__test=self.test, section__section_type="listening").update(
            metadata={"audio_url": "/audio/practice/ielts-v1-0-0.mp3"})
        current = self.start()["current"]
        self.assertEqual(current["audio"], "")
        self.assertEqual(current["tasks"][0]["audio"], "/audio/practice/ielts-v1-0-0.mp3")
        self.assertNotIn("Test recording", str(current))

    def test_maintenance_preserves_current_mock_and_rejects_new_start(self):
        from core.maintenance import set_maintenance

        attempt = self.start()
        set_maintenance(True, reason="Rehearsal")
        self.assertEqual(self.start()["id"], attempt["id"])
        response = self.client.post(self.url, {"action": "save", "revision": 0, "answers": {}}, format="json")
        self.assertEqual(response.status_code, 200)
        self.client.force_authenticate(self.other)
        blocked = self.client.post(self.base, {"test": str(self.test.pk)}, format="json")
        self.assertEqual(blocked.status_code, 503)
        self.assertEqual(FullMock.objects.count(), 1)

    def test_flow(self):
        data = self.start()
        self.assertNotIn("correct_answers", str(data))
        self.assertEqual(self.start()["id"], data["id"])
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.url).status_code, 404)
        self.client.force_authenticate(self.owner)
        for index, skill in enumerate(("listening", "reading", "writing", "speaking")):
            self.assertEqual(data["current"]["skill"], skill)
            tasks = data["current"]["tasks"]
            answers = {q["id"]: " garden! " for q in tasks[0]["questions"][:(40 if index == 0 else 30)]}
            if index >= 2:
                answers = {t["id"]: "Sample" for t in tasks}
            payload = {"revision": index, "action": "advance", "answers": answers}
            result = self.client.post(self.url, payload, format="json")
            self.assertEqual(result.status_code, 200)
            self.assertEqual(self.client.post(self.url, payload, format="json").status_code, 409)
            data = result.data
        self.assertEqual(data["scores"]["listening"]["correct"], 40)
        self.assertEqual(data["scores"]["reading"]["band"], 7)
        self.assertEqual(data["scores"]["reading"]["blank"], 10)
        self.assertEqual(data["scores"]["reading"]["parts"][0]["correct"], 30)
        self.assertNotIn("overall", data["scores"])
        mock = FullMock.objects.get()
        mock.writing_band, mock.speaking_band, mock.feedback = Decimal("7.5"), Decimal("7"), "Practice"
        with self.assertRaises(ValidationError):
            mock.clean()
        mock.recordings.create(part=1, content=b"bytes", content_type="audio/webm")
        mock.clean()
        mock.reviewer = self.test.reviewed_by
        mock.save()
        self.assertEqual(self.client.get(self.url).data["scores"]["overall"], 7.5)

    def test_rubric_review_and_empty_skills(self):
        from .admin import FullMockReviewForm
        self.start()
        mock = FullMock.objects.get()
        mock.deadline = timezone.now() - timedelta(hours=4)
        mock.save()
        report = self.client.get(self.url).data
        for skill in ("listening", "reading"):
            self.assertEqual(report["scores"][skill]["blank"], 40)
            self.assertEqual(report["scores"][skill]["band"], 0)
        self.assertNotIn("overall", report["scores"])
        mock.refresh_from_db()
        fields = {"feedback": "Reviewed both tasks and the recording."}
        for part, marks in [("task1", [4]*4), ("task2", [7]*4), ("speaking", [6, 6, 6, 7])]:
            fields.update({f"{part}_{i}": str(n) for i, n in enumerate(marks)})
        self.assertFalse(FullMockReviewForm(fields, instance=mock).is_valid())
        mock.answers["writing"] = {str(t.pk): "Sample" for t in mock.test.sections.get(section_type="writing").passages_tasks.all()}
        self.assertFalse(FullMockReviewForm(fields, instance=mock).is_valid())
        mock.recordings.create(part=1, content=b"bytes", content_type="audio/webm")
        from django.contrib import admin
        request = RequestFactory().get("/")
        request.user = self.test.reviewed_by
        model_admin = admin.site._registry[FullMock]
        form_class = model_admin.get_form(request, mock)
        form = form_class(fields, instance=mock)
        self.assertTrue(form.is_valid(), form.errors)
        form.save()
        scores = self.client.get(self.url).data["scores"]
        self.assertEqual(scores["writing"], 6)
        self.assertEqual(scores["speaking"], 6.5)
        self.assertEqual(scores["rubric"]["speaking"]["Pronunciation"], 7)
        self.assertEqual(scores["overall"], 3)
        entry = self.client.get(self.base).data["history"][0]
        self.assertEqual(entry["scores"], scores)
        self.assertTrue(entry["reviewed"])
        self.assertFalse(entry["complete"])
        self.assertNotIn("answers", entry)
        self.assertNotIn("feedback", entry)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.base).data["history"], [])
        self.assertEqual(calculate_ielts_band(34, 40, "reading", "general_training"), Decimal("6.5"))
        self.assertEqual(calculate_ielts_band(35, 40, "reading", "general_training"), Decimal("7"))
        self.assertEqual(calculate_ielts_band(0, 40, "reading", attempted=True), Decimal("1"))

    def test_expiry_and_release(self):
        self.start()
        mock = FullMock.objects.get()
        mock.deadline = timezone.now() - timedelta(hours=1)
        mock.save()
        result = self.client.post(self.url, {"action": "advance", "revision": 0, "answers": {}}, format="json")
        self.assertEqual(result.status_code, 409)
        self.assertEqual(self.client.get(self.url).data["scores"]["reading"]["correct"], 0)
        self.test.status = "archived"
        self.test.save()
        self.assertFalse(self.client.get(self.base).data["tests"])
        self.assertEqual(self.client.post(self.base, {"test": str(self.test.pk)}, format="json").status_code, 404)
        report = self.client.get(self.url)
        self.assertEqual(report.status_code, 200)
        self.assertEqual(report.data["sections"], [])
        self.assertEqual(report.data["scores"], FullMock.objects.get().scores)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(self.url).status_code, 404)

    def test_worker_grades_saved_answers_without_reopening_and_only_once(self):
        data = self.start()
        question = data["current"]["tasks"][0]["questions"][0]
        saved = self.client.post(self.url, {
            "action": "save", "revision": 0, "answers": {question["id"]: "garden"},
        }, format="json")
        self.assertEqual(saved.status_code, 200)
        deadline = timezone.now() - timedelta(hours=1)
        FullMock.objects.update(deadline=deadline)
        call_command("settle_overdue_mocks")
        mock = FullMock.objects.get()
        self.assertEqual(mock.finished_at, deadline + timedelta(minutes=30))
        self.assertEqual(mock.scores["listening"]["correct"], 1)
        self.assertEqual(mock.scores["reading"]["correct"], 0)
        self.assertEqual(mock.revision, 5)
        call_command("settle_overdue_mocks")
        self.assertEqual(FullMock.objects.get().revision, mock.revision)

    def test_history_only_advances_owner_overdue_sections(self):
        self.start()
        deadline = timezone.now() - timedelta(minutes=2)
        FullMock.objects.update(deadline=deadline)
        self.client.force_authenticate(self.other)
        self.assertFalse(self.client.get(self.base).data["history"])
        self.assertEqual(FullMock.objects.get().revision, 0)
        self.client.force_authenticate(self.owner)
        self.assertIsNone(self.client.get(self.base).data["history"][0]["finished"])
        mock = FullMock.objects.get()
        self.assertEqual(mock.section, 1)
        self.assertEqual(mock.deadline, deadline + timedelta(minutes=10))
        self.assertEqual(self.client.post(self.url, {
            "action": "save", "revision": 0, "answers": {},
        }, format="json").status_code, 409)
        FullMock.objects.update(deadline=deadline - timedelta(hours=1))
        self.assertIsNotNone(self.client.get(self.base).data["history"][0]["finished"])

    def test_invalid_or_unselectable_answer_keys_are_held(self):
        item = IELTSQuestion.objects.first()
        for value in (["  ! "], "Garden", [1], [None], {"A": "garden"}):
            IELTSQuestion.objects.filter(pk=item.pk).update(correct_answers=value)
            self.assertFalse(self.client.get(self.base).data["tests"])
        item.group = IELTSQuestionGroup.objects.create(
            passage_task=item.group.passage_task, order=2, instructions="Choose two",
            question_type="multiple_choice_multiple",
        )
        item.correct_answers = ["A", "C"]
        item.options = ["A. Garden", {"id": "B", "text": "House"}]
        item.save()
        self.assertFalse(self.client.get(self.base).data["tests"])
        item.options.append("C) Park")
        item.save()
        self.assertEqual(len(self.client.get(self.base).data["tests"]), 1)
        IELTSTest.objects.update(quality_checklist=["invalid"])
        self.assertFalse(self.client.get(self.base).data["tests"])

    @override_settings(ENDOORA_ENFORCE_IELTS_ENTITLEMENT=True)
    def test_resume_uses_no_additional_credit(self):
        from marketplace.entitlements import get_credit_balance, grant_credits
        from marketplace.models import CreditType

        denied = self.client.post(self.base, {"test": str(self.test.pk)}, format="json")
        self.assertEqual(denied.status_code, 402)
        self.assertFalse(FullMock.objects.exists())
        grant_credits(self.owner, CreditType.IELTS_MOCK, 1, reason="Test fixture")
        started = self.start()
        self.assertEqual(get_credit_balance(self.owner, CreditType.IELTS_MOCK), 0)
        self.assertEqual(self.start()["id"], started["id"])
        self.assertEqual(FullMock.objects.count(), 1)

    def test_practice_answer_equivalence(self):
        question = IELTSQuestion.objects.first()
        for key, answer, expected in [
            ("garden", " The Garden! ", True), ("60", "£۶۰", True),
            ("6.5", "٦٫٥٠", True), ("8:30", "08.30", True),
            ("8:30", "8.3", False), ("25", "-25", False),
            ("25", "2.5e1", False), ("garden", "", False),
        ]:
            question.correct_answers = [key]
            self.assertEqual(evaluate_ielts_answer(question, answer)[0], expected, answer)

    def test_booklet_grading_preserves_digits_units_and_word_limits(self):
        question = IELTSQuestion.objects.first()
        question.group.passage_task.metadata = {"paper_pages": ["/ielts-papers/10-3-1-1.webp"]}
        for keys, answer, expected in [
            (["8.30", "8:30"], "۰۸:۳۰", True), (["8.30", "8:30"], "8.3", False),
            (["07788136711"], "7788136711", False), (["2020"], "$2020", False),
            (["newspaper"], "the newspaper", False), (["F"], "false", False),
        ]:
            question.correct_answers = keys
            self.assertEqual(evaluate_ielts_answer(question, answer)[0], expected, answer)

    def test_reading_sheet_import_and_marking(self):
        from types import SimpleNamespace
        from seed_ielts import import_set
        from .mock_service import grade_objective, questions
        from .mock_views import section_data

        parts = []
        for part, (first, last) in enumerate(((1, 14), (15, 27), (28, 40)), 1):
            items = []
            for n in range(first, last + 1):
                items.append({
                    "question_number": n, "prompt": f"Answer {n}", "explanation": "Review only",
                    "question_type": "true_false_not_given" if n == 3 else "fill_in_the_blank",
                    "accepted_answers": {1: ["red"], 2: ["blue"], 3: ["FALSE", "F"]}.get(n, ["F"]),
                    "answer_group": 1 if n <= 2 else None,
                })
            parts.append({"section_number": part, "passage_title": f"Part {part}", "questions": items,
                          "passage_content": "Test", "paper_pages": [f"/ielts-papers/reading/test-{part}.webp"]})
        item = {"id": "test", "title": "Mock reading", "category": "General", "total_duration_minutes": 60,
                "modules": [{"skill": "reading", "reading_source": "test", "sections": parts, "duration_minutes": 60}]}
        self.assertTrue(import_set(item, self.test.author))
        self.assertFalse(import_set(item, self.test.author))
        test = IELTSTest.objects.get(title_en__startswith=item["title"])
        section = test.sections.get()
        payload = section_data(section)
        self.assertEqual([task["pages"] for task in payload["tasks"]], [p["paper_pages"] for p in parts])
        self.assertTrue(all(not task["audio"] for task in payload["tasks"]))
        self.assertNotIn("correct_answers", str(payload))
        self.assertNotIn("any_order", str(payload))
        ids = {q.question_number: str(q.pk) for q in questions(section)}
        responses = {ids[n]: "F" for n in range(4, 36)}
        responses.update({ids[1]: "blue", ids[2]: "red", ids[3]: "False"})
        mock = SimpleNamespace(test=test, answers={"reading": responses})
        score = grade_objective(mock, section)
        self.assertEqual((score["correct"], score["blank"], score["band"]), (35, 5, 7))
        self.assertEqual([row["correct"] for row in score["parts"]], [14, 13, 8])
        responses.update({ids[2]: "blue", ids[3]: "No", ids[4]: "False"})
        self.assertEqual(grade_objective(mock, section)["correct"], 32)

    def test_authentic_pair_order_and_no_double_credit(self):
        from .services import grade_question_set
        task = self.test.sections.get(section_type="listening").passages_tasks.first()
        task.metadata = {"any_order": {"1": 1, "2": 1}, "paper_pages": ["/ielts-papers/18-1-1-1.webp"]}
        task.save()
        pair = list(task.question_groups.first().questions.order_by("question_number")[:2])
        for q, key in zip(pair, ("A", "C")):
            q.correct_answers = [key]
            q.save()
        for candidate, expected in [(("A", "C"), 2), (("c", "a"), 2), (("A", "A"), 1),
                                     (("C", ""), 1), (("B", "D"), 0), (("the A", "the C"), 0)]:
            responses = {str(q.pk): v for q, v in zip(pair, candidate)}
            marks = grade_question_set(pair, responses)
            self.assertEqual(sum(correct for correct, _ in marks.values()), expected)
        current = self.start()["current"]
        self.assertEqual(current["tasks"][0]["pages"], task.metadata["paper_pages"])
        self.assertNotIn("any_order", str(current))

        from .models import IELTSTestSession, IELTSAttemptStatus
        from .session_services import compile_full_diagnostic_report
        session = IELTSTestSession(test=self.test, learner=self.owner, status=IELTSAttemptStatus.SUBMITTED,
                                   responses={str(pair[0].pk): "C", str(pair[1].pk): "A"})
        report = compile_full_diagnostic_report(session)
        for row in report["questions"][:2]:
            self.assertTrue(row["is_correct"])
            self.assertEqual(row["correct_answers"], ["A", "C"])
        duplicates = {str(q.pk): "C" for q in pair}
        marks = grade_question_set(reversed(pair), duplicates)
        self.assertTrue(marks[pair[0].pk][0])
        self.assertFalse(marks[pair[1].pk][0])

    def test_completion_word_limits_and_units(self):
        question = IELTSQuestion.objects.first()
        question.group.instructions = "Write ONE WORD AND/OR A NUMBER."
        question.correct_answers = ["60", "sixty"]
        question.prompt_text = "Fee (£)"
        for candidate in ("£ ۶۰", "60", "sixty"):
            self.assertTrue(evaluate_ielts_answer(question, candidate)[0])
        for candidate in ("the sixty", "60%", "$60", "60 pounds", "the 60"):
            self.assertFalse(evaluate_ielts_answer(question, candidate)[0])

    def test_multiple_and_boundaries(self):
        question = IELTSQuestion.objects.first()
        question.group.question_type = "multiple_choice_multiple"
        question.correct_answers = ["A", "C"]
        for answer in (["A"], ["A","A"], ["A","B","C"], "C"):
            self.assertFalse(evaluate_ielts_answer(question, answer)[0])
        self.assertTrue(evaluate_ielts_answer(question, ["c", "A"])[0])
        for skill in ("listening", "reading"):
            for category in ("academic", "general_training"):
                scores = [calculate_ielts_band(i, 40, skill, category) for i in range(41)]
                self.assertEqual(scores, sorted(scores))
                self.assertEqual(scores[-1], 9)

    def test_recording_bytes_are_distinct_from_form_text(self):
        factory = RequestFactory()
        middleware = InputSanitizationMiddleware(lambda request: HttpResponse(request.FILES["audio"].read()))
        clip = b"\x1aE\xdf\xa3webm" + bytes(256) + b"\x00one=1"
        for route in ("speaking/draft", "mocks"):
            path = f"/api/ielts/{route}/{self.test.pk}/audio/1/"
            for label, status in (("Part 1", 200), ("one=1", 400)):
                request = factory.post(path, {
                    "audio": SimpleUploadedFile("clip.webm", clip, "audio/webm"), "label": label,
                })
                response = middleware(request)
                self.assertEqual(response.status_code, status)
                if status == 200:
                    self.assertEqual(response.content, clip)

    def test_audio(self):
        draft = IELTSSpeakingSubmission.objects.create(learner=self.owner)
        url = f"/api/ielts/speaking/draft/{draft.pk}/audio/1/"
        data = b"\x1aE\xdf\xa3webm" + bytes(256)
        def post(body):
            return self.client.post(url, {"audio": SimpleUploadedFile("clip.webm", body, "audio/webm")})
        self.assertEqual(post(bytes(256)).status_code, 400)
        self.assertEqual(post(data).status_code, 200)
        self.assertEqual(post(data + b"x").status_code, 200)
        self.assertEqual(draft.recordings.count(), 1)
        self.assertEqual(self.client.get(url).content, data + b"x")
        self.assertIn("no-store", self.client.get(url)["Cache-Control"])
        body = data + b"x"
        for requested,start,end in (("0-7",0,7),("8-",8,264),("-2",263,264),("262-300",262,264)):
            partial = self.client.get(url,HTTP_RANGE="bytes="+requested)
            self.assertEqual(partial.status_code,206)
            self.assertEqual(partial.content,body[start:end+1])
            self.assertEqual(partial["Content-Range"],f"bytes {start}-{end}/265")
            self.assertEqual(partial["Content-Length"],str(end-start+1))
            self.assertEqual(partial["Accept-Ranges"],"bytes")
            self.assertIn("no-store",partial["Cache-Control"])
        for requested in ("265-","9-8","-0"):
            invalid = self.client.get(url,HTTP_RANGE="bytes="+requested)
            self.assertEqual(invalid.status_code,416)
            self.assertEqual(invalid["Content-Range"],"bytes */265")
            self.assertFalse(invalid.content)
        self.assertEqual(self.client.get(url,HTTP_RANGE="bytes=1-2,5-6").content,body)
        self.assertEqual(self.client.get(url,HTTP_RANGE="bytes=1-2",HTTP_IF_RANGE='"old"').content,body)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.get(url,HTTP_RANGE="bytes=0-2").status_code,404)
        self.assertEqual(post(data).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get(url).status_code, 404)
