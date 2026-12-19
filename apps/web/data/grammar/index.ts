import { A1_LESSONS, A2_LESSONS } from "./lessons-a1-a2";
import { B1_LESSONS, B2_LESSONS } from "./lessons-b1-b2";
import { C1_LESSONS, C2_LESSONS } from "./lessons-c1-c2";
import { GRAMMAR_LEVELS } from "./metadata";
import type { GrammarCefrLevel, GrammarLesson, GrammarLevelMeta } from "./types";

export * from "./types";
export * from "./metadata";

export const ALL_GRAMMAR_LESSONS: GrammarLesson[] = [
  ...A1_LESSONS,
  ...A2_LESSONS,
  ...B1_LESSONS,
  ...B2_LESSONS,
  ...C1_LESSONS,
  ...C2_LESSONS,
];

export const TOTAL_GRAMMAR_LESSONS = ALL_GRAMMAR_LESSONS.length; // 115

const LESSON_BY_ID = new Map<string, GrammarLesson>(
  ALL_GRAMMAR_LESSONS.map((lesson) => [lesson.id, lesson])
);

const LESSONS_BY_LEVEL: Record<GrammarCefrLevel, GrammarLesson[]> = {
  A1: A1_LESSONS,
  A2: A2_LESSONS,
  B1: B1_LESSONS,
  B2: B2_LESSONS,
  C1: C1_LESSONS,
  C2: C2_LESSONS,
};

export function getGrammarLessonById(id: string): GrammarLesson | undefined {
  return LESSON_BY_ID.get(id);
}

export function getGrammarLessonsByLevel(
  level: GrammarCefrLevel
): GrammarLesson[] {
  return LESSONS_BY_LEVEL[level] ?? [];
}

export function getGrammarLevelMeta(level: GrammarCefrLevel): GrammarLevelMeta {
  return (
    GRAMMAR_LEVELS.find((meta) => meta.level === level) ?? GRAMMAR_LEVELS[0]
  );
}

export function getAdjacentGrammarLessons(id: string): {
  prev: GrammarLesson | null;
  next: GrammarLesson | null;
} {
  const index = ALL_GRAMMAR_LESSONS.findIndex((l) => l.id === id);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_GRAMMAR_LESSONS[index - 1] : null,
    next:
      index < ALL_GRAMMAR_LESSONS.length - 1
        ? ALL_GRAMMAR_LESSONS[index + 1]
        : null,
  };
}
