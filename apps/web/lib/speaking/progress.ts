import {
  ALL_SPEAKING_SESSIONS,
  SPEAKING_STEPS,
  type SpeakingCefrLevel,
  type SpeakingStepId,
} from "@/data/speaking";

export const SPEAKING_PROGRESS_STORAGE_KEY = "endoora_speaking_program_v1";
export const SPEAKING_PROGRESS_EVENT = "endoora:speaking-progress-updated";

export interface SpeakingScoreBreakdown {
  fluency: number;
  lexical: number;
  grammar: number;
  pronunciation: number;
  content: number;
  total: number;
  evaluatedAt: string;
}

export interface SpeakingSessionProgress {
  sessionId: string;
  completedSteps: SpeakingStepId[];
  vocabSentences: Record<string, string>;
  firstTranscript: string;
  repetitionTranscript: string;
  feedbackNotes: string;
  evaluations: SpeakingScoreBreakdown[];
  updatedAt: string;
}

export interface SpeakingProgressStore {
  sessions: Record<string, SpeakingSessionProgress>;
  lastActiveLevel: SpeakingCefrLevel;
  lastSessionId?: string;
}

export function createEmptyProgressStore(): SpeakingProgressStore {
  return {
    sessions: {},
    lastActiveLevel: "A1",
  };
}

export function createEmptySessionProgress(sessionId: string): SpeakingSessionProgress {
  return {
    sessionId,
    completedSteps: [],
    vocabSentences: {},
    firstTranscript: "",
    repetitionTranscript: "",
    feedbackNotes: "",
    evaluations: [],
    updatedAt: new Date().toISOString(),
  };
}

export function loadSpeakingProgress(): SpeakingProgressStore {
  if (typeof window === "undefined") {
    return createEmptyProgressStore();
  }
  try {
    const raw = window.localStorage.getItem(SPEAKING_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgressStore();
    const parsed = JSON.parse(raw) as Partial<SpeakingProgressStore>;
    return {
      sessions: parsed.sessions && typeof parsed.sessions === "object" ? parsed.sessions : {},
      lastActiveLevel: parsed.lastActiveLevel ?? "A1",
      lastSessionId: parsed.lastSessionId,
    };
  } catch {
    return createEmptyProgressStore();
  }
}

export function saveSpeakingProgress(store: SpeakingProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SPEAKING_PROGRESS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(
      new CustomEvent(SPEAKING_PROGRESS_EVENT, { detail: store })
    );
  } catch {
    // Ignore quota or storage errors in private browsing modes
  }
}

export function getSessionProgress(
  store: SpeakingProgressStore,
  sessionId: string
): SpeakingSessionProgress {
  return store.sessions[sessionId] ?? createEmptySessionProgress(sessionId);
}

export function updateSessionProgress(
  sessionId: string,
  updater: (current: SpeakingSessionProgress) => SpeakingSessionProgress,
  level?: SpeakingCefrLevel
): SpeakingProgressStore {
  const store = loadSpeakingProgress();
  const current = getSessionProgress(store, sessionId);
  const nextSession = {
    ...updater(current),
    sessionId,
    updatedAt: new Date().toISOString(),
  };
  const nextStore: SpeakingProgressStore = {
    ...store,
    sessions: {
      ...store.sessions,
      [sessionId]: nextSession,
    },
    lastSessionId: sessionId,
    lastActiveLevel: level ?? store.lastActiveLevel,
  };
  saveSpeakingProgress(nextStore);
  return nextStore;
}

export function toggleSessionStep(
  sessionId: string,
  stepId: SpeakingStepId,
  forceValue?: boolean,
  level?: SpeakingCefrLevel
): SpeakingProgressStore {
  return updateSessionProgress(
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

export function recordSessionEvaluation(
  sessionId: string,
  scores: Omit<SpeakingScoreBreakdown, "total" | "evaluatedAt">,
  level?: SpeakingCefrLevel
): SpeakingProgressStore {
  const clamp = (n: number) => Math.max(0, Math.min(20, Math.round(n)));
  const fluency = clamp(scores.fluency);
  const lexical = clamp(scores.lexical);
  const grammar = clamp(scores.grammar);
  const pronunciation = clamp(scores.pronunciation);
  const content = clamp(scores.content);
  const total = fluency + lexical + grammar + pronunciation + content;

  const entry: SpeakingScoreBreakdown = {
    fluency,
    lexical,
    grammar,
    pronunciation,
    content,
    total,
    evaluatedAt: new Date().toISOString(),
  };

  return updateSessionProgress(
    sessionId,
    (current) => {
      const completedSteps = current.completedSteps.includes("repetition")
        ? current.completedSteps
        : [...current.completedSteps, "repetition" as SpeakingStepId];
      return {
        ...current,
        completedSteps,
        evaluations: [entry, ...current.evaluations].slice(0, 20),
      };
    },
    level
  );
}

export function getOverallSpeakingStats(store: SpeakingProgressStore) {
  const totalSessions = ALL_SPEAKING_SESSIONS.length;
  const totalSteps = totalSessions * SPEAKING_STEPS.length;

  let completedSteps = 0;
  let completedSessions = 0;
  const latestScores: number[] = [];

  for (const session of ALL_SPEAKING_SESSIONS) {
    const prog = store.sessions[session.id];
    if (!prog) continue;
    const stepCount = prog.completedSteps.length;
    completedSteps += stepCount;
    if (stepCount >= SPEAKING_STEPS.length) {
      completedSessions += 1;
    }
    if (prog.evaluations.length > 0) {
      latestScores.push(prog.evaluations[0].total);
    }
  }

  const averageScore =
    latestScores.length > 0
      ? Math.round(latestScores.reduce((acc, s) => acc + s, 0) / latestScores.length)
      : null;

  return {
    totalSessions,
    completedSessions,
    totalSteps,
    completedSteps,
    evaluatedSessions: latestScores.length,
    averageScore,
    percentSteps: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
}

export function getLevelSpeakingStats(
  store: SpeakingProgressStore,
  level: SpeakingCefrLevel
) {
  const sessions = ALL_SPEAKING_SESSIONS.filter((s) => s.level === level);
  const totalSessions = sessions.length;
  const totalSteps = totalSessions * SPEAKING_STEPS.length;
  let completedSteps = 0;
  let completedSessions = 0;

  for (const s of sessions) {
    const prog = store.sessions[s.id];
    if (!prog) continue;
    completedSteps += prog.completedSteps.length;
    if (prog.completedSteps.length >= SPEAKING_STEPS.length) {
      completedSessions += 1;
    }
  }

  return {
    totalSessions,
    completedSessions,
    totalSteps,
    completedSteps,
    percent: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
}
