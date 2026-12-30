"""Replay IELTS practice adjustments from frozen non-text model features.

See ielts-examiner-review.md for attribution, subsets, and scope. No candidate
recordings or transcripts are needed for this replay. It does not rerun ASR/GEC.
"""
import csv
import json
import math
import statistics
import sys
from pathlib import Path
from types import SimpleNamespace

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "apps/api"))
from ielts.calibration import adjusted_language, pronunciation_accuracy, writing_scores


def half(value):
    return math.floor(2 * value + .5) / 2


def compare(row):
    if row["skill"] == "accuracy":
        return round(row["raw"], 1), pronunciation_accuracy(row["raw"])
    obj = {
        "features": SimpleNamespace(word_count=row["words"], root_ttr=row["diversity"],
                                    syntactic_variety_score=row["variety"]),
        "issues": [SimpleNamespace(is_style_only=False, category="grammar")] * row["issues"],
        "evaluation_engine": {"layers_used": ["layer2-neural-gec-flan-t5", "layer2-semantic-minilm"]},
        "anti_gaming": row["signals"], "semantic": {"off_topic": row["off_topic"]},
    }
    if row["skill"] == "writing":
        obj.update(scores=row["scores"], unrounded_band=row["raw"])
        _, score = writing_scores(obj, 150 if row["task"].startswith("1") else 250)
        return half(row["raw"]), half(score)
    # Published scores are for speaking excerpts, not individual LR/GRA ratings.
    # Never substitute examiner speech, text-based pronunciation or invented timing.
    obj["bands"] = row["scores"]
    new = adjusted_language(obj, speaking=True)
    return tuple((s["lr"] + s["gra"]) / 2 for s in (row["scores"], new))


def main():
    rows = [json.loads(line) for line in (HERE / "ielts-examiner-features.jsonl").read_text().splitlines()]
    assert len({r["id"] for r in rows}) == len(rows) == 163
    speakers = [r["id"][:5] for r in rows if r["skill"] == "accuracy"]
    assert len(set(speakers)) == len(speakers) == 128
    for r in rows:
        if r["skill"] == "writing":
            assert r["split"] == ("test" if r["task"].endswith("B") else "dev")
        elif r["skill"] == "speaking":
            assert r["split"] == ("test" if int(r["id"].split("-")[1]) % 2 == 0 else "dev")
        r["before"], r["after"] = compare(r)
    fields = ("skill", "split", "id", "reference", "before", "after")
    report = HERE / "ielts-examiner-results.csv"
    if "--write" in sys.argv:
        with report.open("w", newline="", encoding="utf-8") as file:
            w = csv.DictWriter(file, fields, extrasaction="ignore", lineterminator="\n")
            w.writeheader()
            w.writerows(rows)
    with report.open(encoding="utf-8") as file:
        assert list(csv.DictReader(file)) == [{f: str(row[f]) for f in fields} for row in rows]
    for skill, counts in [("writing", (12, 11)), ("speaking", (6, 6)), ("accuracy", (67, 61))]:
        for split, expected in zip(("dev", "test"), counts):
            batch = [r for r in rows if (r["skill"], r["split"]) == (skill, split)]
            assert len(batch) == expected
            for key in ("before", "after"):
                errors = [r[key] - r["reference"] for r in batch]
                bound = 10 if skill == "accuracy" else .5
                print(skill, split, key, len(batch), "MAE %.3f bias %.3f RMSE %.3f within %d" % (
                    statistics.mean(map(abs, errors)), statistics.mean(errors),
                    math.sqrt(statistics.mean(v*v for v in errors)), sum(abs(v) <= bound for v in errors)))


if __name__ == "__main__":
    main()
