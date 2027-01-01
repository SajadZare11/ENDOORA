"""Pinned SpeechOcean762 adult speech. Keep recordings outside the public application."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
from hashlib import sha1, sha256
import json
import os
from pathlib import Path
import subprocess
import sys

REVISION = "613968e3b0b789fc33936fb5eba1973176ba7d11"
HERE = Path(__file__).resolve().parent


def prepare(folder, acoustic=False):
    tree = json.loads((folder/"tree.json").read_text())
    assert tree["sha"] == REVISION and not tree.get("truncated")
    entries = {entry["path"]:entry["sha"] for entry in tree["tree"]}

    def fetch(name):
        dest = folder/Path(name).name
        if not dest.exists():
            url = f"https://raw.githubusercontent.com/jimbozhang/speechocean762/{REVISION}/{name}"
            data = subprocess.check_output(["curl.exe" if os.name=="nt" else "curl","-fsSL",
                "--max-time","45","--retry","3",url])
        else:
            data = dest.read_bytes()
        if sha1(f"blob {len(data)}\0".encode()+data).hexdigest() != entries[name]:
            raise ValueError(f"Integrity mismatch for {name}")
        if not dest.exists():
            dest.write_bytes(data)
        return dest

    old = [json.loads(line) for line in (HERE/"ielts-examiner-features.jsonl").read_text().splitlines()]
    old = [row for row in old if row["skill"]=="accuracy"]
    old += list(csv.DictReader((HERE/"ielts-pronunciation-extra.csv").read_text().splitlines()))
    dev = [r["id"] for r in old if r["split"]=="dev"]
    seen = {r["id"] for r in old}
    seen.update(json.loads(line)["id"] for line in (HERE/"ielts-independent.jsonl").read_text().splitlines())
    if acoustic:
        seen.update(json.loads(line)["id"] for line in (HERE/"ielts-phoneme-scores.jsonl").read_text().splitlines())
    ages = dict(line.split() for line in fetch("test/spk2age").read_text().splitlines())
    test = []
    for line in fetch("test/spk2utt").read_text().splitlines():
        speaker,*items = line.split()
        if int(ages[speaker])>=18:
            first = 7 if acoustic else 4
            test.extend(sorted(items,key=lambda k:sha256(k.encode()).hexdigest())[first:first+3])
    assert len(set(dev))==201 and len(set(test))==183 and not set(test)&seen
    assert not {x[:5] for x in dev}&{x[:5] for x in test}
    fetch("resource/scores.json")
    manifest = {"dev":dev,"test":test}
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = [pool.submit(fetch,f"WAVE/SPEAKER{key[1:5]}/{key}.WAV") for key in dev+test]
        for n,job in enumerate(jobs,1):
            job.result()
            if n%32==0:
                print(n,"recordings verified",flush=True)
    (folder/("acoustic.json" if acoustic else "phones.json")).write_text(json.dumps(manifest))


def check_replays(result, label):
    """Replay the real timestamp filter and ranking on an aligned sentence."""
    from ielts.acoustic import replay_window, replay_words
    words = result["words"]
    assert [w["word"].casefold() for w in words] == [w["text"].casefold() for w in label["words"]]
    eligible = [(dict(word,word=i),0) for i,word in enumerate(words)
                if replay_window(word, result["duration_seconds"]*1000)]
    baseline = [w["word"] for w,_ in sorted(eligible,key=lambda pair:pair[0]["score"]) if w["weak_phonemes"]][:5]
    primary, optional = replay_words(eligible,"en-US")
    selected = [w["word"] for w in primary]
    more = [w["word"] for w in optional]
    assert not set(selected)&set(more) and set(baseline)<=set(selected+more)
    return [[label["words"][w["word"]]["accuracy"], int(w["word"] in baseline),
             int(w["word"] in selected), int(w["word"] in more)] for w,_ in eligible]


def measure(folder, acoustic=False, split_only=None, replays=False):
    os.environ.update(DJANGO_SETTINGS_MODULE="endoora_api.settings.test", ENDOORA_TEST_DATABASE="sqlite",
                      ENDOORA_USE_REDIS="false", HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                      OMP_NUM_THREADS="2", ENDOORA_EVAL_DISABLE_NEURAL="0")
    sys.path.insert(0, str(HERE.parent/"apps/api"))
    import django
    django.setup()
    from pronunciation.services import _get_local_phoneme_aligner
    aligner = _get_local_phoneme_aligner()
    labels = json.loads((folder/"scores.json").read_text())
    manifest = "acoustic.json" if acoustic and split_only!="dev" else "phones.json"
    for split,items in json.loads((folder/manifest).read_text()).items():
        if split_only and split!=split_only:
            continue
        for key in items:
            result = aligner.score_file(folder/(key+".WAV"), labels[key]["text"].lower(), accent="en-US")
            scores = [p["score"] for p in result["phonemes"]]
            assert scores
            if replays:
                print(json.dumps(dict(id=key, replays=check_replays(result,labels[key]))),flush=True)
                continue
            row = dict(id=key,split=split,reference=labels[key]["accuracy"]*10,phones=scores)
            if acoustic:
                from ielts_phone_evidence import acoustic_features
                row["features"] = acoustic_features(result)
            print(json.dumps(row),flush=True)


if __name__=="__main__":
    if not __debug__:
        sys.exit("Enable assertions for measurement")
    parser = argparse.ArgumentParser()
    parser.add_argument("action",choices=("prepare","measure"))
    parser.add_argument("folder",type=Path)
    parser.add_argument("--acoustic",action="store_true",help="Use held-back ranks 8 through 10 and collect alignment features")
    parser.add_argument("--split",choices=("dev","test"))
    parser.add_argument("--replays",action="store_true",help="Measure decisions with production clip timestamps")
    args = parser.parse_args()
    if args.action=="prepare":
        prepare(args.folder,args.acoustic)
    else:
        measure(args.folder,args.acoustic,args.split,args.replays)
