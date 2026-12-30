export type HighSchoolGradeSlug = "grade-10" | "grade-11" | "grade-12";

export type AudioSectionKey =
  | "conversation"
  | "new_words"
  | "reading"
  | "listening_speaking"
  | "what_you_learned"
  | "workbook"
  | "other";

export interface AudioSectionInfo {
  key: AudioSectionKey;
  labelFa: string;
  labelEn: string;
  order: number;
}

export const AUDIO_SECTIONS: Record<AudioSectionKey, AudioSectionInfo> = {
  conversation: {
    key: "conversation",
    labelFa: "مکالمه",
    labelEn: "Conversation",
    order: 1,
  },
  new_words: {
    key: "new_words",
    labelFa: "واژگان و اصطلاحات",
    labelEn: "New Words & Expressions",
    order: 2,
  },
  reading: {
    key: "reading",
    labelFa: "درک مطلب",
    labelEn: "Reading",
    order: 3,
  },
  listening_speaking: {
    key: "listening_speaking",
    labelFa: "شنیداری و گفتاری",
    labelEn: "Listening & Speaking",
    order: 4,
  },
  what_you_learned: {
    key: "what_you_learned",
    labelFa: "آنچه آموختید",
    labelEn: "What You Learned",
    order: 5,
  },
  workbook: {
    key: "workbook",
    labelFa: "کتاب کار",
    labelEn: "Workbook",
    order: 6,
  },
  other: {
    key: "other",
    labelFa: "سایر فایل‌ها",
    labelEn: "Additional Audio",
    order: 7,
  },
};

export const CORE_LESSON_SECTIONS: AudioSectionKey[] = [
  "conversation",
  "new_words",
  "reading",
  "listening_speaking",
  "what_you_learned",
];

export interface ListeningAudioTrack {
  id: string;
  fileName: string;
  titleFa: string;
  titleEn: string;
  descriptionFa?: string;
  section: AudioSectionKey;
  sectionLabelFa: string;
  sectionLabelEn: string;
  url: string;
  format: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  durationLabel?: string;
  order: number;
}

export interface ListeningArchiveBundle {
  id: string;
  fileName: string;
  titleFa: string;
  url: string;
  format: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
}

export interface ListeningLessonGroup {
  key: string; // e.g. "lesson-1" | "workbook"
  lessonNumber: number | null;
  lessonNumFa: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  lessonHref?: string;
  folderRelativePath: string;
  tracks: ListeningAudioTrack[];
  archives: ListeningArchiveBundle[];
}

export interface HighSchoolGradeListeningCatalog {
  slug: HighSchoolGradeSlug;
  gradeNumber: 10 | 11 | 12;
  gradeNumFa: string;
  gradeTitleFa: string;
  gradeTitleEn: string;
  bookTitle: string;
  cefr: string;
  descriptionFa: string;
  gradeOverviewHref: string;
  listeningHref: string;
  folderRelativePath: string;
  lessons: ListeningLessonGroup[];
  workbookGroup: ListeningLessonGroup;
  gradeArchives: ListeningArchiveBundle[];
  totalTracks: number;
  readyLessonsCount: number;
  totalLessonsCount: number;
}

export interface ListeningFileMetaOverride {
  titleFa?: string;
  titleEn?: string;
  descriptionFa?: string;
  section?: AudioSectionKey;
  durationLabel?: string;
  order?: number;
}

export interface ListeningExternalTrackConfig {
  id: string;
  grade: HighSchoolGradeSlug;
  lessonKey: string; // "lesson-1", "lesson-2", ..., "workbook"
  titleFa: string;
  titleEn?: string;
  descriptionFa?: string;
  section: AudioSectionKey;
  url: string;
  format?: string;
  fileSizeLabel?: string;
  durationLabel?: string;
  order?: number;
}

export interface ListeningDownloadsMetaManifest {
  /**
   * Optional per-file metadata overrides keyed by relative path from
   * `public/audio/highschool/textbooks/`, e.g.:
   * `"grade-10/lesson-1/conversation.mp3": { "titleFa": "مکالمه درس اول - موزه طبیعت", "section": "conversation" }`
   */
  overrides?: Record<string, ListeningFileMetaOverride>;
  /**
   * Optional external or custom tracks (e.g., CDN URLs) to include alongside auto-discovered local files.
   */
  externalTracks?: ListeningExternalTrackConfig[];
}
