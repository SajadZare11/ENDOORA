from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from mistake_genome.models import LearnerMistakePattern
from pronunciation.models import PronunciationAttempt, PronunciationItem
from pronunciation.services import PronunciationService

User = get_user_model()


class PronunciationLabTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(
            email="learner1@example.com",
            password="testpassword123",
        )
        self.user2 = User.objects.create_user(
            email="learner2@example.com",
            password="testpassword123",
        )
        self.service = PronunciationService()
        self.service.ensure_seed_items()

    def test_seed_items_loading(self):
        """Curated practice items load across all 4 phonological categories."""
        items = PronunciationItem.objects.all()
        self.assertGreaterEqual(items.count(), 8)

        categories = set(items.values_list("category", flat=True))
        self.assertIn("minimal_pairs", categories)
        self.assertIn("stress_shifts", categories)
        self.assertIn("consonant_clusters", categories)
        self.assertIn("connected_speech", categories)

    def test_items_list_endpoint(self):
        """GET /api/pronunciation/items/ returns catalog with filtering support."""
        # All items
        resp = self.client.get("/api/pronunciation/items/")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(resp.data), 8)

        # Filtered by category
        resp_min = self.client.get("/api/pronunciation/items/?category=minimal_pairs")
        self.assertEqual(resp_min.status_code, status.HTTP_200_OK)
        for item in resp_min.data:
            self.assertEqual(item["category"], "minimal_pairs")

    def test_item_detail_endpoint(self):
        """GET /api/pronunciation/items/<item_id>/ returns specific item metadata."""
        resp = self.client.get("/api/pronunciation/items/min_v_w_1/")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data["item_id"], "min_v_w_1")
        self.assertIn("very wary", resp.data["target_text"])
        self.assertTrue(bool(resp.data["l1_note_fa"]))
        self.assertTrue(bool(resp.data["ipa"]))

    def test_analyze_attempt_authenticated(self):
        """Authenticated learner submits spoken transcript and receives formative metrics."""
        self.client.force_authenticate(user=self.user1)
        payload = {
            "item_id": "stress_photo_1",
            "target_text": "photographer",
            "spoken_transcript": "the photographer was ready",
            "duration_seconds": 2.5,
            "pause_count": 1,
        }
        resp = self.client.post("/api/pronunciation/analyze/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data["target_text"], "photographer")
        self.assertGreater(resp.data["speech_rate_wpm"], 0.0)
        self.assertGreaterEqual(resp.data["intelligibility_score"], 60)
        self.assertTrue(bool(resp.data["feedback_en"]))
        self.assertTrue(bool(resp.data["feedback_fa"]))

        # Check saved attempt in database
        attempt = PronunciationAttempt.objects.get(id=resp.data["id"])
        self.assertEqual(attempt.learner, self.user1)
        self.assertEqual(attempt.pause_count, 1)

    def test_analyze_attempt_guest_unauthenticated(self):
        """Guest visitors receive instant formative analysis without persistence."""
        payload = {
            "item_id": "min_v_w_1",
            "target_text": "very wary",
            "spoken_transcript": "very wary",
            "duration_seconds": 1.2,
            "pause_count": 0,
        }
        resp = self.client.post("/api/pronunciation/analyze/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIsNone(resp.data["id"])
        self.assertIn("Rule #8", resp.data["disclaimer"])
        self.assertEqual(PronunciationAttempt.objects.count(), 0)

    def test_rule_8_no_accent_claims(self):
        """Analysis evaluates intelligibility and pacing; never claims accent percentage."""
        attempt = self.service.analyze_attempt(
            learner=self.user1,
            target_text="photographer",
            spoken_transcript="photographer",
            duration_seconds=1.0,
            item_id="stress_photo_1",
        )
        # Verify no accent discrimination terms exist in feedback
        prohibited_terms = ["native accent", "bad accent", "persian accent", "accent percentage", "sound like native"]
        for term in prohibited_terms:
            self.assertNotIn(term, attempt.feedback_en.lower())

        # Verify formative keywords are present
        self.assertTrue(
            "intelligibility" in attempt.feedback_en.lower()
            or "stress" in attempt.feedback_en.lower()
            or "pacing" in attempt.feedback_en.lower()
        )

    def test_speech_rate_calculation(self):
        """Speech rate accurately calculates Words Per Minute (WPM)."""
        attempt = self.service.analyze_attempt(
            learner=self.user1,
            target_text="I will eat an apple in an hour",
            spoken_transcript="I will eat an apple in an hour",
            duration_seconds=4.0,  # 8 words in 4 seconds = 120 WPM
        )
        self.assertEqual(attempt.speech_rate_wpm, 120.0)

    def test_save_to_mistake_genome(self):
        """Learner can selectively record an identified pronunciation challenge to Mistake Genome."""
        self.client.force_authenticate(user=self.user1)
        attempt = self.service.analyze_attempt(
            learner=self.user1,
            target_text="photographer",
            spoken_transcript="photo-grapher",
            item_id="stress_photo_1",
        )

        resp = self.client.post(f"/api/pronunciation/attempts/{attempt.id}/save-to-genome/")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertTrue(resp.data["saved_to_genome"])

        attempt.refresh_from_db()
        self.assertTrue(attempt.saved_to_genome)

        # Verify pattern in Mistake Genome
        pattern = LearnerMistakePattern.objects.filter(
            learner=self.user1,
            category="pronunciation",
        ).first()
        self.assertIsNotNone(pattern)
        self.assertIn("pronunciation", pattern.tag)

    def test_user_isolation(self):
        """Learner 2 cannot access or save Learner 1's attempts to their Genome."""
        attempt = self.service.analyze_attempt(
            learner=self.user1,
            target_text="comfortable",
            spoken_transcript="comfortable",
            item_id="elision_comf_1",
        )

        # Authenticate as Learner 2
        self.client.force_authenticate(user=self.user2)
        resp = self.client.post(f"/api/pronunciation/attempts/{attempt.id}/save-to-genome/")
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)

        attempt.refresh_from_db()
        self.assertFalse(attempt.saved_to_genome)

    def test_legacy_service_analyze_compatibility(self):
        """Legacy analyze(audio) call returns safe trend metadata."""
        result = self.service.analyze(b"dummy")
        self.assertIn("feedback", result)
        self.assertIn("Constitution Rule #8", result["warning"])
        self.assertIn("intelligibility_score", result)


class AcousticWav2Vec2PhonemeTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="acoustic_learner@example.com",
            password="testpassword123",
        )
        self.service = PronunciationService()
        self.service.ensure_seed_items()

    def test_viterbi_ctc_align_recovers_exact_frame_spans(self):
        """Pure-NumPy Viterbi CTC forced alignment recovers exact phoneme frame boundaries."""
        import numpy as np
        from pronunciation.services import _load_phoneme_aligner_module

        mod = _load_phoneme_aligner_module()
        self.assertIsNotNone(mod)

        # 12 frames, 10 tokens, blank_id = 9; target phonemes [1, 2, 3]
        log_probs = np.full((12, 10), -8.0, dtype=np.float32)
        log_probs[0:2, 9] = -0.05   # blank
        log_probs[2:5, 1] = -0.05   # phoneme 1 on frames 2..4
        log_probs[5:6, 9] = -0.05   # blank
        log_probs[6:9, 2] = -0.05   # phoneme 2 on frames 6..8
        log_probs[9:11, 3] = -0.05  # phoneme 3 on frames 9..10
        log_probs[11, 9] = -0.05    # blank

        spans = mod.viterbi_ctc_align(log_probs, [1, 2, 3], blank_id=9)
        self.assertEqual(spans, [(2, 4), (6, 8), (9, 10)])

    def test_espeak_phonemizer_produces_persian_l1_target_tokens(self):
        """Bundled eSpeak-NG phonemizer maps key Persian-L1 minimal pairs to XLS-R TIMIT IPA tokens."""
        import json
        from pronunciation.services import _load_phoneme_aligner_module

        mod = _load_phoneme_aligner_module()
        self.assertIsNotNone(mod)

        vocab = json.loads((mod.WAV2VEC2_CACHE_DIR / "vocab.json").read_text(encoding="utf-8"))
        words = mod.phonemize_words("very wary thought sport sheep ship", vocab)
        by_word = {w["word"]: w["phonemes"] for w in words}

        self.assertIn("v", by_word["very"])
        self.assertIn("w", by_word["wary"])
        self.assertIn("θ", by_word["thought"])
        self.assertEqual(by_word["sport"][:2], ["s", "p"])
        self.assertIn("i", by_word["sheep"])
        self.assertIn("ɪ", by_word["ship"])

    def test_acoustic_analyze_endpoint_validation(self):
        """POST /api/pronunciation/acoustic-analyze/ rejects missing audio or missing target text."""
        r1 = self.client.post("/api/pronunciation/acoustic-analyze/", {"target_text": "very wary"})
        self.assertEqual(r1.status_code, status.HTTP_400_BAD_REQUEST)

        fake_wav = SimpleUploadedFile("sample.wav", b"RIFF0000WAVE", content_type="audio/wav")
        r2 = self.client.post("/api/pronunciation/acoustic-analyze/", {"file": fake_wav})
        self.assertEqual(r2.status_code, status.HTTP_400_BAD_REQUEST)

    def test_acoustic_analyze_authenticated_persists_and_records_l1_to_genome(self):
        """Authenticated acoustic evaluation saves attempt and syncs confirmed L1 flags to Mistake Genome."""
        mock_acoustic = {
            "engine": "wav2vec2-xlsr-300m-phoneme-onnx",
            "model_file": "model_q4.onnx",
            "api_cost_usd": 0.0,
            "target_text": "very wary",
            "accent": "en-US",
            "duration_seconds": 1.6,
            "processing_ms": 240,
            "overall_score": 68.5,
            "ielts_band_estimate": "6.5",
            "phoneme_count": 8,
            "observed_ipa": "v ɛ ɹ i v ɛ ɹ i",
            "weak_phonemes": ["w"],
            "persian_l1_flags": ["W_SUBSTITUTION_V"],
            "l1_diagnostics": [
                {
                    "flag": "W_SUBSTITUTION_V",
                    "sound": "/w/ vs /v/",
                    "title_en": "Labio-velar /w/ sounded closer to /v/",
                    "title_fa": "تداخل آوایی شناسایی‌شده در صوت: تبدیل /w/ به /v/",
                    "tip_en": "Round both lips forward tightly for /w/.",
                    "tip_fa": "لب‌ها را کاملاً گرد کنید.",
                    "occurrences": [{"word": "wary", "expected": "w", "heard": "v"}],
                }
            ],
            "words": [
                {"word": "very", "ipa": "/vɛɹi/", "score": 92, "weak_phonemes": [], "phonemes": []},
                {"word": "wary", "ipa": "/wɛɹi/", "score": 45, "weak_phonemes": ["w"], "phonemes": []},
            ],
            "phonemes": [],
            "feedback_en": "Good communicative clarity (68.5/100).",
            "feedback_fa": "وضوح تلفظ قابل‌قبول است.",
        }

        self.client.force_authenticate(user=self.user)
        fake_audio = SimpleUploadedFile("wary.wav", b"RIFF1234WAVEdata", content_type="audio/wav")

        with patch.object(PronunciationService, "score_audio_pronunciation", return_value=mock_acoustic):
            resp = self.client.post(
                "/api/pronunciation/acoustic-analyze/",
                {"file": fake_audio, "item_id": "min_v_w_1", "record_l1_to_genome": "true"},
            )

        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data["engine"], "wav2vec2-xlsr-300m-phoneme-onnx")
        self.assertEqual(resp.data["api_cost_usd"], 0.0)
        self.assertIn("W_SUBSTITUTION_V", resp.data["persian_l1_flags"])
        self.assertTrue(resp.data["recorded_to_genome"])
        self.assertIn("pronunciation.l1_transfer.w_substitution_v", resp.data["patterns_recorded"])

        # Verify DB persistence & Mistake Genome record
        self.assertTrue(PronunciationAttempt.objects.filter(id=resp.data["attempt_id"], learner=self.user).exists())
        self.assertTrue(
            LearnerMistakePattern.objects.filter(
                learner=self.user,
                tag="pronunciation.l1_transfer.w_substitution_v",
                category="pronunciation",
            ).exists()
        )

    def test_acoustic_analyze_guest_returns_200_without_db_write(self):
        """Guest visitor gets full acoustic phoneme report without creating DB records."""
        mock_acoustic = {
            "engine": "wav2vec2-xlsr-300m-phoneme-onnx",
            "api_cost_usd": 0.0,
            "target_text": "think",
            "duration_seconds": 0.9,
            "overall_score": 91.0,
            "ielts_band_estimate": "8.0",
            "weak_phonemes": [],
            "persian_l1_flags": [],
            "l1_diagnostics": [],
            "words": [],
            "phonemes": [],
            "feedback_en": "Strong acoustic phoneme clarity (91.0/100).",
            "feedback_fa": "وضوح آوایی بسیار خوب.",
        }
        fake_audio = SimpleUploadedFile("think.wav", b"RIFF1234WAVEdata", content_type="audio/wav")
        with patch.object(PronunciationService, "score_audio_pronunciation", return_value=mock_acoustic):
            resp = self.client.post(
                "/api/pronunciation/acoustic-analyze/",
                {"file": fake_audio, "target_text": "think"},
            )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIsNone(resp.data["attempt_id"])
        self.assertEqual(resp.data["overall_score"], 91.0)
        self.assertEqual(PronunciationAttempt.objects.count(), 0)
