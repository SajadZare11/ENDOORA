"""Join measured phones to human word ratings without saving words, prompts or audio."""
import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/"apps/speech"))


def derive(folder, measurements, split):
    from phoneme_aligner import phonemize_words
    vocab = json.loads((ROOT/".cache/wav2vec2-phoneme/vocab.json").read_text(encoding="utf-8"))
    labels = json.loads((folder/"scores.json").read_text(encoding="utf-8"))
    expected = json.loads((folder/"acoustic.json").read_text())[split]
    items = [json.loads(line) for line in measurements.read_text(encoding="utf-8-sig").splitlines()]
    if [r["id"] for r in items] != expected or any(r["split"] != split for r in items):
        raise ValueError("Incomplete or unordered acoustic measurements")
    for row in items:
        label = labels[row["id"]]
        if row["reference"] != label["accuracy"] * 10:
            raise ValueError("Sentence label mismatch")
        words = phonemize_words(label["text"].lower(), vocab, accent="en-US")
        count = [len(w["phonemes"]) for w in words]
        if sum(count) != len(row["phones"]):
            raise ValueError("Phone count mismatch for " + row["id"])
        # Never guess word boundaries if the annotator and phonemizer disagree.
        original = [w["text"].casefold() for w in label["words"]]
        row["words"] = []
        if original == [w["word"].casefold() for w in words]:
            row["words"] = [[n,w["accuracy"]] for n,w in zip(count,label["words"],strict=True)]
        print(json.dumps(row, separators=(",",":")))


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path)
    parser.add_argument("measurements",type=Path)
    parser.add_argument("split", choices=("dev","test"))
    args = parser.parse_args()
    derive(args.folder, args.measurements, args.split)
