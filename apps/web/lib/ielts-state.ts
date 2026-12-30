import type {
  ExamAttempt,
  IeltsExam,
  IeltsSkill,
} from "@endoora/contracts";
import {
  getActiveUserId,
  getScopedStorageKey,
  scopedLocalStorage,
} from "./client-storage.ts";

const STORAGE_PREFIX = "ielts_attempt_";
const ATTEMPTS_INDEX_KEY = "ielts_attempts_index";

export function getStorageKey(
  attemptId: string,
  userId?: string | null
): string {
  return getScopedStorageKey(`${STORAGE_PREFIX}${attemptId}`, userId);
}

type RoomDraft = {
  answers: Record<number, string | string[]>;
  flagged: number[];
  secondsRemaining: number;
  question?: number;
  deadline?: number;
  playback?: Record<string, number>;
};

export function readRoomDraft(key: string, owner: string | null, duration: number): RoomDraft | null {
  try {
    const raw = scopedLocalStorage.getItem(key, owner);
    if (!raw) return null;
    const draft: RoomDraft = JSON.parse(raw);
    const validNumber = (n: number) => Number.isInteger(n) && n >= 1 && n <= 40;
    if (!Number.isInteger(draft.secondsRemaining) || draft.secondsRemaining < 0 ||
        draft.secondsRemaining > duration || !Array.isArray(draft.flagged) ||
        !draft.flagged.every(validNumber) || !draft.answers || typeof draft.answers !== "object" ||
        Array.isArray(draft.answers) || !Object.entries(draft.answers).every(([n, v]) =>
          validNumber(Number(n)) && (typeof v === "string" ||
            (Array.isArray(v) && v.every(item => typeof item === "string"))))) return null;
    if (draft.deadline !== undefined && (!Number.isSafeInteger(draft.deadline) ||
        draft.deadline > Date.now() + duration * 1000)) return null;
    if (draft.playback !== undefined && (!draft.playback || typeof draft.playback !== "object" ||
        !Object.values(draft.playback).every(n => Number.isFinite(n) && n >= -1 && n <= duration))) return null;
    return { ...draft, question: validNumber(draft.question ?? 0) ? draft.question : 1 };
  } catch {
    return null;
  }
}

function attemptIds(owner: string | null): string[] {
  const raw = scopedLocalStorage.getItem(ATTEMPTS_INDEX_KEY, owner);
  if (!raw) return [];
  const ids: unknown = JSON.parse(raw);
  if (!Array.isArray(ids) || !ids.every(id => typeof id === "string")) {
    throw new Error("Unreadable IELTS history");
  }
  return ids;
}

export function saveAttemptToStorage(
  attempt: ExamAttempt,
  userId?: string | null
): boolean {
  try {
    const owner = userId === undefined ? getActiveUserId() : userId;
    const key = STORAGE_PREFIX + attempt.id;
    const ids = attemptIds(owner);
    const serialized = JSON.stringify({ ...attempt, user_id: owner || "guest" });
    // The shared storage wrapper can silently fail when the browser quota is exhausted.
    const previous = scopedLocalStorage.getItem(key, owner);
    scopedLocalStorage.setItem(key, serialized, owner);
    if (scopedLocalStorage.getItem(key, owner) !== serialized) return false;
    if (ids.includes(attempt.id)) return true;

    const index = JSON.stringify([attempt.id, ...ids].slice(0, 50));
    scopedLocalStorage.setItem(ATTEMPTS_INDEX_KEY, index, owner);
    if (scopedLocalStorage.getItem(ATTEMPTS_INDEX_KEY, owner) === index) return true;
    // Roll back only our own new, unindexed result. Preserve all earlier attempts.
    if (!previous) scopedLocalStorage.removeItem(key, owner);
    return false;
  } catch (err) {
    console.warn("Failed to persist IELTS attempt to scoped storage", err);
    return false;
  }
}

export function loadAttemptFromStorage(
  attemptId: string,
  userId?: string | null
): ExamAttempt | null {
  try {
    const effectiveUserId =
      userId !== undefined ? userId : getActiveUserId();
    const data = scopedLocalStorage.getItem(
      `${STORAGE_PREFIX}${attemptId}`,
      effectiveUserId
    );
    if (!data) return null;
    return JSON.parse(data) as ExamAttempt;
  } catch {
    return null;
  }
}

export function listAttemptsFromStorage(userId?: string | null): ExamAttempt[] {
  try {
    const effectiveUserId =
      userId !== undefined ? userId : getActiveUserId();
    const ids = attemptIds(effectiveUserId);
    const list: ExamAttempt[] = [];
    for (const id of ids) {
      const attempt = loadAttemptFromStorage(id, effectiveUserId);
      if (attempt) list.push(attempt);
    }
    return list;
  } catch {
    return [];
  }
}

export function createNewAttempt(
  exam: IeltsExam,
  skill: IeltsSkill | "full" = "reading",
  userId?: string | null
): ExamAttempt {
  const attemptId = `attempt_${exam.id}_${skill}_${Date.now()}`;
  const now = new Date().toISOString();
  const effectiveUserId =
    userId === undefined ? getActiveUserId() : userId;

  const attempt: ExamAttempt = {
    id: attemptId,
    user_id: effectiveUserId || "guest",
    exam_id: exam.id,
    exam_title: exam.title,
    category: exam.category,
    skill,
    status: "in_progress",
    started_at: now,
    time_spent_seconds: 0,
    user_answers: {},
    flagged_questions: [],
  };

  saveAttemptToStorage(attempt, effectiveUserId);
  return attempt;
}
