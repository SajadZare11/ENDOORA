export type CultureCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type CultureLessonPillarId =
  | "situation"
  | "functional"
  | "cultural"
  | "interaction"
  | "performance";

export type CultureStepId =
  | "observe"
  | "extract"
  | "analyze"
  | "pronunciation"
  | "roleplay"
  | "independent"
  | "notebook";

export type CulturalThemeId =
  | "etiquette"
  | "politeness"
  | "privacy"
  | "social-relations"
  | "time-planning"
  | "work-culture"
  | "academic-culture"
  | "consumer-culture"
  | "food-family"
  | "media-culture"
  | "society-identity"
  | "regional-culture"
  | "civic-institutions"
  | "history-memory";

export type CultureRubricKey =
  | "fluency"
  | "naturalness"
  | "pragmatics"
  | "listening"
  | "interaction"
  | "culturalAwareness"
  | "repairStrategies";

export type CultureReviewDay = 1 | 2 | 4 | 8 | 15 | 30;

export interface CultureLessonPillarMeta {
  id: CultureLessonPillarId;
  order: number;
  titleEn: string;
  titleFa: string;
  descriptionFa: string;
  icon: string;
}

export interface CultureDailyStepMeta {
  id: CultureStepId;
  order: number;
  durationMinutes: number;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  pillarId: CultureLessonPillarId;
  pillarLabelFa: string;
  icon: string;
}

export interface CultureLevelMeta {
  level: CultureCefrLevel;
  sectionNumberFa: string;
  titleFa: string;
  titleEn: string;
  lessonCount: number;
  goalFa: string;
  introFa: string;
  outcomeLabelFa: string;
  outcomeFa: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface DialogueLine {
  speaker: string;
  roleFa: string;
  textEn: string;
  translationFa: string;
  toneNoteFa?: string;
}

export interface FunctionalPhrase {
  phraseEn: string;
  meaningFa: string;
  toneFa: string;
  impliedMeaningFa: string;
  exampleEn: string;
}

export interface PragmaticQuizOption {
  textEn: string;
  isBest: boolean;
  feedbackFa: string;
}

export interface PragmaticQuizItem {
  id: string;
  promptEn: string;
  promptFa: string;
  options: PragmaticQuizOption[];
}

export interface PronunciationReduction {
  writtenEn: string;
  spokenLikeEn: string;
  tipFa: string;
}

export interface RoleplayTurn {
  partnerEn: string;
  hintFa: string;
  sampleReplyEn: string;
}

export interface RoleplayVariant {
  id: string;
  labelFa: string;
  toneFa: string;
  scenarioPromptFa: string;
  turns: RoleplayTurn[];
}

export interface CultureNotebookFields {
  situation: string;
  relationship: string;
  goal: string;
  naturalPhrase: string;
  tone: string;
  nonverbal: string;
  impliedMeaning: string;
  culturalDifference: string;
  exceptionsAndDiversity: string;
}

export interface CultureLesson {
  id: string;
  level: CultureCefrLevel;
  lessonNumber: number;
  globalNumber: number;
  subGroupFa?: string;
  titleFa: string;
  titleEn: string;
  culturalThemes: CulturalThemeId[];
  situation: {
    settingFa: string;
    relationshipFa: string;
    goalFa: string;
    summaryFa: string;
    dialogue: DialogueLine[];
    observationQuestionFa: string;
  };
  functionalPhrases: FunctionalPhrase[];
  culturalContext: {
    coreNormFa: string;
    expectationsFa: string;
    nonverbalFa: string;
    persianContrastFa: string;
    exceptionsFa: string;
    quiz: PragmaticQuizItem[];
  };
  pronunciation: {
    focusFa: string;
    reductions: PronunciationReduction[];
    drillSentences: string[];
  };
  roleplay: {
    instructionFa: string;
    roles: RoleplayVariant[];
  };
  independentTask: {
    taskFa: string;
    targetMinutes: number;
    checklistFa: string[];
  };
  notebookTemplate: CultureNotebookFields;
}

export interface CapstoneScenario {
  id: string;
  titleFa: string;
  settingFa: string;
  rolesFa: string;
  keyExpressionsEn: string[];
  culturalFocusFa: string;
  promptFa: string;
}

export interface CultureCapstoneProject {
  id: string;
  level: CultureCefrLevel;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  durationFa: string;
  scenarios: CapstoneScenario[];
  checklistFa: string[];
}

export interface CulturalThemeMeta {
  id: CulturalThemeId;
  titleFa: string;
  titleEn: string;
  topicsFa: string;
  icon: string;
}

export interface CoreCulturalInsight {
  number: number;
  titleFa: string;
  bodyFa: string;
  sourceNote?: string;
}

export interface UsUkVocabItem {
  id: string;
  usEn: string;
  ukEn: string;
  meaningFa: string;
  contextNoteFa: string;
  miniDialogue: {
    speakerA: string;
    speakerB: string;
  };
}

export interface EverydayIdiomItem {
  phraseEn: string;
  meaningFa: string;
  toneFa: string;
  whenToUseFa: string;
  exampleEn: string;
  cautionFa: string;
}

export interface CultureResourceItem {
  id: string;
  order: number;
  titleEn: string;
  levelRange: string;
  publisherEn: string;
  publisherFa: string;
  descriptionFa: string;
  usageNoteFa?: string;
  links: { labelFa: string; url: string }[];
  icon: string;
}

export interface MovieAnalysisStep {
  order: number;
  titleFa: string;
  detailFa: string;
}

export interface WeeklyPlanDay {
  id: "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";
  dayFa: string;
  activityFa: string;
  focusTagFa: string;
}

export interface ReviewIntervalMeta {
  day: CultureReviewDay;
  labelFa: string;
  activityFa: string;
}

export interface CultureRubricCriterion {
  key: CultureRubricKey;
  titleEn: string;
  titleFa: string;
  questionFa: string;
  maxScore: 5;
}

export interface NotebookFieldMeta {
  key: keyof CultureNotebookFields;
  labelFa: string;
  placeholderFa: string;
  guideFa: string;
}
