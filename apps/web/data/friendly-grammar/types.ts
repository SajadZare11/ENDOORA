export type FriendlyCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface FriendlyGrammarExample {
  en: string;
  fa: string;
  highlight: string;
}

export interface FriendlyTinyExercise {
  promptEn: string;
  promptFa: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  praiseFa: string;
  tipFa: string;
}

export interface FriendlySpeakingTask {
  promptFa: string;
  starterEn: string;
  sampleAnswerEn: string;
  sampleAnswerFa: string;
  targetKeywords: string[];
}

export interface FriendlyGrammarTopic {
  id: string;
  level: FriendlyCefrLevel;
  order: number;
  shortLabelFa: string;
  titleFa: string;
  titleEn: string;
  emoji: string;
  simpleExample: FriendlyGrammarExample;
  eli5Fa: string;
  tinyExercise: FriendlyTinyExercise;
  speaking: FriendlySpeakingTask;
}

export interface FriendlyLevelMeta {
  level: FriendlyCefrLevel;
  nameFa: string;
  taglineFa: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  ringIndex: number;
}
