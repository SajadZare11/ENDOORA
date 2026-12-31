"""Replay the exploratory writing rules and the expanded read-speech benchmark."""
import csv
import json
from pathlib import Path
import runpy
from statistics import mean

HERE = Path(__file__).resolve().parent
prior = runpy.run_path(str(HERE / "check-ielts-examiner-benchmark.py"))
from ielts.task_guidance import evidence_scores
from ielts.calibration import pronunciation_accuracy, language_scores


def report(label, rows):
    for split in ("dev", "test"):
        batch = [r for r in rows if r["split"] == split]
        for field in ("before", "after"):
            errors = [r[field]-float(r["reference"]) for r in batch]
            bound = .5 if label == "writing" else 10
            print(label, split, field, len(batch), "MAE %.3f bias %.3f within %d" % (
                mean(map(abs, errors)), mean(errors), sum(abs(e) <= bound for e in errors)))


def read_csv(name):
    with (HERE/name).open(encoding="utf-8") as file:
        return list(csv.DictReader(file))


def measurements():
    frozen = [json.loads(line) for line in (HERE/"ielts-examiner-features.jsonl").read_text().splitlines()]
    originals = [r for r in frozen if r["skill"] == "accuracy"]
    writing = [r for r in frozen if r["skill"] == "writing"]
    overlap = {r["id"]: int(r["shared"]) for r in read_csv("ielts-writing-overlap.csv")}
    assert len(overlap) == len(writing) == 23
    for r in writing:
        minimum = 150 if r["task"].startswith("1") else 250
        signals = r["signals"]
        scores = language_scores(r["scores"], speaking=False, words=r["words"], variety=r["variety"],
            diversity=r["diversity"], issues=r["issues"], minimum=minimum,
            eligible=not r["off_topic"] and signals["repetition_ratio"] < .35 and
                     signals["prompt_copy_ratio"] < .4 and not signals["connector_stuffing"])
        raw = r["raw"] + sum(scores[k]-r["scores"][k] for k in ("lr","gra"))/4
        if r["raw"] < mean(r["scores"][k] for k in ("tr","cc","lr","gra")):
            scores, raw = r["scores"], r["raw"]
        r["before"] = prior["half"](raw)
        assert r["before"] == prior["compare"](r)[1]
        _, revised = evidence_scores(scores, raw, r["words"], minimum, r["issues"], overlap[r["id"]])
        r["revised"] = revised
        r["after"] = prior["half"](revised)
    extra = read_csv("ielts-pronunciation-extra.csv")
    samples = originals + extra
    assert len({r["id"] for r in samples}) == len(samples) == 384
    speakers = {r["id"][:5]: r["split"] for r in originals}
    assert len(speakers) == 128
    for r in samples:
        assert speakers[r["id"][:5]] == r["split"]
        r["before"] = round(float(r["raw"]), 1)
        r["after"] = pronunciation_accuracy(float(r["raw"]))
    assert all(sum(r["id"].startswith(speaker) for r in samples)==3 for speaker in speakers)
    return writing, originals, extra


def main():
    writing, originals, extra = measurements()
    samples = originals + extra
    for r in writing:
        if r["after"] != r["before"]:
            print(r["id"], r["reference"], r["before"], r["after"])
    report("writing", writing)
    report("new", extra)
    report("all", samples)
    for low, high in ((0, 60), (60, 80), (80, 101)):
        subset = [r for r in samples if r["split"]=="test" and low<=float(r["reference"])<high]
        diffs = [r["after"]-float(r["reference"]) for r in subset]
        print("test reference", low, "to", min(100, high-1), len(diffs), "MAE %.3f bias %.3f" %
              (mean(map(abs,diffs)), mean(diffs)))


if __name__ == "__main__":
    main()
