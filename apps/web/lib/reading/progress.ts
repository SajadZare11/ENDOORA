import {
  ALL_READING_SESSIONS,
  LEVEL_UP_CRITERIA,
  READING_RUBRIC_CRITERIA,
  READING_STEPS,
  SRS_INTERVAL_DAYS,
  type ReadingCefrLevel,
  type ReadingRubricKey,
  type ReadingSession,
  type ReadingStepId,
} from "@/data/reading";

export const READING_PROGRESS_STORAGE_KEY = "endoora_reading_program_v1";
export const READING_PROGRESS_EVENT = "endoora:reading-progress-updated";

export interface ReadingScoreBreakdown {
  mainIdea: number;
  details: number;
  vocabulary: number;
  inference: number;
  structure: number;
  critical: number;
  fluency: number;
  total: number;
  evaluatedAt: string;
}

export interface ReadingWpmRecord {
  wpm: number;
  elapsedSeconds: number;
  wordCount: number;
  recordedAt: string;
}

export interface ReadingSessionProgress {
  sessionId: string;
  completedSteps: ReadingStepId[];
  preReadingAnswers: Record<number, string>;
  predictedWords: string[];
  wpmHistory: ReadingWpmRecord[];
  comprehensionAnswers: Record<string, string>;
  extraTaskAnswer: string;
  vocabSentences: Record<string, string>;
  criticalAnswers: Record<number, string>;
  retellingText: string;
  customPassageTitle: string;
  customPassageText: string;
  evaluations: ReadingScoreBreakdown[];
  updatedAt: string;
}

export interface SrsVocabCard {
  cardId: string;
  sessionId: string;
  level: ReadingCefrLevel;
  phrase: string;
  meaningFa: string;
  /** 0 = Day 1, 1 = +1d, 2 = +3d, 3 = +7d, 4 = +14d, 5 = Mastered */
  stage: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
  reviewCount: number;
}

export interface ExtensiveReadingLog {
  id: string;
  title: string;
  level: ReadingCefrLevel;
  minutes: number;
  takeaway: string;
  loggedAt: string;
}

export interface ReadingProgressStore {
  version: 1;
  sessions: Record<string, ReadingSessionProgress>;
  srsCards: Record<string, SrsVocabCard>;
  weeklyDaysDone: Record<ReadingCefrLevel, number[]>;
  extensiveLogs: ExtensiveReadingLog[];
  manualLevelUpChecks: Record<ReadingCefrLevel, string[]>;
  lastActiveLevel: ReadingCefrLevel;
  lastSessionId?: string;
}

export function createEmptyReadingStore(): ReadingProgressStore {
  return {
    version: 1,
    sessions: {},
    srsCards: {},
    weeklyDaysDone: {
      A1: [],
      A2: [],
      B1: [],
      B2: [],
      C1: [],
      C2: [],
    },
    extensiveLogs: [],
    manualLevelUpChecks: {
      A1: [],
      A2: [],
      B1: [],
      B2: [],
      C1: [],
      C2: [],
    },
    lastActiveLevel: "A1",
  };
}

export function createEmptySessionProgress(sessionId: string): ReadingSessionProgress {
  return {
    sessionId,
    completedSteps: [],
    preReadingAnswers: {},
    predictedWords: ["", "", "", "", ""],
    wpmHistory: [],
    comprehensionAnswers: {},
    extraTaskAnswer: "",
    vocabSentences: {},
    criticalAnswers: {},
    retellingText: "",
    customPassageTitle: "",
    customPassageText: "",
    evaluations: [],
    updatedAt: new Date().toISOString(),
  };
}

function normalizeStore(raw: Partial<ReadingProgressStore> | null | undefined): ReadingProgressStore {
  const empty = createEmptyReadingStore();
  if (!raw || typeof raw !== "object") return empty;
  return {
    version: 1,
    sessions: raw.sessions && typeof raw.sessions === "object" ? raw.sessions : {},
    srsCards: raw.srsCards && typeof raw.srsCards === "object" ? raw.srsCards : {},
    weeklyDaysDone: {
      ...empty.weeklyDaysDone,
      ...(raw.weeklyDaysDone && typeof raw.weeklyDaysDone === "object" ? raw.weeklyDaysDone : {}),
    },
    extensiveLogs: Array.isArray(raw.extensiveLogs) ? raw.extensiveLogs : [],
    manualLevelUpChecks: {
      ...empty.manualLevelUpChecks,
      ...(raw.manualLevelUpChecks && typeof raw.manualLevelUpChecks === "object"
        ? raw.manualLevelUpChecks
        : {}),
    },
    lastActiveLevel: raw.lastActiveLevel ?? "A1",
    lastSessionId: raw.lastSessionId,
  };
}

export function loadReadingProgress(): ReadingProgressStore {
  if (typeof window === "undefined") {
    return createEmptyReadingStore();
  }
  try {
    const raw = window.localStorage.getItem(READING_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyReadingStore();
    return normalizeStore(JSON.parse(raw) as Partial<ReadingProgressStore>);
  } catch {
    return createEmptyReadingStore();
  }
}

export function saveReadingProgress(store: ReadingProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(READING_PROGRESS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(READING_PROGRESS_EVENT, { detail: store }));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function getReadingSessionProgress(
  store: ReadingProgressStore,
  sessionId: string
): ReadingSessionProgress {
  const existing = store.sessions[sessionId];
  if (!existing) return createEmptySessionProgress(sessionId);
  return {
    ...createEmptySessionProgress(sessionId),
    ...existing,
    predictedWords:
      Array.isArray(existing.predictedWords) && existing.predictedWords.length >= 5
        ? existing.predictedWords
        : ["", "", "", "", ""],
  };
}

export function updateReadingSessionProgress(
  sessionId: string,
  updater: (current: ReadingSessionProgress) => ReadingSessionProgress,
  level?: ReadingCefrLevel
): ReadingProgressStore {
  const store = loadReadingProgress();
  const current = getReadingSessionProgress(store, sessionId);
  const nextSession: ReadingSessionProgress = {
    ...updater(current),
    sessionId,
    updatedAt: new Date().toISOString(),
  };
  const nextStore: ReadingProgressStore = {
    ...store,
    sessions: {
      ...store.sessions,
      [sessionId]: nextSession,
    },
    lastSessionId: sessionId,
    lastActiveLevel: level ?? store.lastActiveLevel,
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function toggleReadingStep(
  sessionId: string,
  stepId: ReadingStepId,
  level: ReadingCefrLevel,
  forceValue?: boolean
): ReadingProgressStore {
  return updateReadingSessionProgress(
    sessionId,
    (current) => {
      const has = current.completedSteps.includes(stepId);
      const shouldHave = forceValue !== undefined ? forceValue : !has;
      const completedSteps = shouldHave
        ? has
          ? current.completedSteps
          : [...current.completedSteps, stepId]
        : current.completedSteps.filter((s) => s !== stepId);
      return { ...current, completedSteps };
    },
    level
  );
}

export function recordReadingWpm(
  sessionId: string,
  level: ReadingCefrLevel,
  record: Omit<ReadingWpmRecord, "recordedAt">
): ReadingProgressStore {
  return updateReadingSessionProgress(
    sessionId,
    (current) => ({
      ...current,
      wpmHistory: [
        { ...record, recordedAt: new Date().toISOString() },
        ...current.wpmHistory,
      ].slice(0, 10),
    }),
    level
  );
}

export function recordReadingEvaluation(
  sessionId: string,
  level: ReadingCefrLevel,
  scores: Record<ReadingRubricKey, number>
): ReadingProgressStore {
  const total =
    scores.mainIdea +
    scores.details +
    scores.vocabulary +
    scores.inference +
    scores.structure +
    scores.critical +
    scores.fluency;

  const entry: ReadingScoreBreakdown = {
    ...scores,
    total,
    evaluatedAt: new Date().toISOString(),
  };

  return updateReadingSessionProgress(
    sessionId,
    (current) => ({
      ...current,
      evaluations: [entry, ...current.evaluations].slice(0, 10),
    }),
    level
  );
}

// ==================== Spaced Repetition (SRS) ====================

export function makeSrsCardId(sessionId: string, phrase: string): string {
  return `${sessionId}::${phrase.toLowerCase()}`;
}

export function enrollSessionVocabInSrs(session: ReadingSession): ReadingProgressStore {
  const store = loadReadingProgress();
  const nowIso = new Date().toISOString();
  const nextCards = { ...store.srsCards };

  for (const item of session.vocabulary.items) {
    const cardId = makeSrsCardId(session.id, item.phrase);
    if (!nextCards[cardId]) {
      nextCards[cardId] = {
        cardId,
        sessionId: session.id,
        level: session.level,
        phrase: item.phrase,
        meaningFa: item.meaningFa,
        stage: 0,
        nextReviewAt: nowIso,
        reviewCount: 0,
      };
    }
  }

  const nextStore: ReadingProgressStore = {
    ...store,
    srsCards: nextCards,
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function enrollSingleVocabInSrs(
  session: ReadingSession,
  phrase: string,
  meaningFa: string
): ReadingProgressStore {
  const store = loadReadingProgress();
  const cardId = makeSrsCardId(session.id, phrase);
  if (store.srsCards[cardId]) return store;

  const nextStore: ReadingProgressStore = {
    ...store,
    srsCards: {
      ...store.srsCards,
      [cardId]: {
        cardId,
        sessionId: session.id,
        level: session.level,
        phrase,
        meaningFa,
        stage: 0,
        nextReviewAt: new Date().toISOString(),
        reviewCount: 0,
      },
    },
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function reviewSrsCard(cardId: string, remembered: boolean): ReadingProgressStore {
  const store = loadReadingProgress();
  const card = store.srsCards[cardId];
  if (!card) return store;

  const now = new Date();
  const nextStage = remembered ? Math.min(card.stage + 1, SRS_INTERVAL_DAYS.length) : 1;
  const daysToAdd =
    nextStage >= SRS_INTERVAL_DAYS.length
      ? 30
      : SRS_INTERVAL_DAYS[nextStage] || 1;
  const nextDate = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

  const nextStore: ReadingProgressStore = {
    ...store,
    srsCards: {
      ...store.srsCards,
      [cardId]: {
        ...card,
        stage: nextStage,
        lastReviewedAt: now.toISOString(),
        nextReviewAt: nextDate.toISOString(),
        reviewCount: card.reviewCount + 1,
      },
    },
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function getDueSrsCards(store: ReadingProgressStore, nowMs = Date.now()): SrsVocabCard[] {
  return Object.values(store.srsCards)
    .filter((card) => new Date(card.nextReviewAt).getTime() <= nowMs)
    .sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt));
}

// ==================== Weekly Plan & Extensive Reading ====================

export function toggleWeeklyPlanDay(
  level: ReadingCefrLevel,
  dayNumber: number
): ReadingProgressStore {
  const store = loadReadingProgress();
  const current = store.weeklyDaysDone[level] ?? [];
  const nextDays = current.includes(dayNumber)
    ? current.filter((d) => d !== dayNumber)
    : [...current, dayNumber].sort((a, b) => a - b);

  const nextStore: ReadingProgressStore = {
    ...store,
    weeklyDaysDone: {
      ...store.weeklyDaysDone,
      [level]: nextDays,
    },
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function addExtensiveReadingLog(
  entry: Omit<ExtensiveReadingLog, "id" | "loggedAt">
): ReadingProgressStore {
  const store = loadReadingProgress();
  const newLog: ExtensiveReadingLog = {
    ...entry,
    id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    loggedAt: new Date().toISOString(),
  };
  const nextStore: ReadingProgressStore = {
    ...store,
    extensiveLogs: [newLog, ...store.extensiveLogs].slice(0, 50),
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function deleteExtensiveReadingLog(id: string): ReadingProgressStore {
  const store = loadReadingProgress();
  const nextStore: ReadingProgressStore = {
    ...store,
    extensiveLogs: store.extensiveLogs.filter((l) => l.id !== id),
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

export function toggleManualLevelUpCheck(
  level: ReadingCefrLevel,
  criterionKey: string
): ReadingProgressStore {
  const store = loadReadingProgress();
  const current = store.manualLevelUpChecks[level] ?? [];
  const nextChecks = current.includes(criterionKey)
    ? current.filter((k) => k !== criterionKey)
    : [...current, criterionKey];
  const nextStore: ReadingProgressStore = {
    ...store,
    manualLevelUpChecks: {
      ...store.manualLevelUpChecks,
      [level]: nextChecks,
    },
  };
  saveReadingProgress(nextStore);
  return nextStore;
}

// ==================== Aggregated Stats & Level-Up Readiness ====================

export function getLevelReadingStats(
  store: ReadingProgressStore,
  level: ReadingCefrLevel
) {
  const sessions = ALL_READING_SESSIONS.filter((s) => s.level === level);
  const totalSessions = sessions.length;
  const totalSteps = totalSessions * READING_STEPS.length;
  let completedSessions = 0;
  let completedSteps = 0;
  const scores: number[] = [];
  const wpms: number[] = [];

  for (const s of sessions) {
    const p = store.sessions[s.id];
    if (!p) continue;
    const stepCount = p.completedSteps.length;
    completedSteps += stepCount;
    if (stepCount >= READING_STEPS.length) completedSessions += 1;
    if (p.evaluations.length > 0) scores.push(p.evaluations[0].total);
    if (p.wpmHistory.length > 0) wpms.push(p.wpmHistory[0].wpm);
  }

  return {
    totalSessions,
    completedSessions,
    totalSteps,
    completedSteps,
    percent: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
    averageScore:
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : null,
    averageWpm:
      wpms.length > 0
        ? Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length)
        : null,
  };
}

export function getOverallReadingStats(store: ReadingProgressStore) {
  const totalSessions = ALL_READING_SESSIONS.length;
  const totalSteps = totalSessions * READING_STEPS.length;
  let completedSessions = 0;
  let completedSteps = 0;
  const scores: number[] = [];
  const wpms: number[] = [];

  for (const s of ALL_READING_SESSIONS) {
    const p = store.sessions[s.id];
    if (!p) continue;
    const stepCount = p.completedSteps.length;
    completedSteps += stepCount;
    if (stepCount >= READING_STEPS.length) completedSessions += 1;
    if (p.evaluations.length > 0) scores.push(p.evaluations[0].total);
    if (p.wpmHistory.length > 0) wpms.push(p.wpmHistory[0].wpm);
  }

  const totalExtensiveMinutes = store.extensiveLogs.reduce(
    (sum, item) => sum + (item.minutes || 0),
    0
  );

  return {
    totalSessions,
    completedSessions,
    totalSteps,
    completedSteps,
    percentSteps: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
    averageScore:
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : null,
    averageWpm:
      wpms.length > 0
        ? Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length)
        : null,
    totalSrsCards: Object.keys(store.srsCards).length,
    dueSrsCount: getDueSrsCards(store).length,
    totalExtensiveMinutes,
  };
}

export function getLevelReadiness(
  store: ReadingProgressStore,
  level: ReadingCefrLevel
) {
  const sessions = ALL_READING_SESSIONS.filter((s) => s.level === level);
  const latestEvals: ReadingScoreBreakdown[] = [];
  for (const s of sessions) {
    const p = store.sessions[s.id];
    if (p && p.evaluations.length > 0) {
      latestEvals.push(p.evaluations[0]);
    }
  }
  const manualChecks = store.manualLevelUpChecks[level] ?? [];

  const criteriaResults = LEVEL_UP_CRITERIA.map((crit) => {
    let achievedPercent: number | null = null;
    let passedByScore = false;

    if (crit.rubricKey && latestEvals.length > 0) {
      const rubricMeta = READING_RUBRIC_CRITERIA.find((r) => r.key === crit.rubricKey);
      const maxVal = rubricMeta?.maxScore ?? 15;
      const avg =
        latestEvals.reduce((sum, e) => sum + e[crit.rubricKey!], 0) /
        latestEvals.length;
      achievedPercent = Math.round((avg / maxVal) * 100);
      passedByScore = achievedPercent >= (crit.minPercent ?? 75);
    }

    const passedManually = manualChecks.includes(crit.key);
    return {
      criterion: crit,
      achievedPercent,
      passedByScore,
      passedManually,
      passed: passedByScore || passedManually,
    };
  });

  const passedCount = criteriaResults.filter((r) => r.passed).length;
  const stats = getLevelReadingStats(store, level);

  return {
    criteriaResults,
    passedCount,
    totalCount: criteriaResults.length,
    evaluatedSessionsCount: latestEvals.length,
    completedSessionsCount: stats.completedSessions,
    isReady: passedCount === criteriaResults.length && stats.completedSessions >= 4,
  };
}

// ==================== JSON Export / Import ====================

export function exportReadingProgressJson(): string {
  const store = loadReadingProgress();
  return JSON.stringify(store, null, 2);
}

export function importReadingProgressJson(jsonText: string): {
  ok: boolean;
  errorFa?: string;
  store?: ReadingProgressStore;
} {
  try {
    const parsed = JSON.parse(jsonText) as Partial<ReadingProgressStore>;
    if (!parsed || typeof parsed !== "object" || (!parsed.sessions && !parsed.srsCards)) {
      return {
        ok: false,
        errorFa: "فرمت فایل پشتیبان معتبر نیست. لطفاً فایل JSON خروجی‌گرفته‌شده از بخش Reading را انتخاب کنید.",
      };
    }
    const normalized = normalizeStore(parsed);
    saveReadingProgress(normalized);
    return { ok: true, store: normalized };
  } catch {
    return {
      ok: false,
      errorFa: "خطا در خواندن فایل JSON. لطفاً از سالم بودن محتوای فایل مطمئن شوید.",
    };
  }
}
