"""Offline acoustic comparison features. No words or recordings are retained."""
from math import log
from statistics import mean


def acoustic_features(result):
    phones = result["phonemes"]
    n = len(phones)
    probs = [p["confidence"] for p in phones]
    span = max(20, phones[-1]["end_ms"] - phones[0]["start_ms"])
    weak = [p["score"] < 50 for p in phones]
    consecutive = sum(x and y for x, y in zip(weak, weak[1:]))
    # Cheap unconstrained vs forced alignment comparison. Preserve the phone tokens.
    targets = [p["phoneme"] for p in phones]
    observed = result["observed_ipa"].split()
    if len(observed) >= 80:
        raise ValueError("Truncated greedy sequence")
    costs = list(range(len(observed)+1))
    for i, target in enumerate(targets, 1):
        prev, costs = costs, [i]
        for j, actual in enumerate(observed, 1):
            costs.append(min(1+costs[-1], 1+prev[j], prev[j-1]+int(actual != target)))
    values = dict(confidence=mean(probs), loss=mean(-log(max(.0005,p)) for p in probs),
                  uncertain=mean(p < .01 for p in probs),
                  margin=mean(p["gop_margin"] for p in phones),
                  rival=mean(p["competitor_prob"] or 0 for p in phones),
                  consecutive=consecutive/n, pace=1000*n/span,
                  distance=costs[-1]/n, length=len(observed)/n)
    return {key:round(value,6) for key,value in values.items()}
