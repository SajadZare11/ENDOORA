export type VocabCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type VocabStepId =
  | "review-previous"
  | "new-input"
  | "extraction"
  | "deep-analysis"
  | "active-recall"
  | "production"
  | "fluency-log";

export interface VocabStepMeta {
  id: VocabStepId;
  order: number;
  titleEn: string;
  titleFa: string;
  durationMinutes: number;
  summaryFa: string;
  icon: string;
}

export const VOCAB_DAILY_STEPS: VocabStepMeta[] = [
  {
    id: "review-previous",
    order: 1,
    titleEn: "Previous Review",
    titleFa: "مرور واژگان قبلی",
    durationMinutes: 10,
    summaryFa: "بازیابی واژگان قبلی از لایتنر بدون نگاه کردن به پاسخ",
    icon: "🔄",
  },
  {
    id: "new-input",
    order: 2,
    titleEn: "New Input",
    titleFa: "دریافت محتوای جدید",
    durationMinutes: 12,
    summaryFa: "مطالعه متن سطح‌بندی‌شده و گوش دادن + Shadowing فایل صوتی",
    icon: "📖",
  },
  {
    id: "extraction",
    order: 3,
    titleEn: "Extraction",
    titleFa: "استخراج واژگان جدید",
    durationMinutes: 5,
    summaryFa: "انتخاب کلمات و ترکیب‌های پرکاربرد (Chunks & Collocations)",
    icon: "🧲",
  },
  {
    id: "deep-analysis",
    order: 4,
    titleEn: "Deep Analysis",
    titleFa: "تحلیل عمیق واژگان",
    durationMinutes: 15,
    summaryFa: "تشکیل پرونده واژگانی، هم‌آیی، الگوی دستوری و ارسال به لایتنر",
    icon: "🔬",
  },
  {
    id: "active-recall",
    order: 5,
    titleEn: "Active Recall",
    titleFa: "تمرین بازیابی فعال",
    durationMinutes: 8,
    summaryFa: "۵ نوع آزمون بازیابی بدون کمک (معنی، تعریف، جای خالی، جمله، شنیدار)",
    icon: "🧠",
  },
  {
    id: "production",
    order: 6,
    titleEn: "Language Production",
    titleFa: "تولید زبان (گفتار و نوشتار)",
    durationMinutes: 15,
    summaryFa: "ضبط Speaking (۲ تا ۵ دقیقه) و نوشتن متن با حداقل ۷۰٪ واژگان هدف",
    icon: "🎙️",
  },
  {
    id: "fluency-log",
    order: 7,
    titleEn: "Fluency & Log",
    titleFa: "تمرین روانی و ثبت نتیجه",
    durationMinutes: 5,
    summaryFa: "بیان روان‌تر بدون یادداشت، ثبت واژگان ضعیف و ارزیابی روز هفتم",
    icon: "⚡",
  },
];

export type VocabRegister =
  | "neutral"
  | "informal"
  | "formal"
  | "academic"
  | "literary"
  | "colloquial";

export type VocabPartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "phrase"
  | "preposition"
  | "other";

export interface VocabDossierItem {
  /** Stable globally-unique ID, e.g. "vocab-a1-1-name" */
  id: string;
  /** Target word or lexical chunk, e.g. "Reliable" or "Make a decision" */
  word: string;
  partOfSpeech: VocabPartOfSpeech;
  partOfSpeechFa: string;
  /** IPA transcription, e.g. "/rɪˈlaɪ.ə.bəl/" */
  ipa: string;
  /** Natural Persian meaning */
  meaningFa: string;
  /** Learner-friendly English definition */
  englishDefinition: string;
  /** Related morphological family items, e.g. ["Rely (v)", "Reliability (n)", "Reliably (adv)"] */
  wordFamily: string[];
  /** Natural collocations & lexical chunks */
  collocations: string[];
  /** Grammatical pattern or preposition usage */
  grammarPattern: string;
  /** Close synonyms */
  synonyms: string[];
  /** Nuance / comparison note in Persian (especially rich in B1–C2) */
  nuanceNoteFa?: string;
  /** Opposites / antonyms */
  antonyms: string[];
  /** Formal / Neutral / Academic / Informal / Literary */
  register: VocabRegister;
  /** Natural example sentence using the word in context */
  contextExample: string;
  /** Persian translation of the context example */
  contextTranslationFa: string;
  /** Gap-fill sentence with "______" placeholder for Active Recall */
  gapSentenceEn: string;
  /** Expected fill-in answer (defaults to word if omitted) */
  gapAnswer?: string;
  /** Short Persian contextual hint for recall / Leitner */
  situationHintFa: string;
}

export interface VocabDialogueLine {
  speaker: string;
  textEn: string;
}

export interface VocabTopicSession {
  /** URL slug ID, e.g. "a1-1-personal-information" */
  id: string;
  level: VocabCefrLevel;
  /** 1..6 within the CEFR level */
  topicNumber: number;
  /** Clean visual badge icon (replaces expiring external image URLs) */
  icon: string;
  titleEn: string;
  titleFa: string;
  shortDescFa: string;
  expectedOutcomeFa: string;
  /** Step 2: Reading text (~98% comprehensible, naturally embeds target words) */
  reading: {
    titleEn: string;
    sourceNoteFa: string;
    paragraphsEn: string[];
    gistQuestionFa: string;
  };
  /** Step 2 & 5: Audio dialogue / monologue script */
  listening: {
    titleEn: string;
    instructionFa: string;
    script: VocabDialogueLine[];
    shadowingSentences: string[];
  };
  /** Step 3: Extraction guidance */
  extractionTipsFa: string;
  /** Step 4: Deep analysis focus (contrasts & key patterns from the curriculum) */
  analysisFocusFa: string;
  /** Step 5: Sentence practice prompt */
  sentencePracticeFa: string;
  /** Step 6: Production prompts */
  speaking: {
    instructionFa: string;
    minMinutes: number;
    maxMinutes: number;
    guidingQuestionsEn: string[];
  };
  writing: {
    instructionFa: string;
    targetWordsMin: number;
    targetWordsMax: number;
    starterHintEn: string;
  };
  /** Section 4: Multi-week rotation angles for repeating the same topic with fresh content */
  weeklyRotationAnglesFa: string[];
  /** All target words / phrases for this topic (11–12 items) */
  words: VocabDossierItem[];
}

export interface VocabLevelMeta {
  level: VocabCefrLevel;
  orderLabelFa: string;
  titleEn: string;
  titleFa: string;
  goalFa: string;
  mainFocusFa: string;
  dailyTargetUnitsFa: string;
  writingTargetFa: string;
  writingMinWords: number;
  writingMaxWords: number;
  focusPointsFa: string[];
  roadmapSummaryFa: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface VocabEvaluationCriterion {
  key:
    | "recognition"
    | "recall"
    | "pronunciation"
    | "collocation"
    | "context"
    | "production"
    | "retention";
  titleEn: string;
  titleFa: string;
  questionFa: string;
}

export type VocabAudioAccent = "en-US" | "en-GB";

export interface VocabAudioSegmentTiming {
  index: number;
  startSeconds: number;
  endSeconds: number;
  voice?: string;
}

export interface VocabAudioTrackManifest {
  url: string;
  durationSeconds: number;
  segments: VocabAudioSegmentTiming[];
  voices?: Record<string, string>;
}

export interface VocabAccentAudioManifest {
  accent: VocabAudioAccent;
  engine: "kokoro-82m";
  listening: VocabAudioTrackManifest;
  shadowing: VocabAudioTrackManifest;
  words: VocabAudioTrackManifest;
}

export interface VocabTopicAudioManifest {
  topicId: string;
  level: VocabCefrLevel;
  accents: Partial<Record<VocabAudioAccent, VocabAccentAudioManifest>>;
}
