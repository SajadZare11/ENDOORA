import {
  ALL_GRAMMAR_LESSONS,
  GRAMMAR_CEFR_ORDER,
  GRAMMAR_MASTERY_CRITERIA,
  GRAMMAR_MASTERY_THRESHOLDS,
  GRAMMAR_SRS_INTERVAL_DAYS,
  GRAMMAR_STUDY_STEPS,
  TOTAL_GRAMMAR_LESSONS,
  getGrammarLessonById,
  getGrammarLessonsByLevel,
  type GrammarCefrLevel,
  type GrammarLesson,
  type GrammarMasteryCriterion,
  type GrammarStepId,
} from "@/data/grammar";

export const GRAMMAR_PROGRESS_STORAGE_KEY = "endoora_grammar_program_v1";
export const GRAMMAR_PROGRESS_EVENT = "endoora:grammar-progress-updated";

export interface GrammarSheetData {
  usage: string;
  formula: string;
  forms: string;
  examples: string;
  contrast: string;
  exceptions: string;
  commonMistakes: string;
  personalSentences: string[];
}

export interface GrammarLessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: string;
  completedSteps: GrammarStepId[];
  preTestSelected: number | null;
  controlledAnswers: Record<number, string>;
  errorFixAnswers: Record<number, string>;
  productionText: string;
  finalExplanationText: string;
  diagnosticScorePercent: number | null;
  grammarSheet: GrammarSheetData;
  updatedAt: string;
}

export interface GrammarSrsCard {
  lessonId: string;
  level: GrammarCefrLevel;
  lessonNumber: number;
  titleFa: string;
  titleEn: string;
  /** 0 = Day 1, 1 = Day 3, 2 = Day 7, 3 = Day 14, 4 = Day 30, 5 = Mastered */
  stage: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
  reviewCount: number;
}

export interface GrammarLevelCapstone {
  writingDone: boolean;
  speakingDone: boolean;
  writingNote: string;
  speakingNote: string;
}

export interface GrammarProgressStore {
  version: 1;
  lessons: Record<string, GrammarLessonProgress>;
  srsCards: Record<string, GrammarSrsCard>;
  weeklyDaysDone: number[];
  masteryChecks: Record<GrammarCefrLevel, GrammarMasteryCriterion["key"][]>;
  thresholdChecks: Record<GrammarCefrLevel, string[]>;
  levelCapstones: Record<GrammarCefrLevel, GrammarLevelCapstone>;
  lastActiveLevel: GrammarCefrLevel;
  lastLessonId?: string;
}

function emptyLevelRecord<T>(factory: () => T): Record<GrammarCefrLevel, T> {
  return {
    A1: factory(),
    A2: factory(),
    B1: factory(),
    B2: factory(),
    C1: factory(),
    C2: factory(),
  };
}

export function createEmptyGrammarSheet(): GrammarSheetData {
  return {
    usage: "",
    formula: "",
    forms: "",
    examples: "",
    contrast: "",
    exceptions: "",
    commonMistakes: "",
    personalSentences: ["", "", "", "", ""],
  };
}

export function createEmptyGrammarLessonProgress(
  lessonId: string
): GrammarLessonProgress {
  return {
    lessonId,
    completed: false,
    completedSteps: [],
    preTestSelected: null,
    controlledAnswers: {},
    errorFixAnswers: {},
    productionText: "",
    finalExplanationText: "",
    diagnosticScorePercent: null,
    grammarSheet: createEmptyGrammarSheet(),
    updatedAt: new Date(0).toISOString(),
  };
}

export function createEmptyGrammarStore(): GrammarProgressStore {
  return {
    version: 1,
    lessons: {},
    srsCards: {},
    weeklyDaysDone: [],
    masteryChecks: emptyLevelRecord(() => []),
    thresholdChecks: emptyLevelRecord(() => []),
    levelCapstones: emptyLevelRecord(() => ({
      writingDone: false,
      speakingDone: false,
      writingNote: "",
      speakingNote: "",
    })),
    lastActiveLevel: "A1",
  };
}

function addDaysIso(baseDate: Date, days: number): string {
  const copy = new Date(baseDate.getTime());
  copy.setDate(copy.getDate() + days);
  return copy.toISOString();
}

export function loadGrammarProgress(): GrammarProgressStore {
  if (typeof window === "undefined") {
    return createEmptyGrammarStore();
  }
  try {
    const raw = window.localStorage.getItem(GRAMMAR_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyGrammarStore();
    const parsed = JSON.parse(raw) as Partial<GrammarProgressStore>;
    const base = createEmptyGrammarStore();
    return {
      ...base,
      ...parsed,
      version: 1,
      lessons: parsed.lessons ?? {},
      srsCards: parsed.srsCards ?? {},
      weeklyDaysDone: Array.isArray(parsed.weeklyDaysDone)
        ? parsed.weeklyDaysDone
        : [],
      masteryChecks: { ...base.masteryChecks, ...(parsed.masteryChecks ?? {}) },
      thresholdChecks: {
        ...base.thresholdChecks,
        ...(parsed.thresholdChecks ?? {}),
      },
      levelCapstones: {
        ...base.levelCapstones,
        ...(parsed.levelCapstones ?? {}),
      },
      lastActiveLevel: GRAMMAR_CEFR_ORDER.includes(
        parsed.lastActiveLevel as GrammarCefrLevel
      )
        ? (parsed.lastActiveLevel as GrammarCefrLevel)
        : "A1",
    };
  } catch {
    return createEmptyGrammarStore();
  }
}

export function saveGrammarProgress(store: GrammarProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GRAMMAR_PROGRESS_STORAGE_KEY,
      JSON.stringify(store)
    );
    window.dispatchEvent(
      new CustomEvent<GrammarProgressStore>(GRAMMAR_PROGRESS_EVENT, {
        detail: store,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function getGrammarLessonProgress(
  store: GrammarProgressStore,
  lessonId: string
): GrammarLessonProgress {
  const existing = store.lessons[lessonId];
  if (!existing) return createEmptyGrammarLessonProgress(lessonId);
  return {
    ...createEmptyGrammarLessonProgress(lessonId),
    ...existing,
    grammarSheet: {
      ...createEmptyGrammarSheet(),
      ...(existing.grammarSheet ?? {}),
      personalSentences:
        Array.isArray(existing.grammarSheet?.personalSentences) &&
        existing.grammarSheet.personalSentences.length >= 5
          ? existing.grammarSheet.personalSentences
          : [
              ...(existing.grammarSheet?.personalSentences ?? []),
              "",
              "",
              "",
              "",
              "",
            ].slice(0, 5),
    },
  };
}

function buildSrsCardForLesson(
  lesson: GrammarLesson,
  dueImmediately = false
): GrammarSrsCard {
  const now = new Date();
  return {
    lessonId: lesson.id,
    level: lesson.level,
    lessonNumber: lesson.lessonNumber,
    titleFa: lesson.titleFa,
    titleEn: lesson.titleEn,
    stage: 0,
    nextReviewAt: dueImmediately
      ? now.toISOString()
      : addDaysIso(now, GRAMMAR_SRS_INTERVAL_DAYS[0]),
    reviewCount: 0,
  };
}

export function toggleGrammarLessonCompleted(
  lessonId: string
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const lesson = getGrammarLessonById(lessonId);
  if (!lesson) return store;

  const current = getGrammarLessonProgress(store, lessonId);
  const nextCompleted = !current.completed;
  const nowIso = new Date().toISOString();

  const updatedLessons: Record<string, GrammarLessonProgress> = {
    ...store.lessons,
    [lessonId]: {
      ...current,
      completed: nextCompleted,
      completedAt: nextCompleted ? nowIso : undefined,
      updatedAt: nowIso,
    },
  };

  const updatedSrs = { ...store.srsCards };
  if (nextCompleted && !updatedSrs[lessonId]) {
    updatedSrs[lessonId] = buildSrsCardForLesson(lesson, false);
  }

  const nextStore: GrammarProgressStore = {
    ...store,
    lessons: updatedLessons,
    srsCards: updatedSrs,
    lastActiveLevel: lesson.level,
    lastLessonId: lesson.id,
  };

  saveGrammarProgress(nextStore);
  return nextStore;
}

export function setGrammarLessonCompleted(
  lessonId: string,
  completed: boolean
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const lesson = getGrammarLessonById(lessonId);
  if (!lesson) return store;

  const current = getGrammarLessonProgress(store, lessonId);
  const nowIso = new Date().toISOString();

  const updatedSrs = { ...store.srsCards };
  if (completed && !updatedSrs[lessonId]) {
    updatedSrs[lessonId] = buildSrsCardForLesson(lesson, false);
  }

  const nextStore: GrammarProgressStore = {
    ...store,
    lessons: {
      ...store.lessons,
      [lessonId]: {
        ...current,
        completed,
        completedAt: completed ? current.completedAt ?? nowIso : undefined,
        updatedAt: nowIso,
      },
    },
    srsCards: updatedSrs,
    lastActiveLevel: lesson.level,
    lastLessonId: lesson.id,
  };

  saveGrammarProgress(nextStore);
  return nextStore;
}

export function updateGrammarLessonProgress(
  lessonId: string,
  updater: (current: GrammarLessonProgress) => GrammarLessonProgress
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const lesson = getGrammarLessonById(lessonId);
  const current = getGrammarLessonProgress(store, lessonId);
  const updated = {
    ...updater(current),
    lessonId,
    updatedAt: new Date().toISOString(),
  };

  const updatedSrs = { ...store.srsCards };
  if (updated.completed && lesson && !updatedSrs[lessonId]) {
    updatedSrs[lessonId] = buildSrsCardForLesson(lesson, false);
  }

  const nextStore: GrammarProgressStore = {
    ...store,
    lessons: {
      ...store.lessons,
      [lessonId]: updated,
    },
    srsCards: updatedSrs,
    lastActiveLevel: lesson ? lesson.level : store.lastActiveLevel,
    lastLessonId: lessonId,
  };

  saveGrammarProgress(nextStore);
  return nextStore;
}

export function toggleGrammarStep(
  lessonId: string,
  stepId: GrammarStepId
): GrammarProgressStore {
  return updateGrammarLessonProgress(lessonId, (current) => {
    const exists = current.completedSteps.includes(stepId);
    const completedSteps = exists
      ? current.completedSteps.filter((s) => s !== stepId)
      : [...current.completedSteps, stepId];
    const allDone = completedSteps.length >= GRAMMAR_STUDY_STEPS.length;
    return {
      ...current,
      completedSteps,
      completed: allDone ? true : current.completed,
      completedAt:
        allDone && !current.completedAt
          ? new Date().toISOString()
          : current.completedAt,
    };
  });
}

export function enrollLessonInSrsNow(lessonId: string): GrammarProgressStore {
  const store = loadGrammarProgress();
  const lesson = getGrammarLessonById(lessonId);
  if (!lesson) return store;

  const nextStore: GrammarProgressStore = {
    ...store,
    srsCards: {
      ...store.srsCards,
      [lessonId]: buildSrsCardForLesson(lesson, true),
    },
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function reviewGrammarSrsCard(
  lessonId: string,
  recalledWell: boolean
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const card = store.srsCards[lessonId];
  if (!card) return store;

  const now = new Date();
  const nextStage = recalledWell ? Math.min(card.stage + 1, 5) : 0;
  const intervalDays =
    nextStage >= 5
      ? 60
      : GRAMMAR_SRS_INTERVAL_DAYS[
          Math.min(nextStage, GRAMMAR_SRS_INTERVAL_DAYS.length - 1)
        ];

  const nextStore: GrammarProgressStore = {
    ...store,
    srsCards: {
      ...store.srsCards,
      [lessonId]: {
        ...card,
        stage: nextStage,
        reviewCount: card.reviewCount + 1,
        lastReviewedAt: now.toISOString(),
        nextReviewAt: addDaysIso(now, intervalDays),
      },
    },
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function getDueGrammarSrsCards(
  store: GrammarProgressStore
): GrammarSrsCard[] {
  const nowMs = Date.now();
  return Object.values(store.srsCards)
    .filter((c) => c.stage < 5 && new Date(c.nextReviewAt).getTime() <= nowMs)
    .sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt));
}

export function getAllEnrolledSrsCards(
  store: GrammarProgressStore
): GrammarSrsCard[] {
  return Object.values(store.srsCards).sort((a, b) =>
    a.nextReviewAt.localeCompare(b.nextReviewAt)
  );
}

export function toggleWeeklyGrammarDay(dayIndex: number): GrammarProgressStore {
  const store = loadGrammarProgress();
  const exists = store.weeklyDaysDone.includes(dayIndex);
  const nextDays = exists
    ? store.weeklyDaysDone.filter((d) => d !== dayIndex)
    : [...store.weeklyDaysDone, dayIndex].sort((a, b) => a - b);

  const nextStore: GrammarProgressStore = {
    ...store,
    weeklyDaysDone: nextDays,
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function resetWeeklyGrammarDays(): GrammarProgressStore {
  const store = loadGrammarProgress();
  const nextStore: GrammarProgressStore = {
    ...store,
    weeklyDaysDone: [],
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function toggleLevelMasteryCheck(
  level: GrammarCefrLevel,
  key: GrammarMasteryCriterion["key"]
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const current = store.masteryChecks[level] ?? [];
  const next = current.includes(key)
    ? current.filter((k) => k !== key)
    : [...current, key];

  const nextStore: GrammarProgressStore = {
    ...store,
    masteryChecks: {
      ...store.masteryChecks,
      [level]: next,
    },
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function toggleLevelThresholdCheck(
  level: GrammarCefrLevel,
  thresholdId: string
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const current = store.thresholdChecks[level] ?? [];
  const next = current.includes(thresholdId)
    ? current.filter((id) => id !== thresholdId)
    : [...current, thresholdId];

  const nextStore: GrammarProgressStore = {
    ...store,
    thresholdChecks: {
      ...store.thresholdChecks,
      [level]: next,
    },
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function updateLevelCapstone(
  level: GrammarCefrLevel,
  patch: Partial<GrammarLevelCapstone>
): GrammarProgressStore {
  const store = loadGrammarProgress();
  const current = store.levelCapstones[level] ?? {
    writingDone: false,
    speakingDone: false,
    writingNote: "",
    speakingNote: "",
  };
  const nextStore: GrammarProgressStore = {
    ...store,
    levelCapstones: {
      ...store.levelCapstones,
      [level]: { ...current, ...patch },
    },
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function resetGrammarChecklist(): GrammarProgressStore {
  const store = loadGrammarProgress();
  const resetLessons: Record<string, GrammarLessonProgress> = {};
  for (const [id, prog] of Object.entries(store.lessons)) {
    resetLessons[id] = {
      ...prog,
      completed: false,
      completedAt: undefined,
      completedSteps: [],
      updatedAt: new Date().toISOString(),
    };
  }
  const nextStore: GrammarProgressStore = {
    ...store,
    lessons: resetLessons,
    srsCards: {},
  };
  saveGrammarProgress(nextStore);
  return nextStore;
}

export function getLevelGrammarStats(
  store: GrammarProgressStore,
  level: GrammarCefrLevel
) {
  const lessons = getGrammarLessonsByLevel(level);
  let completedCount = 0;
  let inProgressCount = 0;
  let scoreSum = 0;
  let scoreCount = 0;

  for (const l of lessons) {
    const p = store.lessons[l.id];
    if (!p) continue;
    if (p.completed) {
      completedCount++;
    } else if (p.completedSteps.length > 0) {
      inProgressCount++;
    }
    if (typeof p.diagnosticScorePercent === "number") {
      scoreSum += p.diagnosticScorePercent;
      scoreCount++;
    }
  }

  const total = lessons.length;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const masteryDone = (store.masteryChecks[level] ?? []).length;
  const thresholdsDone = (store.thresholdChecks[level] ?? []).length;

  return {
    total,
    completedCount,
    inProgressCount,
    percent,
    averageScore: scoreCount > 0 ? Math.round(scoreSum / scoreCount) : null,
    masteryDone,
    masteryTotal: GRAMMAR_MASTERY_CRITERIA.length,
    thresholdsDone,
    thresholdsTotal: GRAMMAR_MASTERY_THRESHOLDS.length,
  };
}

export function getOverallGrammarStats(store: GrammarProgressStore) {
  let completedLessons = 0;
  let completedSteps = 0;
  let notesSavedCount = 0;
  const totalLessons = TOTAL_GRAMMAR_LESSONS;
  const totalSteps = totalLessons * GRAMMAR_STUDY_STEPS.length;

  for (const l of ALL_GRAMMAR_LESSONS) {
    const p = store.lessons[l.id];
    if (!p) continue;
    if (p.completed) completedLessons++;
    completedSteps += p.completedSteps.length;
    const hasNotes =
      Boolean(p.grammarSheet?.usage?.trim()) ||
      Boolean(p.productionText?.trim()) ||
      (p.grammarSheet?.personalSentences ?? []).some((s) => s.trim().length > 0);
    if (hasNotes) notesSavedCount++;
  }

  const percent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const dueSrsCount = getDueGrammarSrsCards(store).length;
  const enrolledSrsCount = Object.keys(store.srsCards).length;
  const masteredSrsCount = Object.values(store.srsCards).filter(
    (c) => c.stage >= 5
  ).length;

  return {
    completedLessons,
    totalLessons,
    percent,
    completedSteps,
    totalSteps,
    notesSavedCount,
    dueSrsCount,
    enrolledSrsCount,
    masteredSrsCount,
  };
}

export function exportGrammarProgressJson(): string {
  const store = loadGrammarProgress();
  return JSON.stringify(store, null, 2);
}

export function importGrammarProgressJson(raw: string): {
  ok: boolean;
  errorFa?: string;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<GrammarProgressStore>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return {
        ok: false,
        errorFa: "فرمت فایل پشتیبان گرامر معتبر نیست.",
      };
    }
    const base = createEmptyGrammarStore();
    const merged: GrammarProgressStore = {
      ...base,
      ...parsed,
      version: 1,
      lessons: parsed.lessons ?? {},
      srsCards: parsed.srsCards ?? {},
      weeklyDaysDone: Array.isArray(parsed.weeklyDaysDone)
        ? parsed.weeklyDaysDone
        : [],
      masteryChecks: { ...base.masteryChecks, ...(parsed.masteryChecks ?? {}) },
      thresholdChecks: {
        ...base.thresholdChecks,
        ...(parsed.thresholdChecks ?? {}),
      },
      levelCapstones: {
        ...base.levelCapstones,
        ...(parsed.levelCapstones ?? {}),
      },
    };
    saveGrammarProgress(merged);
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorFa: "خواندن فایل JSON ناموفق بود. لطفاً فایل سالم انتخاب کنید.",
    };
  }
}

export function buildGrammarSheetMarkdown(
  lesson: GrammarLesson,
  prog: GrammarLessonProgress
): string {
  const sheet = prog.grammarSheet;
  const sentences = (sheet.personalSentences ?? []).filter((s) => s.trim());
  const lines = [
    `# برگهٔ گرامر — ${lesson.level} | درس ${lesson.lessonNumber}: ${lesson.titleFa}`,
    `> ${lesson.titleEn}`,
    "",
    "## کاربرد قاعده",
    sheet.usage.trim() || lesson.usageAndLimitsFa,
    "",
    "## فرمول ساخت جمله",
    `\`${sheet.formula.trim() || lesson.formulaEn}\``,
    "",
    "## حالت مثبت، منفی و سؤالی",
    sheet.forms.trim() ||
      [
        `- مثبت: ${lesson.examples.affirmative}`,
        `- منفی: ${lesson.examples.negative}`,
        `- سؤالی: ${lesson.examples.question}`,
      ].join("\n"),
    "",
    "## مثال‌های طبیعی",
    sheet.examples.trim() || lesson.examples.noteFa,
    "",
    "## تفاوت با قواعد مشابه و استثناها",
    sheet.contrast.trim() || lesson.contrastAndExceptionsFa,
    sheet.exceptions.trim() ? `\n**استثناها:** ${sheet.exceptions.trim()}` : "",
    "",
    "## خطاهای رایج",
    sheet.commonMistakes.trim() ||
      `- غلط: ${lesson.commonMistake.wrong}\n- درست: ${lesson.commonMistake.correct}\n- علت: ${lesson.commonMistake.reasonFa}`,
    "",
    "## جمله‌های شخصی من (حداقل ۵ جمله)",
    ...(sentences.length > 0
      ? sentences.map((s, idx) => `${idx + 1}. ${s}`)
      : ["(هنوز جملهٔ شخصی ثبت نشده است)"]),
    "",
    "## تولید شخصی / پاراگراف تمرینی",
    prog.productionText.trim() || "(هنوز ثبت نشده است)",
    "",
  ];
  return lines.filter((line) => line !== undefined).join("\n");
}
