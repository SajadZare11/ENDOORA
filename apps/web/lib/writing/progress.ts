import {
  ALL_WRITING_SESSIONS,
  LEVEL_UP_CRITERIA,
  WRITING_RUBRIC_CRITERIA,
  WRITING_STEPS,
  getWritingScoreTier,
  type WritingCefrLevel,
  type WritingRubricKey,
  type WritingStepId,
} from "@/data/writing";

export const WRITING_PROGRESS_STORAGE_KEY = "endoora_writing_program_v1";
export const WRITING_PROGRESS_EVENT = "endoora:writing-progress-updated";

export interface WritingScoreBreakdown {
  taskAchievement: number; // max 15
  organization: number; // max 15
  coherenceCohesion: number; // max 15
  grammar: number; // max 20
  vocabulary: number; // max 20
  styleRegister: number; // max 15
  total: number; // max 100
  evaluatedAt: string;
  noteFa?: string;
}

export interface WritingReflectionEntry {
  recurringMistake: string;
  newStructureOrVocab: string;
  nextTimeImprovement: string;
}

export interface WritingSessionProgress {
  sessionId: string;
  completedSteps: WritingStepId[];
  ideaNotes: string;
  selectedChips: string[];
  outlineFields: Record<string, string>;
  firstDraft: string;
  revisedDraft: string;
  finalDraft: string;
  checkedEditingItems: string[];
  checkedLangPoints: string[];
  reflections: WritingReflectionEntry;
  evaluations: WritingScoreBreakdown[];
  thursdayRewriteCount: number;
  updatedAt: string;
}

export interface WritingProgressStore {
  version: 1;
  sessions: Record<string, WritingSessionProgress>;
  weeklyCompletedDays: string[];
  levelEditingConfirmed: Partial<Record<WritingCefrLevel, boolean>>;
  lastActiveLevel: WritingCefrLevel;
  lastSessionId?: string;
}

export function createEmptyWritingStore(): WritingProgressStore {
  return {
    version: 1,
    sessions: {},
    weeklyCompletedDays: [],
    levelEditingConfirmed: {},
    lastActiveLevel: "A1",
  };
}

export function createEmptyWritingSessionProgress(
  sessionId: string
): WritingSessionProgress {
  return {
    sessionId,
    completedSteps: [],
    ideaNotes: "",
    selectedChips: [],
    outlineFields: {},
    firstDraft: "",
    revisedDraft: "",
    finalDraft: "",
    checkedEditingItems: [],
    checkedLangPoints: [],
    reflections: {
      recurringMistake: "",
      newStructureOrVocab: "",
      nextTimeImprovement: "",
    },
    evaluations: [],
    thursdayRewriteCount: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function loadWritingProgress(): WritingProgressStore {
  if (typeof window === "undefined") {
    return createEmptyWritingStore();
  }
  try {
    const raw = window.localStorage.getItem(WRITING_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyWritingStore();
    const parsed = JSON.parse(raw) as Partial<WritingProgressStore>;
    return {
      version: 1,
      sessions:
        parsed.sessions && typeof parsed.sessions === "object"
          ? parsed.sessions
          : {},
      weeklyCompletedDays: Array.isArray(parsed.weeklyCompletedDays)
        ? parsed.weeklyCompletedDays
        : [],
      levelEditingConfirmed:
        parsed.levelEditingConfirmed &&
        typeof parsed.levelEditingConfirmed === "object"
          ? parsed.levelEditingConfirmed
          : {},
      lastActiveLevel: parsed.lastActiveLevel ?? "A1",
      lastSessionId: parsed.lastSessionId,
    };
  } catch {
    return createEmptyWritingStore();
  }
}

export function saveWritingProgress(store: WritingProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      WRITING_PROGRESS_STORAGE_KEY,
      JSON.stringify(store)
    );
    window.dispatchEvent(
      new CustomEvent(WRITING_PROGRESS_EVENT, { detail: store })
    );
  } catch {
    // Ignore storage quota errors in restricted/private modes
  }
}

export function getWritingSessionProgress(
  store: WritingProgressStore,
  sessionId: string
): WritingSessionProgress {
  const existing = store.sessions[sessionId];
  if (!existing) return createEmptyWritingSessionProgress(sessionId);
  return {
    ...createEmptyWritingSessionProgress(sessionId),
    ...existing,
    reflections: {
      ...createEmptyWritingSessionProgress(sessionId).reflections,
      ...(existing.reflections ?? {}),
    },
  };
}

export function updateWritingSessionProgress(
  sessionId: string,
  updater: (current: WritingSessionProgress) => WritingSessionProgress,
  level?: WritingCefrLevel
): WritingProgressStore {
  const store = loadWritingProgress();
  const current = getWritingSessionProgress(store, sessionId);
  const nextSession: WritingSessionProgress = {
    ...updater(current),
    sessionId,
    updatedAt: new Date().toISOString(),
  };
  const nextStore: WritingProgressStore = {
    ...store,
    sessions: {
      ...store.sessions,
      [sessionId]: nextSession,
    },
    lastSessionId: sessionId,
    lastActiveLevel: level ?? store.lastActiveLevel,
  };
  saveWritingProgress(nextStore);
  return nextStore;
}

export function toggleWritingSessionStep(
  sessionId: string,
  stepId: WritingStepId,
  forceValue?: boolean,
  level?: WritingCefrLevel
): WritingProgressStore {
  return updateWritingSessionProgress(
    sessionId,
    (current) => {
      const exists = current.completedSteps.includes(stepId);
      const shouldComplete = forceValue !== undefined ? forceValue : !exists;
      const completedSteps = shouldComplete
        ? exists
          ? current.completedSteps
          : [...current.completedSteps, stepId]
        : current.completedSteps.filter((s) => s !== stepId);
      return { ...current, completedSteps };
    },
    level
  );
}

export function recordWritingEvaluation(
  sessionId: string,
  scores: Record<WritingRubricKey, number>,
  level?: WritingCefrLevel,
  noteFa?: string
): WritingProgressStore {
  const maxByKey = Object.fromEntries(
    WRITING_RUBRIC_CRITERIA.map((c) => [c.key, c.maxScore])
  ) as Record<WritingRubricKey, number>;

  const clamp = (key: WritingRubricKey) =>
    Math.max(0, Math.min(maxByKey[key], Math.round(scores[key] ?? 0)));

  const taskAchievement = clamp("taskAchievement");
  const organization = clamp("organization");
  const coherenceCohesion = clamp("coherenceCohesion");
  const grammar = clamp("grammar");
  const vocabulary = clamp("vocabulary");
  const styleRegister = clamp("styleRegister");
  const total =
    taskAchievement +
    organization +
    coherenceCohesion +
    grammar +
    vocabulary +
    styleRegister;

  const entry: WritingScoreBreakdown = {
    taskAchievement,
    organization,
    coherenceCohesion,
    grammar,
    vocabulary,
    styleRegister,
    total,
    evaluatedAt: new Date().toISOString(),
    noteFa: noteFa?.trim() || undefined,
  };

  return updateWritingSessionProgress(
    sessionId,
    (current) => {
      const completedSteps = current.completedSteps.includes("final-writing")
        ? current.completedSteps
        : [...current.completedSteps, "final-writing" as WritingStepId];
      return {
        ...current,
        completedSteps,
        evaluations: [entry, ...current.evaluations].slice(0, 20),
      };
    },
    level
  );
}

export function toggleWeeklyDay(dayKey: string): WritingProgressStore {
  const store = loadWritingProgress();
  const exists = store.weeklyCompletedDays.includes(dayKey);
  const weeklyCompletedDays = exists
    ? store.weeklyCompletedDays.filter((d) => d !== dayKey)
    : [...store.weeklyCompletedDays, dayKey];
  const nextStore: WritingProgressStore = { ...store, weeklyCompletedDays };
  saveWritingProgress(nextStore);
  return nextStore;
}

export function resetWeeklyDays(): WritingProgressStore {
  const store = loadWritingProgress();
  const nextStore: WritingProgressStore = { ...store, weeklyCompletedDays: [] };
  saveWritingProgress(nextStore);
  return nextStore;
}

export function toggleLevelEditingConfirmed(
  level: WritingCefrLevel
): WritingProgressStore {
  const store = loadWritingProgress();
  const currentVal = Boolean(store.levelEditingConfirmed[level]);
  const nextStore: WritingProgressStore = {
    ...store,
    levelEditingConfirmed: {
      ...store.levelEditingConfirmed,
      [level]: !currentVal,
    },
  };
  saveWritingProgress(nextStore);
  return nextStore;
}

function countWordsSimple(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

export function getOverallWritingStats(store: WritingProgressStore) {
  const totalSessions = ALL_WRITING_SESSIONS.length;
  const totalSteps = totalSessions * WRITING_STEPS.length;

  let completedSteps = 0;
  let completedSessions = 0;
  let totalWordsWritten = 0;
  const latestScores: number[] = [];

  for (const session of ALL_WRITING_SESSIONS) {
    const prog = store.sessions[session.id];
    if (!prog) continue;
    completedSteps += prog.completedSteps.length;
    if (prog.completedSteps.length >= WRITING_STEPS.length) {
      completedSessions += 1;
    }
    const bestText =
      prog.finalDraft?.trim() ||
      prog.revisedDraft?.trim() ||
      prog.firstDraft?.trim() ||
      "";
    totalWordsWritten += countWordsSimple(bestText);
    if (prog.evaluations && prog.evaluations.length > 0) {
      latestScores.push(prog.evaluations[0].total);
    }
  }

  const averageScore =
    latestScores.length > 0
      ? Math.round(
          latestScores.reduce((acc, s) => acc + s, 0) / latestScores.length
        )
      : null;

  return {
    totalSessions,
    completedSessions,
    totalSteps,
    completedSteps,
    totalWordsWritten,
    evaluatedSessions: latestScores.length,
    averageScore,
    percentSteps:
      totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
}

export function getLevelWritingStats(
  store: WritingProgressStore,
  level: WritingCefrLevel
) {
  const sessions = ALL_WRITING_SESSIONS.filter((s) => s.level === level);
  const totalSessions = sessions.length;
  const totalSteps = totalSessions * WRITING_STEPS.length;

  let completedSteps = 0;
  let completedSessions = 0;
  const latestEvals: WritingScoreBreakdown[] = [];

  for (const session of sessions) {
    const prog = store.sessions[session.id];
    if (!prog) continue;
    completedSteps += prog.completedSteps.length;
    if (prog.completedSteps.length >= WRITING_STEPS.length) {
      completedSessions += 1;
    }
    if (prog.evaluations && prog.evaluations.length > 0) {
      latestEvals.push(prog.evaluations[0]);
    }
  }

  const averageScore =
    latestEvals.length > 0
      ? Math.round(
          latestEvals.reduce((sum, ev) => sum + ev.total, 0) / latestEvals.length
        )
      : null;

  // Compute readiness per Level-Up Criterion
  const maxMap = Object.fromEntries(
    WRITING_RUBRIC_CRITERIA.map((c) => [c.key, c.maxScore])
  ) as Record<WritingRubricKey, number>;

  const criteriaStatus = LEVEL_UP_CRITERIA.map((crit) => {
    if (!crit.rubricKey) {
      const confirmed = Boolean(store.levelEditingConfirmed[level]);
      return {
        ...crit,
        met: confirmed,
        currentLabelFa: confirmed ? "تأییدشده توسط شما" : "در انتظار تأیید خودارزیابی",
        percent: confirmed ? 100 : 0,
      };
    }
    if (latestEvals.length === 0) {
      return {
        ...crit,
        met: false,
        currentLabelFa: "هنوز نمره‌ای ثبت نشده",
        percent: 0,
      };
    }
    const maxVal = maxMap[crit.rubricKey];
    const avgRaw =
      latestEvals.reduce((sum, ev) => sum + ev[crit.rubricKey!], 0) /
      latestEvals.length;
    const pct = Math.round((avgRaw / maxVal) * 100);
    const met = pct >= (crit.minPercent ?? 80);
    return {
      ...crit,
      met,
      currentLabelFa: `میانگین ${pct}٪ (${avgRaw.toFixed(1)} از ${maxVal})`,
      percent: pct,
    };
  });

  const metCount = criteriaStatus.filter((c) => c.met).length;
  const readyForNextLevel =
    completedSessions >= totalSessions &&
    latestEvals.length >= 3 &&
    metCount === criteriaStatus.length;

  return {
    totalSessions,
    completedSessions,
    totalSteps,
    completedSteps,
    evaluatedSessions: latestEvals.length,
    averageScore,
    percent: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
    criteriaStatus,
    metCount,
    totalCriteria: criteriaStatus.length,
    readyForNextLevel,
  };
}

export interface AggregatedReflectionItem {
  sessionId: string;
  level: WritingCefrLevel;
  titleEn: string;
  titleFa: string;
  recurringMistake: string;
  newStructureOrVocab: string;
  nextTimeImprovement: string;
  latestScore: number | null;
  updatedAt: string;
}

export function getAggregatedReflections(
  store: WritingProgressStore
): AggregatedReflectionItem[] {
  const items: AggregatedReflectionItem[] = [];
  for (const session of ALL_WRITING_SESSIONS) {
    const prog = store.sessions[session.id];
    if (!prog?.reflections) continue;
    const { recurringMistake, newStructureOrVocab, nextTimeImprovement } =
      prog.reflections;
    if (
      !recurringMistake?.trim() &&
      !newStructureOrVocab?.trim() &&
      !nextTimeImprovement?.trim()
    ) {
      continue;
    }
    items.push({
      sessionId: session.id,
      level: session.level,
      titleEn: session.titleEn,
      titleFa: session.titleFa,
      recurringMistake: recurringMistake?.trim() ?? "",
      newStructureOrVocab: newStructureOrVocab?.trim() ?? "",
      nextTimeImprovement: nextTimeImprovement?.trim() ?? "",
      latestScore: prog.evaluations?.[0]?.total ?? null,
      updatedAt: prog.updatedAt,
    });
  }
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getThursdayRewriteCandidate(store: WritingProgressStore) {
  const candidates: {
    sessionId: string;
    level: WritingCefrLevel;
    titleEn: string;
    titleFa: string;
    score: number | null;
    wordCount: number;
    updatedAt: string;
  }[] = [];

  for (const session of ALL_WRITING_SESSIONS) {
    const prog = store.sessions[session.id];
    if (!prog) continue;
    const text =
      prog.finalDraft?.trim() ||
      prog.revisedDraft?.trim() ||
      prog.firstDraft?.trim() ||
      "";
    if (!text && (!prog.evaluations || prog.evaluations.length === 0)) continue;
    candidates.push({
      sessionId: session.id,
      level: session.level,
      titleEn: session.titleEn,
      titleFa: session.titleFa,
      score: prog.evaluations?.[0]?.total ?? null,
      wordCount: countWordsSimple(text),
      updatedAt: prog.updatedAt,
    });
  }

  if (candidates.length === 0) return null;

  // Prefer the lowest-scored session first; otherwise oldest draft
  const scored = candidates.filter((c) => c.score !== null);
  if (scored.length > 0) {
    scored.sort((a, b) => (a.score ?? 100) - (b.score ?? 100));
    return scored[0];
  }
  candidates.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  return candidates[0];
}

export function buildWritingJournalMarkdown(store: WritingProgressStore): string {
  const overall = getOverallWritingStats(store);
  const lines: string[] = [
    "# Endoora Writing Program — Portfolio & Reflection Journal",
    "",
    `- Exported at: ${new Date().toISOString()}`,
    `- Completed Sessions: ${overall.completedSessions} / ${overall.totalSessions}`,
    `- Completed Steps: ${overall.completedSteps} / ${overall.totalSteps} (${overall.percentSteps}%)`,
    `- Total Words Written: ${overall.totalWordsWritten}`,
    `- Average Score: ${overall.averageScore !== null ? `${overall.averageScore}/100` : "N/A"}`,
    "",
  ];

  for (const session of ALL_WRITING_SESSIONS) {
    const prog = store.sessions[session.id];
    if (!prog) continue;
    const hasContent =
      prog.firstDraft.trim() ||
      prog.revisedDraft.trim() ||
      prog.finalDraft.trim() ||
      prog.evaluations.length > 0 ||
      prog.reflections.recurringMistake.trim() ||
      prog.reflections.newStructureOrVocab.trim() ||
      prog.reflections.nextTimeImprovement.trim();
    if (!hasContent) continue;

    lines.push(`## [${session.level}] ${session.titleEn} — ${session.titleFa}`);
    lines.push(`- Completed Steps: ${prog.completedSteps.length} / 6`);
    if (prog.evaluations.length > 0) {
      const latest = prog.evaluations[0];
      const tier = getWritingScoreTier(latest.total);
      lines.push(`- Latest Score: **${latest.total}/100** (${tier.labelFa})`);
      lines.push(
        `  - Task: ${latest.taskAchievement}/15 | Organization: ${latest.organization}/15 | Coherence: ${latest.coherenceCohesion}/15 | Grammar: ${latest.grammar}/20 | Vocabulary: ${latest.vocabulary}/20 | Style: ${latest.styleRegister}/15`
      );
    }
    if (prog.firstDraft.trim()) {
      lines.push("", "### First Draft", "", prog.firstDraft.trim());
    }
    if (prog.finalDraft.trim()) {
      lines.push("", "### Final Writing", "", prog.finalDraft.trim());
    } else if (prog.revisedDraft.trim()) {
      lines.push("", "### Revised Draft", "", prog.revisedDraft.trim());
    }
    if (
      prog.reflections.recurringMistake.trim() ||
      prog.reflections.newStructureOrVocab.trim() ||
      prog.reflections.nextTimeImprovement.trim()
    ) {
      lines.push("", "### Step 6 Reflections");
      if (prog.reflections.recurringMistake.trim()) {
        lines.push(`- **مهم‌ترین خطای تکرارشونده:** ${prog.reflections.recurringMistake.trim()}`);
      }
      if (prog.reflections.newStructureOrVocab.trim()) {
        lines.push(`- **ساختار یا واژه جدید:** ${prog.reflections.newStructureOrVocab.trim()}`);
      }
      if (prog.reflections.nextTimeImprovement.trim()) {
        lines.push(`- **بهبود برای دفعه بعد:** ${prog.reflections.nextTimeImprovement.trim()}`);
      }
    }
    lines.push("", "---", "");
  }

  return lines.join("\n");
}

export function importWritingProgressJson(rawJson: string): {
  ok: boolean;
  errorFa?: string;
  store?: WritingProgressStore;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<WritingProgressStore>;
    if (!parsed || typeof parsed !== "object" || typeof parsed.sessions !== "object") {
      return { ok: false, errorFa: "فرمت فایل پشتیبان معتبر نیست." };
    }
    const nextStore: WritingProgressStore = {
      version: 1,
      sessions: parsed.sessions ?? {},
      weeklyCompletedDays: Array.isArray(parsed.weeklyCompletedDays)
        ? parsed.weeklyCompletedDays
        : [],
      levelEditingConfirmed:
        parsed.levelEditingConfirmed && typeof parsed.levelEditingConfirmed === "object"
          ? parsed.levelEditingConfirmed
          : {},
      lastActiveLevel: parsed.lastActiveLevel ?? "A1",
      lastSessionId: parsed.lastSessionId,
    };
    saveWritingProgress(nextStore);
    return { ok: true, store: nextStore };
  } catch {
    return { ok: false, errorFa: "خواندن فایل JSON ناموفق بود. لطفاً فایل پشتیبان سالم انتخاب کنید." };
  }
}
