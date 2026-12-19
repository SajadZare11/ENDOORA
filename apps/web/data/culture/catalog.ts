import { A1_CAPSTONE, A1_CULTURE_LESSONS } from "./levels-a1";
import { A2_CAPSTONE, A2_CULTURE_LESSONS } from "./levels-a2";
import { B1_CAPSTONE, B1_CULTURE_LESSONS } from "./levels-b1";
import { B2_CAPSTONE, B2_CULTURE_LESSONS } from "./levels-b2";
import { C1_CAPSTONE, C1_CULTURE_LESSONS } from "./levels-c1";
import { C2_CAPSTONE, C2_CULTURE_LESSONS } from "./levels-c2";
import type {
  CultureCapstoneProject,
  CultureLesson,
} from "./types";

export const ALL_CULTURE_LESSONS: CultureLesson[] = [
  ...A1_CULTURE_LESSONS,
  ...A2_CULTURE_LESSONS,
  ...B1_CULTURE_LESSONS,
  ...B2_CULTURE_LESSONS,
  ...C1_CULTURE_LESSONS,
  ...C2_CULTURE_LESSONS,
];

export const ALL_CULTURE_CAPSTONES: CultureCapstoneProject[] = [
  A1_CAPSTONE,
  A2_CAPSTONE,
  B1_CAPSTONE,
  B2_CAPSTONE,
  C1_CAPSTONE,
  C2_CAPSTONE,
];

export const CULTURE_LESSON_COUNT_FA = ALL_CULTURE_LESSONS.length.toLocaleString("fa-IR");
