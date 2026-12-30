from itertools import product

from django.test import SimpleTestCase
from rest_framework.exceptions import ValidationError

from .skill_games import CAT, RoundInput, evaluate, tier
from .skill_replay import replay, rounded


class CatalogTests(SimpleTestCase):
    def validate(self, skill, steps, points, **kw):
        import uuid
        from datetime import date
        event = dict(skill=skill, steps=steps, score=points, stage=self.stage, cefr=self.cefr,
                     accuracy=100, id=uuid.uuid4())
        event.update(kw)
        form = RoundInput(data=event)
        self.assertTrue(form.is_valid(), (skill, self.cefr, self.stage, form.errors))
        data = {}
        tier(data, skill, self.cefr)["unlockedLevel"] = self.stage
        if "decisions" in event:
            data["decisions"] = {self.cefr: event["decisions"].copy()}
        replay(None, form.validated_data, self.rule)
        stars, xp = evaluate(data, form.validated_data, date(2026, 1, 1))
        self.assertEqual(stars, 3)
        self.assertGreater(xp, 0)
        with self.assertRaises(ValidationError):
            replay(None, {**form.validated_data, "steps": steps[:-1]}, self.rule)

    def stages(self):
        for self.cefr, stages in CAT.items():
            for n, self.rule in stages.items():
                self.stage = int(n)
                yield self.rule

    def test_every_reading_route(self):
        for rule in self.stages():
            if "story" not in rule:
                continue
            for index, choices in enumerate(product((0, 1), repeat=5)):
                node, steps, path = rule["questions"], [], ""
                for branch in choices:
                    steps.append([node[1], branch])
                    path += "AB"[branch]
                    node = node[2 + branch]
                self.validate("reading", steps, rule["rewards"][index]+100,
                              hearts=5, seconds=10, ending="ending-"+path)

    def test_every_grammar_branch(self):
        for rule in self.stages():
            for i, nodes in enumerate(rule["circuits"]):
                def traverse(node, steps, total):
                    if not nodes[node]:
                        self.validate("grammar", steps, total + 500, seconds=10, streak=len(steps))
                        return
                    for j, edge in enumerate(nodes[node]):
                        if edge == -1:
                            continue
                        target, boost = edge
                        seq = steps + [[i, j]]
                        points = rounded(340 * boost) if boost else (140,140,210,210,280,280,280)[len(steps)] if len(steps)<7 else 350
                        traverse(target, seq, total + points)
                traverse(0, [], 0)

    def test_each_recording_and_writing_task(self):
        for rule in self.stages():
            required, words, gaps, question = rule["wire"]
            steps = [[0, i, 0] for i, hit in enumerate(words) if hit][:required]
            steps += [[1, i, key] for i, (_, key) in enumerate(gaps)]
            self.validate("listening", steps + [[2, 0, question[1]]], rule["intercept"]+250)
            chips, conn, upgrade, _, words, sentences, terms = rule["pen"]
            self.validate("writing", [chips, [conn[1], upgrade[1] if upgrade else -1, 0, 1, 10],
                                     [words, sentences, terms, 0, 100, 100, 0]], rule["warmup"]+555)

    def test_every_speaking_route(self):
        for rule in self.stages():
            stages = {n: r["choices"] for n, r in CAT[self.cefr].items() if int(n)<=self.stage and r.get("choices")}
            for path, tasks in rule["replies"].items():
                saved = dict(zip(stages, path.split("/")))
                failed = self.stage == 10 and sum(stages[n][v] for n, v in saved.items()) < 60
                steps = [[1, count] for count, _ in tasks]
                if failed:
                    with self.assertRaises(ValidationError):
                        self.validate("speaking", steps, 1000 + 150*len(tasks), decisions=saved)
                else:
                    self.validate("speaking", steps, 1000 + 150*len(tasks), decisions=saved)

    def test_every_vocabulary_mode(self):
        for rule in self.stages():
            if "street" in rule:
                turns, bonus, _ = rule["street"]
                steps = [[10, 15, 0, *(key if isinstance(key, list) else [key])] for _,key in turns]
                # Nine quick turns plus four double-value boss turns.
                points = 150 * (2+6+8+16+64) + bonus
            elif "pairs" in rule:
                indices = [i for i, power in enumerate(rule["pairs"]) if not power][:6]
                steps = [[i, i] for i in indices]
                points = 155+190+225+260+590+660
            else:
                self.validate("vocabulary", [[i] for i in range(4)], 1984, seconds=12, correct=4, attempts=4)
                continue
            self.validate("vocabulary", steps, points, correct=len(steps), attempts=len(steps))
