from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.http import HttpResponse
from django.test import RequestFactory, TestCase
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
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(post(data).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get(url).status_code, 404)
