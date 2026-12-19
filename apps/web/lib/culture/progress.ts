import { getScopedStorageKey } from "@/lib/client-storage";
import {
  ALL_CULTURE_CAPSTONES,
  ALL_CULTURE_LESSONS,
  CULTURE_DAILY_STEPS,
  CULTURE_NOTEBOOK_FIELDS,
  CULTURE_RUBRIC_CRITERIA,
  REVIEW_INTERVALS,
  getCultureLessonsByLevel,
  type CultureCefrLevel,
  type CultureNotebookFields,
  type CultureReviewDay,
  type CultureRubricKey,
  type CultureStepId,
} from "@/data/culture";

export const CULTURE_PROGRESS_STORAGE_KEY = "endoora_culture_program_v1";

export interface CultureScoreBreakdown {
  fluency: number; // 0..5
  naturalness: number; // 0..5
  pragmatics: number; // 0..5
  listening: number; // 0..5
  interaction: number; // 0..5
  culturalAwareness: number; // 0..5
  repairStrategies: number; // 0..5
  total: number; // 0..35
  evaluatedAt: string;
  noteFa?: string;
}

export interface CultureLessonProgress {
  lessonId: string;
  completedSteps: CultureStepId[];
  extractedNotes: string;
  practicedRoleIds: string[];
  quizAnswers: Record<string, number>;
  independentTranscript: string;
  notebook: CultureNotebookFields;
  evaluations: CultureScoreBreakdown[];
  firstCompletedAt?: string;
  completedReviewDays: CultureReviewDay[];
  updatedAt: string;
}

export interface CultureCapstoneProgress {
  capstoneId: string;
  completedScenarioIds: string[];
  checkedCriteria: string[];
  notesOrTranscript: string;
  evaluations: CultureScoreBreakdown[];
  updatedAt: string;
}

export interface MovieSceneLogEntry {
  id: string;
  title: string;
  quoteEn: string;
  situationFa: string;
  impliedMeaningFa: string;
  naturalResponsesEn: string;
  culturalTakeawayFa: string;
  createdAt: string;
}

export interface CultureProgressStore {
  version: 1;
  lessons: Record<string, CultureLessonProgress>;
  capstones: Record<string, CultureCapstoneProgress>;
  weeklyCompletedDays: string[];
  starterQuizAnswers: Record<string, number>;
  movieLogs: MovieSceneLogEntry[];
  lastActiveLevel: CultureCefrLevel;
  lastLessonId?: string;
}

export function createEmptyNotebook(): CultureNotebookFields {
  return {
    situation: "",
    relationship: "",
    goal: "",
    naturalPhrase: "",
    tone: "",
    nonverbal: "",
    impliedMeaning: "",
    culturalDifference: "",
    exceptionsAndDiversity: "",
  };
}

export function createEmptyCultureStore(): CultureProgressStore {
  return {
    version: 1,
    lessons: {},
    capstones: {},
    weeklyCompletedDays: [],
    starterQuizAnswers: {},
    movieLogs: [],
    lastActiveLevel: "A1",
  };
}

export function createEmptyLessonProgress(lessonId: string): CultureLessonProgress {
  return {
    lessonId,
    completedSteps: [],
    extractedNotes: "",
    practicedRoleIds: [],
    quizAnswers: {},
    independentTranscript: "",
    notebook: createEmptyNotebook(),
    evaluations: [],
    completedReviewDays: [],
    updatedAt: "",
  };
}

export function createEmptyCapstoneProgress(
  capstoneId: string
): CultureCapstoneProgress {
  return {
    capstoneId,
    completedScenarioIds: [],
    checkedCriteria: [],
    notesOrTranscript: "",
    evaluations: [],
    updatedAt: "",
  };
}

export function getLessonProgress(
  store: CultureProgressStore,
  lessonId: string
): CultureLessonProgress {
  return store.lessons[lessonId] ?? createEmptyLessonProgress(lessonId);
}

export function getCapstoneProgress(
  store: CultureProgressStore,
  capstoneId: string
): CultureCapstoneProgress {
  return store.capstones[capstoneId] ?? createEmptyCapstoneProgress(capstoneId);
}

export interface ReviewDueItem {
  lessonId: string;
  level: CultureCefrLevel;
  titleFa: string;
  titleEn: string;
  nextReviewDay: CultureReviewDay;
  nextReviewLabelFa: string;
  nextReviewActivityFa: string;
  daysElapsed: number;
  isDueNow: boolean;
  daysUntilDue: number;
}

export function getSpacedRepetitionQueue(
  store: CultureProgressStore
): ReviewDueItem[] {
  const now = Date.now();
  const queue: ReviewDueItem[] = [];

  for (const lesson of ALL_CULTURE_LESSONS) {
    const prog = store.lessons[lesson.id];
    if (!prog || !prog.firstCompletedAt) continue;

    const startedMs = Date.parse(prog.firstCompletedAt);
    if (Number.isNaN(startedMs)) continue;

    const daysElapsed = Math.max(
      1,
      Math.floor((now - startedMs) / (1000 * 60 * 60 * 24)) + 1
    );

    const nextInterval = REVIEW_INTERVALS.find(
      (interval) => !prog.completedReviewDays.includes(interval.day)
    );
    if (!nextInterval) continue;

    const daysUntilDue = nextInterval.day - daysElapsed;
    queue.push({
      lessonId: lesson.id,
      level: lesson.level,
      titleFa: lesson.titleFa,
      titleEn: lesson.titleEn,
      nextReviewDay: nextInterval.day,
      nextReviewLabelFa: nextInterval.labelFa,
      nextReviewActivityFa: nextInterval.activityFa,
      daysElapsed,
      isDueNow: daysUntilDue <= 0,
      daysUntilDue: Math.max(0, daysUntilDue),
    });
  }

  return queue.sort((a, b) => {
    if (a.isDueNow !== b.isDueNow) return a.isDueNow ? -1 : 1;
    return a.daysUntilDue - b.daysUntilDue;
  });
}

export function isNotebookFilled(notebook: CultureNotebookFields): boolean {
  return Object.values(notebook).some((val) => val.trim().length > 0);
}

export function getOverallCultureStats(store: CultureProgressStore) {
  const totalLessons = ALL_CULTURE_LESSONS.length;
  const totalSteps = totalLessons * CULTURE_DAILY_STEPS.length;
  let completedLessons = 0;
  let completedSteps = 0;
  let notebookEntriesCount = 0;
  let scoreSum = 0;
  let scoreCount = 0;

  for (const lesson of ALL_CULTURE_LESSONS) {
    const prog = store.lessons[lesson.id];
    if (!prog) continue;
    completedSteps += prog.completedSteps.length;
    if (prog.completedSteps.length >= CULTURE_DAILY_STEPS.length) {
      completedLessons += 1;
    }
    if (isNotebookFilled(prog.notebook)) {
      notebookEntriesCount += 1;
    }
    if (prog.evaluations.length > 0) {
      scoreSum += prog.evaluations[0].total;
      scoreCount += 1;
    }
  }

  const completedCapstones = ALL_CULTURE_CAPSTONES.filter((cap) => {
    const prog = store.capstones[cap.id];
    return prog && prog.completedScenarioIds.length >= cap.scenarios.length;
  }).length;

  const dueReviewsCount = getSpacedRepetitionQueue(store).filter(
    (item) => item.isDueNow
  ).length;

  return {
    totalLessons,
    completedLessons,
    totalSteps,
    completedSteps,
    percentSteps: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
    notebookEntriesCount,
    completedCapstones,
    totalCapstones: ALL_CULTURE_CAPSTONES.length,
    dueReviewsCount,
    averageScore: scoreCount > 0 ? Math.round((scoreSum / scoreCount) * 10) / 10 : null,
  };
}

export function getLevelCultureStats(
  store: CultureProgressStore,
  level: CultureCefrLevel
) {
  const lessons = getCultureLessonsByLevel(level);
  const totalLessons = lessons.length;
  const totalSteps = totalLessons * CULTURE_DAILY_STEPS.length;
  let completedLessons = 0;
  let completedSteps = 0;

  for (const lesson of lessons) {
    const prog = store.lessons[lesson.id];
    if (!prog) continue;
    completedSteps += prog.completedSteps.length;
    if (prog.completedSteps.length >= CULTURE_DAILY_STEPS.length) {
      completedLessons += 1;
    }
  }

  return {
    totalLessons,
    completedLessons,
    completedSteps,
    totalSteps,
    percent: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
}

export function buildCultureNotebookMarkdown(store: CultureProgressStore): string {
  const lines: string[] = [
    "# دفتر فرهنگ آمریکایی و انگلیسی کاربردی (ایندورا)",
    `تاریخ خروجی: ${new Date().toLocaleDateString("fa-IR")}`,
    "",
  ];

  let count = 0;
  for (const lesson of ALL_CULTURE_LESSONS) {
    const prog = store.lessons[lesson.id];
    if (!prog || !isNotebookFilled(prog.notebook)) continue;
    count += 1;
    lines.push(
      `## [${lesson.level} • درس ${lesson.lessonNumber}] ${lesson.titleFa} (${lesson.titleEn})`
    );
    lines.push("");
    for (const field of CULTURE_NOTEBOOK_FIELDS) {
      const val = prog.notebook[field.key]?.trim();
      if (val) {
        lines.push(`- **${field.labelFa}:** ${val}`);
      }
    }
    if (prog.evaluations[0]) {
      lines.push(`- **آخرین امتیاز ارزیابی:** ${prog.evaluations[0].total} از ۳۵`);
    }
    lines.push("");
  }

  if (count === 0) {
    lines.push("هنوز یادداشتی در دفتر فرهنگ ثبت نشده است.");
  }

  if (store.movieLogs.length > 0) {
    lines.push("---");
    lines.push("## تحلیل صحنه‌های فیلم و سریال");
    lines.push("");
    for (const log of store.movieLogs) {
      lines.push(`### ${log.title}`);
      lines.push(`- **دیالوگ:** "${log.quoteEn}"`);
      if (log.situationFa) lines.push(`- **موقعیت:** ${log.situationFa}`);
      if (log.impliedMeaningFa) lines.push(`- **معنی ضمنی:** ${log.impliedMeaningFa}`);
      if (log.naturalResponsesEn)
        lines.push(`- **پاسخ طبیعی:** ${log.naturalResponsesEn}`);
      if (log.culturalTakeawayFa)
        lines.push(`- **نکته فرهنگی:** ${log.culturalTakeawayFa}`);
      lines.push("");
    }
  }

  return lines.join("\n");
}

// Keep each callback bound to its original owner, including asynchronous imports.
// The old unscoped key has no reliable owner. Do not assign it to the next visitor.
export function createCultureActions(
  owner: string | null | undefined,
  changed: (next: CultureProgressStore) => void,
) {
  const key = getScopedStorageKey(CULTURE_PROGRESS_STORAGE_KEY, owner ?? null);
  const storage = () => owner ? window.localStorage : window.sessionStorage;

  let unsaved: CultureProgressStore | undefined;
  function loadCultureProgress(): CultureProgressStore {
    if (unsaved) return unsaved;
    if (typeof window === "undefined" || owner === undefined) return createEmptyCultureStore();
    try {
      const raw = storage().getItem(key);
      if (!raw) return createEmptyCultureStore();
      const parsed = JSON.parse(raw) as Partial<CultureProgressStore>;
      return {
        version: 1,
        lessons: parsed.lessons ?? {},
        capstones: parsed.capstones ?? {},
        weeklyCompletedDays: Array.isArray(parsed.weeklyCompletedDays)
          ? parsed.weeklyCompletedDays
          : [],
        starterQuizAnswers: parsed.starterQuizAnswers ?? {},
        movieLogs: Array.isArray(parsed.movieLogs) ? parsed.movieLogs : [],
        lastActiveLevel: parsed.lastActiveLevel ?? "A1",
        lastLessonId: parsed.lastLessonId,
      };
    } catch {
      return createEmptyCultureStore();
    }
  }

  function saveCultureProgress(store: CultureProgressStore): void {
    if (owner === undefined) return;
    try {
      storage().setItem(key, JSON.stringify(store));
      unsaved = undefined;
    } catch {
      unsaved = store;
      window.dispatchEvent(new Event("endoora:culture-write-failed"));
    }
    changed(store);
  }

  function updateLessonProgress(
    lessonId: string,
    level: CultureCefrLevel,
    updater: (prev: CultureLessonProgress) => CultureLessonProgress
  ): CultureProgressStore {
    const store = loadCultureProgress();
    const prev = getLessonProgress(store, lessonId);
    const nowIso = new Date().toISOString();
    const updated = updater({ ...prev, updatedAt: nowIso });

    // Automatically record Day 1 review & start timestamp once all steps or the notebook are completed
    const hasMeaningfulCompletion =
      updated.completedSteps.length >= CULTURE_DAILY_STEPS.length ||
      updated.completedSteps.includes("notebook");

    if (hasMeaningfulCompletion && !updated.firstCompletedAt) {
      updated.firstCompletedAt = nowIso;
      if (!updated.completedReviewDays.includes(1)) {
        updated.completedReviewDays = [1, ...updated.completedReviewDays];
      }
    }

    const next: CultureProgressStore = {
      ...store,
      lastActiveLevel: level,
      lastLessonId: lessonId,
      lessons: {
        ...store.lessons,
        [lessonId]: { ...updated, updatedAt: nowIso },
      },
    };
    saveCultureProgress(next);
    return next;
  }

  function toggleLessonStep(
    lessonId: string,
    level: CultureCefrLevel,
    stepId: CultureStepId
  ): CultureProgressStore {
    return updateLessonProgress(lessonId, level, (prev) => {
      const exists = prev.completedSteps.includes(stepId);
      const completedSteps = exists
        ? prev.completedSteps.filter((s) => s !== stepId)
        : [...prev.completedSteps, stepId];
      return { ...prev, completedSteps };
    });
  }

  function toggleLessonReviewDay(
    lessonId: string,
    level: CultureCefrLevel,
    day: CultureReviewDay
  ): CultureProgressStore {
    return updateLessonProgress(lessonId, level, (prev) => {
      const exists = prev.completedReviewDays.includes(day);
      const completedReviewDays = exists
        ? prev.completedReviewDays.filter((d) => d !== day)
        : [...prev.completedReviewDays, day].sort((a, b) => a - b);
      return {
        ...prev,
        firstCompletedAt: prev.firstCompletedAt ?? new Date().toISOString(),
        completedReviewDays,
      };
    });
  }

  function recordLessonEvaluation(
    lessonId: string,
    level: CultureCefrLevel,
    scores: Record<CultureRubricKey, number>,
    noteFa?: string
  ): CultureProgressStore {
    const total = CULTURE_RUBRIC_CRITERIA.reduce(
      (sum, c) => sum + Math.max(0, Math.min(5, Math.round(scores[c.key] ?? 0))),
      0
    );
    const entry: CultureScoreBreakdown = {
      fluency: scores.fluency,
      naturalness: scores.naturalness,
      pragmatics: scores.pragmatics,
      listening: scores.listening,
      interaction: scores.interaction,
      culturalAwareness: scores.culturalAwareness,
      repairStrategies: scores.repairStrategies,
      total,
      evaluatedAt: new Date().toISOString(),
      noteFa: noteFa?.trim() || undefined,
    };
    return updateLessonProgress(lessonId, level, (prev) => ({
      ...prev,
      evaluations: [entry, ...prev.evaluations].slice(0, 12),
      completedSteps: prev.completedSteps.includes("notebook")
        ? prev.completedSteps
        : [...prev.completedSteps, "notebook"],
    }));
  }

  function updateCapstoneProgress(
    capstoneId: string,
    level: CultureCefrLevel,
    updater: (prev: CultureCapstoneProgress) => CultureCapstoneProgress
  ): CultureProgressStore {
    const store = loadCultureProgress();
    const prev = getCapstoneProgress(store, capstoneId);
    const nowIso = new Date().toISOString();
    const updated = updater({ ...prev, updatedAt: nowIso });
    const next: CultureProgressStore = {
      ...store,
      lastActiveLevel: level,
      capstones: {
        ...store.capstones,
        [capstoneId]: { ...updated, updatedAt: nowIso },
      },
    };
    saveCultureProgress(next);
    return next;
  }

  function toggleWeeklyDay(dayId: string): CultureProgressStore {
    const store = loadCultureProgress();
    const exists = store.weeklyCompletedDays.includes(dayId);
    const next: CultureProgressStore = {
      ...store,
      weeklyCompletedDays: exists
        ? store.weeklyCompletedDays.filter((d) => d !== dayId)
        : [...store.weeklyCompletedDays, dayId],
    };
    saveCultureProgress(next);
    return next;
  }

  function resetWeeklyDays(): CultureProgressStore {
    const store = loadCultureProgress();
    const next: CultureProgressStore = {
      ...store,
      weeklyCompletedDays: [],
    };
    saveCultureProgress(next);
    return next;
  }

  function saveStarterQuizAnswer(
    questionId: string,
    optionIndex: number
  ): CultureProgressStore {
    const store = loadCultureProgress();
    const next: CultureProgressStore = {
      ...store,
      starterQuizAnswers: {
        ...store.starterQuizAnswers,
        [questionId]: optionIndex,
      },
    };
    saveCultureProgress(next);
    return next;
  }

  function resetStarterQuiz(): CultureProgressStore {
    const store = loadCultureProgress();
    const next: CultureProgressStore = {
      ...store,
      starterQuizAnswers: {},
    };
    saveCultureProgress(next);
    return next;
  }

  function addMovieSceneLog(
    entry: Omit<MovieSceneLogEntry, "id" | "createdAt">
  ): CultureProgressStore {
    const store = loadCultureProgress();
    const newEntry: MovieSceneLogEntry = {
      ...entry,
      id: `movie-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const next: CultureProgressStore = {
      ...store,
      movieLogs: [newEntry, ...store.movieLogs].slice(0, 50),
    };
    saveCultureProgress(next);
    return next;
  }

  function deleteMovieSceneLog(id: string): CultureProgressStore {
    const store = loadCultureProgress();
    const next: CultureProgressStore = {
      ...store,
      movieLogs: store.movieLogs.filter((item) => item.id !== id),
    };
    saveCultureProgress(next);
    return next;
  }

  function importCultureProgressJson(raw: string): {
    ok: boolean;
    messageFa: string;
    store?: CultureProgressStore;
  } {
    try {
      const parsed = JSON.parse(raw) as Partial<CultureProgressStore>;
      if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
        return { ok: false, messageFa: "فرمت فایل پشتیبان معتبر نیست." };
      }
      const merged: CultureProgressStore = {
        version: 1,
        lessons: parsed.lessons ?? {},
        capstones: parsed.capstones ?? {},
        weeklyCompletedDays: Array.isArray(parsed.weeklyCompletedDays)
          ? parsed.weeklyCompletedDays
          : [],
        starterQuizAnswers: parsed.starterQuizAnswers ?? {},
        movieLogs: Array.isArray(parsed.movieLogs) ? parsed.movieLogs : [],
        lastActiveLevel: parsed.lastActiveLevel ?? "A1",
        lastLessonId: parsed.lastLessonId,
      };
      saveCultureProgress(merged);
      if (unsaved) return { ok: false, messageFa: "ذخیرهٔ پشتیبان در مرورگر انجام نشد." };
      return {
        ok: true,
        messageFa: "پشتیبان دفتر فرهنگ و پیشرفت با موفقیت بازیابی شد.",
        store: merged,
      };
    } catch {
      return { ok: false, messageFa: "خواندن فایل JSON با خطا مواجه شد." };
    }
  }

  return {
    loadCultureProgress,
    updateLessonProgress,
    toggleLessonStep,
    toggleLessonReviewDay,
    recordLessonEvaluation,
    updateCapstoneProgress,
    toggleWeeklyDay,
    resetWeeklyDays,
    saveStarterQuizAnswer,
    resetStarterQuiz,
    addMovieSceneLog,
    deleteMovieSceneLog,
    importCultureProgressJson,
  };
}
