from __future__ import annotations

import io
import json
from unittest.mock import patch

from django.test import SimpleTestCase, TestCase
from rest_framework.test import APIClient

from evaluation.engine import evaluate_speaking_hybrid, evaluate_writing_hybrid
from evaluation.grammar_semantic import (
    get_layer2_status,
    run_languagetool_check,
    run_neural_gec,
    run_semantic_analysis,
)
from evaluation.linguistic_features import extract_linguistic_features
from evaluation.llm_judge import LLMJudgeOutput, fuse_criterion_band


class Layer1LinguisticAndAntiGamingTests(SimpleTestCase):
    def test_persian_l1_rules_catch_common_transfer_errors(self):
        sample = (
            "I am agree that we must discuss about this issue carefully. "
            "My teacher explained me many informations yesterday, and it was more better than before. "
            "People who they want to give an exam should not eat medicine without advice. "
            "This really depends to how much they did went to class."
        )
        features = extract_linguistic_features(sample, mode="writing")
        tags = {issue.mistake_tag for issue in features.issues}
        snippets_lower = " | ".join(issue.snippet.lower() for issue in features.issues)

        self.assertGreaterEqual(len(features.issues), 7)
        self.assertIn("discuss about", snippets_lower)
        self.assertIn("am agree", snippets_lower)
        self.assertIn("informations", snippets_lower)
        self.assertIn("more better", snippets_lower)
        self.assertIn("give an exam", snippets_lower)
        self.assertIn("eat medicine", snippets_lower)
        self.assertIn("depends to", snippets_lower)
        self.assertTrue(any("l1" in t or "preposition" in t or "verb" in t or "uncountable" in t or "collocation" in t for t in tags))

    def test_anti_gaming_detects_prompt_copying_repetition_and_connector_stuffing(self):
        prompt = (
            "Some people believe that governments should invest heavily in public transportation "
            "rather than building new highways to reduce urban traffic congestion and carbon emissions."
        )
        copied_spam = (
            "Some people believe that governments should invest heavily in public transportation "
            "rather than building new highways to reduce urban traffic congestion and carbon emissions. "
            "Furthermore, governments should invest heavily in public transportation rather than building new highways. "
            "Moreover, governments should invest heavily in public transportation rather than building new highways. "
            "However, additionally, consequently, nevertheless, therefore, furthermore, moreover, thus."
        )
        features = extract_linguistic_features(copied_spam, mode="writing", prompt_text=prompt)
        self.assertGreaterEqual(features.prompt_copy_ratio, 0.40)
        self.assertGreaterEqual(features.repetition_ratio, 0.30)
        self.assertTrue(features.connector_stuffing)


class Layer2OfflineNeuralAndLanguageToolTests(SimpleTestCase):
    def test_offline_models_are_cached_on_disk(self):
        status = get_layer2_status()
        self.assertTrue(status["semantic_minilm_cached"], "all-MiniLM-L6-v2 must be cached offline")
        self.assertTrue(status["neural_gec_cached"], "Offline neural GEC model must be cached offline")

    def test_real_minilm_separates_on_topic_from_off_topic(self):
        prompt = (
            "Renewable energy sources such as solar and wind power are essential for combating climate change. "
            "To what extent do you agree or disagree?"
        )
        on_topic = (
            "Transitioning to solar and wind electricity is vital to curb greenhouse gas emissions and slow global warming. "
            "Although fossil fuels currently dominate power grids, sustained investment in clean energy storage makes renewable power reliable and affordable."
        )
        off_topic = (
            "To bake a delicious chocolate cake at home, first preheat your oven and sift flour with cocoa powder and sugar. "
            "Beat three fresh eggs with melted butter and vanilla extract, then pour the batter into a greased round pan for thirty minutes."
        )

        on_metrics, on_ok = run_semantic_analysis(on_topic, prompt_text=prompt)
        off_metrics, off_ok = run_semantic_analysis(off_topic, prompt_text=prompt)

        self.assertTrue(on_ok)
        self.assertTrue(off_ok)
        self.assertEqual(on_metrics.model_used, "all-MiniLM-L6-v2")
        self.assertIsNotNone(on_metrics.prompt_relevance)
        self.assertIsNotNone(off_metrics.prompt_relevance)
        self.assertGreater(on_metrics.prompt_relevance, 0.45)
        self.assertFalse(on_metrics.off_topic_flag)
        self.assertLess(off_metrics.prompt_relevance, 0.24)
        self.assertTrue(off_metrics.off_topic_flag)

    def test_real_offline_neural_gec_corrects_unscripted_errors_without_false_positives(self):
        broken = "Yesterday I go to school and she don't like the homework that the teacher give us."
        issues, rewritten, ok = run_neural_gec(broken)
        self.assertTrue(ok)
        self.assertTrue(rewritten)
        self.assertNotEqual(rewritten.lower(), broken.lower())
        self.assertGreaterEqual(len(issues), 1)
        self.assertEqual(issues[0].source, "layer2-neural-gec")
        # Must catch genuine verb agreement/tense fix (e.g. 'give' -> 'gives'/'gave' or 'go' -> 'went')
        # and MUST NOT emit semantic flip 'Yesterday -> Today'
        all_suggs = " ".join(i.suggestion.lower() for i in issues)
        self.assertNotIn("today i", all_suggs)
        self.assertTrue(
            any(tok in all_suggs for tok in ("gives", "gave", "went", "didn't", "doesn't"))
        )

        # Clean Band-8 C1 academic sentence must have zero false-positive grammar penalties!
        clean = (
            "Remote work has transformed modern employment by allowing professionals to balance "
            "family duties with demanding careers."
        )
        clean_issues, _clean_rew, clean_ok = run_neural_gec(clean)
        self.assertTrue(clean_ok)
        self.assertEqual(len(clean_issues), 0)

    def test_languagetool_http_mock_parses_grammar_and_style(self):
        mock_payload = json.dumps(
            {
                "matches": [
                    {
                        "offset": 4,
                        "length": 4,
                        "message": "The verb does not agree with the subject.",
                        "replacements": [{"value": "goes"}],
                        "rule": {"id": "HE_VERB_AGR", "category": {"id": "GRAMMAR"}},
                    },
                    {
                        "offset": 19,
                        "length": 11,
                        "message": "Consider a more concise expression.",
                        "replacements": [{"value": "very big"}],
                        "rule": {"id": "WORDINESS", "category": {"id": "STYLE"}},
                    },
                ]
            }
        ).encode("utf-8")

        class _FakeResp:
            status = 200

            def read(self):
                return mock_payload

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        text = "She goed to school very hugely every day."
        with patch.dict("os.environ", {"ENDOORA_LANGUAGETOOL_URL": "http://127.0.0.1:8010"}):
            with patch("urllib.request.urlopen", return_value=_FakeResp()):
                issues, ok = run_languagetool_check(text, accent="en-GB")

        self.assertTrue(ok)
        self.assertEqual(len(issues), 2)
        self.assertEqual(issues[0].source, "layer2-languagetool")
        self.assertEqual(issues[0].suggestion, "goes")
        self.assertFalse(issues[0].is_style_only)
        self.assertTrue(issues[1].is_style_only)


class Layer3HybridFusionAndGuardrailTests(SimpleTestCase):
    def test_calibrated_fusion_clamps_llm_swings_and_enforces_hard_ceiling(self):
        # Normal blend: 0.35 * 6.0 + 0.65 * 7.5 = 6.975 -> 7.0
        self.assertEqual(fuse_criterion_band(6.0, 7.5, hard_ceiling=9.0), 7.0)
        # Anti-hallucination swing clamp: objective 4.0, LLM 9.0 -> clamped LLM to 6.0 -> 0.35*4 + 0.65*6 = 5.3 -> 5.5, capped by ceiling 4.5
        self.assertEqual(fuse_criterion_band(4.0, 9.0, hard_ceiling=4.5), 4.5)

    def test_hybrid_writing_caps_hallucinating_llm_on_off_topic_essay(self):
        prompt = "Governments should spend more money on public railways than on urban roads. Do you agree?"
        off_topic_essay = (
            "Making traditional Persian saffron rice requires patience and careful heat control in the kitchen. "
            "First, soak long-grain basmati rice in salted water for two hours so that every grain elongates evenly. "
            "Next, parboil the rice in a large pot until the outside is tender while the center remains slightly firm.\n\n"
            "After draining the rice, layer thin potato slices with oil and turmeric at the bottom of the pot to create a golden crispy tahdig. "
            "Wrap the lid in a clean kitchen towel so steam condenses gently without making the rice soggy. "
            "Finally, steep ground saffron threads in warm water and drizzle them over the fluffy white rice right before serving with stew.\n\n"
            "In conclusion, mastering saffron rice brings families together around the dinner table every weekend and preserves culinary heritage."
        )

        # Simulate a gullible LLM hallucinating Band 9.0 across all criteria
        hallucinating_llm = LLMJudgeOutput(
            available=True,
            model_used="qwen2.5:7b-instruct",
            criteria_bands={"tr": 9.0, "cc": 9.0, "lr": 9.0, "gra": 9.0},
            issues=[],
            rewritten_text="Polished rewrite.",
            summary_fa="متن روان است اما نامرتبط.",
            advice_fa=["حتماً به موضوع اصلی سؤال پاسخ دهید."],
        )

        with patch("evaluation.engine.run_local_llm_judge", return_value=hallucinating_llm):
            res = evaluate_writing_hybrid(
                off_topic_essay,
                prompt_text=prompt,
                task_type="task2",
                min_words=100,
                use_llm=True,
            )

        self.assertEqual(res["evaluation_engine"]["engine_tier"], "hybrid-llm")
        self.assertEqual(res["evaluation_engine"]["api_cost_usd"], 0.0)
        self.assertTrue(res["semantic"]["off_topic"])
        # Hard anti-gaming off-topic ceiling must cap overall band <= 5.0 despite LLM returning 9.0!
        self.assertLessEqual(res["scores"]["band"], 5.0)
        self.assertLessEqual(res["scores"]["tr"], 5.0)

    def test_automatic_fallback_to_cpu_neural_when_ollama_offline(self):
        transcript = (
            "Hello, my name is Sara and I live in Shiraz. In my free time, I enjoy reading historical novels "
            "and hiking in the mountains with my friends. Yesterday I go to the park and we discuss about our "
            "upcoming university exam because we want to prepare effectively."
        )
        with patch("evaluation.llm_judge._ollama_tcp_reachable", return_value=False):
            res = evaluate_speaking_hybrid(
                transcript,
                topic_title="Introducing yourself and hobbies",
                target_cefr="B1",
                duration_seconds=25.0,
                use_llm=True,
            )

        self.assertTrue(res["sufficient"])
        self.assertEqual(res["evaluation_engine"]["engine_tier"], "cpu-neural-fallback")
        self.assertEqual(res["evaluation_engine"]["api_cost_usd"], 0.0)
        self.assertIn("layer1-linguistic-l1", res["evaluation_engine"]["layers_used"])
        self.assertIn("layer2-semantic-minilm", res["evaluation_engine"]["layers_used"])
        self.assertGreaterEqual(len(res["issues"]), 1)
        rubric = res["rubric_100"]
        self.assertEqual(
            rubric["total"],
            rubric["fluency"] + rubric["lexical"] + rubric["grammar"] + rubric["pronunciation"] + rubric["content"],
        )


class PublicEvaluationEndpointsTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_health_endpoint_reports_zero_cost_and_cached_layers(self):
        with patch("evaluation.views._ollama_tcp_reachable", return_value=False):
            resp = self.client.get("/api/evaluation/health/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["status"], "ok")
        self.assertEqual(resp.data["api_cost_usd"], 0.0)
        self.assertTrue(resp.data["layer1"]["ready"])
        self.assertTrue(resp.data["layer2"]["neural_gec_cached"])
        self.assertTrue(resp.data["layer2"]["semantic_minilm_cached"])

    def test_public_speaking_endpoint_validates_and_evaluates(self):
        bad = self.client.post("/api/evaluation/speaking/", {"transcript": "   "}, format="json")
        self.assertEqual(bad.status_code, 400)

        with patch("evaluation.llm_judge._ollama_tcp_reachable", return_value=False):
            ok = self.client.post(
                "/api/evaluation/speaking/",
                {
                    "transcript": (
                        "Hi, I am Reza from Tehran. Honestly, I love learning English because it helps me "
                        "connect with international engineers. Yesterday I discuss about software design with my team "
                        "and I am agree that clear communication makes every project smoother."
                    ),
                    "topic_title": "Introducing Yourself",
                    "target_cefr": "B1",
                    "duration_seconds": 22,
                    "accent": "en-US",
                },
                format="json",
            )
        self.assertEqual(ok.status_code, 200)
        self.assertTrue(ok.data["sufficient"])
        self.assertEqual(ok.data["evaluation_engine"]["api_cost_usd"], 0.0)
        self.assertGreaterEqual(len(ok.data["issues"]), 2)
        rubric = ok.data["rubric_100"]
        self.assertEqual(
            rubric["total"],
            rubric["fluency"] + rubric["lexical"] + rubric["grammar"] + rubric["pronunciation"] + rubric["content"],
        )

    def test_public_writing_endpoint_validates_and_evaluates(self):
        bad = self.client.post("/api/evaluation/writing/", {"text": ""}, format="json")
        self.assertEqual(bad.status_code, 400)

        with patch("evaluation.llm_judge._ollama_tcp_reachable", return_value=False):
            ok = self.client.post(
                "/api/evaluation/writing/",
                {
                    "text": (
                        "Remote work has transformed modern employment by allowing professionals to balance family duties "
                        "with demanding careers. Although some managers argue that face-to-face collaboration fosters creativity, "
                        "empirical surveys indicate that flexible schedules reduce commuter stress and improve overall productivity.\n\n"
                        "However, organizations must establish clear digital boundaries so that employees avoid burnout. "
                        "In conclusion, hybrid arrangements combine the efficiency of remote work with the mentorship of in-office culture."
                    ),
                    "prompt_text": "Discuss the advantages and disadvantages of remote work.",
                    "task_type": "task2",
                    "min_words": 70,
                },
                format="json",
            )
        self.assertEqual(ok.status_code, 200)
        self.assertTrue(ok.data["sufficient"])
        self.assertGreaterEqual(ok.data["scores"]["band"], 6.0)
        self.assertFalse(ok.data["semantic"]["off_topic"])
        self.assertEqual(ok.data["evaluation_engine"]["api_cost_usd"], 0.0)
