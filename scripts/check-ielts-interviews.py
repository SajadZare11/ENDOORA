"""Run private, examiner-rated three-part interviews through the offline scorer.

See ielts-phase9.md for the JSONL format. Never log transcripts or participant IDs.
"""
import argparse
from collections import defaultdict
import hashlib
import json
import os
from pathlib import Path
from statistics import mean
import sys

FIELDS = ("lr", "gra", "fc", "pr", "band")


def cases(path):
    speakers, hashes = set(), set()
    rows = []
    try:
        lines = path.read_text(encoding="utf-8-sig").splitlines()
    except (OSError, UnicodeError):
        raise SystemExit("Could not read a UTF-8 interview manifest") from None
    for n, line in enumerate(lines, 1):
        reason = "invalid manifest structure"
        try:
            row = json.loads(line)
            reason = "permission and examiner rating declarations required"
            if row["permission"] is not True or row["examiner_rated"] is not True:
                raise ValueError
            reason = "missing or duplicate speaker"
            speaker = row["speaker"].strip().casefold()
            if not speaker or speaker in speakers:
                raise ValueError
            speakers.add(speaker)
            reason = "expected ordered parts 1, 2 and 3"
            if ([p["part"] for p in row["parts"]] != [1, 2, 3]
                    or any(type(p["part"]) is not int for p in row["parts"])):
                raise ValueError
            reason = "reference accent must be en-GB or en-US"
            if row.get("accent", "en-GB") not in ("en-GB", "en-US"):
                raise ValueError
            for criterion in FIELDS:
                reason = f"missing or invalid {criterion} rating"
                value = row["reference"][criterion]
                if type(value) not in (int, float) or not 0 <= value <= 9 or value*2 % 1:
                    raise ValueError
            for part in row["parts"]:
                reason = f"missing prompt or transcript in part {part['part']}"
                if not part["prompt"].strip() or not part["text"].strip():
                    raise ValueError
                reason = f"invalid relative recording path or file size in part {part['part']}"
                relative = Path(part["file"])
                if relative.anchor or ".." in relative.parts:
                    raise ValueError
                audio = (path.parent/relative).resolve()
                if (not audio.is_relative_to(path.parent.resolve())
                        or not audio.is_file() or not 0 < audio.stat().st_size <= 10485760):
                    raise ValueError
                digest = hashlib.sha256(audio.read_bytes()).digest()
                reason = f"duplicate recording in part {part['part']}"
                if digest in hashes:
                    raise ValueError
                hashes.add(digest)
                part["file"] = audio
            rows.append(row)
        except (ValueError, KeyError, TypeError, OSError, AttributeError, RuntimeError):
            raise SystemExit(f"Interview line {n} rejected ({reason})") from None
    if not rows:
        raise SystemExit("No rated interviews available")
    return rows


def coverage_by_rating(references, estimates):
    """Keep excluded interviews in the denominator, especially at the bottom of the scale."""
    groups = {}
    for field in ("pr", "band"):
        for low, high in ((0,5), (5,7), (7,10)):
            pairs = [(ref[field], estimate) for ref, estimate in zip(references, estimates, strict=True)
                     if low <= ref[field] < high]
            if not pairs:
                continue
            diffs = [estimate[field] - ref for ref, estimate in pairs if estimate is not None]
            groups[field, low] = (len(pairs), len(diffs), sum(abs(d) <= .5 for d in diffs),
                                  mean(diffs) if diffs else None)
    return groups


def run(rows):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"apps/api"))
    os.environ.update(DJANGO_SETTINGS_MODULE="endoora_api.settings.test", ENDOORA_TEST_DATABASE="sqlite",
                      ENDOORA_USE_REDIS="false", HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                      OMP_NUM_THREADS="2", ENDOORA_EVAL_DISABLE_NEURAL="0")
    import django
    django.setup()
    from accounts.models import User
    from django.core.files.uploadedfile import SimpleUploadedFile
    from ielts.acoustic import AudioInput, PronunciationFeedback
    from ielts.skill_practice import FeedbackInput, _speaking_feedback
    errors = defaultdict(list)
    rejected = defaultdict(int)
    estimates = [None] * len(rows)
    for i, row in enumerate(rows, 1):
        user = User(pk=i)
        tokens = []
        for part in row["parts"]:
            audio = SimpleUploadedFile("clip", part["file"].read_bytes())
            form = AudioInput(data=dict(audio=audio, transcript=part["text"], part=part["part"],
                                        accent=row.get("accent", "en-GB")))
            if not form.is_valid():
                rejected["invalid_clip"] += 1
                break
            result = PronunciationFeedback.evaluate(user, form.validated_data)
            if result.status_code == 429 or result.status_code >= 500:
                raise SystemExit("Audio service unavailable. No benchmark reported.")
            if result.status_code != 200:
                rejected[f"audio_{result.status_code}"] += 1
                break
            tokens.append(result.data["token"])
        if len(tokens) != 3:
            continue
        form = FeedbackInput(data=dict(skill="speaking", texts=[p["text"] for p in row["parts"]],
                                  evidence=tokens, durations=[0]*3, prompts=[p["prompt"] for p in row["parts"]]))
        if not form.is_valid():
            rejected["invalid_text"] += 1
            continue
        result = _speaking_feedback(user, form.validated_data)
        if result.get("limited_checks"):
            raise SystemExit("Missing language model checks. No benchmark reported.")
        if result["band"] is None:
            rejected[result.get("withheld", "insufficient")] += 1
            continue
        values = dict(result["criteria"], band=result["band"])
        estimates[i-1] = values
        for criterion in FIELDS:
            errors[criterion].append(values[criterion]-row["reference"][criterion])
    print("Rated", len(rows), "scored", len(errors["band"]), "excluded", dict(rejected))
    print("Coverage %.1f%%" % (100*len(errors["band"])/len(rows)))
    groups = coverage_by_rating([row["reference"] for row in rows], estimates)
    for (field, low), (rated, scored, within, bias) in groups.items():
        label = {0:"below 5", 5:"5 to 6.5", 7:"7 and above"}[low]
        print(field, "reference", label, "scored", f"{scored}/{rated}",
              "within half a band out of all rated", f"{within}/{rated}",
              "bias among scored", "unavailable" if bias is None else f"{bias:+.3f}")
    if not errors["band"]:
        raise SystemExit("No scorable interviews")
    for field in FIELDS:
        diffs = errors[field]
        print(field, "MAE %.3f bias %.3f within half a band %.1f%%" % (
            mean(map(abs, diffs)), mean(diffs), 100*mean(abs(x)<=.5 for x in diffs)))
        print(field, "over by more than one band", sum(x>1 for x in diffs),
              "under by more than one band", sum(x< -1 for x in diffs))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--check-inputs", action="store_true",
                        help="Validate the manifest and recording files without loading any models")
    args = parser.parse_args()
    batch = cases(args.manifest)
    if args.check_inputs:
        print(len(batch), "interview records,", 3*len(batch), "unique files. No scoring or audio decoding performed.")
    else:
        run(batch)
