"""Measure the fixed practice model on locally supplied official examples.

Run extract with PyMuPDF on the host. Run score inside the offline image.
Only aggregate numeric features are printed. Keep the input folder private.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys

DIGEST = "cb320fda1d1eb3311900747a856c6c01520203357b1951be466dcac7f2ee9e72"
REVISION = "613968e3b0b789fc33936fb5eba1973176ba7d11"
# The response booklet omits the prompts. These paraphrases are fixed before scoring.
PROMPTS = [
    "Compare the number of journeys children made to and from school by different modes of transport in 1990 and 2010. Summarise the main features of the chart.",
    "Some people predict that the average standard of human health will be lower in the future than it is today. To what extent do you agree or disagree?",
]


def prepare_audio(folder):
    """Select one previously unused utterance per adult test speaker, before reading labels."""
    tree = json.loads((folder/"tree.json").read_text())
    if tree["sha"] != REVISION or tree.get("truncated"):
        raise ValueError("Expected the complete pinned SpeechOcean762 revision")
    expected = {entry["path"]:entry["sha"] for entry in tree["tree"]}

    def verified(name):
        path = folder/Path(name).name
        data = path.read_bytes()
        if hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest() != expected[name]:
            raise ValueError(f"Source mismatch for {name}")
        return path

    ages = dict(line.split() for line in verified("test/spk2age").read_text().splitlines())
    ids = []
    for line in verified("test/spk2utt").read_text().splitlines():
        speaker, *items = line.split()
        if int(ages[speaker]) >= 18:
            item = sorted(items, key=lambda k: hashlib.sha256(k.encode()).hexdigest())[3]
            verified(f"WAVE/SPEAKER{speaker}/{item}.WAV")
            ids.append(item)
    if len(set(ids)) != 61:
        raise ValueError("Unexpected test speaker count")
    verified("resource/scores.json")
    (folder/"fresh.json").write_text(json.dumps(ids))


def extract(folder):
    import pymupdf
    pdf = folder/"new.pdf"
    if hashlib.sha256(pdf.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Unexpected edition of the examiner booklet")
    rows = []
    with pymupdf.open(pdf) as doc:
        for i in range(1, 5):
            blocks = [" ".join(b[4].split()) for b in doc[i].get_text("blocks") if b[4].strip()]
            stop = blocks.index("Examiner comment")
            task = 1 if i <= 2 else 2
            assert blocks[0].endswith(f"Part {task}") and blocks[1].startswith("Candidate Response")
            text = "\n\n".join(blocks[2:stop]).removeprefix("WRITING TASK 2 ").strip()
            assert len(text.split()) >= 80 and "Examiner comment" not in text
            ref = float(re.fullmatch(r"Band (\d(?:\.5)?)", blocks[stop+1]).group(1))
            rows.append(dict(page=i+1, task=task, text=text, reference=ref))
    (folder/"responses.json").write_text(json.dumps(rows), encoding="utf-8")


def score(folder):
    sys.path.insert(0, str(Path("apps/api").resolve()))
    os.environ.update(DJANGO_SETTINGS_MODULE="endoora_api.settings.test", ENDOORA_TEST_DATABASE="sqlite",
                      ENDOORA_USE_REDIS="false", HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                      OMP_NUM_THREADS="2", ENDOORA_EVAL_DISABLE_NEURAL="0")
    import django
    django.setup()
    from ielts.writing_evaluator import evaluate_task1, evaluate_task2
    from pronunciation.services import _get_local_phoneme_aligner
    labels = json.loads((folder/"scores.json").read_text())
    ids = json.loads((folder/"fresh.json").read_text())
    assert len(set(ids)) == len({s[:5] for s in ids}) == len(ids) == 61
    aligner = _get_local_phoneme_aligner()
    for i, key in enumerate(ids):
        result = aligner.score_file(folder/(key+".WAV"), labels[key]["text"].lower(), accent="en-US")
        phones = result["phonemes"]
        assert phones
        print(json.dumps(dict(id=key, skill="accuracy", reference=labels[key]["accuracy"]*10,
                              raw=round(sum(p["score"] for p in phones)/len(phones), 6),
                              phones=len(phones))), flush=True)
    for row in json.loads((folder/"responses.json").read_text()):
        task = row["task"]
        evaluate = evaluate_task1 if task == 1 else evaluate_task2
        report = evaluate(row["text"], prompt_text=PROMPTS[task-1], use_llm=False)
        layers = report["evaluation_engine"]["layers_used"]
        assert "layer2-neural-gec-flan-t5" in layers and report["metadata"]["semantic"]["prompt_relevance"] is not None
        print(json.dumps(dict(id=f"computer-p{row['page']}", skill="writing", task=task,
                              reference=row["reference"], raw=report["unrounded_band"],
                              words=report["metadata"]["word_count"], predicted=report["band"])), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("extract", "prepare-audio", "score"))
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    {"extract": extract, "prepare-audio": prepare_audio, "score": score}[args.action](args.folder)
