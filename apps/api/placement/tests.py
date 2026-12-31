import uuid
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from questions.models import Question, QuestionVersion
from taxonomy.models import TaxonomyNode
from .models import PlacementAnswer, PlacementSession

User = get_user_model()


class PlacementSessionEngineTests(APITestCase):
    def setUp(self):
        self.user_a = User.objects.create_user(
            email="learner_a@endoora.ir",
            password="testpassword123",
            role="learner",
        )
        self.user_b = User.objects.create_user(
            email="learner_b@endoora.ir",
            password="testpassword123",
            role="learner",
        )

        from django.core.management import call_command
        call_command("import_taxonomy")
        self.node = TaxonomyNode.objects.filter(kind=TaxonomyNode.Kind.OBJECTIVE).first()
        self.question = Question.objects.create(
            slug="test-placement-question-01",
            created_by=self.user_a,
        )
        self.question_version = QuestionVersion.objects.create(
            question=self.question,
            version_number=1,
            question_type=QuestionVersion.QuestionType.MCQ,
            cefr_level="A1",
            difficulty=1,
            title_fa="سوال تستی",
            title_en="Test Question",
            prompt_fa="صورت سوال",
            prompt_en="Test Prompt",
            status=QuestionVersion.Status.DRAFT,
            learner_payload={"options": [{"id": "a", "text": "Option A"}]},
            answer_key={"correct_option": "a"},
            author=self.user_a,
            reviewer=self.user_a,
            license_type="original",
            rights_holder="Endoora",
        )

    def test_anonymous_access_rejected(self):
        res = self.client.get("/api/placement/sessions/")
        self.assertIn(res.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

        res_q = self.client.get("/api/placement/questions/")
        self.assertIn(res_q.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_start_placement_session(self):
        self.client.force_authenticate(user=self.user_a)
        res = self.client.post("/api/placement/sessions/")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        data = res.json()
        self.assertEqual(data["status"], "active")
        self.assertEqual(data["current_section"], "grammar")
        self.assertTrue(data["is_active"])
        self.assertFalse(data["is_expired"])
        self.assertEqual(data["answers_count"], 0)
        self.assertEqual(len(data["answers"]), 0)

    def test_pause_prevents_new_and_expired_replacements_but_preserves_resume(self):
        from core.maintenance import set_maintenance

        url = "/api/placement/sessions/"
        self.client.force_authenticate(user=self.user_a)
        set_maintenance(True, reason="Release")
        self.assertEqual(self.client.post(url).status_code, 503)
        self.assertFalse(PlacementSession.objects.exists())
        set_maintenance(False, reason="Reopened")
        first = self.client.post(url).json()
        set_maintenance(True, reason="Release")
        self.assertEqual(self.client.post(url).json()["id"], first["id"])
        PlacementSession.objects.filter(pk=first["id"]).update(expires_at=timezone.now()-timedelta(seconds=1))
        blocked = self.client.post(url)
        self.assertEqual(blocked.status_code, 503)
        self.assertEqual(blocked["Retry-After"], "60")
        self.assertEqual(PlacementSession.objects.count(), 1)

    def test_resume_existing_active_session(self):
        self.client.force_authenticate(user=self.user_a)
        res1 = self.client.post("/api/placement/sessions/")
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        session_id_1 = res1.json()["id"]

        # Re-request start session
        res2 = self.client.post("/api/placement/sessions/")
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        session_id_2 = res2.json()["id"]
        self.assertEqual(session_id_1, session_id_2)

    def test_current_session_endpoint(self):
        self.client.force_authenticate(user=self.user_a)
        res_none = self.client.get("/api/placement/sessions/current/")
        self.assertEqual(res_none.status_code, status.HTTP_404_NOT_FOUND)

        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        res_curr = self.client.get("/api/placement/sessions/current/")
        self.assertEqual(res_curr.status_code, status.HTTP_200_OK)
        self.assertEqual(res_curr.json()["id"], session_id)

    def test_user_isolation_cannot_access_other_user_session(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id_a = start_res.json()["id"]

        # Authenticate as User B
        self.client.force_authenticate(user=self.user_b)
        res = self.client.get(f"/api/placement/sessions/{session_id_a}/")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_isolation_cannot_submit_answer_to_other_user_session(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id_a = start_res.json()["id"]

        self.client.force_authenticate(user=self.user_b)
        answer_payload = {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "goes"},
        }
        res = self.client.post(f"/api/placement/sessions/{session_id_a}/answers/", answer_payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_idempotent_answer_save_with_idempotency_key(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        idem_key = str(uuid.uuid4())
        answer_payload = {
            "idempotency_key": idem_key,
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "goes"},
            "question_version_id": str(self.question_version.id),
        }

        # First save
        res1 = self.client.post(f"/api/placement/sessions/{session_id}/answers/", answer_payload, format="json")
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        data1 = res1.json()
        self.assertEqual(data1["question_key"], "grammar-a1-001")
        self.assertEqual(data1["idempotency_key"], idem_key)
        self.assertEqual(data1["question_version_id"], str(self.question_version.id))

        # Re-send exact same payload (network retry)
        res2 = self.client.post(f"/api/placement/sessions/{session_id}/answers/", answer_payload, format="json")
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertEqual(res2.json()["idempotency_key"], idem_key)

        # Verify only 1 row exists in DB
        self.assertEqual(PlacementAnswer.objects.filter(session_id=session_id).count(), 1)

    def test_answer_update_for_same_question(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        # Option A
        payload1 = {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "go"},
        }
        res1 = self.client.post(f"/api/placement/sessions/{session_id}/answers/", payload1, format="json")
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)

        # Learner changes mind to Option B
        new_idem = str(uuid.uuid4())
        payload2 = {
            "idempotency_key": new_idem,
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "goes"},
        }
        res2 = self.client.post(f"/api/placement/sessions/{session_id}/answers/", payload2, format="json")
        self.assertEqual(res2.status_code, status.HTTP_200_OK)

        # Total answers count remains 1 and value is updated
        answers = PlacementAnswer.objects.filter(session_id=session_id)
        self.assertEqual(answers.count(), 1)
        self.assertEqual(answers.first().answer_value["selected_option"], "goes")

    def test_expired_session_cannot_save_answer(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        # Manually expire the session
        session = PlacementSession.objects.get(pk=session_id)
        session.expires_at = timezone.now() - timedelta(minutes=10)
        session.save()

        answer_payload = {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "goes"},
        }
        res = self.client.post(f"/api/placement/sessions/{session_id}/answers/", answer_payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(res.json()["code"], "session_inactive")

        session.refresh_from_db()
        self.assertEqual(session.status, PlacementSession.Status.EXPIRED)

    def test_expired_session_cannot_submit(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        session = PlacementSession.objects.get(pk=session_id)
        session.expires_at = timezone.now() - timedelta(minutes=10)
        session.save()

        res = self.client.post(f"/api/placement/sessions/{session_id}/submit/")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(res.json()["code"], "session_expired")

    def test_section_advance(self):
        self.client.force_authenticate(user=self.user_a)
        current_url = "/api/placement/sessions/current/?locale=fa"
        self.assertEqual(self.client.get("/api/placement/sessions/current/").status_code, 404)
        self.assertEqual(self.client.get(current_url).json(), {"active": False})
        self.assertFalse(PlacementSession.objects.filter(user=self.user_a).exists())
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]
        current = self.client.get(current_url).json()
        self.assertEqual(current["section_started_at"], start_res.json()["section_started_at"])
        self.assertEqual(current["answer_grades"], {})
        self.assertNotIn("answer_grades", self.client.get("/api/placement/sessions/current/").json())

        res = self.client.post(f"/api/placement/sessions/{session_id}/advance/", {"section": "vocabulary"})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.json()["current_section"], "vocabulary")
        overview = self.client.get(f"/api/placement/sessions/{session_id}/summary/?locale=fa")
        self.assertEqual(overview.json()["total_questions"], 50)
        self.assertEqual(overview.json()["total_answered"], 0)

        # Invalid section rejected
        res_bad = self.client.post(f"/api/placement/sessions/{session_id}/advance/", {"section": "invalid_xyz"})
        self.assertEqual(res_bad.status_code, status.HTTP_400_BAD_REQUEST)

    def test_session_submission_and_subsequent_mutation_blocked(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        # Add an answer first
        self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "goes"},
        }, format="json")

        # Submit session
        res_submit = self.client.post(f"/api/placement/sessions/{session_id}/submit/")
        self.assertEqual(res_submit.status_code, status.HTTP_200_OK)
        self.assertEqual(res_submit.json()["status"], "submitted")

        # Idempotent re-submit
        res_submit_2 = self.client.post(f"/api/placement/sessions/{session_id}/submit/")
        self.assertEqual(res_submit_2.status_code, status.HTTP_200_OK)

        # Attempt to save new answer after submission is blocked
        res_after = self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "vocabulary-a1-001",
            "answer_value": {"selected_option": "library"},
        }, format="json")
        self.assertEqual(res_after.status_code, status.HTTP_400_BAD_REQUEST)

    def test_safe_questions_endpoint_strips_answer_keys(self):
        self.client.force_authenticate(user=self.user_a)
        res = self.client.get("/api/placement/questions/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        items = res.json()
        self.assertGreater(len(items), 0)

        forbidden_keys = {
            "correct_option",
            "correct_options",
            "answer_key",
            "accepted_variants",
            "rubric",
            "target_keywords",
            "solution",
            "explanation",
            "transcript",
            "audio_script",
        }
        for item in items:
            for forbidden in forbidden_keys:
                self.assertNotIn(forbidden, item)
            self.assertIn("prompt_en", item)
            self.assertIn("options", item)
            self.assertIn("section", item)
            if item["section"] == "listening":
                self.assertTrue(item.get("audio_url", "").startswith("/audio/placement/"))
                self.assertGreater(item.get("play_limit", 0), 0)
            if item["section"] == "speaking":
                self.assertGreaterEqual(item.get("recording_time_limit_sec", 0), 30)
                self.assertGreaterEqual(item.get("min_words_expected", 0), 10)
            if item["section"] == "writing":
                self.assertGreaterEqual(item.get("min_words_expected", 0), 15)
                self.assertGreaterEqual(item.get("max_words_expected", 0), 50)

    def test_questions_filtered_by_section_grammar_vocab_reading(self):
        self.client.force_authenticate(user=self.user_a)

        for sec in ("grammar", "vocabulary", "reading", "listening", "speaking", "writing"):
            res = self.client.get(f"/api/placement/questions/?section={sec}")
            self.assertEqual(res.status_code, status.HTTP_200_OK)
            items = res.json()
            self.assertGreater(len(items), 0)
            for itm in items:
                self.assertEqual(itm["section"], sec)
                self.assertIn("difficulty", itm)
                self.assertIn("cefr_level", itm)
                # Ensure difficulty is separate from CEFR
                self.assertIn(itm["difficulty"], ("easy", "medium", "hard"))
                self.assertIn(itm["cefr_level"], ("A1", "A2", "B1", "B2", "C1", "C2"))

    def test_advance_to_speaking_section(self):
        self.client.force_authenticate(user=self.user_a)
        res = self.client.post("/api/placement/sessions/")
        session_id = res.json()["id"]

        advance_res = self.client.post(
            f"/api/placement/sessions/{session_id}/advance/",
            {"section": "speaking"},
            format="json",
        )
        self.assertEqual(advance_res.status_code, status.HTTP_200_OK)
        self.assertEqual(advance_res.json()["current_section"], "speaking")

    def test_advance_to_writing_section(self):
        self.client.force_authenticate(user=self.user_a)
        res = self.client.post("/api/placement/sessions/")
        session_id = res.json()["id"]

        advance_res = self.client.post(
            f"/api/placement/sessions/{session_id}/advance/",
            {"section": "writing"},
            format="json",
        )
        self.assertEqual(advance_res.status_code, status.HTTP_200_OK)
        self.assertEqual(advance_res.json()["current_section"], "writing")

    def test_session_summary_endpoint_user_isolation(self):
        self.client.force_authenticate(user=self.user_a)
        res = self.client.post("/api/placement/sessions/")
        session_id = res.json()["id"]

        # User B cannot access User A's session summary
        self.client.force_authenticate(user=self.user_b)
        res_b = self.client.get(f"/api/placement/sessions/{session_id}/summary/")
        self.assertEqual(res_b.status_code, status.HTTP_404_NOT_FOUND)

    def test_session_summary_active_and_submitted_evaluation(self):
        self.client.force_authenticate(user=self.user_a)
        res = self.client.post("/api/placement/sessions/")
        session_id = res.json()["id"]

        # 1. Active summary: shows answered progress without scoring
        res_summary_active = self.client.get(f"/api/placement/sessions/{session_id}/summary/")
        self.assertEqual(res_summary_active.status_code, status.HTTP_200_OK)
        active_data = res_summary_active.json()
        self.assertFalse(active_data["is_submitted"])
        self.assertIsNone(active_data["overall_percentage"])
        self.assertIn("grammar", active_data["sections"])
        self.assertIn("vocabulary", active_data["sections"])
        self.assertIn("reading", active_data["sections"])
        self.assertIn("listening", active_data["sections"])
        self.assertIn("speaking", active_data["sections"])
        self.assertIn("writing", active_data["sections"])

        # 2. Answer questions across sections including listening, speaking, and writing
        self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "grammar-a1-001",
            "answer_value": {"selected_option": "goes"},
        }, format="json")

        self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "vocabulary-a1-001",
            "answer_value": {"selected_option": "library"},
        }, format="json")

        self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "listening-a1-001",
            "answer_value": {"selected_option": "A train departure delay"},
        }, format="json")

        self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "speaking-a1-001",
            "answer_value": {
                "spoken_text": "Hello, my name is Sara and I live in Tehran. I like reading books as a hobby.",
                "duration_sec": 16.0,
            },
        }, format="json")

        self.client.post(f"/api/placement/sessions/{session_id}/answers/", {
            "idempotency_key": str(uuid.uuid4()),
            "question_key": "writing-a1-001",
            "answer_value": {
                "written_text": "Hello, my name is Sara and I live in Tehran. In my free time, I really like reading books.",
            },
        }, format="json")

        # 3. Submit session
        res_submit = self.client.post(f"/api/placement/sessions/{session_id}/submit/")
        self.assertEqual(res_submit.status_code, status.HTTP_200_OK)

        # 4. Submitted summary: provides evaluated section breakdown and evidence
        res_summary_sub = self.client.get(f"/api/placement/sessions/{session_id}/summary/")
        self.assertEqual(res_summary_sub.status_code, status.HTTP_200_OK)
        sub_data = res_summary_sub.json()
        self.assertTrue(sub_data["is_submitted"])
        self.assertIsNotNone(sub_data["overall_percentage"])
        self.assertIsNotNone(sub_data.get("estimated_cefr_level"))
        self.assertGreater(len(sub_data["evidence"]), 0)
        self.assertIn("listening", sub_data["sections"])
        lis_res = sub_data["sections"]["listening"]
        self.assertEqual(lis_res["correct"], 1)

        self.assertIn("speaking", sub_data["sections"])
        spk_res = sub_data["sections"]["speaking"]
        self.assertEqual(spk_res["correct"], 1)

        self.assertIn("writing", sub_data["sections"])
        wrt_res = sub_data["sections"]["writing"]
        self.assertEqual(wrt_res["correct"], 1)

        # No premature CEFR claims
        self.assertIn("مدرک رسمی یا نهایی CEFR محسوب نمی‌شود", sub_data["notice"])

    def test_completed_at_and_dashboard_query_compatibility(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        session = PlacementSession.objects.get(pk=session_id)
        self.assertIsNone(session.completed_at)
        self.assertEqual(session.created_at, session.started_at)

        # Serializer should expose completed_at as None while active
        detail_res = self.client.get(f"/api/placement/sessions/{session_id}/")
        self.assertIsNone(detail_res.json()["completed_at"])

        # Submit session
        submit_res = self.client.post(f"/api/placement/sessions/{session_id}/submit/")
        self.assertEqual(submit_res.status_code, status.HTTP_200_OK)
        session.refresh_from_db()
        self.assertIsNotNone(session.completed_at)
        self.assertEqual(session.status, "submitted")

        # Verify dashboard query runs without FieldError
        placements = list(PlacementSession.objects.filter(user=self.user_a, status="submitted").order_by("-completed_at")[:2])
        self.assertEqual(len(placements), 1)
        self.assertEqual(str(placements[0].id), session_id)

    def test_section_advance_sequence_timers_and_answer_persistence(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        # Advance from grammar to vocabulary with answers
        advance_res = self.client.post(
            f"/api/placement/sessions/{session_id}/advance/",
            {
                "current_section": "grammar",
                "action": "complete",
                "answers": {
                    "grammar-a1-001": "goes",
                    "grammar-a1-002": {"selected_option": "are"},
                },
            },
            format="json",
        )
        self.assertEqual(advance_res.status_code, status.HTTP_200_OK)
        adv_data = advance_res.json()
        self.assertEqual(adv_data["current_section"], "vocabulary")
        self.assertEqual(adv_data["next_section"], "vocabulary")
        self.assertEqual(adv_data["next_section_duration_seconds"], 900)
        self.assertEqual(adv_data["session_status"], "in_progress")
        self.assertGreater(len(adv_data["questions"]), 0)

        # Verify answers were persisted
        session = PlacementSession.objects.get(pk=session_id)
        self.assertEqual(session.answers.count(), 2)

        # Advance to reading
        advance_res_2 = self.client.post(
            f"/api/placement/sessions/{session_id}/advance/",
            {
                "current_section": "vocabulary",
                "action": "timeout",
            },
            format="json",
        )
        self.assertEqual(advance_res_2.status_code, status.HTTP_200_OK)
        self.assertEqual(advance_res_2.json()["next_section"], "reading")
        self.assertEqual(advance_res_2.json()["next_section_duration_seconds"], 720)

    def test_placement_result_persistence_and_zero_efset_tokens(self):
        self.client.force_authenticate(user=self.user_a)
        start_res = self.client.post("/api/placement/sessions/")
        session_id = start_res.json()["id"]

        # Submit session
        self.client.post(f"/api/placement/sessions/{session_id}/submit/")

        session = PlacementSession.objects.get(pk=session_id)
        self.assertTrue(hasattr(session, "result"))
        result = session.result
        self.assertIsNotNone(result)
        self.assertGreaterEqual(result.endoora_index, 0)
        self.assertLessEqual(result.endoora_index, 100)
        self.assertIn(result.cefr_level, ["A1", "A2", "B1", "B2", "C1", "C2"])
        self.assertIsInstance(result.skill_subscores, dict)

        # Check summary serializer response for absence of efset
        summary_res = self.client.get(f"/api/placement/sessions/{session_id}/summary/")
        self.assertEqual(summary_res.status_code, status.HTTP_200_OK)
        sum_data = summary_res.json()
        self.assertIn("endoora_index", sum_data)
        self.assertNotIn("efset_score", sum_data)
        self.assertNotIn("efset", str(sum_data).lower())


class Psychometric3PLAndHybridScoringTests(APITestCase):
    def test_3pl_guessing_correction_prevents_lucky_guess_inflation(self):
        from placement.scoring import estimate_theta_rasch

        # Beginner misses easy items (b=-2.0, -1.5) but luckily guesses two hard items (b=1.5, 2.0)
        responses_1pl = [
            {"difficulty_b": -2.0, "is_correct": False},
            {"difficulty_b": -1.5, "is_correct": False},
            {"difficulty_b": -0.5, "is_correct": False},
            {"difficulty_b": 1.5, "is_correct": True},
            {"difficulty_b": 2.0, "is_correct": True},
        ]
        responses_3pl = [{**r, "guessing_c": 0.25} for r in responses_1pl]

        theta_1pl, _ = estimate_theta_rasch(responses_1pl)
        theta_3pl, se_3pl = estimate_theta_rasch(responses_3pl)
        self.assertLess(theta_3pl, theta_1pl)
        self.assertGreater(se_3pl, 0.0)

    def test_continuous_partial_credit_differentiates_writing_proficiency(self):
        from placement.scoring import estimate_theta_rasch

        strong = [
            {"difficulty_b": 0.0, "partial_credit": 0.90},
            {"difficulty_b": 0.8, "partial_credit": 0.85},
        ]
        borderline = [
            {"difficulty_b": 0.0, "partial_credit": 0.55},
            {"difficulty_b": 0.8, "partial_credit": 0.52},
        ]
        t_strong, _ = estimate_theta_rasch(strong)
        t_border, _ = estimate_theta_rasch(borderline)
        self.assertGreater(t_strong, t_border + 0.4)

    def test_fisher_information_cat_selects_most_informative_unasked_item(self):
        from placement.scoring import select_next_adaptive_item, should_stop_cat

        bank = [
            {"id": "q_a1", "difficulty_b": -2.2, "discrimination_a": 1.0, "guessing_c": 0.25},
            {"id": "q_b1", "difficulty_b": -0.2, "discrimination_a": 1.0, "guessing_c": 0.25},
            {"id": "q_c1", "difficulty_b": 1.6, "discrimination_a": 1.2, "guessing_c": 0.25},
        ]
        pick = select_next_adaptive_item(theta=1.5, candidate_items=bank, asked_ids=set())
        self.assertIsNotNone(pick)
        self.assertEqual(pick["id"], "q_c1")

        # After q_c1 is asked, CAT never repeats it
        pick2 = select_next_adaptive_item(theta=1.5, candidate_items=bank, asked_ids={"q_c1"})
        self.assertEqual(pick2["id"], "q_b1")

        self.assertFalse(should_stop_cat(standard_error=0.45, answered_count=8))
        self.assertTrue(should_stop_cat(standard_error=0.28, answered_count=8))

    def test_placement_writing_evaluator_defeats_keyword_repetition_gaming(self):
        from assessment.services import evaluate_writing_response

        item = {
            "min_words": 20,
            "prompt_en": "Discuss how remote work affects employee productivity and work-life balance.",
            "target_keywords": ["remote", "work", "productivity", "balance", "flexibility"],
        }
        gamed_spam = {
            "written_text": (
                "Remote work productivity balance flexibility. Remote work productivity balance flexibility. "
                "Remote work productivity balance flexibility. Remote work productivity balance flexibility."
            )
        }
        genuine = {
            "written_text": (
                "Although remote work requires strong self-discipline, flexible schedules significantly reduce "
                "commuting stress and help professionals maintain a healthier work-life balance while boosting daily productivity."
            )
        }
        res_spam = evaluate_writing_response(item, gamed_spam)
        res_good = evaluate_writing_response(item, genuine)

        self.assertTrue(res_spam["anti_gaming_flagged"])
        self.assertFalse(res_spam["is_correct"])
        self.assertFalse(res_good["anti_gaming_flagged"])
        self.assertTrue(res_good["is_correct"])
        self.assertGreater(res_good["score_percentage"], res_spam["score_percentage"] + 25.0)

