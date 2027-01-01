"""Secondary Writing benchmark. Dataset scores do not establish examiner credentials."""
from argparse import ArgumentParser
from collections import Counter
import csv
from hashlib import sha256
import io
import json
import os
from pathlib import Path
import re
import runpy
from statistics import mean
from zipfile import ZipFile

DIGEST = "2da87a418ae21f7386030615341c465a80bafe12f6f88bdf65d7cc0568922de0"


def normalize(text):
    return " ".join(re.findall("[a-z0-9]+",text.lower()))


def digest(text):
    return sha256(normalize(text).encode()).hexdigest()


def samples(path):
    if sha256(path.read_bytes()).hexdigest()!=DIGEST:
        raise ValueError("Expected version 1 of the scored essay archive")
    with ZipFile(path) as archive:
        with archive.open("ielts_writing_dataset.csv") as stream:
            rows = list(csv.DictReader(io.TextIOWrapper(stream,encoding="utf-8-sig")))
    counts = Counter(digest(r["Essay"]) for r in rows)
    used = set()
    for task in ("1","2"):
        selected = 0
        for row in sorted(rows,key=lambda r:digest(r["Essay"])):
            text,prompt = row["Essay"],row["Question"]
            if row["Task_Type"]!=task or counts[digest(text)]!=1 or digest(prompt) in used:
                continue
            if not 80<=len(text.split())<=520 or not 30<=len(prompt)<=2600:
                continue
            if re.search(r"band\s*\d|examiner|score of|https?://|@|model answer",prompt+" "+text,re.I):
                continue
            if re.search(r"health|journeys.*school|children.*school.*transport",prompt,re.I):
                continue
            used.add(digest(prompt))
            yield row
            selected+=1
            if selected==32:
                break
        if selected!=32:
            raise ValueError("Too few distinct prompts")


def measure(path):
    os.environ.update(DJANGO_SETTINGS_MODULE="endoora_api.settings.test", ENDOORA_TEST_DATABASE="sqlite",
                      ENDOORA_USE_REDIS="false", HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                      OMP_NUM_THREADS="2", ENDOORA_EVAL_DISABLE_NEURAL="0")
    import django
    django.setup()
    from ielts.writing_evaluator import evaluate_task1,evaluate_task2
    for row in samples(path):
        task = int(row["Task_Type"])
        evaluate = evaluate_task1 if task==1 else evaluate_task2
        report = evaluate(row["Essay"],prompt_text=row["Question"],use_llm=False)
        if "layer2-neural-gec-flan-t5" not in report["evaluation_engine"]["layers_used"]:
            raise RuntimeError("Neural scoring failed")
        meta = report["metadata"]
        print(json.dumps(dict(id=digest(row["Essay"]),prompt=digest(row["Question"]),task=task,
                         reference=float(row["Overall"]),words=meta["word_count"],
                         predicted=report["band"],raw=report["unrounded_band"])),flush=True)


def summarize(path):
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8-sig").splitlines()
            if line.startswith('{"id"')]
    if len(rows)!=64 or any(len({r[field] for r in rows})!=64 for field in ("id","prompt")):
        raise ValueError("Incomplete or duplicate rows")
    for task in (1,2,None):
        subset = [r for r in rows if task is None or r["task"]==task]
        if len(subset)!=(32 if task else 64):
            raise ValueError("Expected 32 responses per task")
        diffs = [r["predicted"]-r["reference"] for r in subset]
        print("Task",task or "both","MAE %.3f bias %+.3f within half %d/%d" %
              (mean(map(abs,diffs)),mean(diffs),sum(abs(x)<=.5 for x in diffs),len(diffs)))
    if (round(mean(map(abs,diffs)),2),sum(abs(x)<=.5 for x in diffs),sum(abs(x)>1 for x in diffs)) != (.82,36,14):
        raise ValueError("Recheck the published Writing comparison in Feedback.tsx")
    comparison = runpy.run_path(str(Path(__file__).with_name("check-ielts-independent.py")))
    writing = comparison["load"]()[0]
    model = comparison["fit"]([dict(raw=r["revised"],reference=r["reference"]) for r in writing],"writing")
    comparison["comparison"]("Secondary comparison",
        [(r["predicted"],model(r["raw"]),r["reference"]) for r in rows],.5)


if __name__=="__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=("check","measure","summarize"))
    parser.add_argument("path",type=Path)
    args = parser.parse_args()
    if args.action=="check":
        print(len(list(samples(args.path))),"unique responses selected")
    elif args.action=="measure":
        measure(args.path)
    else:
        summarize(args.path)
