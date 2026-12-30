import assert from "node:assert/strict";
import test from "node:test";

import { digits, pathSummary } from "../apps/web/lib/student-learning.ts";
import {
  applyPlacementSync,
  CURRICULUM_UNITS,
  getInitialProgress,
} from "../apps/web/lib/learning-path-storage.ts";

test("the first Persian recommendation advances after a lesson", () => {
  const progress = getInitialProgress();
  const first = pathSummary(progress);
  assert.equal(first.passed, 0);
  assert.equal(first.total, 75);
  assert.equal(first.next.node.id, CURRICULUM_UNITS[0].nodes[0].id);
  progress.completedNodeIds.push(first.next.node.id);
  const resumed = pathSummary(progress);
  assert.equal(digits(resumed.passed), "۱");
  assert.equal(resumed.next.node.id, CURRICULUM_UNITS[0].nodes[1].id);
});

test("placement skips earlier levels for the dashboard and path", () => {
  const summary = pathSummary(applyPlacementSync(getInitialProgress(), "B1"));
  assert.equal(summary.passed, 30);
  assert.equal(summary.tier, "B1");
  assert.equal(summary.next.unit.tier, "B1");
});

test("a finished path no longer recommends a lesson", () => {
  const progress = getInitialProgress();
  progress.completedNodeIds = CURRICULUM_UNITS.flatMap(unit => unit.nodes.map(node => node.id));
  const summary = pathSummary(progress);
  assert.equal(summary.passed, summary.total);
  assert.equal(summary.next, undefined);
  assert.equal(summary.tier, "C1");
});

