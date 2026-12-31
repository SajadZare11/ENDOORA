import type { LearnerGradebookAssignment, LearnerGradebookSummary } from "./teacher-gradebook";
import type { LinkedTeacher } from "./teacher-classes";
import type { LearnerAssignmentItem } from "./teacher-assignments";
import { deadline, needsSubmission, nextClass, persianDateTime } from "./student-plan.ts";
import { dayKey, type Study } from "./student-study.ts";

type Answers = Record<string, unknown>;

// Keep independent edits. A change to the same question needs a learner decision
// unless the account already holds the local answer (e.g. a lost save receipt).
export function reconcileHomework(draft: {base: Answers; edits: Answers}, remote: Answers) {
  const edits = {...draft.edits};
  const conflicts: string[] = [];
  for (const k of Object.keys(edits)) {
    if (edits[k] === remote[k]) delete edits[k];
    else if (draft.base[k] !== remote[k]) conflicts.push(k);
  }
  return {base: remote, edits, conflicts};
}

export function resultLink(a: LearnerGradebookAssignment) {
  const href = "/assignments/" + encodeURIComponent(a.assignment_id);
  return a.attempt_id && a.status !== "in_progress" ? href + "/results/" + encodeURIComponent(a.attempt_id) : href;
}

export function hasFeedback(a: LearnerGradebookAssignment) {
  return Boolean(a.teacher_feedback_snippet?.trim() || a.feedback_status === "revision_requested");
}

export type Update = { id: string; label: string; title: string; href: string; detail: string; priority: number };
export function schoolUpdates(classes: LinkedTeacher[], tasks: LearnerAssignmentItem[],
  grades: LearnerGradebookSummary | null | undefined, now: Date) {
  const items: Update[] = [];
  for (const item of classes) {
    if (item.is_past) continue;
    const href = "/dashboard/classes";
    for (const cancelled of item.cancelled_sessions || []) {
      if (Date.parse(cancelled.end) <= now.getTime()) continue;
      items.push({id:"cancel:"+item.class_id+cancelled.start, label:"جلسه لغو شد", title:item.class_title,
        href, detail:persianDateTime(new Date(cancelled.start), now), priority:0});
    }
    const meeting = nextClass([item], now);
    if (!meeting) continue;
    const {start, canEnter} = meeting;
    const minutes = Math.ceil((start.getTime() - now.getTime()) / 60000);
    items.push({id:"class:"+item.class_id+start.toISOString()+item.schedule_time_end,
      title:item.class_title, href, priority:canEnter ? 0 : minutes < 1440 ? 2 : 5,
      label:canEnter ? "امکان ورود به کلاس" : "جلسهٔ بعدی",
      detail:persianDateTime(start, now)});
  }
  for (const a of tasks.filter(needsSubmission).sort((a,b) => deadline(a)-deadline(b))) {
    const due = deadline(a);
    const soon = due - now.getTime() < 86400000;
    items.push({id:"work:"+a.id+":"+due+":"+soon+":"+a.in_progress_attempt_id,
      title:a.title, href:"/assignments/"+encodeURIComponent(a.id),
      label:a.in_progress_attempt_id ? "تکلیف ناتمام" : due < now.getTime() ? "مهلت گذشته" : soon ? "مهلت نزدیک" : "تکلیف در انتظار انجام",
      detail:Number.isFinite(due) ? persianDateTime(new Date(due), now) : a.class_title, priority:soon || a.in_progress_attempt_id ? 1 : 4});
  }
  for (const c of grades?.classes || []) for (const a of c.assignments) {
    if (!a.attempt_id || a.status === "in_progress") continue;
    const feedback = hasFeedback(a) && !a.acknowledged;
    if (!feedback && a.status !== "graded") continue;
    items.push({id:"result:"+a.attempt_id+":"+a.percentage+":"+a.feedback_status, href:resultLink(a), title:a.title,
      label:feedback ? "بازخورد تازه" : "نمرهٔ تکلیف", detail:c.class_title, priority:feedback ? 2 : 6});
  }
  return items.sort((a,b) => a.priority - b.priority);
}

export function recentStudy(days: Study["days"], now: Date) {
  const rows = Array.from({length:14}, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - 13 + i);
    return {date, count:days[dayKey(date)]?.length || 0};
  });
  const active = (part: typeof rows) => part.filter(day => day.count > 0).length;
  return {week:rows.slice(7), current:active(rows.slice(7)), previous:active(rows.slice(0,7))};
}
