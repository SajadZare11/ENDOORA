import { applyPlacementSync, CURRICULUM_UNITS, type LearnerPathProgress } from "./learning-path-storage.ts";

export type Activity = "lesson" | "practice" | "words" | "homework";
export type Session = {
  skill: string; level: string; size: number; queue: number[]; answers: boolean[]; updated: number;
};
export type Study = {
  owner: string; stages: Record<string, number>; goal: number; goal_updated: number;
  practice: Session | null; days: Record<string, Activity[]>;
  lessons?: Record<string, number>;
  placement_credit?: string | null;
};
export const dayKey = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map(n => String(n).padStart(2, "0")).join("-");

// Older browser copies may contain retired stages or incomplete records.
// Keep valid achievements so a bad local entry cannot block account sync.
export function restorePath(local: LearnerPathProgress | null): LearnerPathProgress {
  const completed = new Set(Array.isArray(local?.completedNodeIds) ? local.completedNodeIds : []);
  const unlocked = new Set(Array.isArray(local?.unlockedUnitIds) ? local.unlockedUnitIds : []);
  const completedNodeIds: string[] = [];
  const nodeStars: Record<string, number> = {};
  for (const unit of CURRICULUM_UNITS) {
    for (const node of unit.nodes) {
      if (!completed.has(node.id)) continue;
      completedNodeIds.push(node.id);
      const stars = local?.nodeStars?.[node.id];
      nodeStars[node.id] = stars === 2 || stars === 3 ? stars : 1;
    }
  }
  return {
    completedNodeIds, nodeStars,
    unlockedUnitIds: CURRICULUM_UNITS.filter((unit, i) => i === 0 || unlocked.has(unit.id)).map(unit => unit.id),
    totalXp: typeof local?.totalXp === "number" ? local.totalXp : 0,
    currentStreak: typeof local?.currentStreak === "number" ? local.currentStreak : 0,
    lastActiveDate: typeof local?.lastActiveDate === "string" ? local.lastActiveDate : new Date().toISOString(),
  };
}

export function mergePath(local: LearnerPathProgress, stages: Study["stages"], placement?: string) {
  const base = placement ? applyPlacementSync(local, placement === "C2" ? "C1" : placement) : local;
  const done = new Set(base.completedNodeIds);
  const unlocked = new Set(base.unlockedUnitIds);
  const nodeStars = { ...base.nodeStars };
  let totalXp = base.totalXp;
  for (const [index, unit] of CURRICULUM_UNITS.entries()) {
    if (index === 0 || CURRICULUM_UNITS[index - 1].nodes.every(node => done.has(node.id))) unlocked.add(unit.id);
    for (const node of unit.nodes) {
      const stars = stages[node.id];
      if (!stars) continue;
      if (!done.has(node.id)) totalXp += node.xpReward;
      done.add(node.id);
      nodeStars[node.id] = Math.max(stars, nodeStars[node.id] || 0);
    }
  }
  return { ...base, nodeStars, totalXp, completedNodeIds: [...done], unlockedUnitIds: [...unlocked] };
}

export function pathStages(progress: LearnerPathProgress) {
  return Object.fromEntries(progress.completedNodeIds.map(id => [id, progress.nodeStars[id] || 1]));
}

export function stageSources(study: Study) {
  const placement = new Set(mergePath(restorePath(null), {}, study.placement_credit ?? undefined).completedNodeIds);
  const credited = new Set<string>();
  let practiced = 0;
  let other = 0;
  for (const id of Object.keys(study.stages)) {
    if (study.lessons?.[id]) practiced++;
    else if (placement.has(id)) credited.add(id);
    else other++;
  }
  return { credited, practiced, other };
}

type FeedEntry = { id: string; title_fa: string; title_en?: string; created_at: string; time_ago_fa?: string };
type SkillFeedEntry = { id: string; skill: string; cefr: string; stage: number; created_at: string };

const SKILL_FEED_LABELS: Record<string, string> = {
  grammar: "گرامر",
  vocabulary: "واژگان",
  listening: "شنیداری",
  reading: "خواندن",
  writing: "نگارش",
  speaking: "گفتاری",
};

export function recentActivities(study: Study, account: FeedEntry[], skillEvents: SkillFeedEntry[] = []) {
  const events = [...account];
  const knownDays = new Set<string>();
  for (const unit of CURRICULUM_UNITS) {
    for (const node of unit.nodes) {
      const time = study.lessons?.[node.id];
      if (!time || !study.stages[node.id] || !Number.isFinite(time) || time > 9999999999999) continue;
      const when = new Date(time);
      knownDays.add(dayKey(when));
      events.push({ id: "stage-" + node.id, title_fa: "تکمیل مرحله · " + node.titleFa, created_at: when.toISOString() });
    }
  }
  for (const item of skillEvents) {
    const when = new Date(item.created_at);
    if (!Number.isFinite(when.getTime())) continue;
    const label = SKILL_FEED_LABELS[item.skill] ?? item.skill;
    const stageFa = item.stage.toLocaleString("fa-IR");
    events.push({
      id: item.id,
      title_fa: `بازی مهارت ${label} · سطح ${item.cefr} · مرحله ${stageFa}`,
      created_at: when.toISOString(),
    });
  }
  // Older checkpoints kept the activity day but no stage or time.
  for (const [day, tasks] of Object.entries(study.days)) {
    if (!tasks.includes("lesson") || knownDays.has(day)) continue;
    const when = new Date(day + "T00:00:00");
    if (!Number.isFinite(when.getTime())) continue;
    events.push({ id: "lesson-" + day, title_fa: "تمرین در مسیر یادگیری", created_at: when.toISOString() });
  }
  return events.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 10);
}

export function practiceQueue(length: number, size: number, offset = 0) {
  return Array.from({ length: Math.min(size, length) }, (_, i) => (offset + i) % length);
}

export function sessionMinutes(skill: string, count: number) {
  return Math.ceil(count * (skill === "reading" || skill === "listening" ? 1 : 0.7));
}

export function planRound(skill: string, budget: number) {
  const size = [15, 10, 5].find(n => sessionMinutes(skill, n) <= budget);
  return size ? { size, minutes: sessionMinutes(skill, size), href: "/practice?skill=" + skill + "&size=" + size } : null;
}

export function studyWeek(now: Date) {
  const start = new Date(now);
  start.setHours(12, 0, 0, 0);
  start.setDate(now.getDate() - (now.getDay() + 1) % 7);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return day;
  });
}
