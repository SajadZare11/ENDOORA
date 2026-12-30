"""Replay compact, curriculum-indexed input. Never store transcripts or student drafts."""
from math import floor
from time import time

from django.core import signing
from rest_framework import serializers


def check(ok, code="invalid_result"):
    if not ok:
        raise serializers.ValidationError({"code": code})


def rounded(value):
    return floor(value + 0.5)


def identity(user, event):
    return [str(user.pk), str(event["id"]), event["skill"], event["cefr"], event["stage"]]


def ticket(user, event):
    return signing.dumps([identity(user, event), time()], salt="skills.start.v1")


def replay(user, event, rule):
    steps = event["steps"]
    try:
        minimum = VALIDATORS[event["skill"]](event, rule, steps)
    except (IndexError, ValueError, TypeError, KeyError):
        check(False)
    token = event.get("ticket")
    if not token:
        return False  # A fully offline start can still restore personal progress.
    try:
        scope, start = signing.loads(token, salt="skills.start.v1")
    except signing.BadSignature:
        check(False, "invalid_ticket")
    check(scope == identity(user, event), "wrong_attempt")
    elapsed = time() - start
    check(elapsed >= minimum, "too_fast")
    return elapsed <= 7 * 86400


def reading(e, rule, steps):
    node = rule["questions"]
    route = ""
    mistakes = 0
    for option, branch in steps:
        check(node and 0 <= option < node[0])
        if option != node[1]:
            check(branch == -1)
            mistakes += 1
        else:
            check(branch in (0, 1))
            route += "AB"[branch]
            node = node[2 + branch]
    check(not node and e["ending"] == "ending-" + route and e["hearts"] == 5 - mistakes)
    check(e["seconds"] >= mistakes)
    return 0.25 + mistakes


def listening(e, rule, steps):
    remaining, words, gaps, deduction = rule["wire"]
    solved, used = set(), set()
    health = 100
    done = False
    for kind, item, answer in steps:
        check(not done and (kind, item, answer) not in used)
        used.add((kind, item, answer))
        if remaining:
            check(kind == 0 and 0 <= item < len(words) and answer == 0)
            remaining -= words[item]
            if not words[item]:
                health -= 15
        elif len(solved) < len(gaps):
            check(kind == 1 and 0 <= item < len(gaps) and item not in solved)
            count, key = gaps[item]
            check(0 <= answer < count)
            if answer == key:
                solved.add(item)
            else:
                health -= 18
        else:
            check(kind == 2 and item == 0 and 0 <= answer < deduction[0])
            done = answer == deduction[1]
            if not done:
                health -= 25
    check(done and health == e["accuracy"])
    return 0.2


def grammar(e, rule, steps):
    node = streak = best = points = correct = 0
    circuit = steps[0][0]
    check(0 <= circuit < len(rule["circuits"]))
    nodes = rule["circuits"][circuit]
    for index, option in steps:
        check(circuit == index and 0 <= option < len(nodes[node]))
        edge = nodes[node][option]
        if edge == -1:
            streak = 0
            continue
        node, boost = edge
        check(node >= 0)
        correct += 1
        streak += 1
        best = max(best, streak)
        multiplier = 2.5 if streak >= 8 else 2 if streak >= 5 else 1.5 if streak >= 3 else 1
        points += rounded(340 * boost if boost else 140 * multiplier)
    check(not nodes[node] and best == e["streak"] and points + 500 == e["score"])
    check(rounded(100 * correct / len(steps)) == e["accuracy"])
    # The countdown is paused for the briefing, but runs through wrong-answer freezes.
    errors = len(steps) - correct
    check(2 * errors <= e["seconds"] <= {"A": 50, "B": 60, "C": 85}[e["cefr"][0]])
    return (correct - 1) * 0.65 + errors * 1.8


def speaking(e, rule, steps):
    choices = e.get("decisions", {})
    route = "/".join(choices[str(i)] for i in range(1, e["stage"] + 1) if str(i) in choices)
    tasks = rule["replies"][route]
    scores, mistake, points = [], False, 1000
    for mode, value in steps:
        count, options = tasks[len(scores)]
        if mode == 0:  # fallback choice in original order
            check(0 <= value < options)
            accepted, accuracy = value == 0, 50
        else:
            check(mode in (1, 2) and 0 <= value <= count)
            accepted = mode == 1
            check(not accepted or value * 2 >= count)
            accuracy = rounded(value / count * 100)
            if mistake:
                accuracy = min(68, rounded(accuracy * 0.7))
            elif value < count:
                accuracy = min(84, rounded(value / count * 88))
        if accepted:
            points += 150
            scores.append(max(30, accuracy))
            mistake = False
        else:
            mistake = True
            points = max(300, points - 150)
    check(len(scores) == len(tasks) and e["score"] == points)
    check(e["accuracy"] == rounded(sum(scores) / len(scores)))
    return 0.2


def writing(e, rule, steps):
    sequence, connector, upgrade, blanks, min_words, min_sentences, terms = rule["pen"]
    chips, warmup, metrics = steps
    chosen, replacement, blank, first, left = warmup
    check(chips == sequence and chosen == connector[1] and first in (0, 1))
    check(replacement == (upgrade[1] if upgrade else -1) and 0 <= blank < blanks)
    words, sentences, used, errors, relevance, coherence, previous = metrics
    check(words >= min_words and min_sentences <= sentences <= words // 2 and errors >= 0)
    check(relevance >= {"A1": 45, "A2": 48, "B1": 50, "B2": 52, "C1": 54, "C2": 56}[e["cefr"]])
    check(coherence >= 40)
    check(min(terms, 1 if e["cefr"] == "A1" else 2) <= used <= terms)
    check(all(0 <= v <= 100 for v in (relevance, coherence, previous)))
    score = rounded(max(0, 25 - errors * (5 if e["cefr"] == "A1" else 4))
                    + 10 * min(1, used / max(1, min(4, terms))) + 10 + 0.3 * relevance + 0.25 * coherence)
    check(score == e["accuracy"] and 0 <= left <= rule["writingTime"])
    check(e["score"] == rule["warmup"] + first * 25 + left * 3 + score * 5)
    check(e.get("improvement", 0) == (min(50, max(0, score - previous) * 2) if previous else 0))
    return 0.3


def street(e, rule, steps):
    turns, bonus, vault = rule["street"]
    points = correct = chain = streak = 0
    check(10 <= len(steps) <= len(turns) + 1)
    for i, step in enumerate(steps[:len(turns)]):
        speed, novelty, voice, *selected = step
        count, key = turns[i]
        check(speed in (8, 10, 15) and novelty in (2, 15, 25) and voice in (0, 1))
        check(len(selected) == len(set(selected)) and all(0 <= j < count for j in selected))
        if isinstance(key, list):
            check(not voice)
            hit = sorted(selected) == key
        else:
            check(len(selected) <= 1)
            hit = selected == [key]
        if not hit:
            streak = 0
            if not selected:
                points = max(0, points - 50)
            continue
        streak += 1
        correct += 1
        boss = i >= len(turns) - 4
        chain += int(boss)
        combo = 8 if streak >= 8 else 4 if streak >= 6 else 2 if streak >= 3 else 1
        points += (2 if boss else 1) * combo * speed * novelty * (3 if voice else 1)
        points += 75 if speed == 15 else 0
    if chain == 4:
        points += bonus
    if len(steps) > len(turns):
        option, = steps[-1]
        check(0 <= option < vault[0])
        points = rounded(points * (1.5 if option == vault[1] else 0.7))
    check(e["correct"] == correct and e["score"] == points)
    return correct * 0.5


def vocabulary(e, rule, steps):
    level = e["cefr"]
    if level == "A1":
        return street(e, rule, steps)
    check(len(steps) == e["attempts"])
    correct = combo = points = 0
    if level in ("C1", "C2"):
        for option, in steps:
            check(correct < 4 and correct <= option < 6)
            correct += int(option == correct)
        check(correct == 4 and e["seconds"] >= 1 + (len(steps) - 4) * 3)
        return 1.3
    pairs = rule["pairs"]
    previous = None
    for left, right in steps:
        check(0 <= left < len(pairs) and 0 <= right < len(pairs) and previous not in (left, right))
        if left != right:
            combo = 0
            continue
        previous = left
        correct += 1
        combo += 1
        points += (120 + combo * 35) * (2 if combo >= 5 else 1) * (2 if pairs[left] == 1 else 1)
        points += 150 if pairs[left] == 2 else 0
    check(e["correct"] == correct and e["score"] == points)
    return (correct - 1) * 0.2


VALIDATORS = dict(grammar=grammar, listening=listening, speaking=speaking, reading=reading,
                  writing=writing, vocabulary=vocabulary)
