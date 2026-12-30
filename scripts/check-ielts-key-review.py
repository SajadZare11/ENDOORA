"""Reproduce the item-level check with the rendered source review beside the PDFs.

The TSV-like key snapshots are local audit inputs, never served to learners.
This script does not read answers from images or claim independent examiner validation.
"""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("review_directory", type=Path, nargs="?",
                    help="Optional local review folder for checking PDF hashes and original key snapshots.")
parser.add_argument("--write", action="store_true")
args = parser.parse_args()
if args.write and not args.review_directory:
    parser.error("--write requires reviewed local sources")
if not __debug__:
    parser.error("Do not disable assertions for this verification")


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8-sig"))


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


editions = load("scripts/ielts-reading-sources.json")
keys = load("apps/api/ielts/skill_keys.json")
papers = load("apps/web/data/ielts/candidate.json")
report = io.StringIO()
rows = csv.writer(report, lineterminator="\n")
rows.writerow(["exam", "edition", "printed_test", "skill", "question", "key_pdf_page",
               "unordered_pair_start", "accepted_forms", "reviewed_item_sha256"])
seen = set()
total_forms = 0
for edition, source in editions.items():
    if args.review_directory:
        pdf = args.review_directory.parent / "source" / source["file"]
        assert digest(pdf.read_bytes()) == source["sha256"], edition
    for i, test in enumerate(source["tests"], 1):
        code = edition + str(i)
        path = "/ielts-papers/tasks/" + code + "-1.webp"
        paper, = [p for p in papers if any(path in s.get("paper_pages", [])
                   for m in p["modules"] if m["skill"] == "writing" for s in m["sections"])]
        exam = paper["id"]
        for skill in ("listening", "reading"):
            stem = code + skill[0]
            assert len(keys[exam][skill]) == 40, stem
            if args.review_directory:
                snapshot = (args.review_directory / (stem + ".txt")).read_text(encoding="utf-8").split()
                assert len(snapshot) == 40, stem
            for n, (group, variants) in enumerate(keys[exam][skill], 1):
                row = exam, skill, n
                assert row not in seen
                seen.add(row)
                encoded = ("+" if group else "") + "/".join(v.replace(" ", "_") for v in variants)
                if args.review_directory:
                    assert encoded == snapshot[n-1], row
                if group:
                    assert group in (n-1, n) and keys[exam][skill][group-1][0] == group
                    assert keys[exam][skill][group][0] == group
                page = test["keyPages"][0] - int(skill == "listening")
                if edition == "20A":
                    page = 5 if skill == "listening" else (21 if n <= 10 else 22)
                total_forms += len(variants)
                identity = [source["sha256"], page, exam, skill, n, group, encoded]
                rows.writerow([exam, edition, i + 4 if edition == "12A" else i, skill, n, page,
                               group or "", len(variants), digest(json.dumps(identity).encode())])
assert len(seen) == 4000 and len(keys) == len(papers) == 50
dest = ROOT / "scripts/ielts-item-review.csv"
if args.write:
    dest.write_bytes(report.getvalue().encode())
else:
    frozen = dest.read_text(encoding="utf-8").splitlines()
    current = report.getvalue().splitlines()
    assert len(frozen) == len(current)
    for reviewed, present in zip(frozen, current):
        assert reviewed == present, "Check exam, edition, test, skill, item: " + ",".join(present.split(",")[:5])
print(len(seen), "reviewed positions,", total_forms, "accepted strings including repeated keys")
