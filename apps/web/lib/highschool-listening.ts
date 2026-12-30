import fs from "node:fs";
import path from "node:path";
import {
  AUDIO_SECTIONS,
  type AudioSectionKey,
  type HighSchoolGradeListeningCatalog,
  type HighSchoolGradeSlug,
  type ListeningArchiveBundle,
  type ListeningAudioTrack,
  type ListeningDownloadsMetaManifest,
  type ListeningExternalTrackConfig,
  type ListeningLessonGroup,
} from "./highschool-listening-types";

export * from "./highschool-listening-types";

interface GradeDefinition {
  slug: HighSchoolGradeSlug;
  gradeNumber: 10 | 11 | 12;
  gradeNumFa: string;
  gradeTitleFa: string;
  gradeTitleEn: string;
  bookTitle: string;
  cefr: string;
  descriptionFa: string;
  gradeOverviewHref: string;
  lessons: Array<{
    key: string;
    lessonNumber: number;
    lessonNumFa: string;
    titleFa: string;
    titleEn: string;
    summaryFa: string;
    lessonHref: string;
  }>;
}

const GRADE_DEFINITIONS: GradeDefinition[] = [
  {
    slug: "grade-10",
    gradeNumber: 10,
    gradeNumFa: "۱۰",
    gradeTitleFa: "پایه دهم دبیرستان",
    gradeTitleEn: "Grade 10",
    bookTitle: "Vision 1",
    cefr: "A2",
    descriptionFa:
      "فایل‌های صوتی رسمی ۴ درس کتاب انگلیسی پایه دهم (Vision 1) شامل مکالمه، واژگان و اصطلاحات، درک مطلب، شنیداری و گفتاری و بخش آنچه آموختید.",
    gradeOverviewHref: "/high-school/grade-10",
    lessons: [
      {
        key: "lesson-1",
        lessonNumber: 1,
        lessonNumFa: "۱",
        titleFa: "نجات طبیعت",
        titleEn: "Saving Nature",
        summaryFa: "مکالمه موزه طبیعت، واژگان حیات وحش، ریدینگ حیوانات در معرض خطر و تمرین‌های شنیداری درس اول.",
        lessonHref: "/high-school/grade-10/lesson-1",
      },
      {
        key: "lesson-2",
        lessonNumber: 2,
        lessonNumFa: "۲",
        titleFa: "شگفتی‌های خلقت",
        titleEn: "Wonders of Creation",
        summaryFa: "مکالمه رصدخانه، واژگان نجوم و بدن انسان، ریدینگ مایع شگفت‌انگیز و صوت‌های بخش شنیداری درس دوم.",
        lessonHref: "/high-school/grade-10/lesson-2",
      },
      {
        key: "lesson-3",
        lessonNumber: 3,
        lessonNumFa: "۳",
        titleFa: "ارزش علم و دانش",
        titleEn: "The Value of Knowledge",
        summaryFa: "مکالمه دانشمندان ایرانی، واژگان اختراعات، ریدینگ توماس ادیسون و فایل‌های صوتی درس سوم.",
        lessonHref: "/high-school/grade-10/lesson-3",
      },
      {
        key: "lesson-4",
        lessonNumber: 4,
        lessonNumFa: "۴",
        titleFa: "جهان‌گردی و گردشگری",
        titleEn: "Traveling the World",
        summaryFa: "مکالمه آژانس مسافرتی مادرید، واژگان سفر و گردشگری، ریدینگ ایران و صوت‌های شنیداری درس چهارم.",
        lessonHref: "/high-school/grade-10/lesson-4",
      },
    ],
  },
  {
    slug: "grade-11",
    gradeNumber: 11,
    gradeNumFa: "۱۱",
    gradeTitleFa: "پایه یازدهم دبیرستان",
    gradeTitleEn: "Grade 11",
    bookTitle: "Vision 2",
    cefr: "B1",
    descriptionFa:
      "فایل‌های صوتی رسمی ۳ درس کتاب انگلیسی پایه یازدهم (Vision 2) شامل مکالمه، واژگان و اصطلاحات، درک مطلب، شنیداری و گفتاری و بخش آنچه آموختید.",
    gradeOverviewHref: "/high-school/grade-11",
    lessons: [
      {
        key: "lesson-1",
        lessonNumber: 1,
        lessonNumFa: "۱",
        titleFa: "شناخت مردم و زبان‌ها",
        titleEn: "Understanding People",
        summaryFa: "مکالمه مترجم صدا و سیما، واژگان زبان‌ها و قاره‌ها، ریدینگ زبان‌های جهان و صوت‌های درس اول.",
        lessonHref: "/high-school/grade-11/lesson-1",
      },
      {
        key: "lesson-2",
        lessonNumber: 2,
        lessonNumFa: "۲",
        titleFa: "سبک زندگی سالم",
        titleEn: "A Healthy Lifestyle",
        summaryFa: "مکالمه کوهنوردی دربند، واژگان تغذیه و سلامت، ریدینگ زندگی سالم‌تر و صوت‌های شنیداری درس دوم.",
        lessonHref: "/high-school/grade-11/lesson-2",
      },
      {
        key: "lesson-3",
        lessonNumber: 3,
        lessonNumFa: "۳",
        titleFa: "هنر و فرهنگ",
        titleEn: "Art and Culture",
        summaryFa: "مکالمه خرید صنایع دستی، واژگان هنر و فرهنگ، ریدینگ هنر در جامعه و فایل‌های صوتی درس سوم.",
        lessonHref: "/high-school/grade-11/lesson-3",
      },
    ],
  },
  {
    slug: "grade-12",
    gradeNumber: 12,
    gradeNumFa: "۱۲",
    gradeTitleFa: "پایه دوازدهم دبیرستان",
    gradeTitleEn: "Grade 12",
    bookTitle: "Vision 3",
    cefr: "B1+",
    descriptionFa:
      "فایل‌های صوتی رسمی ۳ درس کتاب انگلیسی پایه دوازدهم (Vision 3) شامل مکالمه، واژگان و اصطلاحات، درک مطلب، شنیداری و گفتاری و بخش آنچه آموختید.",
    gradeOverviewHref: "/high-school/grade-12",
    lessons: [
      {
        key: "lesson-1",
        lessonNumber: 1,
        lessonNumFa: "۱",
        titleFa: "حس قدردانی و احترام",
        titleEn: "Sense of Appreciation",
        summaryFa: "مکالمه دکتر محمد قریب، واژگان احترام و هم‌آیی‌ها، ریدینگ احترام به والدین و صوت‌های درس اول.",
        lessonHref: "/high-school/grade-12/lesson-1",
      },
      {
        key: "lesson-2",
        lessonNumber: 2,
        lessonNumFa: "۲",
        titleFa: "فرهنگ لغت و جستجوی واژگان",
        titleEn: "Look it Up!",
        summaryFa: "مکالمه مجید و معلم زبان، واژگان فرهنگ لغت، ریدینگ راهنمای دیکشنری و صوت‌های شنیداری درس دوم.",
        lessonHref: "/high-school/grade-12/lesson-2",
      },
      {
        key: "lesson-3",
        lessonNumber: 3,
        lessonNumFa: "۳",
        titleFa: "انرژی‌های تجدیدپذیر",
        titleEn: "Renewable Energy",
        summaryFa: "مکالمه نیروگاه بادی منجیل، واژگان انرژی‌های پاک، ریدینگ زمین برای فرزندانمان و صوت‌های درس سوم.",
        lessonHref: "/high-school/grade-12/lesson-3",
      },
    ],
  },
];

const AUDIO_EXTENSIONS = new Set([".mp3", ".m4a", ".wav", ".ogg", ".aac", ".opus"]);
const ARCHIVE_EXTENSIONS = new Set([".zip", ".rar"]);
const PUBLIC_AUDIO_URL_PREFIX = "/audio/highschool/textbooks";

export const VALID_HIGH_SCHOOL_GRADE_SLUGS: HighSchoolGradeSlug[] = [
  "grade-10",
  "grade-11",
  "grade-12",
];

export function isValidHighSchoolGradeSlug(value: string): value is HighSchoolGradeSlug {
  return VALID_HIGH_SCHOOL_GRADE_SLUGS.includes(value as HighSchoolGradeSlug);
}

function resolveTextbooksAudioRoot(): string {
  const candidates = [
    path.join(process.cwd(), "public", "audio", "highschool", "textbooks"),
    path.join(process.cwd(), "apps", "web", "public", "audio", "highschool", "textbooks"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

function resolveMetaManifestPath(): string {
  const candidates = [
    path.join(process.cwd(), "data", "highschool", "listening-downloads-meta.json"),
    path.join(process.cwd(), "apps", "web", "data", "highschool", "listening-downloads-meta.json"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

function loadMetaManifest(): ListeningDownloadsMetaManifest {
  const manifestPath = resolveMetaManifestPath();
  if (!fs.existsSync(manifestPath)) return {};
  try {
    const raw = fs.readFileSync(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as ListeningDownloadsMetaManifest;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    console.error("Failed to read listening-downloads-meta.json:", err);
    return {};
  }
}

export function toPersianDigits(input: string | number): string {
  const map: Record<string, string> = {
    "0": "۰",
    "1": "۱",
    "2": "۲",
    "3": "۳",
    "4": "۴",
    "5": "۵",
    "6": "۶",
    "7": "۷",
    "8": "۸",
    "9": "۹",
  };
  return String(input).replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function formatFileSizeFa(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${toPersianDigits(Math.round(kb))} کیلوبایت`;
  const mb = kb / 1024;
  return `${toPersianDigits(mb.toFixed(1))} مگابایت`;
}

function detectSectionFromFilename(fileName: string, defaultSection: AudioSectionKey): AudioSectionKey {
  const lower = fileName.toLowerCase();

  if (
    lower.includes("what you learned") ||
    lower.includes("what-you-learned") ||
    lower.includes("what_you_learned") ||
    lower.includes("whatyoulearned") ||
    lower.includes("learned") ||
    lower.includes("آموختید")
  ) {
    return "what_you_learned";
  }

  if (
    lower.includes("conversation") ||
    lower.includes("conv") ||
    lower.includes("dialog") ||
    lower.includes("مکالمه")
  ) {
    return "conversation";
  }

  if (
    lower.includes("new words") ||
    lower.includes("new-words") ||
    lower.includes("new_words") ||
    lower.includes("newwords") ||
    lower.includes("vocab") ||
    lower.includes("expression") ||
    lower.includes("words") ||
    lower.includes("واژگان") ||
    lower.includes("لغات")
  ) {
    return "new_words";
  }

  if (
    lower.includes("reading") ||
    lower.includes("passage") ||
    lower.includes("درک مطلب") ||
    lower.includes("ریدینگ")
  ) {
    return "reading";
  }

  if (
    lower.includes("listening") ||
    lower.includes("speaking") ||
    lower.includes("pronunciation") ||
    lower.includes("intonation") ||
    lower.includes("stress") ||
    lower.includes("شنیداری") ||
    lower.includes("گفتاری") ||
    lower.includes("لیسنینگ") ||
    lower.includes("تلفظ")
  ) {
    return "listening_speaking";
  }

  if (
    lower.includes("workbook") ||
    lower.includes("work-book") ||
    lower.includes("work_book") ||
    /\bwb\b/.test(lower) ||
    lower.includes("کتاب کار")
  ) {
    return "workbook";
  }

  return defaultSection;
}

function humanizeBaseName(fileName: string): string {
  const ext = path.extname(fileName);
  const base = fileName.slice(0, fileName.length - ext.length);
  return base
    .replace(/^\d+[\s._-]+/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildTrackDefaultTitles(
  fileName: string,
  section: AudioSectionKey,
  lessonNumFa: string | null,
  partIndex: number,
  sameSectionCount: number
): { titleFa: string; titleEn: string } {
  const info = AUDIO_SECTIONS[section];
  const cleanedEn = humanizeBaseName(fileName) || info.labelEn;
  const suffixFa = sameSectionCount > 1 ? ` (بخش ${toPersianDigits(partIndex + 1)})` : "";

  if (section === "other") {
    return {
      titleFa: cleanedEn,
      titleEn: cleanedEn,
    };
  }

  const lessonPrefix = lessonNumFa ? ` درس ${lessonNumFa}` : "";
  return {
    titleFa: `${info.labelFa}${lessonPrefix}${suffixFa}`,
    titleEn: cleanedEn,
  };
}

function buildPublicUrl(...segments: string[]): string {
  return `${PUBLIC_AUDIO_URL_PREFIX}/${segments.map((s) => encodeURIComponent(s)).join("/")}`;
}

function scanDirectory(
  dirPath: string,
  relSegments: string[],
  defaultSection: AudioSectionKey,
  lessonNumFa: string | null,
  manifest: ListeningDownloadsMetaManifest
): { tracks: ListeningAudioTrack[]; archives: ListeningArchiveBundle[] } {
  if (!fs.existsSync(dirPath)) {
    return { tracks: [], archives: [] };
  }

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return { tracks: [], archives: [] };
  }

  const fileEntries = entries
    .filter((e) => e.isFile())
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, sensitivity: "base" }));

  const rawTracks: Array<{
    fileName: string;
    relKey: string;
    ext: string;
    size: number;
    section: AudioSectionKey;
  }> = [];

  const archives: ListeningArchiveBundle[] = [];

  for (const entry of fileEntries) {
    const ext = path.extname(entry.name).toLowerCase();
    const fullPath = path.join(dirPath, entry.name);
    let size = 0;
    try {
      size = fs.statSync(fullPath).size;
    } catch {
      size = 0;
    }

    const relKey = [...relSegments, entry.name].join("/");

    if (AUDIO_EXTENSIONS.has(ext)) {
      const override = manifest.overrides?.[relKey];
      const section = override?.section ?? detectSectionFromFilename(entry.name, defaultSection);
      rawTracks.push({
        fileName: entry.name,
        relKey,
        ext,
        size,
        section,
      });
    } else if (ARCHIVE_EXTENSIONS.has(ext)) {
      const override = manifest.overrides?.[relKey];
      const cleaned = humanizeBaseName(entry.name);
      archives.push({
        id: `archive-${relKey}`,
        fileName: entry.name,
        titleFa:
          override?.titleFa ??
          (lessonNumFa
            ? `دانلود یکجای فایل‌های صوتی درس ${lessonNumFa}`
            : cleaned
              ? `دانلود یکجا (${cleaned})`
              : "دانلود یکجای تمام فایل‌های صوتی"),
        url: buildPublicUrl(...relSegments, entry.name),
        format: ext.replace(".", "").toUpperCase(),
        fileSizeBytes: size,
        fileSizeLabel: formatFileSizeFa(size),
      });
    }
  }

  // Count how many tracks share each section so we can append "(بخش ۱)" when needed
  const sectionTotals = new Map<AudioSectionKey, number>();
  for (const item of rawTracks) {
    sectionTotals.set(item.section, (sectionTotals.get(item.section) ?? 0) + 1);
  }
  const sectionSeen = new Map<AudioSectionKey, number>();

  const tracks: ListeningAudioTrack[] = rawTracks.map((item) => {
    const override = manifest.overrides?.[item.relKey];
    const partIndex = sectionSeen.get(item.section) ?? 0;
    sectionSeen.set(item.section, partIndex + 1);

    const defaults = buildTrackDefaultTitles(
      item.fileName,
      item.section,
      lessonNumFa,
      partIndex,
      sectionTotals.get(item.section) ?? 1
    );
    const sectionInfo = AUDIO_SECTIONS[item.section];

    return {
      id: `track-${item.relKey}`,
      fileName: item.fileName,
      titleFa: override?.titleFa ?? defaults.titleFa,
      titleEn: override?.titleEn ?? defaults.titleEn,
      descriptionFa: override?.descriptionFa,
      section: item.section,
      sectionLabelFa: sectionInfo.labelFa,
      sectionLabelEn: sectionInfo.labelEn,
      url: buildPublicUrl(...relSegments, item.fileName),
      format: item.ext.replace(".", "").toUpperCase(),
      fileSizeBytes: item.size,
      fileSizeLabel: formatFileSizeFa(item.size),
      durationLabel: override?.durationLabel,
      order: override?.order ?? sectionInfo.order * 100 + partIndex,
    };
  });

  tracks.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.fileName.localeCompare(b.fileName, "en", { numeric: true, sensitivity: "base" });
  });

  return { tracks, archives };
}

function mapExternalTrack(extTrack: ListeningExternalTrackConfig, index: number): ListeningAudioTrack {
  const sectionInfo = AUDIO_SECTIONS[extTrack.section] ?? AUDIO_SECTIONS.other;
  const inferredName = extTrack.url.split("/").pop()?.split("?")[0] || `${extTrack.id}.mp3`;
  const inferredExt = path.extname(inferredName).replace(".", "").toUpperCase() || "MP3";

  return {
    id: extTrack.id,
    fileName: inferredName,
    titleFa: extTrack.titleFa,
    titleEn: extTrack.titleEn ?? sectionInfo.labelEn,
    descriptionFa: extTrack.descriptionFa,
    section: extTrack.section,
    sectionLabelFa: sectionInfo.labelFa,
    sectionLabelEn: sectionInfo.labelEn,
    url: extTrack.url,
    format: extTrack.format ?? inferredExt,
    fileSizeBytes: 0,
    fileSizeLabel: extTrack.fileSizeLabel ?? "فایل صوتی",
    durationLabel: extTrack.durationLabel,
    order: extTrack.order ?? sectionInfo.order * 100 + 50 + index,
  };
}

export function getGradeListeningCatalog(slug: HighSchoolGradeSlug): HighSchoolGradeListeningCatalog {
  const def = GRADE_DEFINITIONS.find((g) => g.slug === slug);
  if (!def) {
    throw new Error(`Unknown high school grade slug: ${slug}`);
  }

  const root = resolveTextbooksAudioRoot();
  const manifest = loadMetaManifest();
  const gradeDir = path.join(root, def.slug);

  // Check for whole-grade ZIP archives placed directly inside grade-XX/
  const { archives: gradeArchives } = scanDirectory(gradeDir, [def.slug], "other", null, manifest);

  const externalForGrade = (manifest.externalTracks ?? []).filter((t) => t.grade === def.slug);

  const lessons: ListeningLessonGroup[] = def.lessons.map((lessonDef) => {
    const lessonDir = path.join(gradeDir, lessonDef.key);
    const scanned = scanDirectory(
      lessonDir,
      [def.slug, lessonDef.key],
      "other",
      lessonDef.lessonNumFa,
      manifest
    );

    const externalTracks = externalForGrade
      .filter((t) => t.lessonKey === lessonDef.key)
      .map(mapExternalTrack);

    const mergedTracks = [...scanned.tracks, ...externalTracks].sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.fileName.localeCompare(b.fileName, "en", { numeric: true, sensitivity: "base" });
    });

    return {
      key: lessonDef.key,
      lessonNumber: lessonDef.lessonNumber,
      lessonNumFa: lessonDef.lessonNumFa,
      titleFa: lessonDef.titleFa,
      titleEn: lessonDef.titleEn,
      summaryFa: lessonDef.summaryFa,
      lessonHref: lessonDef.lessonHref,
      folderRelativePath: `public/audio/highschool/textbooks/${def.slug}/${lessonDef.key}`,
      tracks: mergedTracks,
      archives: scanned.archives,
    };
  });

  // Optional standalone workbook folder for the grade
  const workbookDir = path.join(gradeDir, "workbook");
  const workbookScanned = scanDirectory(
    workbookDir,
    [def.slug, "workbook"],
    "workbook",
    null,
    manifest
  );
  const externalWorkbookTracks = externalForGrade
    .filter((t) => t.lessonKey === "workbook")
    .map(mapExternalTrack);

  const workbookGroup: ListeningLessonGroup = {
    key: "workbook",
    lessonNumber: null,
    lessonNumFa: "کار",
    titleFa: "فایل‌های صوتی کتاب کار",
    titleEn: "Workbook Audio",
    summaryFa: "تمارین شنیداری تکمیلی کتاب کار (Workbook) این پایه تحصیلی.",
    folderRelativePath: `public/audio/highschool/textbooks/${def.slug}/workbook`,
    tracks: [...workbookScanned.tracks, ...externalWorkbookTracks].sort((a, b) => a.order - b.order),
    archives: workbookScanned.archives,
  };

  const totalTracks =
    lessons.reduce((sum, l) => sum + l.tracks.length, 0) + workbookGroup.tracks.length;
  const readyLessonsCount = lessons.filter((l) => l.tracks.length > 0).length;

  return {
    slug: def.slug,
    gradeNumber: def.gradeNumber,
    gradeNumFa: def.gradeNumFa,
    gradeTitleFa: def.gradeTitleFa,
    gradeTitleEn: def.gradeTitleEn,
    bookTitle: def.bookTitle,
    cefr: def.cefr,
    descriptionFa: def.descriptionFa,
    gradeOverviewHref: def.gradeOverviewHref,
    listeningHref: `/high-school/listening-downloads/${def.slug}`,
    folderRelativePath: `public/audio/highschool/textbooks/${def.slug}`,
    lessons,
    workbookGroup,
    gradeArchives,
    totalTracks,
    readyLessonsCount,
    totalLessonsCount: lessons.length,
  };
}

export function getAllGradeListeningCatalogs(): HighSchoolGradeListeningCatalog[] {
  return VALID_HIGH_SCHOOL_GRADE_SLUGS.map((slug) => getGradeListeningCatalog(slug));
}
