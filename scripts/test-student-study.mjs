import assert from "node:assert/strict";
import test from "node:test";
import { getInitialProgress } from "../apps/web/lib/learning-path-storage.ts";
import { pathSummary } from "../apps/web/lib/student-learning.ts";
import { planRound, sessionMinutes, dayKey, mergePath, pathStages, practiceQueue, restorePath, studyWeek, recentActivities, stageSources } from "../apps/web/lib/student-study.ts";

test("only explicit lesson completions count as practice alongside placement credit", () => {
  for (const [level, count] of [["A2", 15], ["B1", 30], ["C2", 60]]) {
    const stages = pathStages(mergePath(getInitialProgress(), {}, level));
    const study = { stages, days: {}, placement_credit: level };
    assert.equal(stageSources(study).credited.size, count);
    assert.equal(stageSources(study).practiced, 0);
    assert.deepEqual(recentActivities(study, []), []);
    const beforePlacement = stageSources({ ...study, lessons: { "u1-n1": 100 } });
    assert.equal(beforePlacement.practiced, 1);
    assert.equal(beforePlacement.credited.size, count - 1);
  }
});

test("the feed includes a lesson once, orders it with account events and preserves legacy days", () => {
  const time = new Date(2026, 11, 28, 12).getTime();
  const study = { stages: { "u1-n1": 2, "u1-n2": 1 }, lessons: { "u1-n1": time },
    days: { "2026-12-28": ["lesson"], "2026-12-27": ["lesson", "words"] } };
  const feed = recentActivities(study, [{id: "placement", created_at: new Date(time - 100).toISOString()}]);
  assert.deepEqual(feed.map(e => e.id), ["stage-u1-n1", "placement", "lesson-2026-12-27"]);
  assert.equal(stageSources(study).other, 1);
});

test("weekly plan links to real rounds and preserves their estimated duration", () => {
  assert.equal(planRound("reading", 2), null);
  assert.deepEqual(planRound("reading", 10), { size: 10, minutes: 10, href: "/practice?skill=reading&size=10" });
  for (const skill of ["grammar", "reading", "listening", "vocabulary"]) {
    for (let budget = 1; budget <= 30; budget++) {
      const round = planRound(skill, budget);
      if (round) {
        assert.ok(round.minutes <= budget);
        assert.equal(round.minutes, sessionMinutes(skill, round.size));
      }
    }
  }
});

test("incomplete or obsolete local stages cannot block account restore", () => {
  const legacy = restorePath({ completedNodeIds: ["retired", "u1-n1", "u1-n1", "u1-n2"], nodeStars: { "u1-n2": 2 } });
  assert.deepEqual(pathStages(legacy), { "u1-n1": 1, "u1-n2": 2 });
  const restored = mergePath(restorePath(null), pathStages(legacy));
  assert.equal(pathSummary(restored).next.node.id, "u1-n3");
});

test("a second device restores the same next lesson and unlocks the next unit", () => {
  const stages = { "u1-n1": 3, "u1-n2": 1, "u1-n3": 2, "u1-n4": 3, "u1-n5": 3 };
  const progress = mergePath(getInitialProgress(), stages);
  assert.equal(pathSummary(progress).next.node.id, "u2-n1");
  assert.deepEqual(pathStages(progress), stages);
  const again = mergePath(progress, { ...stages, "u1-n1": 1 });
  assert.equal(again.totalXp, progress.totalXp);
  assert.equal(again.nodeStars["u1-n1"], 3);
});

test("server placement and later offline practice both survive a merge", () => {
  const state = mergePath(getInitialProgress(), { "u7-n1": 2 }, "B1");
  assert.equal(pathSummary(state).passed, 31);
  assert.equal(pathSummary(state).next.node.id, "u7-n2");
  assert.equal(pathSummary(mergePath(state, {}, "A1")).passed, 31);
});

test("a finite practice round does not repeat questions in a small bank", () => {
  assert.deepEqual(practiceQueue(3, 5, 2), [2,0,1]);
  assert.deepEqual(practiceQueue(0, 5), []);
  assert.equal(new Set(practiceQueue(42, 15, 41)).size, 15);
});

test("the Persian week runs Saturday through Friday, including year boundaries", () => {
  const week = studyWeek(new Date(2027, 0, 1));
  assert.equal(dayKey(week[0]), "2026-12-26");
  assert.equal(dayKey(week[6]), "2027-01-01");
  assert.equal(week[0].getDay(), 6);
});
