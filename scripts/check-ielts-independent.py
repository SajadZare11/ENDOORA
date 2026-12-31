"""Compare frozen scoring with pre-specified alternatives. No fitting on fresh rows."""
from argparse import ArgumentParser
import json
import math
from pathlib import Path
import runpy
from random import Random
from statistics import mean, median, quantiles

HERE = Path(__file__).resolve().parent
load = runpy.run_path(str(HERE/"check-ielts-expanded.py"))["measurements"]
from ielts.calibration import pronunciation_accuracy


def half(x):
    return math.floor(2*x+.5)/2


def fit(rows, skill):
    if skill == "writing":
        # Regularize toward identity on the small sample. Limit movement to half a band.
        x, y = zip(*[(r["raw"], r["reference"]) for r in rows])
        center, target = mean(x), mean(y)
        slope = (sum((a-center)*(b-target) for a,b in zip(x,y))+10)/(sum((a-center)**2 for a in x)+10)
        def predict(value):
            if not 4 <= value <= 8:
                return half(value)
            shift = (target-center)*.5+(slope-1)*(value-center)
            return half(value + min(.5,max(-.5,shift)))
        return predict
    # Median errors by raw score interval, shrunk toward zero, interpolated continuously.
    knots = [(0.,0.), (40.,0.)]
    for low, high in ((40,60),(60,70),(70,80),(80,90),(90,100)):
        batch = [r for r in rows if low <= r["raw"] < high]
        assert len(batch) >= 15
        offset = median(r["reference"]-r["raw"] for r in batch)*len(batch)/(len(batch)+20)
        knots.append(((low+high)/2, min(4.,max(-4.,offset))))
    knots.append((100.,0.))
    def predict(value):
        for (x,a),(y,b) in zip(knots,knots[1:]):
            if x <= value <= y:
                return round(value+a+(b-a)*(value-x)/(y-x),1)
        raise ValueError("Invalid accuracy")
    assert all(predict(i/10) <= predict((i+1)/10) for i in range(1000))
    return predict


def comparison(title, pairs, bound):
    stats = []
    for field in (0,1):
        errors = [p[field]-p[2] for p in pairs]
        stats.append((mean(map(abs,errors)),mean(errors),sum(abs(e)<=bound for e in errors)))
        print(title, len(pairs), ("current","candidate")[field], "MAE %.3f bias %.3f within %d" % stats[-1])
    a,b = stats
    return b[0] < a[0] and abs(b[1]) <= abs(a[1]) and b[2] >= a[2]


def paired_interval(pairs):
    """Resample the same speakers for both models, one fresh recording each."""
    differences = [abs(candidate-ref)-abs(current-ref) for current,candidate,ref in pairs]
    rng = Random(762)
    samples = [sum(rng.choices(differences, k=len(pairs)))/len(pairs) for _ in range(10000)]
    bounds = quantiles(samples, n=40, method="inclusive")
    return mean(differences), bounds[0], bounds[-1]


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--fit-only", action="store_true", help="Skip all fresh measurements")
    args = parser.parse_args()
    writing, base, extra = load()
    speech = base + extra
    known = {r["id"] for r in writing+speech}
    new = [] if args.fit_only else [
        json.loads(s) for s in (HERE/"ielts-independent.jsonl").read_text(encoding="utf-8").splitlines()]
    if new:
        assert len({r["id"] for r in new})==len(new)==65
        for r in new:
            top = {"writing":9, "accuracy":100}[r["skill"]]
            assert 0 <= r["reference"] <= top and 0 <= r["raw"] <= top
            if r["skill"] == "accuracy":
                assert r["phones"] > 0
    assert not known.intersection(r["id"] for r in new)
    for skill,bound in (("writing",.5),("accuracy",10)):
        if skill == "writing":
            train = [dict(raw=r["revised"],reference=r["reference"],group=r["id"].split("-")[0]+r["task"])
                     for r in writing]
            current = half
        else:
            train = [dict(raw=float(r["raw"]),reference=float(r["reference"]),group=r["id"][:5])
                     for r in speech if r["split"]=="dev"]
            current = pronunciation_accuracy
        fresh = [r for r in new if r["skill"]==skill]
        groups = sorted({r["group"] for r in train})
        cv = []
        for g in groups:
            model = fit([r for r in train if r["group"] != g],skill)
            cv.extend((current(r["raw"]),model(r["raw"]),r["reference"]) for r in train if r["group"]==g)
        passed = comparison(skill+" grouped CV",cv,bound)
        if args.fit_only:
            continue
        if skill=="accuracy":
            assert len(fresh)==61
            assert {r["id"][:5] for r in fresh}=={r["id"][:5] for r in base if r["split"]=="test"}
            assert not set(groups).intersection(r["id"][:5] for r in fresh)
        else:
            assert len(fresh)==4 and {r["id"] for r in fresh}=={f"computer-p{i}" for i in range(2,6)}
            assert all(half(r["raw"])==r["predicted"] for r in fresh)
        model = fit(train, skill)
        pairs = [(current(r["raw"]),model(r["raw"]),r["reference"]) for r in fresh]
        independent = comparison(skill+" fresh",pairs,bound)
        adequate = len(fresh)>=30
        print(skill, "eligible for review" if passed and independent and adequate else "retain current scoring")
        if skill=="writing":
            for r,p in zip(fresh,pairs):
                print(r["id"], "current",p[0],"candidate",p[1],"examiner",p[2])
        else:
            print("Accuracy MAE change %+.3f, paired 95%% bootstrap interval [%+.3f, %+.3f]" %
                  paired_interval(pairs))
            for low,high in ((0,60),(60,80),(80,101)):
                group = [v for v in pairs if low <= v[2] < high]
                if group:
                    comparison(f"human {low}-{high-1}",group,bound)


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Assertions must be enabled for calibration checks")
    main()
