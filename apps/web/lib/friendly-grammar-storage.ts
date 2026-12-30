"use client";

import { getScopedStorageKey, scopedLocalStorage } from "@/lib/client-storage";

export interface FriendlyTopicProgress {
  exerciseDone: boolean;
  speakingDone: boolean;
  updatedAt?: string;
}

export type FriendlyGrammarProgressMap = Record<string, FriendlyTopicProgress>;

export type FriendlyTopicStatus = "none" | "partial" | "completed";

const STORAGE_BASE_KEY = "endoora_friendly_grammar_progress_v1";
const EMPTY_PROGRESS: FriendlyGrammarProgressMap = Object.freeze({});

const listeners = new Set<() => void>();
let cachedKey: string | null = null;
let cachedRaw: string | null = null;
let cachedProgress: FriendlyGrammarProgressMap = EMPTY_PROGRESS;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function parseProgress(raw: string | null): FriendlyGrammarProgressMap {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return EMPTY_PROGRESS;
    }
    const clean: FriendlyGrammarProgressMap = {};
    for (const [topicId, value] of Object.entries(parsed)) {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const record = value as Record<string, unknown>;
        const exerciseDone = Boolean(record.exerciseDone);
        const speakingDone = Boolean(record.speakingDone);
        if (exerciseDone || speakingDone) {
          clean[topicId] = {
            exerciseDone,
            speakingDone,
            ...(typeof record.updatedAt === "string"
              ? { updatedAt: record.updatedAt }
              : {}),
          };
        }
      }
    }
    return Object.keys(clean).length > 0 ? clean : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function getFriendlyGrammarStorageKey(): string {
  return getScopedStorageKey(STORAGE_BASE_KEY);
}

export function loadFriendlyGrammarProgress(): FriendlyGrammarProgressMap {
  if (typeof window === "undefined") {
    return EMPTY_PROGRESS;
  }
  const currentKey = getFriendlyGrammarStorageKey();
  const raw = scopedLocalStorage.getItem(STORAGE_BASE_KEY);
  if (currentKey === cachedKey && raw === cachedRaw) {
    return cachedProgress;
  }
  cachedKey = currentKey;
  cachedRaw = raw;
  cachedProgress = parseProgress(raw);
  return cachedProgress;
}

export function getFriendlyGrammarServerSnapshot(): FriendlyGrammarProgressMap {
  return EMPTY_PROGRESS;
}

export function subscribeFriendlyGrammarProgress(
  listener: () => void
): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const handleExternalChange = () => {
    cachedKey = null;
    cachedRaw = null;
    listener();
  };
  window.addEventListener("storage", handleExternalChange);
  window.addEventListener("endoora:auth-user-changed", handleExternalChange);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleExternalChange);
    window.removeEventListener(
      "endoora:auth-user-changed",
      handleExternalChange
    );
  };
}

export function saveFriendlyGrammarProgress(
  progress: FriendlyGrammarProgressMap
): void {
  const serialized = JSON.stringify(progress);
  scopedLocalStorage.setItem(STORAGE_BASE_KEY, serialized);
  cachedKey = getFriendlyGrammarStorageKey();
  cachedRaw = serialized;
  cachedProgress = progress;
  notifyListeners();
}

export function getTopicProgress(
  progress: FriendlyGrammarProgressMap,
  topicId: string
): FriendlyTopicProgress {
  return progress[topicId] ?? { exerciseDone: false, speakingDone: false };
}

export function updateTopicProgress(
  topicId: string,
  patch: Partial<Pick<FriendlyTopicProgress, "exerciseDone" | "speakingDone">>
): FriendlyGrammarProgressMap {
  const current = loadFriendlyGrammarProgress();
  const prev = getTopicProgress(current, topicId);
  const nextEntry: FriendlyTopicProgress = {
    exerciseDone: patch.exerciseDone ?? prev.exerciseDone,
    speakingDone: patch.speakingDone ?? prev.speakingDone,
    updatedAt: new Date().toISOString(),
  };

  const next: FriendlyGrammarProgressMap = {
    ...current,
    [topicId]: nextEntry,
  };
  saveFriendlyGrammarProgress(next);
  return next;
}

export function markTopicExerciseDone(
  topicId: string,
  done = true
): FriendlyGrammarProgressMap {
  return updateTopicProgress(topicId, { exerciseDone: done });
}

export function markTopicSpeakingDone(
  topicId: string,
  done = true
): FriendlyGrammarProgressMap {
  return updateTopicProgress(topicId, { speakingDone: done });
}

export function toggleTopicExercise(
  topicId: string
): FriendlyGrammarProgressMap {
  const prev = getTopicProgress(loadFriendlyGrammarProgress(), topicId);
  return updateTopicProgress(topicId, { exerciseDone: !prev.exerciseDone });
}

export function toggleTopicSpeaking(
  topicId: string
): FriendlyGrammarProgressMap {
  const prev = getTopicProgress(loadFriendlyGrammarProgress(), topicId);
  return updateTopicProgress(topicId, { speakingDone: !prev.speakingDone });
}

export function getCompletedTopicIds(
  progress: FriendlyGrammarProgressMap
): Set<string> {
  const completed = new Set<string>();
  for (const [topicId, entry] of Object.entries(progress)) {
    if (entry.exerciseDone && entry.speakingDone) {
      completed.add(topicId);
    }
  }
  return completed;
}

export function getPartialTopicIds(
  progress: FriendlyGrammarProgressMap
): Set<string> {
  const partial = new Set<string>();
  for (const [topicId, entry] of Object.entries(progress)) {
    if (
      (entry.exerciseDone || entry.speakingDone) &&
      !(entry.exerciseDone && entry.speakingDone)
    ) {
      partial.add(topicId);
    }
  }
  return partial;
}

export function getTopicCompletionStatus(
  progress: FriendlyGrammarProgressMap,
  topicId: string
): FriendlyTopicStatus {
  const entry = progress[topicId];
  if (!entry) return "none";
  if (entry.exerciseDone && entry.speakingDone) return "completed";
  if (entry.exerciseDone || entry.speakingDone) return "partial";
  return "none";
}

export function getPartialTopicCount(
  progress: FriendlyGrammarProgressMap
): number {
  let count = 0;
  for (const entry of Object.values(progress)) {
    if ((entry.exerciseDone || entry.speakingDone) && !(entry.exerciseDone && entry.speakingDone)) {
      count += 1;
    }
  }
  return count;
}
