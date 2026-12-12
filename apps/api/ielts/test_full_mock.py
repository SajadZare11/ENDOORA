from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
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
