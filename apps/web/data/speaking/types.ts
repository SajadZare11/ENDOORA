export type SpeakingCefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type SpeakingStepId =
  | "listening"
  | "shadowing"
  | "vocabulary"
  | "first-speaking"
  | "feedback"
  | "repetition";

export interface SpeakingStepMeta {
  id: SpeakingStepId;
  order: number;
  titleEn: string;
  titleFa: string;
  durationMinutes: number;
  icon: string;
}

export const SPEAKING_STEPS: SpeakingStepMeta[] = [
  { id: "listening", order: 1, titleEn: "Listening", titleFa: "شنیدار هدفمند", durationMinutes: 5, icon: "🎧" },
  { id: "shadowing", order: 2, titleEn: "Shadowing", titleFa: "تقلید هم‌زمان", durationMinutes: 5, icon: "🗣️" },
  { id: "vocabulary", order: 3, titleEn: "Vocabulary", titleFa: "واژگان کاربردی", durationMinutes: 3, icon: "📚" },
  { id: "first-speaking", order: 4, titleEn: "First Speaking", titleFa: "صحبت اول", durationMinutes: 5, icon: "🎙️" },
  { id: "feedback", order: 5, titleEn: "Feedback", titleFa: "تحلیل و بازخورد", durationMinutes: 5, icon: "🔍" },
  { id: "repetition", order: 6, titleEn: "Repetition", titleFa: "ارائه دوم (بهبودیافته)", durationMinutes: 7, icon: "🔁" },
];

export interface ListeningScriptLine {
  speaker: string;
  textEn: string;
}

export interface VocabPhrase {
  phrase: string;
  meaningFa: string;
}

export interface SpeakingSession {
  id: string;
  level: SpeakingCefrLevel;
  topicNumber: number;
  titleEn: string;
  titleFa: string;
  durationMinutes: number;
  listening: {
    instructionFa: string;
    focusPoints?: string[];
    keyPhrases?: string[];
    audioTitleEn: string;
    script: ListeningScriptLine[];
  };
  shadowing: {
    instructionFa: string;
    sentences: string[];
  };
  vocabulary: {
    instructionFa: string;
    items: VocabPhrase[];
  };
  firstSpeaking: {
    instructionFa: string;
    minMinutes?: number;
    questions: string[];
  };
  feedback: {
    instructionFa: string;
    checklistFa: string[];
  };
  repetition: {
    instructionFa: string;
  };
}

export interface SpeakingLevelMeta {
  level: SpeakingCefrLevel;
  partLabelFa: string;
  titleEn: string;
  titleFa: string;
  levelGoalFa: string;
  finalGoalFa: string;
  sessionDurationFa: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface AssessmentCriterion {
  key: "fluency" | "lexical" | "grammar" | "pronunciation" | "content";
  titleEn: string;
  titleFa: string;
  maxScore: number;
  descriptionFa: string;
}

export type SpeakingAudioAccent = "en-US" | "en-GB";

export type SpeakingAudioTrackKey =
  | "listening"
  | "shadowing"
  | "vocabulary"
  | "questions";

export interface SpeakingAudioSegmentTiming {
  index: number;
  startSeconds: number;
  endSeconds: number;
  voice?: string;
}

export interface SpeakingAudioTrackManifest {
  url: string;
  durationSeconds: number;
  segments: SpeakingAudioSegmentTiming[];
  voices?: Record<string, string>;
}

export interface SpeakingAccentAudioManifest {
  accent: SpeakingAudioAccent;
  engine: "kokoro-82m";
  listening: SpeakingAudioTrackManifest;
  shadowing: SpeakingAudioTrackManifest;
  vocabulary: SpeakingAudioTrackManifest;
  questions: SpeakingAudioTrackManifest;
}

export interface SpeakingSessionAudioManifest {
  sessionId: string;
  level: SpeakingCefrLevel;
  accents: Partial<Record<SpeakingAudioAccent, SpeakingAccentAudioManifest>>;
}
