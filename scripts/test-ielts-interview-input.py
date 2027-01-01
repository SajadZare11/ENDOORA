"""Synthetic manifest checks only. No recordings or scores from learners."""
from copy import deepcopy
import json
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest

audit = runpy.run_path(str(Path(__file__).with_name("check-ielts-interviews.py")))
check = audit["cases"]


class InterviewInputTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name)/"input.jsonl"
        self.row = dict(speaker="anonymous-A", permission=True, examiner_rated=True,
                        reference=dict(lr=6, gra=6, fc=7, pr=7, band=6.5), parts=[])
        for number in (1,2,3):
            name = f"private{number}.wav"
            (self.path.parent/name).write_bytes(f"synthetic fixture {number}".encode())
            self.row["parts"].append(dict(part=number, file=name, prompt="A prompt", text="Private sample"))

    def validate(self,*rows):
        self.path.write_text("\n".join(map(json.dumps,rows)),encoding="utf-8")
        return check(self.path)

    def test_valid_structure(self):
        result = self.validate(self.row)
        self.assertEqual(len(result),1)
        self.assertTrue(result[0]["parts"][1]["file"].is_file())

    def test_coverage_keeps_low_rated_exclusions(self):
        reference = [dict(pr=4,band=5), dict(pr=4.5,band=6.5), dict(pr=7,band=7)]
        estimates = [None, dict(pr=6,band=6), None]
        groups = audit["coverage_by_rating"](reference, estimates)
        self.assertEqual(groups["pr",0], (2,1,0,1.5))
        self.assertEqual(groups["band",5], (2,1,1,-.5))
        self.assertEqual(groups["pr",7], (1,0,0,None))

    def test_private_errors(self):
        for field,bad in [("permission",False),("examiner_rated",1),("accent","other"),
                          ("speaker"," "),("parts",list(reversed(self.row["parts"]))),
                          ("reference",dict(self.row["reference"],pr=7.2))]:
            with self.subTest(field=field), self.assertRaises(SystemExit) as caught:
                self.validate({**self.row, field:bad})
            self.assertNotIn("private",str(caught.exception).lower())
            self.assertNotIn("anonymous",str(caught.exception).lower())

    def test_repeats_and_files(self):
        with self.assertRaisesRegex(SystemExit,"duplicate speaker"):
            self.validate(self.row,dict(self.row,speaker=" ANONYMOUS-a "))
        with self.assertRaisesRegex(SystemExit,"duplicate recording"):
            self.validate(self.row,dict(self.row,speaker="another"))
        for name in ("../private.wav","missing.wav",str(self.path.absolute())):
            row = deepcopy(self.row)
            row["parts"][0]["file"] = name
            with self.assertRaisesRegex(SystemExit,"relative recording"):
                self.validate(row)


if __name__=="__main__":
    unittest.main()
