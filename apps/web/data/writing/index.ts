import { A1_A2_WRITING_SESSIONS } from "./levels-a1-a2";
import { B1_B2_WRITING_SESSIONS } from "./levels-b1-b2";
import { C1_C2_WRITING_SESSIONS } from "./levels-c1-c2";
import type {
  DailyScheduleItem,
  LevelUpCriterion,
  ScoreTier,
  WeeklyScheduleItem,
  WritingBranch,
  WritingCefrLevel,
  WritingLevelMeta,
  WritingResource,
  WritingRubricCriterion,
  WritingSession,
} from "./types";

export * from "./types";

export const WRITING_LEVELS: WritingLevelMeta[] = [
  {
    level: "A1",
    titleEn: "Beginner",
    titleFa: "مبتدی",
    levelGoalFa: "نوشتن جمله‌های ساده و درست، ساخت پاراگراف‌های کوتاه و انتقال اطلاعات شخصی.",
    wordRangeFa: "۴۰ تا ۶۰ کلمه",
    characteristicsFa: [
      "جمله‌های کوتاه با ساختار Subject + Verb + Object",
      "استفاده از Present Simple و فعل to be",
      "استفاده از واژگان روزمره",
      "نوشتن پاراگراف‌های ۴۰ تا ۶۰ کلمه‌ای",
    ],
    accentColor: "#b45309",
    badgeBg: "#fef3c7",
    badgeText: "#92400e",
  },
  {
    level: "A2",
    titleEn: "Elementary",
    titleFa: "مقدماتی",
    levelGoalFa: "نوشتن پاراگراف‌های منسجم، روایت تجربه‌های گذشته و بیان نظرهای ساده.",
    wordRangeFa: "۷۰ تا ۱۰۰ کلمه",
    characteristicsFa: [
      "پاراگراف‌های ۷۰ تا ۱۰۰ کلمه‌ای",
      "استفاده از Past Simple و Future Forms",
      "اتصال جمله‌ها با because، but، so، although و when",
      "نوشتن ایمیل و روایت کوتاه",
    ],
    accentColor: "#c2410c",
    badgeBg: "#ffedd5",
    badgeText: "#9a3412",
  },
  {
    level: "B1",
    titleEn: "Intermediate",
    titleFa: "متوسط",
    levelGoalFa: "نوشتن متن‌های چندپاراگرافی، توضیح دیدگاه، ارائه دلیل و مثال و روایت منسجم.",
    wordRangeFa: "۱۲۰ تا ۱۸۰ کلمه",
    characteristicsFa: [
      "متن‌های ۱۲۰ تا ۱۸۰ کلمه‌ای",
      "پاراگراف‌بندی درست",
      "استفاده از زمان‌های مختلف، شرطی‌ها و جملات پیچیده",
      "توانایی نوشتن opinion paragraph، informal email و essay ساده",
    ],
    accentColor: "#92400e",
    badgeBg: "#fef3c7",
    badgeText: "#78350f",
  },
  {
    level: "B2",
    titleEn: "Upper-Intermediate",
    titleFa: "فرامتوسط",
    levelGoalFa: "نوشتن مقاله‌های استدلالی، تحلیل موضوعات انتزاعی و دفاع از موضع با شواهد و مثال.",
    wordRangeFa: "۱۸۰ تا ۲۵۰ کلمه",
    characteristicsFa: [
      "متن‌های ۱۸۰ تا ۲۵۰ کلمه‌ای",
      "ساختار روشن مقدمه، بدنه و نتیجه‌گیری",
      "استدلال موافق و مخالف",
      "کنترل بهتر لحن رسمی و غیررسمی",
      "استفاده دقیق‌تر از complex sentences و cohesive devices",
    ],
    accentColor: "#78350f",
    badgeBg: "#fde68a",
    badgeText: "#78350f",
  },
  {
    level: "C1",
    titleEn: "Advanced",
    titleFa: "پیشرفته",
    levelGoalFa: "تولید متن‌های آکادمیک و تحلیلی پیچیده، استفاده از زبان دقیق و کنترل سبک و لحن.",
    wordRangeFa: "۲۵۰ تا ۳۵۰ کلمه",
    characteristicsFa: [
      "متن‌های ۲۵۰ تا ۳۵۰ کلمه‌ای",
      "استدلال چندلایه و تحلیل انتقادی",
      "استفاده از register رسمی و آکادمیک",
      "انسجام بین پاراگراف‌ها",
      "توانایی ترکیب و ارزیابی دیدگاه‌های مختلف",
    ],
    accentColor: "#475569",
    badgeBg: "#e2e8f0",
    badgeText: "#1e293b",
  },
  {
    level: "C2",
    titleEn: "Proficient",
    titleFa: "تسلط کامل",
    levelGoalFa: "نوشتن با تسلط بالا، انعطاف‌پذیری سبکی، استدلال فلسفی و انتقادی و توانایی بیان ظرافت‌های معنایی.",
    wordRangeFa: "۳۰۰ تا ۴۰۰ کلمه یا بیشتر",
    characteristicsFa: [
      "متن‌های ۳۰۰ تا ۴۰۰ کلمه‌ای یا بیشتر، متناسب با وظیفه",
      "کنترل کامل register، tone و rhetorical style",
      "استدلال‌های پیچیده و چندلایه",
      "ترکیب دیدگاه‌ها و ارزیابی پیش‌فرض‌ها",
      "استفاده دقیق و طبیعی از زبان، بدون پیچیده‌نویسی مصنوعی",
    ],
    accentColor: "#1e293b",
    badgeBg: "#e2e8f0",
    badgeText: "#0f172a",
  },
];

export const ALL_WRITING_SESSIONS: WritingSession[] = [
  ...A1_A2_WRITING_SESSIONS,
  ...B1_B2_WRITING_SESSIONS,
  ...C1_C2_WRITING_SESSIONS,
];

export function getWritingLevelMeta(level: WritingCefrLevel): WritingLevelMeta {
  return WRITING_LEVELS.find((item) => item.level === level) ?? WRITING_LEVELS[0];
}

export function getWritingSessionsByLevel(level: WritingCefrLevel): WritingSession[] {
  return ALL_WRITING_SESSIONS.filter((session) => session.level === level);
}

export function getWritingSessionById(id: string): WritingSession | undefined {
  return ALL_WRITING_SESSIONS.find((session) => session.id === id);
}

export const WRITING_RUBRIC_CRITERIA: WritingRubricCriterion[] = [
  {
    key: "taskAchievement",
    titleEn: "Task Achievement",
    titleFa: "پاسخ‌گویی به موضوع",
    maxScore: 15,
    descriptionFa: "آیا دقیقاً به موضوع و تمام بخش‌های وظیفه نوشتاری پاسخ داده‌ای؟",
  },
  {
    key: "organization",
    titleEn: "Organization",
    titleFa: "سازماندهی و ساختار",
    maxScore: 15,
    descriptionFa: "آیا ساختار مقدمه، بدنه، نتیجه‌گیری و پاراگراف‌بندی مناسب است؟",
  },
  {
    key: "coherenceCohesion",
    titleEn: "Coherence & Cohesion",
    titleFa: "انسجام و پیوستگی",
    maxScore: 15,
    descriptionFa: "آیا ایده‌ها به‌صورت منطقی و با کلمات ربط طبیعی به هم متصل شده‌اند؟",
  },
  {
    key: "grammar",
    titleEn: "Grammar",
    titleFa: "دقت و تنوع گرامر",
    maxScore: 20,
    descriptionFa: "آیا ساختارهای گرامری درست، متنوع و متناسب با سطح هستند؟",
  },
  {
    key: "vocabulary",
    titleEn: "Vocabulary",
    titleFa: "دقت و غنای واژگان",
    maxScore: 20,
    descriptionFa: "آیا واژگان دقیق، طبیعی، دارای collocation درست و متناسب با سطح هستند؟",
  },
  {
    key: "styleRegister",
    titleEn: "Style & Register",
    titleFa: "سبک و لحن",
    maxScore: 15,
    descriptionFa: "آیا لحن رسمی/غیررسمی و سبک نگارش متناسب با نوع متن است؟",
  },
];

export const WRITING_SCORE_TIERS: ScoreTier[] = [
  {
    min: 90,
    max: 100,
    labelFa: "۹۰ تا ۱۰۰ — عملکرد بسیار خوب",
    descriptionFa: "عملکرد بسیار خوب؛ آماده کار روی ظرافت‌های زبانی.",
    tone: "excellent",
  },
  {
    min: 80,
    max: 89,
    labelFa: "۸۰ تا ۸۹ — عملکرد مناسب",
    descriptionFa: "عملکرد مناسب؛ چند ضعف مشخص باید برطرف شود.",
    tone: "good",
  },
  {
    min: 70,
    max: 79,
    labelFa: "۷۰ تا ۷۹ — قابل قبول",
    descriptionFa: "قابل قبول؛ هنوز خطاهای تکرارشونده وجود دارد.",
    tone: "acceptable",
  },
  {
    min: 60,
    max: 69,
    labelFa: "۶۰ تا ۶۹ — نیازمند تمرین بیشتر",
    descriptionFa: "نیازمند تمرین بیشتر در ساختار و دقت زبانی.",
    tone: "needs-work",
  },
  {
    min: 0,
    max: 59,
    labelFa: "زیر ۶۰ — بازگشت به پایه‌ها",
    descriptionFa: "بهتر است به مهارت‌های پایه‌تر برگردی.",
    tone: "foundational",
  },
];

export function getWritingScoreTier(score: number): ScoreTier {
  const safe = Math.max(0, Math.min(100, Math.round(score)));
  return (
    WRITING_SCORE_TIERS.find((tier) => safe >= tier.min && safe <= tier.max) ??
    WRITING_SCORE_TIERS[WRITING_SCORE_TIERS.length - 1]
  );
}

export const LEVEL_UP_CRITERIA: LevelUpCriterion[] = [
  {
    id: "task-achievement",
    titleEn: "Task Achievement",
    titleFa: "پاسخ‌گویی به موضوع",
    targetFa: "حداقل ۴ از ۵ (۸۰٪ یا ۱۲ از ۱۵)",
    rubricKey: "taskAchievement",
    minPercent: 80,
  },
  {
    id: "organization",
    titleEn: "Organization",
    titleFa: "سازماندهی و پاراگراف‌بندی",
    targetFa: "حداقل ۴ از ۵ (۸۰٪ یا ۱۲ از ۱۵)",
    rubricKey: "organization",
    minPercent: 80,
  },
  {
    id: "grammar-accuracy",
    titleEn: "Grammar Accuracy",
    titleFa: "دقت گرامری",
    targetFa: "حداقل ۸۰٪ (۱۶ از ۲۰)",
    rubricKey: "grammar",
    minPercent: 80,
  },
  {
    id: "vocabulary-accuracy",
    titleEn: "Vocabulary Accuracy",
    titleFa: "دقت واژگان",
    targetFa: "حداقل ۸۰٪ (۱۶ از ۲۰)",
    rubricKey: "vocabulary",
    minPercent: 80,
  },
  {
    id: "coherence",
    titleEn: "Coherence",
    titleFa: "انسجام متن",
    targetFa: "حداقل ۴ از ۵ (۸۰٪ یا ۱۲ از ۱۵)",
    rubricKey: "coherenceCohesion",
    minPercent: 80,
  },
  {
    id: "editing",
    titleEn: "Editing",
    titleFa: "توانایی خودویرایشی",
    targetFa: "توانایی تشخیص و اصلاح بیشتر خطاهای خودت",
  },
];

export const DAILY_WRITING_SCHEDULE: DailyScheduleItem[] = [
  {
    activityFa: "تمرین شش‌مرحله‌ای یک موضوع",
    minutes: 50,
    noteFa: "ایده‌پردازی (۵)، طراحی ساختار (۵)، پیش‌نویس اول (۱۵)، ارتقای زبان (۱۰)، ویرایش (۱۰) و بازنویسی نهایی (۵).",
  },
  {
    activityFa: "مطالعه یک متن انگلیسی با توجه به ساختار نوشتاری",
    minutes: 10,
    noteFa: "دقت به Topic Sentence، نحوه اتصال پاراگراف‌ها، مثال‌سازی و لحن نویسنده.",
  },
  {
    activityFa: "مرور اشتباهات قبلی",
    minutes: 5,
    noteFa: "مرور دفترچه خطاهای تکرارشونده جلسات قبلی پیش از شروع نوشتن بعدی.",
  },
  {
    activityFa: "تمرین جمله‌سازی با واژگان جدید",
    minutes: 5,
    noteFa: "ساخت ۳ تا ۵ جمله طبیعی با collocationها و ساختارهای جدید همان روز.",
  },
];

export const WEEKLY_WRITING_SCHEDULE: WeeklyScheduleItem[] = [
  { dayKey: "sat", dayFa: "شنبه", activityFa: "موضوع ۱ سطح فعال (۶ مرحله کامل)", focusFa: "شروع هفته و تثبیت چرخه ایده‌پردازی تا بازنویسی" },
  { dayKey: "sun", dayFa: "یکشنبه", activityFa: "موضوع ۲ سطح فعال (۶ مرحله کامل)", focusFa: "کاربرد بازخورد جلسه شنبه و پیشگیری از خطای تکراری" },
  { dayKey: "mon", dayFa: "دوشنبه", activityFa: "موضوع ۳ سطح فعال (۶ مرحله کامل)", focusFa: "توسعه دقت واژگان و پیوستگی جمله‌ها" },
  { dayKey: "tue", dayFa: "سه‌شنبه", activityFa: "موضوع ۴ سطح فعال (۶ مرحله کامل)", focusFa: "تقویت مثال‌سازی و تنوع ساختارهای گرامری" },
  { dayKey: "wed", dayFa: "چهارشنبه", activityFa: "موضوع ۵ سطح فعال (۶ مرحله کامل)", focusFa: "تکمیل پنجمین موضوع هفته و جمع‌بندی نکات" },
  {
    dayKey: "thu",
    dayFa: "پنجشنبه",
    activityFa: "بازنویسی یکی از نوشته‌های هفته و آزمون Writing",
    focusFa: "یکی از متن‌های ضعیف‌تر هفته را از ابتدا بازنویسی کن تا یادگیری به سطح تولید منتقل شود.",
    isSpecial: true,
  },
  {
    dayKey: "fri",
    dayFa: "جمعه",
    activityFa: "مطالعه نمونه‌متن‌های استاندارد و تحلیل ساختار آنها",
    focusFa: "مقایسه نوشته‌هایت با Model Answerهای هر موضوع و تحلیل کلمات ربط و ساختار پاراگراف.",
    isSpecial: true,
  },
];

export const THURSDAY_REWRITE_TIP_FA =
  "نکته مهم روز پنجشنبه: فقط اشتباهات را اصلاح نکن. یکی از متن‌های ضعیف‌تر هفته را از ابتدا بازنویسی کن. این کار باعث می‌شود یادگیری از سطح تشخیص خطا به سطح تولید زبان منتقل شود.";

export const WRITING_RESOURCES: WritingResource[] = [
  {
    id: "british-council",
    name: "British Council LearnEnglish",
    cefrRange: "A1–C1",
    descriptionFa: "تمرین‌های Writing بر اساس سطح، همراه با نمونه متن و توضیح ساختار.",
    ctaLabel: "ورود به تمرین‌های Writing",
    url: "https://learnenglish.britishcouncil.org/skills/writing",
    icon: "🇬🇧",
    badgeFa: "تمرین سطح‌بندی‌شده",
  },
  {
    id: "write-and-improve",
    name: "Cambridge Write & Improve",
    cefrRange: "A1–C2",
    descriptionFa: "متن می‌نویسی و بازخورد خودکار درباره نوشته دریافت می‌کنی. برای تمرین و بازنویسی بسیار مفید است.",
    ctaLabel: "شروع نوشتن در کمبریج",
    url: "https://writeandimprove.com/",
    icon: "🎯",
    badgeFa: "بازخورد خودکار کمبریج",
  },
  {
    id: "purdue-owl",
    name: "Purdue OWL",
    cefrRange: "B1–C2",
    descriptionFa: "برای یادگیری پاراگراف‌نویسی، مقاله‌نویسی، استناد و نوشتار آکادمیک.",
    ctaLabel: "مشاهده منابع آکادمیک",
    url: "https://owl.purdue.edu/",
    icon: "🏛️",
    badgeFa: "مرجع نوشتار آکادمیک",
  },
  {
    id: "grammarly",
    name: "Grammarly",
    cefrRange: "A2–C2",
    descriptionFa: "برای تشخیص خطاهای گرامری، وضوح جمله‌ها و بررسی سبک نوشتار.",
    ctaLabel: "ورود به Grammarly",
    url: "https://www.grammarly.com/",
    icon: "🔎",
    badgeFa: "تشخیص خطا و سبک",
  },
  {
    id: "cambridge-dictionary",
    name: "Cambridge Dictionary",
    cefrRange: "A1–C2",
    descriptionFa: "برای بررسی معنی، کاربرد، collocation و مثال‌های طبیعی واژگان.",
    ctaLabel: "باز کردن دیکشنری",
    url: "https://dictionary.cambridge.org/",
    icon: "📖",
    badgeFa: "کالوکیشن و مثال طبیعی",
  },
];

export const GRAMMARLY_WARNING_FA =
  "توصیه مهم: از Grammarly فقط برای پیدا کردن خطا استفاده کن. اجازه نده تمام متن را برایت بازنویسی کند؛ چون در این صورت مهارت نوشتن خودت به اندازه کافی رشد نمی‌کند.";

export const WRITING_BRANCHES: WritingBranch[] = [
  {
    id: "general-writing",
    order: 1,
    titleEn: "General Writing",
    titleFa: "نگارش عمومی و روزمره",
    examplesFa: "ایمیل، نامه، توصیف، روایت، پیام و متن‌های روزمره.",
    focusFa: "طبیعی‌نویسی، وضوح پیام و تناسب لحن با مخاطب.",
    icon: "✉️",
    internalHref: "/writing",
    internalLabelFa: "تمرین در آزمایشگاه رایتینگ ایندورا",
  },
  {
    id: "academic-writing",
    order: 2,
    titleEn: "Academic Writing",
    titleFa: "نگارش آکادمیک و تحلیلی",
    examplesFa: "Essay، گزارش، تحلیل، مقایسه، نقد و مقاله علمی.",
    focusFa: "استدلال چندلایه، انسجام پاراگراف‌ها، دقت واژگان و شواهد.",
    icon: "🎓",
    internalHref: "/skills/writing/c1-01-ethics-technological-progress",
    internalLabelFa: "شروع اولین مقاله آکادمیک C1",
  },
  {
    id: "exam-writing",
    order: 3,
    titleEn: "Exam Writing",
    titleFa: "نگارش آزمونی (IELTS و آزمون‌ها)",
    examplesFa: "IELTS Writing Task 1 و Task 2 و آزمون‌های استاندارد بین‌المللی.",
    focusFa: "پاسخ دقیق به Task، مدیریت زمان، ساختار استاندارد و معیارهای ارزیابی آزمون.",
    icon: "📝",
    internalHref: "/ielts/writing",
    internalLabelFa: "ورود به بخش IELTS Writing ایندورا",
  },
];

export const WRITING_EXECUTIVE_STEPS_FA: string[] = [
  "ابتدا مهارت جمله‌سازی و پاراگراف‌نویسی را در سطوح A1 و A2 تثبیت کن.",
  "سپس روی متن‌های چندپاراگرافی و essay ساده و استدلالی در B1 و B2 کار کن.",
  "بعد از آن، نوشتار آکادمیک، تحلیلی و فلسفی را در C1 و C2 توسعه بده.",
  "در تمام سطوح، بازنویسی متن‌های قبلی (به‌ویژه در روزهای پنجشنبه) را جدی بگیر.",
  "هر هفته حداقل یک متن را کاملاً بدون کمک ChatGPT بنویس و سپس آن را با پرامپت ارزیابی کن.",
];

export const WRITING_GOLDEN_PRINCIPLE_FA =
  "یک اصل مهم: نوشتن یک متن جدید به‌تنهایی پیشرفت زیادی ایجاد نمی‌کند؛ چرخه «نوشتن ← دریافت بازخورد ← تشخیص خطا ← بازنویسی» است که Writing را به‌شکل واقعی تقویت می‌کند.";

export function buildWritingEvaluatorPrompt({
  level,
  topicTitle,
  taskFa,
  writingText,
}: {
  level: WritingCefrLevel;
  topicTitle?: string;
  taskFa?: string;
  writingText?: string;
}): string {
  const topicLine = topicTitle
    ? taskFa
      ? `${topicTitle} (${taskFa})`
      : topicTitle
    : "[INSERT TOPIC]";
  const responseBlock =
    writingText && writingText.trim().length > 0
      ? writingText.trim()
      : "[PASTE YOUR WRITING HERE]";

  return `English Writing Evaluator and Coach

Act as an expert English writing instructor, CEFR assessor, and academic writing coach.

I will provide:
- My CEFR level.
- The writing topic or task.
- My written response.

Your job is to evaluate my writing rigorously.

Step 1: Overall Assessment
- Estimate my writing level based on the submitted sample.
- Give me a score out of 100.
- Evaluate task achievement (15), organization (15), coherence & cohesion (15), grammar (20), vocabulary (20), and style & register (15).

Step 2: Error Analysis
Identify my mistakes in a table with:
- Original sentence
- Corrected sentence
- Error type
- Explanation in Persian
- A more natural alternative when appropriate
Do not overlook minor but recurring mistakes.

Step 3: Grammar Analysis
Identify:
- Incorrect grammatical structures
- Repeated grammatical weaknesses
- Overuse of simple structures
- Opportunities to use more advanced structures naturally

Step 4: Vocabulary Analysis
Identify:
- Inaccurate word choices
- Repeated vocabulary
- Incorrect collocations
- Opportunities for more precise expressions
Provide useful examples in context.

Step 5: Organization and Coherence
Evaluate:
- Paragraph structure
- Logical progression
- Topic sentences
- Supporting details
- Transitions
- Introduction and conclusion, when relevant

Step 6: Improved Version
Rewrite my text while preserving my original meaning and ideas.
Do not make it unnecessarily complicated or use vocabulary that is inappropriate for my level.

Step 7: Learning Priorities
Give me:
- My three most important weaknesses.
- Three specific exercises to address them.
- Five useful expressions or collocations from the topic.
- One writing task for my next practice session.

Important Rules:
- Be strict and objective.
- Do not praise me without evidence.
- Distinguish serious errors from stylistic improvements.
- Explain why something is wrong, not just how to correct it.
- Do not rewrite my work before completing the error analysis.
- Do not assume that advanced vocabulary automatically means good writing.

My CEFR level: ${level}
Writing task: ${topicLine}
My response:
${responseBlock}`;
}
