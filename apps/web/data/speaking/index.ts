import { A1_A2_SESSIONS } from "./levels-a1-a2";
import { B1_B2_SESSIONS } from "./levels-b1-b2";
import { C1_C2_SESSIONS } from "./levels-c1-c2";
import type {
  AssessmentCriterion,
  SpeakingCefrLevel,
  SpeakingLevelMeta,
  SpeakingSession,
} from "./types";

export * from "./types";

export const SPEAKING_LEVELS_ORDER: SpeakingCefrLevel[] = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export const SPEAKING_LEVELS: SpeakingLevelMeta[] = [
  {
    level: "A1",
    partLabelFa: "بخش اول",
    titleEn: "Beginner",
    titleFa: "مبتدی (A1)",
    levelGoalFa: "مکالمات ساده و روزمره",
    finalGoalFa:
      "بتوانی خودت را معرفی کنی، درباره زندگی روزمره صحبت کنی، سؤال‌های ساده بپرسی و جواب بدهی.",
    sessionDurationFa: "۳۰ دقیقه",
    accentColor: "#10b981",
    badgeBg: "#ecfdf5",
    badgeText: "#047857",
  },
  {
    level: "A2",
    partLabelFa: "بخش دوم",
    titleEn: "Elementary",
    titleFa: "مقدماتی (A2)",
    levelGoalFa: "مکالمات مستقل‌تر درباره زندگی واقعی",
    finalGoalFa:
      "بتوانی درباره گذشته، برنامه‌های آینده، تجربه‌های ساده، علایق و نیازهایت با جزئیات بیشتری صحبت کنی.",
    sessionDurationFa: "۳۰ دقیقه",
    accentColor: "#0ea5e9",
    badgeBg: "#f0f9ff",
    badgeText: "#0369a1",
  },
  {
    level: "B1",
    partLabelFa: "بخش سوم",
    titleEn: "Intermediate",
    titleFa: "متوسط (B1)",
    levelGoalFa: "بیان نظرات و توضیح ایده‌ها",
    finalGoalFa:
      "بتوانی نظرات شخصی خود را توضیح بدهی، از آن‌ها دفاع کنی، تجربیات را روایت کنی و درباره مسائل اجتماعی صحبت کنی.",
    sessionDurationFa: "۳۰ دقیقه",
    accentColor: "#6366f1",
    badgeBg: "#eef2ff",
    badgeText: "#4338ca",
  },
  {
    level: "B2",
    partLabelFa: "بخش چهارم",
    titleEn: "Upper-Intermediate",
    titleFa: "فوق متوسط (B2)",
    levelGoalFa: "استدلال، تحلیل و دفاع از دیدگاه",
    finalGoalFa:
      "بتوانی درباره موضوعات پیچیده‌تر صحبت کنی، دیدگاه‌های مخالف را تحلیل کنی، استدلال بسازی و در مکالمات طولانی مشارکت مؤثر داشته باشی.",
    sessionDurationFa: "۳۰ دقیقه",
    accentColor: "#8b5cf6",
    badgeBg: "#f5f3ff",
    badgeText: "#6d28d9",
  },
  {
    level: "C1",
    partLabelFa: "بخش پنجم",
    titleEn: "Advanced",
    titleFa: "پیشرفته (C1)",
    levelGoalFa: "بیان پیشرفته و تحلیل انتزاعی",
    finalGoalFa:
      "بتوانی مفاهیم انتزاعی و تخصصی را با دقت بیان کنی، استدلال‌های چندلایه بسازی، ظرافت‌های معنایی را منتقل کنی و در بحث‌های جدی مشارکت کنی.",
    sessionDurationFa: "۳۰ دقیقه",
    accentColor: "#f59e0b",
    badgeBg: "#fffbeb",
    badgeText: "#b45309",
  },
  {
    level: "C2",
    partLabelFa: "بخش ششم",
    titleEn: "Proficiency",
    titleFa: "تسلط کامل (C2)",
    levelGoalFa: "تسلط بسیار پیشرفته و انعطاف‌پذیری زبانی",
    finalGoalFa:
      "بتوانی تقریباً هر موضوع پیچیده‌ای را با دقت، ظرافت، انعطاف، لحن مناسب و توانایی تحلیل عمیق بیان کنی. در این سطح صرفاً استفاده از لغات دشوار مهم نیست؛ بلکه کنترل کامل بر معنا، لحن، سبک و استدلال اهمیت دارد.",
    sessionDurationFa: "۳۰ دقیقه",
    accentColor: "#e11d48",
    badgeBg: "#fff1f2",
    badgeText: "#be123c",
  },
];

export const ALL_SPEAKING_SESSIONS: SpeakingSession[] = [
  ...A1_A2_SESSIONS,
  ...B1_B2_SESSIONS,
  ...C1_C2_SESSIONS,
];

export const ASSESSMENT_CRITERIA: AssessmentCriterion[] = [
  {
    key: "fluency",
    titleEn: "Fluency & Coherence",
    titleFa: "روانی و انسجام کلام",
    maxScore: 20,
    descriptionFa: "پیوستگی بیان، مکث‌های طبیعی و ارتباط منطقی بین ایده‌ها",
  },
  {
    key: "lexical",
    titleEn: "Lexical Resource",
    titleFa: "دامنه و دقت واژگان",
    maxScore: 20,
    descriptionFa: "انتخاب طبیعی واژگان، همنشینی‌ها و پرهیز از تکرار اضافی",
  },
  {
    key: "grammar",
    titleEn: "Grammatical Accuracy",
    titleFa: "دقت و تنوع گرامری",
    maxScore: 20,
    descriptionFa: "ساختار صحیح جملات، زمان افعال و تنوع ساختارهای متناسب با سطح",
  },
  {
    key: "pronunciation",
    titleEn: "Pronunciation",
    titleFa: "تلفظ و آهنگ کلام",
    maxScore: 20,
    descriptionFa: "وضوح ادای کلمات، استرس هجاها و آهنگ طبیعی جملات",
  },
  {
    key: "content",
    titleEn: "Content & Development",
    titleFa: "محتوا و بسط ایده",
    maxScore: 20,
    descriptionFa: "پاسخ کامل به موضوع، آوردن مثال، استدلال و عمق تحلیل",
  },
];

export const PROGRAM_RULES_FA: string[] = [
  "تا جای ممکن بدون متن آماده صحبت کن.",
  "هنگام صحبت‌کردن، برای هر اشتباه متوقف نشو؛ ابتدا ایده را کامل کن.",
  "در مرحله Feedback اشتباهات را بررسی کن.",
  "در مرحله Repetition همان موضوع را با اصلاحات دوباره ارائه بده.",
  "صدای خودت را ضبط کن و هر هفته نمونه‌ها را مقایسه کن.",
  "موضوعات را با دانش و تجربه شخصی خودت مرتبط کن.",
  "از حفظ‌کردن پاسخ‌های آماده خودداری کن.",
  "از عبارت‌های جدید در مکالمات بعدی هم استفاده کن.",
  "اگر یک موضوع برای سطح تو بیش از حد دشوار است، آن را ساده‌تر کن؛ اگر آسان است، تحلیل عمیق‌تری ارائه بده.",
  "پیش از رفتن به سطح بالاتر، بتوانی موضوعات سطح فعلی را با روانی و دقت مناسب مدیریت کنی.",
];

export const FINAL_ADVICE_FA =
  "برای پیشرفت واقعی، کیفیت صحبت دوم تو از کیفیت صحبت اول مهم‌تر است. هدف این نیست که فقط هر روز درباره موضوع جدیدی حرف بزنی؛ هدف این است که هر بار پس از دریافت بازخورد، توانایی تولید زبانت بهتر شود.";

export const DAILY_ASSESSMENT_PROMPT_BASE = `Act as a highly qualified English speaking examiner and pronunciation coach.
Evaluate my spoken response based on my current CEFR level.
Assess these five dimensions:
- Fluency and Coherence (out of 20)
- Lexical Resource (out of 20)
- Grammatical Accuracy (out of 20)
- Pronunciation (out of 20)
- Content Development (out of 20)

For each category:
- Identify my specific mistakes.
- Quote my incorrect expressions.
- Provide natural and accurate alternatives.
- Explain recurring weaknesses.
- Identify vocabulary I used incorrectly or unnaturally.

Then:
- Rewrite my response at my current CEFR level.
- Provide 5 useful expressions I should learn.
- Identify my three most important weaknesses.
- Give me a specific exercise to address each weakness.
- Give me a score out of 100.

Do not exaggerate my level or praise me unnecessarily. Be accurate, critical, and constructive.
My target CEFR level: [INSERT LEVEL]`;

export function buildAssessmentPrompt(options: {
  level: SpeakingCefrLevel;
  topicTitleEn?: string;
  focusChecklist?: string[];
  transcript?: string;
}): string {
  let prompt = DAILY_ASSESSMENT_PROMPT_BASE.replace("[INSERT LEVEL]", options.level);

  if (options.topicTitleEn) {
    prompt += `\nTopic: ${options.topicTitleEn}`;
  }
  if (options.focusChecklist && options.focusChecklist.length > 0) {
    prompt += `\nSession focus points:\n${options.focusChecklist.map((item) => `- ${item}`).join("\n")}`;
  }
  if (options.transcript && options.transcript.trim().length > 0) {
    prompt += `\n\nMy spoken response transcript:\n"""\n${options.transcript.trim()}\n"""`;
  }
  return prompt;
}

export function getSpeakingLevelMeta(level: SpeakingCefrLevel): SpeakingLevelMeta {
  return SPEAKING_LEVELS.find((l) => l.level === level) ?? SPEAKING_LEVELS[0];
}

export function getSpeakingSessionsByLevel(level: SpeakingCefrLevel): SpeakingSession[] {
  return ALL_SPEAKING_SESSIONS.filter((s) => s.level === level);
}

export function getSpeakingSessionById(sessionId: string): SpeakingSession | undefined {
  return ALL_SPEAKING_SESSIONS.find((s) => s.id === sessionId);
}
