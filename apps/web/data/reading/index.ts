import { A1_A2_READING_SESSIONS } from "./levels-a1-a2";
import { B1_B2_READING_SESSIONS } from "./levels-b1-b2";
import { C1_READING_SESSIONS } from "./levels-c1";
import { C2_READING_SESSIONS } from "./levels-c2";
import type { ReadingCefrLevel, ReadingSession } from "./types";

export * from "./types";
export * from "./metadata";

export const ALL_READING_SESSIONS: ReadingSession[] = [
  ...A1_A2_READING_SESSIONS,
  ...B1_B2_READING_SESSIONS,
  ...C1_READING_SESSIONS,
  ...C2_READING_SESSIONS,
];

export function getReadingSessionsByLevel(level: ReadingCefrLevel): ReadingSession[] {
  return ALL_READING_SESSIONS.filter((s) => s.level === level);
}

export function getReadingSessionById(sessionId: string): ReadingSession | undefined {
  return ALL_READING_SESSIONS.find((s) => s.id === sessionId);
}

export function countPassageWords(paragraphs: string[]): number {
  const joined = paragraphs.join(" ").trim();
  if (!joined) return 0;
  return joined.split(/\s+/).filter(Boolean).length;
}

export function getSessionWordCount(session: ReadingSession): number {
  return countPassageWords(session.passage.paragraphs);
}
