import test from "node:test";
import assert from "node:assert/strict";
import { recentStudy, resultLink, schoolUpdates, hasFeedback, reconcileHomework } from "../apps/web/lib/student-school.ts";
import { nextClass } from "../apps/web/lib/student-plan.ts";
import { dayKey } from "../apps/web/lib/student-study.ts";

const now = new Date(2026, 11, 26, 17, 50);
const room = { class_id: "one", class_title: "A2", class_status:"active", link_status:"active",
  schedule_days:["sat"], schedule_time_start:"18:00", schedule_time_end:"19:30" };
const score = {assignment_id:"homework", title:"Grammar", attempt_id:"submitted", status:"graded", percentage:85};

test("a desktop edit preserves a corrected phone answer during homework review", () => {
  const draft = {base: {verb: "go"}, edits: {synonym: "gigantic"}};
  const merged = reconcileHomework(draft, {verb: "went"});
  assert.deepEqual(merged.conflicts, []);
  assert.deepEqual({...merged.base, ...merged.edits}, {verb: "went", synonym: "gigantic"});
  assert.deepEqual(draft.base, {verb: "go"});
});

test("only divergent homework edits require a choice after reconnecting", () => {
  const draft = {base: {verb: "go"}, edits: {verb: "gone", synonym: "gigantic", note: ""}};
  const merged = reconcileHomework(draft, {verb: "went", synonym: "gigantic"});
  assert.deepEqual(merged.conflicts, ["verb"]);
  assert.deepEqual(merged.edits, {verb: "gone", note: ""});
  assert.equal(draft.edits.synonym, "gigantic");
});

test("a graded item opens the result, while an active or missing attempt opens the gate", () => {
  assert.equal(resultLink(score), "/assignments/homework/results/submitted");
  assert.equal(resultLink({...score, attempt_id:null}), "/assignments/homework");
  assert.equal(resultLink({...score, status:"in_progress"}), "/assignments/homework");
  assert.equal(hasFeedback(score), false);
  assert.equal(hasFeedback({...score,feedback_status:"revision_requested"}), true);
});

test("cancelled meetings cannot open the next week's classroom early", () => {
  const cancelled_sessions = [{start:new Date(2026,11,26,18).toISOString(), end:new Date(2026,11,26,19,30).toISOString()}];
  const cancelled = {...room,cancelled_sessions};
  assert.equal(nextClass([room],now).canEnter,true);
  assert.equal(nextClass([cancelled],now).canEnter,false);
  assert.equal(nextClass([cancelled],now).start.getDate(),2);
  assert.match(schoolUpdates([cancelled], [], null, now)[0].id, /^cancel:/);
  assert.deepEqual(schoolUpdates([{...cancelled,is_past:true}],[],null,now),[]);
});

test("notification links respect submissions and distinguish a new teacher response", () => {
  const work = {id:"due",title:"A2",is_open:true,max_attempts:2,attempts_used:1,due_date:new Date(+now+60000).toISOString()};
  const grades = {classes:[{class_title:"A2",assignments:[{...score,teacher_feedback_snippet:"Good",feedback_status:"returned"}]}]};
  const updates = schoolUpdates([], [work,{...work,latest_result_id:"done"}], grades, now);
  assert.equal(updates.length,2);
  assert.equal(updates[0].href,"/assignments/due");
  assert.equal(updates[1].href, resultLink(score));
  assert.equal(updates[1].label,"بازخورد تازه");
  grades.classes[0].assignments[0].acknowledged=true;
  assert.equal(schoolUpdates([],[],grades,now)[0].label,"نمرهٔ تکلیف");
});

test("seven-day comparisons count active days, not tasks or inferred practice", () => {
  const previous = new Date(now);
  previous.setDate(now.getDate()-7);
  const stats = recentStudy({[dayKey(now)]:["words","lesson"],[dayKey(previous)]:["practice"]},now);
  assert.equal(stats.week.length,7);
  assert.equal(stats.week[6].count,2);
  assert.equal(stats.current,1);
  assert.equal(stats.previous,1);
  assert.equal(recentStudy({},now).current,0);
});
