import type { CefrLevel } from "../../data/skills/games/types";

export const STREET_SECONDS = 120;
export const getVocabStageTimeLimit = (stage: number) => stage === 2 ? 35 : stage === 3 ? 30 : 40;
export const getVocabStagePassThreshold = (stage: number) => stage <= 2 ? 5 : 6;

export function vocabularyResult(cefr: CefrLevel, stage: number, correct: number, attempts: number) {
  if (correct < 0 || correct > attempts || attempts <= 0) return { accuracy: 0, passed: false, stars: 0 };
  const accuracy = Math.round(100 * correct / attempts);
  const passed = cefr === "A1" ? correct >= 10 && accuracy >= 70
    : cefr === "C1" || cefr === "C2" ? correct === 4 && accuracy >= 70
    : correct >= getVocabStagePassThreshold(stage);
  const stars = !passed ? 0 : accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : 1;
  return { accuracy, passed, stars };
}
