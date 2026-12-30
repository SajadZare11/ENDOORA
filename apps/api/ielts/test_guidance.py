import json
from unittest import TestCase
from importlib.util import find_spec
from .prosody import describe
from .task_guidance import evidence_scores, overlap, references


class GuidanceTests(TestCase):
    def test_overlap(self):
        phrase = "A quick brown fox jumps over the lazy dog"
        self.assertEqual(overlap(phrase.upper()+"!", phrase)[0], 9)
        self.assertEqual(overlap("A quick brown fox jumps", phrase)[0], 0)
        self.assertEqual(overlap(phrase+" then "+phrase, phrase)[0], 18)
        self.assertEqual(len(references()), 50)

    def test_separate_signals_and_existing_ceiling(self):
        scores = dict(tr=7, lr=6, cc=6, gra=4)
        self.assertEqual(evidence_scores(scores, 5.75, 160, 150, 2, 20), (scores, 5.75))
        self.assertEqual(evidence_scores(scores, 5.75, 160, 150, 12, 0), (scores, 5.75))
        revised, raw = evidence_scores(scores, 4, 160, 150, 12, 20)
        self.assertEqual((raw, revised["tr"], scores["tr"]), (4, 4.5, 7))

    def test_timing_and_pitch(self):
        if not find_spec("numpy"):
            self.skipTest("Audio models not installed")
        import numpy as np
        t = np.arange(16000)/16000
        voice = np.concatenate([.1*np.sin(2*np.pi*f*t) for f in (120, 240)])
        info = describe(voice, [("start", 0., np.float32(.2)), ("end", np.float64(1.6), 2.)])
        self.assertEqual(json.loads(json.dumps(info)), info)
        self.assertEqual(info["long_gaps"], 1)
        self.assertAlmostEqual(info["pitch_span"], 12, delta=.3)
        for x in (t*0, np.random.default_rng(42).normal(size=len(t))):
            self.assertIsNone(describe(x, [])["pitch_span"])
