"""Compare a monotonic phoneme mapping with the existing raw-mean adjustment.

Freeze the development fit before looking at the new test scores. No sentence,
speaker or reference-dependent branching is allowed in the deployed mapping.
"""
import argparse
import csv
import json
from pathlib import Path
import sys
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/"apps/api"))
from ielts.calibration import pronunciation_accuracy

KNOTS = np.arange(0,101,10,dtype=float)
# The only nonzero mix on the development grid (0 to 1 by tenths) that
# preserved the count within ten points while improving MAE and absolute bias.
MIX = .1


def features(scores):
    # Piecewise linear interpolation of individual alignment scores.
    x = np.asarray(scores,dtype=float)
    assert len(x) and np.all((0<=x)&(x<=100))
    return np.maximum(0,1-np.abs(x[:,None]-KNOTS)/10).mean(axis=0)


def fit(x, y):
    # Minimize robust loss, shrinking adjustments towards the identity.
    # Fixed endpoints and increasing knots preserve weak-to-strong ordering.
    mapping = KNOTS.copy()
    for _ in range(500):
        gradient = x.T @ np.clip(x @ mapping-y,-15,15) + 1.5*(mapping-KNOTS)
        updated = mapping - gradient/(len(x)+2)
        updated = np.clip(updated, KNOTS-12, KNOTS+12)
        updated[0],updated[-1] = 0,100
        updated = np.maximum.accumulate(updated)
        if np.max(np.abs(updated-mapping)) < .0001:
            break
        mapping = updated
    # Huber loss can shift the mean when errors are asymmetric. Learn a
    # separate, bounded centering adjustment using this training fold alone.
    lower,upper = -8.,8.
    for _ in range(24):
        center = (lower+upper)/2
        candidate = mapping.copy()
        candidate[1:-1] = np.clip(candidate[1:-1]+center,0,100)
        if np.mean(x@candidate-y)>0:
            upper = center
        else:
            lower = center
    return candidate.round(2)


def evaluate(rows, fit_only):
    ids = [row["id"] for row in rows]
    assert len(set(ids))==len(ids)
    assert all(row["split"] in ("dev","test") and 0<=row["reference"]<=100 for row in rows)
    groups = np.asarray([key[:5] for key in ids])
    dev = np.asarray([row["split"]=="dev" for row in rows])
    assert dev.sum()==201 and len(set(groups[dev]))==67
    x = np.asarray([features(row["phones"]) for row in rows])
    y = np.asarray([row["reference"] for row in rows])
    baseline = np.asarray([pronunciation_accuracy(float(np.mean(row["phones"]))) for row in rows])
    old = [json.loads(line) for line in (HERE/"ielts-examiner-features.jsonl").read_text().splitlines()]
    old = [row for row in old if row["skill"]=="accuracy"]
    old += list(csv.DictReader((HERE/"ielts-pronunciation-extra.csv").read_text().splitlines()))
    expected = {row["id"]:row for row in old if row["split"]=="dev"}
    assert set(expected)=={row["id"] for row in rows if row["split"]=="dev"}
    for row in rows:
        if row["split"]=="dev":
            source=expected[row["id"]]
            assert int(source["phones"])==len(row["phones"]) and float(source["reference"])==row["reference"]
    previous = {row["id"] for row in old}
    previous.update(json.loads(s)["id"] for s in (HERE/"ielts-independent.jsonl").read_text().splitlines())
    assert not {row["id"] for row in rows if row["split"]=="test"} & previous
    assert set(groups[~dev])==({row["id"][:5] for row in old if row["split"]=="test"} if not fit_only else set())
    predict = np.zeros_like(baseline)
    for speaker in sorted(set(groups[dev])):
        mask = dev & (groups!=speaker)
        check = dev & (groups==speaker)
        mapped = x[check] @ fit(x[mask],y[mask])
        predict[check] = ((1-MIX)*baseline[check] + MIX*mapped).round(1)
    mapping = fit(x[dev],y[dev])
    print("Development mapping",mapping.tolist())
    assert np.all(np.diff(mapping)>=0)
    def report(mask):
        def metrics(p):
            err = p[mask]-y[mask]
            low = p[mask & (y<60)]-y[mask & (y<60)]
            return np.mean(abs(err)), abs(np.mean(err)), np.sum(abs(err)<=10), np.mean(abs(low)), np.mean(low)
        a,b = metrics(baseline),metrics(predict)
        for label,stats in [("current",a),("candidate",b)]:
            print(label,mask.sum(),"MAE %.3f |bias| %.3f within10 %d lowMAE %.3f lowBias %+.3f"%stats)
        return b[0]<a[0] and b[1]<=a[1] and b[2]>=a[2] and b[3]<a[3] and abs(b[4])<abs(a[4])
    cv = report(dev)
    if fit_only:
        return
    assert (~dev).sum()==183 and len(set(groups[~dev]))==61
    assert not set(groups[dev])&set(groups[~dev])
    assert all((groups==g).sum()==3 for g in set(groups))
    predict[~dev]=((1-MIX)*baseline[~dev] + MIX*(x[~dev]@mapping)).round(1)
    fresh = report(~dev)
    # Resample speakers as clusters so a single voice cannot count three times.
    errors = abs(predict-y)-abs(baseline-y)
    means = [errors[groups==speaker].mean() for speaker in sorted(set(groups[~dev]))]
    boot = np.random.default_rng(762).choice(means,(10000,len(means))).mean(axis=1)
    low,high = np.quantile(boot,[.025,.975])
    print(f"Paired change in MAE, 95% speaker interval [{low:+.3f},{high:+.3f}]")
    print("Lower-rated sentences",int(np.sum((~dev)&(y<60))))
    assert ((~dev)&(y<60)).sum()==24 and len(set(groups[(~dev)&(y<60)]))==12
    for low_score,high_score,count,within in [(0,70,56,22),(70,80,65,33),(80,101,62,50)]:
        mask = (~dev)&(baseline>=low_score)&(baseline<high_score)
        matching = int((abs(baseline[mask]-y[mask])<=10).sum())
        assert (int(mask.sum()),matching)==(count,within), "Recheck the published SoundEvidence figures"
        print(f"Estimated score [{low_score},{high_score}) within ten {matching}/{count}")
    print("Review for adoption" if cv and fresh and high<0 else "Retain current mapping")


if __name__=="__main__":
    if not __debug__:
        sys.exit("Assertions must be enabled")
    parser = argparse.ArgumentParser()
    parser.add_argument("path",type=Path)
    parser.add_argument("--fit-only",action="store_true")
    args = parser.parse_args()
    rows = [json.loads(line) for line in args.path.read_text(encoding="utf-8-sig").splitlines()
            if line.startswith('{"id"') and (not args.fit_only or '"dev"' in line)]
    evaluate(rows,args.fit_only)
