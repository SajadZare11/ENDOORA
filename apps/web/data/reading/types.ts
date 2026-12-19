export type ReadingCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type ReadingStepId =
  | "pre-reading"
  | "first-reading"
  | "comprehension"
  | "vocabulary"
  | "critical-reading"
  | "retelling";

export interface ReadingStepMeta {
  id: ReadingStepId;
  order: number;
  titleEn: string;
  titleFa: string;
  activityFa: string;
  durationMinutes: number;
  icon: string;
}

export const READING_STEPS: ReadingStepMeta[] = [
  {
    id: "pre-reading",
    order: 1,
    titleEn: "Pre-reading",
    titleFa: "پیش‌خوانی",
    activityFa: "فعال‌سازی دانش قبلی و پیش‌بینی محتوا",
    durationMinutes: 5,
    icon: "🧭",
  },
  {
    id: "first-reading",
    order: 2,
    titleEn: "First Reading",
    titleFa: "خواندن اولیه",
    activityFa: "خواندن اولیه برای درک کلی و سنجش سرعت",
    durationMinutes: 5,
    icon: "📖",
  },
  {
    id: "comprehension",
    order: 3,
    titleEn: "Comprehension",
    titleFa: "درک مطلب",
    activityFa: "پاسخ به سؤالات درک مطلب و استخراج شواهد",
    durationMinutes: 10,
    icon: "🔎",
  },
  {
    id: "vocabulary",
    order: 4,
    titleEn: "Vocabulary & Language",
    titleFa: "واژگان و زبان",
    activityFa: "تحلیل واژگان کلیدی و ساختارهای زبانی",
    durationMinutes: 10,
    icon: "🧩",
  },
  {
    id: "critical-reading",
    order: 5,
    titleEn: "Critical Reading",
    titleFa: "خواندن انتقادی",
    activityFa: "تحلیل، استنباط و ارزیابی دیدگاه نویسنده",
    durationMinutes: 5,
    icon: "⚖️",
  },
  {
    id: "retelling",
    order: 6,
    titleEn: "Retelling & Review",
    titleFa: "بازگویی و مرور",
    activityFa: "بازگویی محتوا بدون متن و مرور آموخته‌ها",
    durationMinutes: 5,
    icon: "🔁",
  },
];

export interface ReadingSubSkill {
  key: string;
  titleEn: string;
  titleFa: string;
  descriptionFa: string;
  icon: string;
}

export interface ReadingPrinciple {
  titleEn: string;
  titleFa: string;
  descriptionFa: string;
}

export interface ReadingVocabItem {
  phrase: string;
  meaningFa: string;
  /** Optional regex-safe forms appearing in the passage (e.g. conjugated verbs) */
  matchVariants?: string[];
}

export interface ReadingComprehensionQuestion {
  id: string;
  questionEn: string;
  sampleAnswerEn: string;
  evidenceQuoteEn: string;
}

export interface ReadingCriticalQuestion {
  questionEn: string;
  guidanceFa: string;
}

export interface ReadingPassage {
  titleEn: string;
  subtitleEn?: string;
  paragraphs: string[];
}

export interface ReadingSession {
  id: string;
  level: ReadingCefrLevel;
  topicNumber: number;
  titleEn: string;
  titleFa: string;
  textTypeEn: string;
  textTypeFa: string;
  durationMinutes: number;
  targetWordRangeFa: string;
  passage: ReadingPassage;
  preReading: {
    instructionFa: string;
    questions: string[];
    predictionPromptFa: string;
    predictionCount: number;
  };
  firstReading: {
    instructionFa: string;
    focusPointsFa: string[];
  };
  comprehension: {
    instructionFa: string;
    questions: ReadingComprehensionQuestion[];
    extraTaskFa?: string;
    extraTaskSampleEn?: string;
  };
  vocabulary: {
    instructionFa: string;
    items: ReadingVocabItem[];
    grammarFocusTitleFa: string;
    grammarFocusPointsFa: string[];
    grammarMiniGuideFa: string;
  };
  criticalReading: {
    instructionFa: string;
    noteFa?: string;
    questions: ReadingCriticalQuestion[];
  };
  retelling: {
    instructionFa: string;
    connectors?: string[];
    structureTemplate?: string[];
  };
}

export interface ReadingLevelMeta {
  level: ReadingCefrLevel;
  partLabelFa: string;
  titleEn: string;
  titleFa: string;
  levelGoalFa: string;
  expectedAbilityFa: string;
  recommendedWordCountFa: string;
  levelNoteFa?: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
}

export type ReadingRubricKey =
  | "mainIdea"
  | "details"
  | "vocabulary"
  | "inference"
  | "structure"
  | "critical"
  | "fluency";

export interface ReadingRubricCriterion {
  key: ReadingRubricKey;
  titleEn: string;
  titleFa: string;
  maxScore: number;
  descriptionFa: string;
}

export interface ReadingScoreBand {
  min: number;
  max: number;
  rangeLabel: string;
  interpretationFa: string;
  tone: "excellent" | "good" | "fair" | "weak" | "retry";
}

export interface ReadingResourceItem {
  id: string;
  name: string;
  levels: ReadingCefrLevel[];
  levelBadge: string;
  descriptionFa: string;
  url: string;
  ctaLabelFa: string;
  icon: string;
}

export interface LevelUpCriterion {
  key: string;
  skillEn: string;
  skillFa: string;
  targetFa: string;
  rubricKey?: ReadingRubricKey;
  minPercent?: number;
}
