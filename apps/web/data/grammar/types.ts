export type GrammarCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type GrammarStepId =
  | "pretest"
  | "rule"
  | "examples"
  | "controlled"
  | "errorfix"
  | "production"
  | "finaltest";

export interface GrammarStudyStepMeta {
  id: GrammarStepId;
  order: number;
  titleFa: string;
  titleEn: string;
  durationFa: string;
  durationMinutes: number;
  activityFa: string;
  icon: string;
}

export interface GrammarSheetFieldMeta {
  key:
    | "usage"
    | "formula"
    | "forms"
    | "examples"
    | "contrast"
    | "exceptions"
    | "commonMistakes"
    | "personalSentences";
  labelFa: string;
  placeholderFa: string;
}

export interface GrammarLevelMeta {
  level: GrammarCefrLevel;
  sectionNumFa: string;
  titleFa: string;
  subtitleEn: string;
  lessonCount: number;
  goalFa: string;
  focusNoteFa?: string;
  accentHex: string;
  badgeBgHex: string;
  estimatedMinutesRange: string;
}

export interface GrammarExampleSet {
  affirmative: string;
  negative: string;
  question: string;
  noteFa: string;
}

export interface GrammarMistakeComparison {
  wrong: string;
  correct: string;
  reasonFa: string;
}

export interface GrammarDiagnosticItem {
  promptEn: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

export interface GrammarPracticeExercise {
  kind: "fill" | "choice" | "transform";
  instructionFa: string;
  promptEn: string;
  options?: string[];
  answerEn: string;
  hintFa: string;
}

export interface GrammarLesson {
  /** e.g. "a1-01", "a2-06", "c2-16" */
  id: string;
  level: GrammarCefrLevel;
  /** 1-based lesson number within its level */
  lessonNumber: number;
  /** 1-based global index across all 115 lessons */
  globalNumber: number;
  titleFa: string;
  titleEn: string;
  /** Exact syllabus bullet points covered in this lesson */
  subtopics: string[];
  /** Recommended duration in minutes (60 for simpler, 75-90 for complex) */
  recommendedMinutes: number;
  /** True for heavier topics recommended for 2+ sessions */
  multiSessionRecommended?: boolean;
  /** Core structural formula shown in Step 2 & Grammar Sheet */
  formulaEn: string;
  /** Concise usage, meaning, and limits in Persian */
  usageAndLimitsFa: string;
  /** Contrast with similar structures / key exceptions */
  contrastAndExceptionsFa: string;
  /** Positive, negative, and question examples */
  examples: GrammarExampleSet;
  /** Common learner mistake + fix + explanation */
  commonMistake: GrammarMistakeComparison;
  /** Step 1: Pre-test diagnostic question */
  preTest: GrammarDiagnosticItem;
  /** Step 4: Controlled practice items */
  controlledPractice: GrammarPracticeExercise[];
  /** Step 5: Error detection & correction sentences */
  errorCorrections: GrammarMistakeComparison[];
  /** Step 6: Personal production task */
  productionPromptFa: string;
  /** Step 7: Closed-book recall prompt */
  finalRecallPromptFa: string;
}

export interface GrammarWeeklyDay {
  dayIndex: number;
  labelFa: string;
  titleFa: string;
  descriptionFa: string;
  badgeFa: string;
}

export interface GrammarMasteryCriterion {
  key: "recognition" | "explanation" | "construction" | "correction" | "application";
  titleFa: string;
  descriptionFa: string;
  icon: string;
}

export interface GrammarThresholdItem {
  id: string;
  labelFa: string;
  targetPercent?: number;
}

export interface GrammarResourceItem {
  id: string;
  name: string;
  linkLabelFa: string;
  descriptionFa: string;
  url: string;
  badgeFa: string;
  icon: string;
}

export interface WorkedExampleStage {
  stageFa: string;
  titleFa: string;
  pointsFa: string[];
  codeLinesEn?: string[];
  errorItems?: { wrong: string; correct: string; reasonFa: string }[];
}
