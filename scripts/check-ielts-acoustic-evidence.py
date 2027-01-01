"""Speaker-disjoint adult read speech evaluation. Tune only on the development file."""
from argparse import ArgumentParser
from collections import Counter
from pathlib import Path
import json
import sys
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/"apps/api"))
from ielts.calibration import pronunciation_accuracy


def read(path, split):
    data = [json.loads(line) for line in path.read_text(encoding="utf-8-sig").splitlines()]
    previous = [json.loads(line) for line in (HERE/"ielts-phoneme-scores.jsonl").read_text().splitlines()]
    expected = [r for r in previous if r["split"] == split]
    ids = {r["id"] for r in data}
    assert len(ids) == len(data) == len(expected)
    assert Counter(r["id"][:5] for r in data) == Counter(r["id"][:5] for r in expected)
    assert all(r["split"] == split and 0 <= r["reference"] <= 100 for r in data)
    if split == "dev":
        assert ids == {r["id"] for r in expected}
    else:
        assert ids.isdisjoint(r["id"] for r in previous)
    return data


def grouped(rows):
    return np.unique([r["id"][:5] for r in rows], return_inverse=True)[1]


def samples(group):
    # Use the same resampled speakers for each paired difference.
    n = int(group.max())+1
    return np.random.default_rng(762).multinomial(n, np.ones(n)/n, size=5000)


def interval(delta):
    return np.round(np.percentile(delta, [2.5,97.5]),3).tolist()


def signal(rows):
    # Higher values always indicate stronger evidence for agreement with the reference.
    return np.array([[f["confidence"], -f["loss"], -f["distance"], -f["consecutive"],
                      -f["uncertain"], -f["rival"], f["margin"]] for f in (r["features"] for r in rows)])


def baseline(rows):
    return np.array([pronunciation_accuracy(sum(r["phones"])/len(r["phones"])) for r in rows])


def fit(x, residual):
    # Non-negative ridge correction. Use one fixed regularizer and no accent,
    # speed, transcript length, speaker identity or human labels at prediction time.
    scale = np.maximum(x.std(axis=0), 1e-6)
    z = (x-x.mean(axis=0))/scale
    coef = np.zeros(x.shape[1])
    for _ in range(200):
        gradient = z.T@(z@coef-residual)/len(z) + .5*coef
        coef = np.maximum(0.,coef-gradient/10)
    coef /= scale
    offset = residual.mean() - x.mean(axis=0)@coef
    return coef.round(5), round(float(offset),5)


def predict(x, base, model):
    coef, offset = model
    return np.clip(base+np.clip(x@coef+offset,-8,8),0,100).round(1)


def sentence(rows, model=None):
    y = np.array([r["reference"] for r in rows])
    x, base, group = signal(rows), baseline(rows), grouped(rows)
    if model is None:
        new = np.empty_like(base)
        for speaker in np.unique(group):
            test = group==speaker
            fitted = fit(x[~test], (y-base)[~test])
            new[test] = predict(x[test],base[test],fitted)
        model = fit(x,y-base)
        print("Development model", model[0].tolist(),model[1])
    else:
        new = predict(x,base,model)
    weaker = y < 60
    print("Sentences",len(rows),"speakers",len(set(group)),"below 60",weaker.sum(),
          "from",len(set(group[weaker])),"speakers")
    metrics = []
    for label, err in (("Baseline",base-y), ("Candidate",new-y)):
        print(label,"MAE %.3f bias %+.3f within ten %d low MAE %.3f low bias %+.3f" %
              (abs(err).mean(),err.mean(),(abs(err)<=10).sum(),abs(err[weaker]).mean(),err[weaker].mean()))
        metrics.append((abs(err).mean(),abs(err.mean()),(abs(err)<=10).sum(),
                        abs(err[weaker]).mean(),abs(err[weaker].mean())))
    shift = abs(new-y)-abs(base-y)
    weights = samples(group)
    bounds = interval(weights@np.bincount(group,weights=shift)/len(rows))
    print("Paired MAE change",bounds)
    a,b = metrics
    passed = b[0]<a[0] and b[1]<=a[1] and b[2]>=a[2] and b[3]<a[3] and b[4]<a[4]
    return model, passed, bounds


def words(rows):
    items = []
    for i,r in enumerate(rows):
        start = 0
        for j,(n,reference) in enumerate(r["words"]):
            seq = r["phones"][start:start+n]
            start += n
            assert len(seq)==n and 0 <= reference <= 10
            # Proxy for the production edge guard. These rows have no timestamps.
            if 0 < j < len(r["words"])-1:
                items.append((i, reference <= 6, min(seq), round(sum(seq)/n)))
        assert not r["words"] or start == len(r["phones"])
    print("Word alignment",sum(bool(r["words"]) for r in rows),"/",len(rows))
    return np.array(items).T


def review(rows, rule=None):
    index, target, worst, avg = words(rows)
    index, target = index.astype(int), target.astype(bool)
    def flags(minimum, average):
        selected = (worst < minimum) & (avg <= average)
        # At most five suggestions, with the lowest means first.
        for i in np.flatnonzero(np.bincount(index[selected])>5):
            active = np.flatnonzero(selected & (index==i))
            selected[active[np.argsort(avg[active],kind="stable")[5:]]] = False
        return selected
    old = flags(65,100)
    if rule is None:
        choices = []
        for m in range(10,66,5):
            for a in range(50,101,5):
                keep = flags(m,a)
                true = (keep & target).sum()
                if true >= .85*(old & target).sum():
                    choices.append((true/keep.sum(),true,m,a))
        rule = max(choices)[2:]
    new = flags(*rule)
    print("Word rule",rule,"interior words",len(target),"rated 0–6",target.sum())
    return rule, compare_flags(grouped(rows), index, target, old, new)


def compare_flags(group, index, target, old, new):
    for label,mask in (("Baseline",old),("Candidate",new)):
        print(label,"flagged",mask.sum(),"hits",(mask&target).sum(),"other",(mask&~target).sum(),
              "precision %.3f recall %.3f" % (target[mask].mean(),mask[target].mean()))
    weights = samples(group)
    def precision(mask):
        def counts(hit):
            return weights@np.bincount(group[index[hit]],minlength=weights.shape[1])
        return counts(mask&target)/np.maximum(1,counts(mask))
    bounds = interval(precision(new)-precision(old))
    print("Paired precision change",bounds)
    return (target&new).sum() >= .85*(target&old).sum() and bounds[0]>0


def replay_results(path, held):
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8-sig").splitlines()]
    assert [r["id"] for r in rows] == [r["id"] for r in held]
    items = []
    for i,r in enumerate(rows):
        assert len(r["replays"]) <= len(held[i]["words"])
        for rating,old,primary,extra in r["replays"]:
            assert 0 <= rating <= 10 and all(v in (0,1) for v in (old,primary,extra))
            assert not (primary and extra) and (not old or primary or extra)
            items.append((i,rating<=6,old,primary,extra))
    index,y,old,primary,extra = np.asarray(items,dtype=int).T
    print("With production timestamps",len(index),"eligible, rated 0–6",y.sum(),
          "optional",extra.sum(),"optional hits",(extra&y).sum())
    return compare_flags(grouped(rows),index,y.astype(bool),old.astype(bool),primary.astype(bool))


if __name__=="__main__":
    if not __debug__:
        sys.exit("Assertions must be enabled")
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("development",type=Path)
    parser.add_argument("--test",type=Path)
    parser.add_argument("--replays",type=Path)
    args = parser.parse_args()
    if args.replays and not args.test:
        parser.error("--replays requires --test")
    training = read(args.development,"dev")
    model, development_ok, _ = sentence(training)
    rule, _ = review(training)
    if args.test:
        held = read(args.test,"test")
        assert {r["id"][:5] for r in held}.isdisjoint(r["id"][:5] for r in training)
        _, held_ok, bounds = sentence(held,model)
        _, suggestions_ok = review(held,rule)
        print("Sentence correction passes",bool(development_ok and held_ok and bounds[1] < 0))
        print("Word selection passes",bool(suggestions_ok))
        if args.replays:
            print("Timestamped selection passes",bool(replay_results(args.replays,held)))
