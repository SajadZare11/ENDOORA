import assert from "node:assert/strict";
import test from "node:test";
import {
  needsSubmission, nextAssignment, nextClass, normalizeClassCode, persianDateTime,
} from "../apps/web/lib/student-plan.ts";

const saturday = new Date(2026, 11, 26, 17, 45);
const room = {
  class_status: "active", link_status: "active", schedule_days: ["شنبه"],
  schedule_time_start: "18:00", schedule_time_end: "19:30",
};
const assignment = { is_open: true, attempts_used: 0, max_attempts: 2 };
const dueIn = (minutes) => ({
  ...assignment, due_date: new Date(saturday.getTime() + minutes * 60000).toISOString(),
});

test("use the classroom entry window and roll ended meetings into next week", () => {
  const before = new Date(saturday.getTime() - 60000);
  assert.equal(nextClass([room], before).canEnter, false);
  assert.equal(nextClass([room], saturday).canEnter, true);
  assert.equal(nextClass([room], new Date(2026, 11, 26, 19, 46)).start.getTime(),
    new Date(2027, 0, 2, 18).getTime());
});

test("skip incomplete, archived and unauthorized classes without inventing a time", () => {
  for (const invalid of [{ is_past: true }, { link_status: "terminated" }, { class_status: "archived" },
    { schedule_days: [] }, { schedule_time_start: undefined }, { schedule_time_end: "25:00" }]) {
    assert.equal(nextClass([{ ...room, ...invalid }], saturday), undefined);
  }
  const tomorrow = { ...room, schedule_days: ["sun"] };
  assert.equal(nextClass([tomorrow, room], saturday).item, room);
  assert.match(persianDateTime(nextClass([tomorrow], saturday).start, saturday), /فردا/);
});

test("completed optional retries are not required and the last active attempt can resume", () => {
  assert.equal(needsSubmission({ ...assignment, latest_result_id: "result" }), false);
  assert.equal(needsSubmission({ ...assignment, attempts_used: 2 }), false);
  assert.equal(needsSubmission({ ...assignment, is_open: false }), false);
  assert.equal(needsSubmission({ ...assignment, attempts_used: 2, in_progress_attempt_id: "attempt" }), true);
});

test("choose nearest pending deadline, protecting running timers", () => {
  const soon = dueIn(40);
  const timed = { ...dueIn(60), time_limit_minutes: 5, in_progress_attempt_id: "running" };
  assert.equal(nextAssignment([assignment, dueIn(-5), dueIn(120), soon], saturday), soon);
  assert.equal(nextAssignment([soon, timed], saturday), timed);
  assert.equal(nextAssignment([], saturday), undefined);
});

test("accept Persian and Arabic numerals in the class code", () => {
  assert.equal(normalizeClassCode(" ۰۱۲۳۴۵۶ "), "0123456");
  assert.equal(normalizeClassCode("٩٨٧٦٥٤٣"), "9876543");
  assert.equal(normalizeClassCode(" invite-X "), "invite-X");
});
