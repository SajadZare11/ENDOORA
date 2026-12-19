export * from "./types";
export * from "./metadata";
export { A1_CULTURE_LESSONS, A1_CAPSTONE } from "./levels-a1";
export { A2_CULTURE_LESSONS, A2_CAPSTONE } from "./levels-a2";
export { B1_CULTURE_LESSONS, B1_CAPSTONE } from "./levels-b1";
export { B2_CULTURE_LESSONS, B2_CAPSTONE } from "./levels-b2";
export { C1_CULTURE_LESSONS, C1_CAPSTONE } from "./levels-c1";
export { C2_CULTURE_LESSONS, C2_CAPSTONE } from "./levels-c2";

import { ALL_CULTURE_LESSONS, ALL_CULTURE_CAPSTONES } from "./catalog";
import type { CulturalThemeId, CultureCapstoneProject, CultureCefrLevel, CultureLesson } from "./types";
export * from "./catalog";

const LESSON_MAP = new Map<string, CultureLesson>(
  ALL_CULTURE_LESSONS.map((lesson) => [lesson.id, lesson])
);

const CAPSTONE_MAP = new Map<string, CultureCapstoneProject>(
  ALL_CULTURE_CAPSTONES.map((capstone) => [capstone.id, capstone])
);

export function getCultureLessonById(id: string): CultureLesson | undefined {
  return LESSON_MAP.get(id);
}

export function getCultureCapstoneById(id: string): CultureCapstoneProject | undefined {
  return CAPSTONE_MAP.get(id);
}

export function getCultureCapstoneByLevel(
  level: CultureCefrLevel
): CultureCapstoneProject | undefined {
  return ALL_CULTURE_CAPSTONES.find((c) => c.level === level);
}

export function getCultureLessonsByLevel(level: CultureCefrLevel): CultureLesson[] {
  return ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === level);
}

export function getCultureLessonsByTheme(themeId: CulturalThemeId): CultureLesson[] {
  return ALL_CULTURE_LESSONS.filter((lesson) =>
    lesson.culturalThemes.includes(themeId)
  );
}

export function getAdjacentCultureLessons(lessonId: string): {
  prev?: CultureLesson;
  next?: CultureLesson;
} {
  const index = ALL_CULTURE_LESSONS.findIndex((item) => item.id === lessonId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? ALL_CULTURE_LESSONS[index - 1] : undefined,
    next:
      index < ALL_CULTURE_LESSONS.length - 1
        ? ALL_CULTURE_LESSONS[index + 1]
        : undefined,
  };
}
