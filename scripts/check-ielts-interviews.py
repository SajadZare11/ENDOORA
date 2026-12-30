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
    for n, line in enumerate(path.read_text(encoding="utf-8-sig").splitlines(), 1):
        try:
            row = json.loads(line)
            if (not row["permission"] is True or not row["examiner_rated"] is True or
                    not row["speaker"] or row["speaker"] in speakers or
                    [p["part"] for p in row["parts"]] != [1, 2, 3]):
                raise ValueError
            speakers.add(row["speaker"])
            for criterion in FIELDS:
                value = row["reference"][criterion]
                if type(value) not in (int, float) or not 0 <= value <= 9 or value*2 % 1:
                    raise ValueError
            for part in row["parts"]:
                if not part["prompt"].strip() or not part["text"].strip():
                    raise ValueError
                audio = (path.parent/part["file"]).resolve()
                if not audio.is_relative_to(path.parent.resolve()) or not 0 < audio.stat().st_size <= 10485760:
                    raise ValueError
                digest = hashlib.sha256(audio.read_bytes()).digest()
                if digest in hashes:
                    raise ValueError
                hashes.add(digest)
                part["file"] = audio
            rows.append(row)
        except (ValueError, KeyError, TypeError, OSError, AttributeError) as exc:
            raise SystemExit(f"Invalid or duplicate interview on line {n}") from exc
    if not rows:
        raise SystemExit("No rated interviews available")
    return rows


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
        if result["band"] is None:
            rejected["insufficient"] += 1
            continue
        values = dict(result["criteria"], band=result["band"])
        for criterion in FIELDS:
            errors[criterion].append(values[criterion]-row["reference"][criterion])
    print("Rated", len(rows), "scored", len(errors["band"]), "excluded", dict(rejected))
    if not errors["band"]:
        raise SystemExit("No scorable interviews")
    for field in FIELDS:
        diffs = errors[field]
        print(field, "MAE %.3f bias %.3f within half a band %.1f%%" % (
            mean(map(abs, diffs)), mean(diffs), 100*mean(abs(x)<=.5 for x in diffs)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", type=Path)
    run(cases(parser.parse_args().manifest))
