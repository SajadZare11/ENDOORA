from decimal import Decimal
import time
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from .skill_practice import _practice_pronunciation, _shared_speech, _speaking_feedback, papers, score
from .acoustic import receipt, replay_window, replay_words, segments_for_alignment, verify
from .calibration import language_scores, pronunciation_accuracy, writing_scores


class SkillPracticeTests(TestCase):
    def test_acoustic_adjustment_is_bounded_and_monotonic(self):
        steps = [pronunciation_accuracy(i / 10) for i in range(1001)]
        self.assertEqual(steps, sorted(steps))
        self.assertEqual((steps[0], steps[-1]), (0, 100))
        self.assertEqual(steps[800], 77.2)
        self.assertEqual(steps[300], 30)

    def test_only_eligible_language_criteria_are_adjusted(self):
        scores = dict(lr=6, gra=6, fc=6.5, pr=7)
        args = dict(words=260, diversity=9, variety=.6, issues=2, minimum=150, eligible=True)
        improved = language_scores(scores, speaking=True, **args)
        self.assertEqual(improved, dict(lr=7, gra=7, fc=6.5, pr=7))
        self.assertEqual(language_scores(scores, speaking=True, **{**args, "eligible":False}), scores)
        self.assertEqual(language_scores(scores, speaking=True, **{**args, "issues":25}), scores)
        self.assertLess(language_scores(scores, speaking=False, **{**args, "issues":25})["gra"], 6)
        capped = dict(tr=7, cc=7, lr=6, gra=6, band=5)
        self.assertEqual(writing_scores({"scores":capped, "unrounded_band":5}, 150), (capped, 5))

    def setUp(self):
        self.client = APIClient()
        self.owner = User.objects.create_user("practice-owner@fixture.invalid", None)
        self.other = User.objects.create_user("practice-other@fixture.invalid", None)

    def test_all_catalog_papers(self):
        self.assertEqual(len(papers()), 50)
        for exam, paper in papers().items():
            for skill in ["listening", "reading"]:
                answers = {}
                attempt = {"exam": exam, "skill": skill, "answers": answers}
                self.assertEqual(score(attempt), (0, Decimal(0)))
                self.assertEqual(len(paper[skill]), 40)
                for n, (group, keys) in enumerate(paper[skill], 1):
                    for key in keys:
                        single = {**attempt, "answers": {str(n): key}}
                        self.assertEqual(score(single)[0], 1, (exam, skill, n, key))
                    wrong = {**attempt, "answers": {str(n): "invalid fixture answer"}}
                    self.assertEqual(score(wrong)[0], 0, (exam, skill, n))
                    answers[str(n)] = keys[0]
                    raw, band = score(attempt)
                    self.assertEqual(raw, n)
                    if n == 35:
                        self.assertEqual(band, 7 if skill == "reading" and paper["category"] == "General" else 8)
                    if group and group < n:
                        a, b = str(group), str(n)
                        first, second = answers[a], answers[b]
                        answers[a], answers[b] = second, first
                        self.assertEqual(score(attempt)[0], n)
                        answers[a] = first
                        self.assertEqual(score(attempt)[0], n-1)
                        answers[b] = second
                self.assertEqual(score(attempt), (40, Decimal(9)))

    def test_recomputed_score_ownership_and_retry(self):
        url = "/api/ielts/skill-practice/"
        payload = dict(reference="local_1", exam="c14-acad-t1", skill="reading", seconds=31,
                       raw=40, band=9, answers={"4": "crime", "5": "traffic"})
        self.assertIn(self.client.get(url).status_code, [401, 403])
        self.client.force_authenticate(self.owner)
        response = self.client.post(url, payload, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["raw"], 2)
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 200)
        self.assertEqual(len(self.client.get(url).data), 1)
        payload["answers"] = {"1": "bad"}
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 409)
        payload["answers"] = {"41": "bad"}
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 400)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(url).data, [])

    def test_formative_feedback(self):
        url = "/api/ielts/skill-feedback/"
        self.client.force_authenticate(self.owner)
        paragraph = "I find the public library useful because I can borrow books there for free. "
        for skill, n in [("speaking", 3), ("writing", 2)]:
            payload = {"skill": skill, "texts": [paragraph * 3]*n,
                       "prompts": ["Describe a library."]*n, "durations": [60]*n}
            result = self.client.post(url, payload, format="json")
            self.assertEqual(result.status_code, 200, result.data)
            self.assertEqual(len(result.data["parts"]), n)
            if skill == "speaking":
                self.assertIsNone(result.data["band"])
                self.assertGreater(result.data["parts"][0]["wpm"], 0)
            else:
                self.assertIn("ta", result.data["parts"][0])
                self.assertIn("tr", result.data["parts"][1])
                self.assertIsNone(result.data["band"])
                self.assertIsNone(result.data["parts"][0]["band"])

    def test_writing_evidence_is_checked_independently_per_task(self):
        from .skill_practice import _writing_feedback
        first = {"band": 7, "metadata": {"word_count": 160}}
        second = {"band": 6, "metadata": {"word_count": 260}}
        result = dict(task1_scores=first, task2_scores=second, overall_band=6.5)
        with patch("ielts.writing_evaluator.evaluate_ielts_writing_submission", return_value=result):
            def grade(second_text="A different essay"):
                return _writing_feedback(["My report", second_text], ["chart", "essay"], [0, 0], False)
            self.assertEqual(grade()["band"], 6.5)
            self.assertEqual(grade()["limited_checks"], ["grammar", "relevance"])
            first["evaluation_engine"] = {"layers_used":["layer2-neural-gec-flan-t5", "layer2-semantic-minilm"]}
            second["evaluation_engine"] = {"layers_used":["layer2-languagetool"]}
            self.assertEqual(grade()["limited_checks"], ["relevance"])
            second["evaluation_engine"]["layers_used"].append("layer2-semantic-minilm")
            self.assertEqual(grade()["limited_checks"], [])
            duplicate = grade("MY REPORT.")
            self.assertIsNone(duplicate["band"])
            self.assertTrue(all(p["band"] is None for p in duplicate["parts"]))
            for flag in ({"word_count": 74}, {"anti_gaming": {"prompt_copy_ratio": .5}},
                         {"anti_gaming": {"repetition_ratio": .45}}, {"semantic": {"off_topic": True}}):
                first["metadata"] = {"word_count": 160, **flag}
                report = grade()
                self.assertIsNone(report["band"])
                self.assertIsNone(report["parts"][0]["band"])
                self.assertEqual(report["parts"][1]["band"], 6)

    def test_us_replay_priorities_keep_previous_suggestions_and_timestamps(self):
        def entry(word,minimum,mean):
            return dict(word=word, score=mean, start_ms=600, end_ms=800, ipa="w", weak_phonemes=["w"],
                        phonemes=[dict(score=minimum)])
        choices = [(entry("one",10,20),0), (entry("two",9,85),10), (entry("three",9,86),20)]
        primary, other = replay_words(choices,"en-US")
        self.assertEqual([x["word"] for x in primary],["two"])
        self.assertEqual(primary[0]["at"],10.6)
        self.assertEqual([x["word"] for x in other],["one","three"])
        british, other = replay_words(choices,"en-GB")
        self.assertEqual([x["word"] for x in british],["one","two","three"])
        self.assertEqual(other,[])
        self.assertEqual(len(replay_words([choices[1]]*8,"en-US")[0]),5)
        self.assertTrue(replay_window(choices[0][0],881))
        self.assertFalse(replay_window(choices[0][0],880))
        self.assertFalse(replay_window(dict(start_ms=80,end_ms=100),500))

    def test_alignment_requires_agreement_and_samples_across_recording(self):
        words = ["word" + str(i) for i in range(120)]
        observed = [(w, i*.5, i*.5+.4) for i, w in enumerate(words)]
        spans, similarity = segments_for_alignment(words, observed)
        self.assertEqual(similarity, 100)
        self.assertEqual(len(spans), 3)
        self.assertGreater(spans[-1][1], 59)
        with self.assertRaises(ValueError):
            segments_for_alignment(["unrelated"]*120, observed)

    def test_audio_proof_is_bound_to_speaker_part_and_text(self):
        result = dict(duration=30, score=81, phones=110, pauses=3, audio="a")
        proof = receipt(self.owner, 2, "Hello everyone", result)
        self.assertIsNotNone(verify(self.owner, 2, "hello everyone.", proof))
        self.assertIsNone(verify(self.other, 2, "hello everyone", proof))
        self.assertIsNone(verify(self.owner, 1, "hello everyone", proof))
        self.assertIsNone(verify(self.owner, 2, "different text", proof))
        self.assertIsNone(verify(self.owner, 2, "Hello everyone 123", proof))
        self.assertIsNone(verify(self.owner, 2, "hello everyone", proof + "x"))

    def test_async_feedback_is_private_and_not_cached_by_browser(self):
        self.client.force_authenticate(self.owner)
        path = "/api/ielts/skill-feedback/"
        response = self.client.post(path + "?background=1", {"skill": "speaking", "texts": ["Hello", "", ""],
            "durations": [1, 0, 0], "prompts": ["", "", ""]}, format="json")
        self.assertEqual(response.status_code, 202)
        url = path + response.data["job"] + "/"
        for _ in range(20):
            final = self.client.get(url)
            if final.status_code != 202:
                break
            time.sleep(.05)
        self.assertEqual(final.status_code, 200)
        self.assertIsNone(final.data["band"])
        self.assertIn("no-store", final["Cache-Control"])
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_audio_endpoint_is_private_and_rejects_bad_media(self):
        url = "/api/ielts/skill-pronunciation/"
        self.assertIn(self.client.post(url, {}).status_code, [401, 403])
        self.client.force_authenticate(self.owner)
        payload = {"part":1, "transcript":"I went to the library to borrow some books this afternoon.",
                   "audio":SimpleUploadedFile("clip.wav", b"not a recording")}
        self.assertEqual(self.client.post(url, payload).status_code, 400)
        with patch("ielts.acoustic.analyse", return_value=dict(duration=30, score=81, phones=110,
                                                               pauses=3, audio="private")):
            payload["audio"] = SimpleUploadedFile("clip.wav", b"RIFF1234WAVE")
            response = self.client.post(url, payload)
            self.assertEqual(response.status_code, 200, response.data)
            self.assertNotIn("audio", response.data)
            self.assertIn("no-store", response["Cache-Control"])

    def test_pronunciation_boundaries_and_phone_weighting(self):
        def measure(scores, counts=(111,111,111)):
            return _practice_pronunciation([dict(score=s, phones=n) for s,n in zip(scores,counts)])
        # The binary float average falls just short of the exact threshold.
        self.assertEqual(measure([67.1,73.3,99.6]), (7.5, {"min":6.5, "max":8.0}))
        self.assertEqual(measure([81,81,81]), (7.5, None))
        self.assertEqual(measure([37.9]*3), (None, None))
        self.assertEqual(measure([38]*3), (5, None))
        self.assertEqual(measure([30,30,90], [50,50,200]), (6.5, {"min":None, "max":7.0}))

    def test_shared_spoken_passages(self):
        line = "We travelled by train to a quiet village near the mountains on a winter afternoon."
        prompts = ["Describe a journey.", "Describe a person.", "What has changed?"]
        texts = [line, "Yesterday " + line.upper() + " Then we ate.", ""]
        self.assertIn("1 و 2", _shared_speech(texts, prompts))
        texts[1] = "We travelled by train to a quiet village but took a different route back."
        self.assertIsNone(_shared_speech(texts, prompts))
        self.assertIn("سؤال", _shared_speech(texts, [line, *prompts[1:]]))
        with patch("evaluation.engine.evaluate_speaking_hybrid") as engine:
            result = _speaking_feedback(self.owner, dict(texts=[line, line+" Today.", line],
                                        prompts=prompts, durations=[30]*3))
            engine.assert_not_called()
        self.assertEqual(result["withheld"], "shared_speech")
        self.assertEqual(result["criteria"], {})
        self.assertIsNone(result["band"])

    def test_three_distinct_recordings_and_equal_speaking_weights(self):
        self.client.force_authenticate(self.owner)
        texts = ["We travelled by train to a quiet village near the mountains on a winter afternoon.",
                 "I remember a trip with my sister when we were students. We missed the bus and had to walk "
                 "all the way to the river. On the way we found a little bakery and bought the best bread "
                 "either of us had ever tasted.",
                 "Public transport has changed over the years because many cities have invested in new routes."]
        data = {"skill":"speaking", "texts":texts, "prompts":["Travel"]*3, "durations":[1,1,1]}
        def proof(i, audio, accent="en-GB", value=81):
            return receipt(self.owner, i+1, texts[i], dict(duration=30, score=value, phones=110,
                                                         pauses=3, audio=audio, accent=accent))
        def grade():
            return self.client.post("/api/ielts/skill-feedback/", data, format="json").data
        analysis = dict(sufficient=True, bands=dict(lr=7, gra=6, fc=6.5, pr=2), issues=[])
        with patch("evaluation.engine.evaluate_speaking_hybrid", return_value=analysis) as engine:
            self.assertNotIn("pr", grade()["criteria"])
            data["evidence"] = [proof(i,"same") for i in range(3)]
            self.assertIsNone(grade()["band"])
            data["evidence"] = [proof(i,str(i),"en-US" if i==1 else "en-GB") for i in range(3)]
            mixed = grade()
            self.assertIsNone(mixed["band"])
            self.assertNotIn("pr", mixed["criteria"])
            self.assertIn("مرجع تلفظ", mixed["advice"][0])
            data["evidence"] = [proof(i,str(i)) for i in range(3)]
            result = grade()
            self.assertEqual(result["criteria"]["pr"], 7.5)
            self.assertEqual(engine.call_args.kwargs["accent"], "en-GB")
            self.assertEqual(result["limited_checks"], ["grammar", "relevance"])
            self.assertEqual(result["band"], 7)
            self.assertEqual(result["parts"][0]["duration_seconds"], 30)
            self.assertNotIn("pronunciation_sensitivity", result)
            data["evidence"] = [proof(i,str(i),value=val) for i,val in enumerate([60,80,100])]
            self.assertEqual(grade()["pronunciation_sensitivity"], {"min":6.5, "max":8})
            data["evidence"] = [proof(i,str(i),value=37) for i in range(3)]
            low = grade()
            self.assertEqual(low["withheld"], "pronunciation_floor")
            self.assertEqual(low["criteria"], {"lr":7, "gra":6, "fc":6.5})
            self.assertIsNone(low["band"])
            data["evidence"] = [proof(i,str(i)) for i in range(3)]
            data["texts"][1] += " changed"
            changed = grade()
            self.assertIsNone(changed["band"])
            self.assertIn("بخش 2", changed["advice"][0])

    def test_writing_rounds_only_after_weighting(self):
        from .writing_evaluator import evaluate_ielts_writing_submission
        first = dict(band=6, unrounded_band=6.125, ta=5, lr=6.5, gra=6.5, cc=6.5, metadata={"word_count":160})
        second = dict(band=6.5, unrounded_band=6.25, tr=7, lr=6, gra=6, cc=6, metadata={"word_count":260})
        with patch("ielts.writing_evaluator.evaluate_task1", return_value=first), \
             patch("ielts.writing_evaluator.evaluate_task2", return_value=second):
            result = evaluate_ielts_writing_submission("This answer has more than eight words for scoring. " * 20,
                                                      "A separate essay with plenty of words for evaluation. " * 30)
            self.assertEqual(result["overall_band"], 6)
            self.assertEqual(result["criteria_breakdown"]["task_achievement_or_response"]["score"], 6.33)
