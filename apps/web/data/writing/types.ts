export type WritingCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type WritingStepId =
  | "idea-generation"
  | "planning"
  | "first-draft"
  | "language-development"
  | "editing"
  | "final-writing";

export interface WritingStepMeta {
  id: WritingStepId;
  order: number;
  titleEn: string;
  titleFa: string;
  durationMinutes: number;
  goalFa: string;
  icon: string;
}

export const WRITING_STEPS: WritingStepMeta[] = [
  {
    id: "idea-generation",
    order: 1,
    titleEn: "Idea Generation",
    titleFa: "تولید و گسترش ایده‌ها",
    durationMinutes: 5,
    goalFa: "تولید و گسترش ایده‌ها قبل از نوشتن",
    icon: "💡",
  },
  {
    id: "planning",
    order: 2,
    titleEn: "Planning & Organization",
    titleFa: "طراحی ساختار متن",
    durationMinutes: 5,
    goalFa: "طراحی ساختار پاراگراف یا مقاله و ترتیب استدلال‌ها",
    icon: "🗂️",
  },
  {
    id: "first-draft",
    order: 3,
    titleEn: "First Draft",
    titleFa: "نوشتن نسخه اولیه",
    durationMinutes: 15,
    goalFa: "نوشتن نسخه اولیه کامل بدون وسواس و توقف",
    icon: "✍️",
  },
  {
    id: "language-development",
    order: 4,
    titleEn: "Language Development",
    titleFa: "ارتقای زبان و ساختار",
    durationMinutes: 10,
    goalFa: "ارتقای واژگان، گرامر، تنوع جمله‌سازی و لحن",
    icon: "✨",
  },
  {
    id: "editing",
    order: 5,
    titleEn: "Editing & Critical Review",
    titleFa: "ویرایش و بازبینی انتقادی",
    durationMinutes: 10,
    goalFa: "اصلاح خطاها و ارزیابی کیفیت و منطق متن",
    icon: "🔍",
  },
  {
    id: "final-writing",
    order: 6,
    titleEn: "Final Writing & Reflection",
    titleFa: "بازنویسی نهایی و بازتاب",
    durationMinutes: 5,
    goalFa: "بازنویسی نهایی و ثبت ۳ نکته کلیدی یادگیری",
    icon: "📜",
  },
];

export const CORE_IDEA_QUESTIONS_EN = [
  "What do I already know about this topic?",
  "What are three relevant ideas?",
  "Can I provide an example?",
  "What is my main message?",
];

export const ADVANCED_IDEA_TIP_FA =
  "در سطوح بالاتر (B2 تا C2) علاوه بر ایده‌های اصلی، باید بتوانی ایده‌های متضاد، استثناها، پیامدها و دیدگاه‌های مختلف را نیز پیدا کنی.";

export const LANGUAGE_DEV_CHECKPOINTS: { key: string; titleEn: string; titleFa: string }[] = [
  { key: "vocab-range", titleEn: "Vocabulary range and precision", titleFa: "گستردگی و دقت واژگان" },
  { key: "grammar-accuracy", titleEn: "Grammatical accuracy", titleFa: "دقت ساختارهای گرامری" },
  { key: "sentence-variety", titleEn: "Sentence variety", titleFa: "تنوع در طول و نوع جملات" },
  { key: "cohesive-devices", titleEn: "Cohesive devices", titleFa: "کلمات ربط و انسجام متن" },
  { key: "collocations", titleEn: "Collocations", titleFa: "همنشین‌های طبیعی واژگان" },
  { key: "register", titleEn: "Appropriate register", titleFa: "تناسب لحن رسمی یا غیررسمی" },
];

export const CORE_CRITICAL_REVIEW_QUESTIONS_FA = [
  "آیا متن من دقیقاً به سؤال و وظیفه نوشتاری پاسخ می‌دهد؟",
  "آیا ایده‌ها منطقی، منسجم و مرتبط با موضوع هستند؟",
  "آیا جمله‌ای تکراری، زائد یا غیرضروری در متن دارم؟",
  "آیا مثال‌ها واقعاً از ادعاها و استدلال‌ها پشتیبانی می‌کنند؟",
  "آیا متن طبیعی، روان و برای خواننده کاملاً قابل فهم است؟",
];

export interface WritingOutlineField {
  id: string;
  labelEn: string;
  labelFa: string;
  placeholderEn: string;
}

export interface WritingVocabItem {
  phrase: string;
  meaningFa: string;
  exampleEn: string;
}

export interface WritingGrammarFocus {
  pattern: string;
  noteFa: string;
}

export interface WritingSession {
  id: string;
  level: WritingCefrLevel;
  topicNumber: number;
  titleEn: string;
  titleFa: string;
  genreFa: string;
  durationMinutes: number;
  minWords: number;
  maxWords: number;
  taskFa: string;
  taskPromptEn: string;
  ideaGeneration: {
    instructionFa: string;
    guidingQuestionsEn: string[];
    starterChips: string[];
  };
  planning: {
    instructionFa: string;
    structureNoteFa: string;
    outlineFields: WritingOutlineField[];
  };
  firstDraft: {
    instructionFa: string;
    draftTipFa: string;
  };
  languageDevelopment: {
    instructionFa: string;
    registerNoteFa: string;
    vocabItems: WritingVocabItem[];
    grammarFocus: WritingGrammarFocus[];
    cohesiveDevices: string[];
  };
  editing: {
    instructionFa: string;
    checklistFa: string[];
  };
  finalWriting: {
    instructionFa: string;
    recommendBlindRewrite?: boolean;
    modelAnswerEn: string;
    modelStructuralNotesFa: string[];
  };
}

export interface WritingLevelMeta {
  level: WritingCefrLevel;
  titleEn: string;
  titleFa: string;
  levelGoalFa: string;
  wordRangeFa: string;
  characteristicsFa: string[];
  accentColor: string;
  badgeBg: string;
  badgeText: string;
}

export type WritingRubricKey =
  | "taskAchievement"
  | "organization"
  | "coherenceCohesion"
  | "grammar"
  | "vocabulary"
  | "styleRegister";

export interface WritingRubricCriterion {
  key: WritingRubricKey;
  titleEn: string;
  titleFa: string;
  maxScore: number;
  descriptionFa: string;
}

export interface ScoreTier {
  min: number;
  max: number;
  labelFa: string;
  descriptionFa: string;
  tone: "excellent" | "good" | "acceptable" | "needs-work" | "foundational";
}

export interface LevelUpCriterion {
  id: string;
  titleEn: string;
  titleFa: string;
  targetFa: string;
  rubricKey?: WritingRubricKey;
  minPercent?: number;
}

export interface DailyScheduleItem {
  activityFa: string;
  minutes: number;
  noteFa: string;
}

export interface WeeklyScheduleItem {
  dayKey: string;
  dayFa: string;
  activityFa: string;
  focusFa: string;
  isSpecial?: boolean;
}

export interface WritingResource {
  id: string;
  name: string;
  cefrRange: string;
  descriptionFa: string;
  ctaLabel: string;
  url: string;
  icon: string;
  badgeFa: string;
}

export interface WritingBranch {
  id: string;
  order: number;
  titleEn: string;
  titleFa: string;
  examplesFa: string;
  focusFa: string;
  icon: string;
  internalHref?: string;
  internalLabelFa?: string;
}
