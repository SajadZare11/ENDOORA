import { checkClassroomAccess, getTodayPersianDay, normalizeDayName } from "./classroom-schedule.ts";
import type { LinkedTeacher } from "./teacher-classes";
import type { LearnerAssignmentItem } from "./teacher-assignments";

export function needsSubmission(item: LearnerAssignmentItem) {
  return Boolean(item.in_progress_attempt_id) ||
    (item.is_open && !item.latest_result_id && item.attempts_used < item.max_attempts);
}

export function deadline(item: LearnerAssignmentItem) {
  const ms = item.due_date ? Date.parse(item.due_date) : NaN;
  return Number.isFinite(ms) ? ms : Infinity;
}

export function nextAssignment(items: LearnerAssignmentItem[], now: Date) {
  const pending = items.filter(needsSubmission);
  // An optional late submission must not displace a deadline that can still be met.
  const rank = (item: LearnerAssignmentItem) => {
    if (item.in_progress_attempt_id && item.time_limit_minutes) return 0;
    if (deadline(item) < now.getTime()) return 2;
    return Number.isFinite(deadline(item)) ? 1 : 3;
  };
  pending.sort((a, b) => rank(a) - rank(b) ||
    (rank(a) === 2 ? deadline(b) - deadline(a) : deadline(a) - deadline(b)) ||
    Number(Boolean(b.in_progress_attempt_id)) - Number(Boolean(a.in_progress_attempt_id)));
  return pending[0];
}

export function hasSchedule(item: LinkedTeacher) {
  const validTime = /^(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
  return item.schedule_days?.some(normalizeDayName) &&
    validTime.test(item.schedule_time_start ?? "") && validTime.test(item.schedule_time_end ?? "");
}

export function cancelledOn(item: LinkedTeacher, day: Date) {
  const start = new Date(day);
  const [h,m] = (item.schedule_time_start || "").split(":").map(Number);
  start.setHours(h, m, 0, 0);
  return item.cancelled_sessions?.some(session =>
    Date.parse(session.start) <= start.getTime() && start.getTime() < Date.parse(session.end)) ?? false;
}

function nextMeeting(item: LinkedTeacher, now: Date) {
  if (item.is_past || item.class_status !== "active" || item.link_status !== "active" || !hasSchedule(item)) return null;
  const startTime = item.schedule_time_start!;
  const endTime = item.schedule_time_end!;
  const scheduleDays = item.schedule_days!;
  const [hours, minutes] = startTime.split(":").map(Number);
  const days = scheduleDays.map(normalizeDayName);
  const access = checkClassroomAccess({ scheduleDays, startTime, endTime }, now);
  for (let offset = access.statusKey === "today_ended" ? 1 : 0; offset <= 14; offset++) {
    const start = new Date(now);
    start.setDate(start.getDate() + offset);
    start.setHours(hours, minutes, 0, 0);
    if (days.includes(getTodayPersianDay(start)) && !cancelledOn(item, start)) {
      return { item, start, canEnter: offset === 0 && access.canEnter };
    }
  }
  return null;
}

export function nextClass(classes: LinkedTeacher[], now: Date) {
  return classes.map((item) => nextMeeting(item, now))
    .filter((meeting) => meeting !== null)
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0];
}

export function persianDateTime(date: Date, now: Date) {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const day = date.toDateString() === now.toDateString() ? "امروز"
    : date.toDateString() === tomorrow.toDateString() ? "فردا"
    : date.toLocaleDateString("fa-IR", { weekday: "long", day: "numeric", month: "long" });
  return `${day} ساعت ${date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
}

export function normalizeClassCode(value: string) {
  return value.trim().replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15));
}
