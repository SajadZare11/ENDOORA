import type {
  LevelUpCriterion,
  ReadingCefrLevel,
  ReadingLevelMeta,
  ReadingPrinciple,
  ReadingResourceItem,
  ReadingRubricCriterion,
  ReadingScoreBand,
  ReadingSubSkill,
} from "./types";

export const READING_LEVELS_ORDER: ReadingCefrLevel[] = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export const READING_SUB_SKILLS: ReadingSubSkill[] = [
  {
    key: "decoding",
    titleEn: "Decoding",
    titleFa: "رمزگشایی سریع",
    descriptionFa: "تشخیص سریع کلمات و ساختار جملات بدون مکث طولانی.",
    icon: "⚡",
  },
  {
    key: "vocab-recognition",
    titleEn: "Vocabulary Recognition",
    titleFa: "شناخت واژگان در بافت",
    descriptionFa: "شناخت واژگان در متن و درک معنی آن‌ها از روی بافت جمله.",
    icon: "🧩",
  },
  {
    key: "comprehension",
    titleEn: "Reading Comprehension",
    titleFa: "درک مطلب صریح و ضمنی",
    descriptionFa: "درک دقیق اطلاعات صریح و پیام‌های غیرمستقیم متن.",
    icon: "📘",
  },
  {
    key: "skimming",
    titleEn: "Skimming",
    titleFa: "تندخوانی برای ایده اصلی",
    descriptionFa: "پیدا کردن ایده اصلی و ساختار کلی متن با خواندن سریع.",
    icon: "🦅",
  },
  {
    key: "scanning",
    titleEn: "Scanning",
    titleFa: "جست‌وجوی هدفمند",
    descriptionFa: "پیدا کردن اطلاعات مشخص (عدد، نام، دلیل) بدون خواندن تمام متن.",
    icon: "🎯",
  },
  {
    key: "inference",
    titleEn: "Inference",
    titleFa: "استنباط معنا",
    descriptionFa: "استنباط معنی پنهان، منظور نویسنده و اطلاعات غیرمستقیم.",
    icon: "🕵️",
  },
  {
    key: "critical-reading",
    titleEn: "Critical Reading",
    titleFa: "خواندن انتقادی",
    descriptionFa: "ارزیابی اعتبار، استدلال، پیش‌فرض‌ها، سوگیری و دیدگاه نویسنده.",
    icon: "⚖️",
  },
];

export const READING_PRINCIPLES: ReadingPrinciple[] = [
  {
    titleEn: "Intensive Reading",
    titleFa: "خواندن متمرکز",
    descriptionFa: "تحلیل عمیق ۶ مرحله‌ای ۳۰ موضوع برای دقت زبانی، واژگان و استدلال.",
  },
  {
    titleEn: "Extensive Reading",
    titleFa: "خواندن گسترده",
    descriptionFa: "خواندن آزاد روزانه ۱۵–۲۰ دقیقه با متن نسبتاً آسان برای روانی و سرعت.",
  },
  {
    titleEn: "Retrieval Practice",
    titleFa: "بازیابی فعال",
    descriptionFa: "بازگویی محتوا بدون نگاه کردن به متن و ساخت جمله‌های جدید.",
  },
  {
    titleEn: "Spaced Repetition",
    titleFa: "مرور فاصله‌دار",
    descriptionFa: "تثبیت واژگان در بازه‌های روز اول، روز بعد، ۳ روز، ۱ هفته و ۲ هفته بعد.",
  },
];

export const READING_LEVELS: ReadingLevelMeta[] = [
  {
    level: "A1",
    partLabelFa: "بخش اول",
    titleEn: "Beginner",
    titleFa: "مبتدی (A1)",
    levelGoalFa: "درک جملات و متن‌های بسیار ساده",
    expectedAbilityFa:
      "خواندن و فهمیدن پیام‌ها، معرفی‌ها، توضیحات کوتاه، برنامه روزانه و اطلاعات شخصی.",
    recommendedWordCountFa: "۸۰ تا ۱۳۰ کلمه",
    accentColor: "#15803d",
    badgeBg: "#f0fdf4",
    badgeText: "#166534",
  },
  {
    level: "A2",
    partLabelFa: "بخش دوم",
    titleEn: "Elementary",
    titleFa: "مقدماتی (A2)",
    levelGoalFa: "درک متن‌های روزمره و روایت‌های ساده",
    expectedAbilityFa:
      "فهمیدن ایمیل‌ها، داستان‌های کوتاه، توضیحات، آگهی‌ها، مطالب عمومی و متن‌های مربوط به تجربیات شخصی.",
    recommendedWordCountFa: "۱۵۰ تا ۲۲۰ کلمه",
    accentColor: "#0369a1",
    badgeBg: "#f0f9ff",
    badgeText: "#075985",
  },
  {
    level: "B1",
    partLabelFa: "بخش سوم",
    titleEn: "Intermediate",
    titleFa: "متوسط (B1)",
    levelGoalFa: "درک متن‌های مستقل و استخراج استدلال‌های اصلی",
    expectedAbilityFa:
      "خواندن مقالات عمومی، داستان‌ها، گزارش‌ها، نظرات، مطالب آموزشی و متن‌های دارای چند دیدگاه.",
    recommendedWordCountFa: "۲۵۰ تا ۳۵۰ کلمه",
    accentColor: "#b45309",
    badgeBg: "#fffbeb",
    badgeText: "#92400e",
  },
  {
    level: "B2",
    partLabelFa: "بخش چهارم",
    titleEn: "Upper-Intermediate",
    titleFa: "فوق متوسط (B2)",
    levelGoalFa: "تحلیل متون پیچیده و تشخیص استدلال و سوگیری",
    expectedAbilityFa:
      "درک مقالات تحلیلی، گزارش‌های تخصصی عمومی، متن‌های انتقادی و استدلال‌های چندلایه.",
    recommendedWordCountFa: "۴۰۰ تا ۵۵۰ کلمه",
    accentColor: "#7c3aed",
    badgeBg: "#f5f3ff",
    badgeText: "#5b21b6",
  },
  {
    level: "C1",
    partLabelFa: "بخش پنجم",
    titleEn: "Advanced",
    titleFa: "پیشرفته (C1)",
    levelGoalFa: "درک متون دانشگاهی، انتزاعی و استدلال‌های ضمنی",
    expectedAbilityFa:
      "فهم مقالات تخصصی، متون دانشگاهی، نقدهای فلسفی، گزارش‌های پژوهشی و متونی که در آن‌ها معنای نویسنده همیشه به‌صورت مستقیم بیان نمی‌شود.",
    recommendedWordCountFa: "۵۵۰ تا ۷۵۰ کلمه",
    levelNoteFa:
      "در این سطح باید از فهم جمله‌ها فراتر بروی و بتوانی ساختار استدلال، پیش‌فرض‌ها، موضع ضمنی و ظرافت‌های زبانی را تشخیص بدهی.",
    accentColor: "#c2410c",
    badgeBg: "#fff7ed",
    badgeText: "#9a3412",
  },
  {
    level: "C2",
    partLabelFa: "بخش ششم",
    titleEn: "Proficiency",
    titleFa: "تسلط کامل (C2)",
    levelGoalFa: "درک عمیق، ظرافت معنایی و تحلیل انتقادی پیشرفته",
    expectedAbilityFa:
      "درک تقریباً تمام انواع متون، حتی متون بسیار پیچیده، ادبی، فلسفی، دانشگاهی و تخصصی؛ تشخیص لحن، طنز، کنایه، پیش‌فرض‌ها، تناقض‌ها و معنای ضمنی.",
    recommendedWordCountFa: "۷۰۰ تا ۱۰۰۰ کلمه",
    levelNoteFa:
      "در C2 صرفاً دشوارتر کردن واژگان کافی نیست. باید توانایی خواندن چندلایه، تشخیص ظرافت‌های گفتمانی و مقایسه دیدگاه‌های متعارض را توسعه بدهی.",
    accentColor: "#9f1239",
    badgeBg: "#fff1f2",
    badgeText: "#881337",
  },
];

export const READING_RUBRIC_CRITERIA: ReadingRubricCriterion[] = [
  {
    key: "mainIdea",
    titleEn: "Main Idea Comprehension",
    titleFa: "درک ایده اصلی",
    maxScore: 15,
    descriptionFa: "تشخیص درست پیام محوری، تز اصلی و هدف کلی نویسنده از نگارش متن.",
  },
  {
    key: "details",
    titleEn: "Detail Recognition",
    titleFa: "تشخیص جزئیات صریح",
    maxScore: 15,
    descriptionFa: "استخراج دقیق اطلاعات مشخص، مثال‌ها، داده‌ها و شواهد موجود در متن.",
  },
  {
    key: "vocabulary",
    titleEn: "Vocabulary in Context",
    titleFa: "واژگان در بافت",
    maxScore: 15,
    descriptionFa: "درک معنی عبارات کلیدی و اصطلاحات از روی بافت بدون تکیه به ترجمه کلمه‌به‌کلمه.",
  },
  {
    key: "inference",
    titleEn: "Inference",
    titleFa: "استنباط و معنای ضمنی",
    maxScore: 15,
    descriptionFa: "کشف پیام‌های غیرمستقیم، نیت نویسنده و مفروضات پنهان پشت جملات.",
  },
  {
    key: "structure",
    titleEn: "Text Structure",
    titleFa: "ساختار و انسجام متن",
    maxScore: 15,
    descriptionFa: "تشخیص نقش پاراگراف‌ها، سیر استدلال و روابط علت، مقایسه یا تضاد.",
  },
  {
    key: "critical",
    titleEn: "Critical Analysis",
    titleFa: "تحلیل و خواندن انتقادی",
    maxScore: 15,
    descriptionFa: "ارزیابی اعتبار شواهد، تشخیص سوگیری، نقاط ضعف استدلال و دیدگاه‌های جایگزین.",
  },
  {
    key: "fluency",
    titleEn: "Reading Fluency",
    titleFa: "روانی و سرعت خواندن",
    maxScore: 10,
    descriptionFa: "خواندن پیوسته با سرعت متناسب با سطح بدون توقف مکرر برای دیکشنری.",
  },
];

export const READING_SCORE_BANDS: ReadingScoreBand[] = [
  {
    min: 90,
    max: 100,
    rangeLabel: "۹۰ تا ۱۰۰",
    interpretationFa: "تسلط بسیار خوب بر متن",
    tone: "excellent",
  },
  {
    min: 80,
    max: 89,
    rangeLabel: "۸۰ تا ۸۹",
    interpretationFa: "عملکرد خوب با ضعف‌های محدود",
    tone: "good",
  },
  {
    min: 70,
    max: 79,
    rangeLabel: "۷۰ تا ۷۹",
    interpretationFa: "درک قابل قبول، نیازمند تمرین",
    tone: "fair",
  },
  {
    min: 60,
    max: 69,
    rangeLabel: "۶۰ تا ۶۹",
    interpretationFa: "ضعف در برخی مهارت‌های خواندن",
    tone: "weak",
  },
  {
    min: 0,
    max: 59,
    rangeLabel: "زیر ۶۰",
    interpretationFa: "نیاز به بازخوانی و آموزش راهبردها",
    tone: "retry",
  },
];

export const READING_CHATGPT_PROMPT_BASE = `Act as an expert English reading instructor, CEFR assessor, and academic reading specialist.
My current CEFR level is: [INSERT LEVEL]
I will provide you with an English reading passage and my answers to comprehension questions.
Evaluate my reading performance rigorously.
Assess the following seven dimensions:
- Main Idea Comprehension (out of 15)
- Understanding of Explicit Details (out of 15)
- Vocabulary Recognition in Context (out of 15)
- Inferential Comprehension (out of 15)
- Understanding of Text Structure (out of 15)
- Critical Reading and Evaluation (out of 15)
- Reading Fluency (out of 10)

For each dimension:
- Identify my strengths and weaknesses.
- Explain incorrect answers.
- Show the relevant sentence or paragraph in the original text.
- Explain why my interpretation is incorrect.
- Provide the correct interpretation.
- Identify misunderstandings caused by vocabulary or grammar.

Then perform the following tasks:
- Evaluate my answers out of 100.
- Identify the five most important vocabulary items I should learn.
- Explain difficult grammatical structures from the passage.
- Identify the author's main argument and supporting evidence.
- Identify implicit meanings and assumptions.
- Give me five additional comprehension questions.
- Give me two inference questions.
- Give me one critical thinking question.

Do not give me the answers before I attempt the questions.
Be precise, rigorous, and constructive. Do not artificially inflate my score.
At the end, identify the three reading skills I should prioritize in my next session.`;

export function buildReadingAssessmentPrompt(options: {
  level: ReadingCefrLevel;
  topicTitleEn?: string;
  passageText?: string;
  comprehensionPairs?: { question: string; answer: string }[];
  extraTaskAnswer?: string;
  criticalPairs?: { question: string; answer: string }[];
  retellingText?: string;
  wpm?: number | null;
}): string {
  let prompt = READING_CHATGPT_PROMPT_BASE.replace("[INSERT LEVEL]", options.level);

  if (options.topicTitleEn) {
    prompt += `\n\nTopic: ${options.topicTitleEn}`;
  }
  if (options.wpm && options.wpm > 0) {
    prompt += `\nMy First-Reading Speed: ~${options.wpm} words per minute (WPM)`;
  }
  if (options.passageText && options.passageText.trim().length > 0) {
    prompt += `\n\n--- READING PASSAGE ---\n${options.passageText.trim()}`;
  }
  const answeredComp = (options.comprehensionPairs ?? []).filter(
    (p) => p.answer.trim().length > 0
  );
  if (answeredComp.length > 0) {
    prompt += `\n\n--- MY COMPREHENSION ANSWERS ---\n${answeredComp
      .map((p, i) => `${i + 1}. Q: ${p.question}\n   A: ${p.answer.trim()}`)
      .join("\n")}`;
  }
  if (options.extraTaskAnswer && options.extraTaskAnswer.trim().length > 0) {
    prompt += `\n\n--- MY MAIN IDEA / STRUCTURE TASK ---\n${options.extraTaskAnswer.trim()}`;
  }
  const answeredCrit = (options.criticalPairs ?? []).filter(
    (p) => p.answer.trim().length > 0
  );
  if (answeredCrit.length > 0) {
    prompt += `\n\n--- MY CRITICAL READING NOTES ---\n${answeredCrit
      .map((p, i) => `${i + 1}. Q: ${p.question}\n   A: ${p.answer.trim()}`)
      .join("\n")}`;
  }
  if (options.retellingText && options.retellingText.trim().length > 0) {
    prompt += `\n\n--- MY BLIND RETELLING SUMMARY ---\n${options.retellingText.trim()}`;
  }

  return prompt;
}

export const WEEKLY_READING_PLAN = [
  { day: 1, titleFa: "روز اول – موضوع ۱", activityFa: "شش مرحله Intensive Reading (۴۰ دقیقه) + خواندن گسترده", type: "intensive" as const },
  { day: 2, titleFa: "روز دوم – موضوع ۲", activityFa: "شش مرحله Intensive Reading (۴۰ دقیقه) + مرور واژگان روز اول", type: "intensive" as const },
  { day: 3, titleFa: "روز سوم – موضوع ۳", activityFa: "شش مرحله Intensive Reading (۴۰ دقیقه) + خواندن گسترده", type: "intensive" as const },
  { day: 4, titleFa: "روز چهارم – موضوع ۴", activityFa: "شش مرحله Intensive Reading (۴۰ دقیقه) + مرور فاصله‌دار", type: "intensive" as const },
  { day: 5, titleFa: "روز پنجم – موضوع ۵", activityFa: "شش مرحله Intensive Reading (۴۰ دقیقه) + خواندن گسترده", type: "intensive" as const },
  { day: 6, titleFa: "روز ششم – مرور و ارزیابی", activityFa: "بازخوانی متن‌ها، آزمون ارزیابی و مرور واژگان سطح", type: "review" as const },
  { day: 7, titleFa: "روز هفتم – Extensive Reading", activityFa: "خواندن آزاد و لذت‌بخش بدون تحلیل سنگین و دیکشنری", type: "extensive" as const },
];

export const DAILY_READING_SCHEDULE = [
  { activityFa: "Intensive Reading (تمرین عمیق ۶ مرحله‌ای)", durationFa: "۴۰ دقیقه", badge: "دقت" },
  { activityFa: "Extensive Reading (خواندن آزاد و پیوسته)", durationFa: "۱۵–۲۰ دقیقه", badge: "روانی" },
  { activityFa: "مرور واژگان قبلی (Spaced Repetition)", durationFa: "۵ دقیقه", badge: "تثبیت" },
];

export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14] as const;

export const SRS_INTERVAL_LABELS_FA = [
  "روز اول (یادگیری)",
  "روز بعد (+۱ روز)",
  "۳ روز بعد (+۳ روز)",
  "۱ هفته بعد (+۷ روز)",
  "۲ هفته بعد (+۱۴ روز)",
  "تثبیت کامل ✓",
];

export const READING_RESOURCES: ReadingResourceItem[] = [
  {
    id: "british-council",
    name: "British Council LearnEnglish",
    levels: ["A1", "A2", "B1", "B2", "C1"],
    levelBadge: "A1–C1",
    descriptionFa: "متن‌های سطح‌بندی‌شده و استاندارد همراه با تمرین درک مطلب تعاملی و فایل تمرین.",
    url: "https://learnenglish.britishcouncil.org/skills/reading",
    ctaLabelFa: "ورود به Reading Practice",
    icon: "🇬🇧",
  },
  {
    id: "news-in-levels",
    name: "News in Levels",
    levels: ["A1", "A2", "B1", "B2"],
    levelBadge: "A1–B2",
    descriptionFa: "اخبار روز دنیا در سه سطح دشواری متفاوت با امکان مقایسه ساختار و واژگان.",
    url: "https://www.newsinlevels.com/",
    ctaLabelFa: "مشاهده وب‌سایت",
    icon: "📰",
  },
  {
    id: "readtheory",
    name: "ReadTheory",
    levels: ["A2", "B1", "B2", "C1"],
    levelBadge: "A2–C1",
    descriptionFa: "تمرین‌های تطبیقی Reading Comprehension که سختی متن‌ها را با سطح شما تنظیم می‌کند.",
    url: "https://readtheory.org/",
    ctaLabelFa: "شروع تمرین تطبیقی",
    icon: "🎯",
  },
  {
    id: "project-gutenberg",
    name: "Project Gutenberg",
    levels: ["B1", "B2", "C1", "C2"],
    levelBadge: "B1–C2",
    descriptionFa: "کتابخانه رایگان هزاران کتاب انگلیسی برای Extensive Reading، به‌ویژه ادبیات کلاسیک.",
    url: "https://www.gutenberg.org/",
    ctaLabelFa: "باز کردن کتابخانه",
    icon: "📚",
  },
  {
    id: "the-conversation",
    name: "The Conversation",
    levels: ["B2", "C1", "C2"],
    levelBadge: "B2–C2",
    descriptionFa: "مقالات دانشگاهی و پژوهشی نوشته‌شده توسط استادان دانشگاه در قالب قابل‌فهم برای عموم.",
    url: "https://theconversation.com/",
    ctaLabelFa: "مطالعه مقالات",
    icon: "🎓",
  },
  {
    id: "aeon",
    name: "Aeon Magazine",
    levels: ["C1", "C2"],
    levelBadge: "C1–C2",
    descriptionFa: "مقالات بلند فلسفی، علمی، روان‌شناسی و اجتماعی عالی برای خواندن عمیق و انتقادی.",
    url: "https://aeon.co/",
    ctaLabelFa: "ورود به Aeon",
    icon: "🏛️",
  },
];

export const LEVEL_UP_CRITERIA: LevelUpCriterion[] = [
  {
    key: "mainIdea",
    skillEn: "Main Idea",
    skillFa: "ایده اصلی",
    targetFa: "تشخیص درست ایده اصلی در ۴ مورد از ۵ مورد (حداقل ۸۰٪)",
    rubricKey: "mainIdea",
    minPercent: 80,
  },
  {
    key: "details",
    skillEn: "Details",
    skillFa: "جزئیات صریح",
    targetFa: "پاسخ صحیح به حداقل ۸۰٪ سؤالات درک مطلب",
    rubricKey: "details",
    minPercent: 80,
  },
  {
    key: "vocabulary",
    skillEn: "Vocabulary",
    skillFa: "واژگان در بافت",
    targetFa: "تشخیص معنی حداقل ۸۰٪ واژگان کلیدی در بافت جمله",
    rubricKey: "vocabulary",
    minPercent: 80,
  },
  {
    key: "inference",
    skillEn: "Inference",
    skillFa: "استنباط معنا",
    targetFa: "پاسخ صحیح به حداقل ۷۰٪ سؤالات استنباطی",
    rubricKey: "inference",
    minPercent: 70,
  },
  {
    key: "critical",
    skillEn: "Critical Reading",
    skillFa: "خواندن انتقادی",
    targetFa: "ارائه نقد منطقی، مستند و مبتنی بر شواهد متن (حداقل ۷۵٪)",
    rubricKey: "critical",
    minPercent: 75,
  },
  {
    key: "fluency",
    skillEn: "Fluency",
    skillFa: "روانی خواندن",
    targetFa: "خواندن با سرعت مناسب بدون ترجمه کلمه‌به‌کلمه (حداقل ۷۵٪)",
    rubricKey: "fluency",
    minPercent: 75,
  },
];

export const THREE_MISTAKES_TO_AVOID_FA: string[] = [
  "هر کلمه ناشناخته را فوراً در دیکشنری جست‌وجو نکن؛ ابتدا سعی کن معنی را از بافت جمله (Context) حدس بزنی.",
  "متن را چندین بار بدون هدف مشخص نخوان؛ هر بار خواندن باید یک هدف روشن (درک کلی، جزئیات، ساختار یا نقد) داشته باشد.",
  "فقط روی معنی کلمات تمرکز نکن؛ ساختار، هدف، پیش‌فرض‌ها و استدلال نویسنده را هم بفهم.",
];

export const ULTIMATE_READING_GOAL_FA =
  "بتوانی نه‌تنها بفهمی نویسنده چه گفته، بلکه بفهمی چرا آن را گفته، چگونه از آن دفاع کرده و چه چیزهایی را ناگفته گذاشته است.";

export const PRACTICAL_RECOMMENDATION_FA =
  "اگر می‌خواهی Reading واقعاً پیشرفت کند، هر روز یک متن را عمیق بخوان (Intensive) و یک متن دیگر را آزادانه و بدون توقف (Extensive). این ترکیب، دقت و روانی خواندن را همزمان توسعه می‌دهد.";

export function getScoreBand(total: number): ReadingScoreBand {
  return (
    READING_SCORE_BANDS.find((b) => total >= b.min && total <= b.max) ??
    READING_SCORE_BANDS[READING_SCORE_BANDS.length - 1]
  );
}

export function getReadingLevelMeta(level: ReadingCefrLevel): ReadingLevelMeta {
  return READING_LEVELS.find((l) => l.level === level) ?? READING_LEVELS[0];
}
