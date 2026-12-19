import type {
  GrammarCefrLevel,
  GrammarLevelMeta,
  GrammarMasteryCriterion,
  GrammarResourceItem,
  GrammarSheetFieldMeta,
  GrammarStudyStepMeta,
  GrammarThresholdItem,
  GrammarWeeklyDay,
  WorkedExampleStage,
} from "./types";

export const GRAMMAR_CEFR_ORDER: GrammarCefrLevel[] = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export const GRAMMAR_INTRO_FA =
  "این برنامه به شکل یک دورهٔ آموزشی پیوسته طراحی شده است، نه صرفاً فهرستی از قواعد. هر سطح چندین درس مستقل دارد و هر درس مجموعه‌ای از مباحث مرتبط را پوشش می‌دهد. هدف این است که در پایان هر سطح، هم قواعد آن سطح را بشناسید و هم بتوانید آن‌ها را در مکالمه و نوشتار به‌درستی به کار ببرید.";

export const GRAMMAR_CEFR_LEVELING_NOTE_FA =
  "چارچوب CEFR سطح زبان را بر اساس توانایی انجام کارهای زبانی توصیف می‌کند و یک فهرست رسمی و قطعی از قواعد گرامری برای هر سطح ارائه نمی‌دهد. برای تنظیم ترتیب درس‌ها، از توصیفگرهای CEFR، English Grammar Profile و سرفصل‌های آموزشی سطح‌بندی‌شده استفاده می‌کنیم. بنابراین مرزبندی بعضی مباحث تقریبی است و ممکن است یک ساختار در یک سطح معرفی و در سطح بعدی عمیق‌تر شود.";

export const GRAMMAR_GOLDEN_RULE_FA =
  "صرفاً با دیدن مثال یا حل تست، یک مبحث را تمام‌شده محسوب نکنید. باید بتوانید ساختار را بدون کمک به کار ببرید.";

export const GRAMMAR_SRS_NOTE_FA =
  "مرور هر درس در روزهای ۱، ۳، ۷، ۱۴ و ۳۰ انجام شود. این مرور باید بیشتر بر یادآوری از حافظه، اصلاح جمله‌های غلط و تولید جمله تکیه داشته باشد، نه بازخوانی منفعلانهٔ جزوه. روش «آزمون اولیه، آموزش و آزمون مجدد» نیز با الگوی درس‌های گرامر British Council همخوان است.";

export const GRAMMAR_FINAL_ADVICE_FA =
  "گرامر را جدا از مهارت‌های دیگر یاد نگیرید. هر قاعده را همان روز در یک متن کوتاه و یک مکالمه به کار ببرید. در پایان هر سطح نیز به‌جای فقط آزمون گرامر، یک متن نوشتاری و یک گفتار ضبط‌شده تولید کنید تا معلوم شود قواعد واقعاً وارد زبان فعال شما شده‌اند.";

export const GRAMMAR_SRS_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export const GRAMMAR_SRS_STAGE_LABELS_FA: Record<number, string> = {
  0: "روز ۱ (مرور اول)",
  1: "روز ۳ (یادآوری فعال)",
  2: "روز ۷ (تثبیت هفتگی)",
  3: "روز ۱۴ (تثبیت دوهفته‌ای)",
  4: "روز ۳۰ (تثبیت بلندمدت)",
  5: "تسلط کامل (Mastered)",
};

export const GRAMMAR_STUDY_STEPS: GrammarStudyStepMeta[] = [
  {
    id: "pretest",
    order: 1,
    titleFa: "سنجش اولیه",
    titleEn: "Diagnostic Pre-Test",
    durationFa: "۵ دقیقه",
    durationMinutes: 5,
    activityFa: "چند سؤال بدون مطالعه حل کنید تا مشخص شود چه چیزهایی را می‌دانید.",
    icon: "🎯",
  },
  {
    id: "rule",
    order: 2,
    titleFa: "فهم قاعده",
    titleEn: "Rule & Boundaries",
    durationFa: "۱۰–۱۵ دقیقه",
    durationMinutes: 12,
    activityFa: "کاربرد، ساختار، معنی و محدودیت‌های قاعده را یاد بگیرید.",
    icon: "🧭",
  },
  {
    id: "examples",
    order: 3,
    titleFa: "بررسی مثال‌ها",
    titleEn: "Examples & Contrasts",
    durationFa: "۱۰ دقیقه",
    durationMinutes: 10,
    activityFa: "مثال مثبت، منفی، سؤالی و مثال‌های دارای خطای رایج را مقایسه کنید.",
    icon: "🔎",
  },
  {
    id: "controlled",
    order: 4,
    titleFa: "تمرین کنترل‌شده",
    titleEn: "Controlled Practice",
    durationFa: "۱۵ دقیقه",
    durationMinutes: 15,
    activityFa: "جای خالی، انتخاب گزینه، مرتب‌سازی کلمات و تبدیل جمله انجام دهید.",
    icon: "🧩",
  },
  {
    id: "errorfix",
    order: 5,
    titleFa: "تشخیص و اصلاح خطا",
    titleEn: "Error Diagnosis",
    durationFa: "۱۰ دقیقه",
    durationMinutes: 10,
    activityFa: "جمله‌های غلط را اصلاح و علت خطا را توضیح دهید.",
    icon: "🛠️",
  },
  {
    id: "production",
    order: 6,
    titleFa: "تولید شخصی",
    titleEn: "Personal Production",
    durationFa: "۱۰–۱۵ دقیقه",
    durationMinutes: 12,
    activityFa: "با ساختار جدید جمله، پاراگراف یا مکالمه بسازید.",
    icon: "✍️",
  },
  {
    id: "finaltest",
    order: 7,
    titleFa: "آزمون پایانی",
    titleEn: "Closed-Book Recall",
    durationFa: "۵ دقیقه",
    durationMinutes: 5,
    activityFa: "بدون نگاه به جزوه، قاعده را توضیح دهید و چند مثال بسازید.",
    icon: "🏆",
  },
];

export const GRAMMAR_SHEET_FIELDS: GrammarSheetFieldMeta[] = [
  {
    key: "usage",
    labelFa: "کاربرد قاعده",
    placeholderFa: "چه زمانی و با چه منظوری از این ساختار استفاده می‌کنیم؟",
  },
  {
    key: "formula",
    labelFa: "فرمول ساخت جمله",
    placeholderFa: "الگو و ترتیب اجزای جمله (مثلاً Subject + Auxiliary + Verb)...",
  },
  {
    key: "forms",
    labelFa: "حالت مثبت، منفی و سؤالی",
    placeholderFa: "ساختار مثبت، منفی و پرسشی را به زبان خودتان بنویسید...",
  },
  {
    key: "examples",
    labelFa: "مثال‌های طبیعی",
    placeholderFa: "چند مثال طبیعی از مکالمه یا متن واقعی...",
  },
  {
    key: "contrast",
    labelFa: "تفاوت با قواعد مشابه",
    placeholderFa: "این قاعده چه فرقی با ساختارهای شبیه خود دارد؟",
  },
  {
    key: "exceptions",
    labelFa: "استثناها",
    placeholderFa: "موارد خاص، افعال بی‌قاعده یا محدودیت‌های ساختاری...",
  },
  {
    key: "commonMistakes",
    labelFa: "خطاهای رایج",
    placeholderFa: "اشتباهاتی که خودتان یا فارسی‌زبانان معمولاً مرتکب می‌شوند...",
  },
  {
    key: "personalSentences",
    labelFa: "حداقل پنج جملهٔ شخصی",
    placeholderFa: "۵ جمله دربارهٔ زندگی، کار، برنامه یا تجربه‌های واقعی خودتان...",
  },
];

export const GRAMMAR_LEVELS: GrammarLevelMeta[] = [
  {
    level: "A1",
    sectionNumFa: "بخش ۲",
    titleFa: "گرامر پایه",
    subtitleEn: "Foundation & Everyday Sentences",
    lessonCount: 18,
    goalFa:
      "ساخت جمله‌های ساده، معرفی خود، پرسیدن سؤال و صحبت دربارهٔ زندگی روزمره",
    focusNoteFa:
      "در این سطح، تمرکز بر ساختار جمله، فعل‌های پایه، ضمایر، اسم‌ها و زمان حال است.",
    accentHex: "#059669",
    badgeBgHex: "#ecfdf5",
    estimatedMinutesRange: "۶۰ دقیقه در هر درس",
  },
  {
    level: "A2",
    sectionNumFa: "بخش ۳",
    titleFa: "گرامر مقدماتیِ گسترده‌تر",
    subtitleEn: "Past, Future, Comparisons & Modals",
    lessonCount: 20,
    goalFa:
      "صحبت دربارهٔ گذشته، آینده، تجربه‌ها، مقایسه‌ها و نیازهای روزمره",
    accentHex: "#0d9488",
    badgeBgHex: "#f0fdfa",
    estimatedMinutesRange: "۶۰ تا ۷۵ دقیقه در هر درس",
  },
  {
    level: "B1",
    sectionNumFa: "بخش ۴",
    titleFa: "گرامر متوسط",
    subtitleEn: "Narration, Cause-Effect & Hypotheticals",
    lessonCount: 21,
    goalFa:
      "بیان دقیق‌تر تجربه‌ها، روایت رویدادها، توضیح علت و نتیجه و صحبت دربارهٔ موقعیت‌های فرضی",
    accentHex: "#2563eb",
    badgeBgHex: "#eff6ff",
    estimatedMinutesRange: "۶۰ تا ۷۵ دقیقه در هر درس",
  },
  {
    level: "B2",
    sectionNumFa: "بخش ۵",
    titleFa: "گرامر متوسطِ پیشرفته",
    subtitleEn: "Complex Clauses, Argumentation & Precision",
    lessonCount: 22,
    goalFa:
      "کنترل ساختارهای پیچیده، فرضیه‌سازی، استدلال و تولید متن دقیق‌تر",
    accentHex: "#4f46e5",
    badgeBgHex: "#eef2ff",
    estimatedMinutesRange: "۷۵ تا ۹۰ دقیقه در هر درس",
  },
  {
    level: "C1",
    sectionNumFa: "بخش ۶",
    titleFa: "گرامر پیشرفته",
    subtitleEn: "Academic, Formal & Nuanced Control",
    lessonCount: 18,
    goalFa:
      "کنترل دقیق دستور در متن رسمی، آکادمیک، حرفه‌ای و استدلال‌های پیچیده",
    focusNoteFa:
      "در C1 فقط یادگیری قاعده‌های تازه مطرح نیست؛ باید انتخاب ساختار با توجه به منظور، تأکید، سبک و میزان قطعیت نیز دقیق باشد.",
    accentHex: "#7c3aed",
    badgeBgHex: "#f5f3ff",
    estimatedMinutesRange: "۷۵ تا ۹۰ دقیقه در هر درس",
  },
  {
    level: "C2",
    sectionNumFa: "بخش ۷",
    titleFa: "تسلط و ظرافت‌های گرامری",
    subtitleEn: "Mastery, Stylistics & Marked Structures",
    lessonCount: 16,
    goalFa:
      "استفادهٔ انعطاف‌پذیر، دقیق و آگاهانه از دستور در موقعیت‌های پیچیده و سبک‌های گوناگون",
    focusNoteFa:
      "در C2 قرار نیست مجموعه‌ای کاملاً جدید از زمان‌ها یاد بگیرید. بخش بزرگی از کار، تسلط بر استثناها، تفاوت‌های ظریف، سبک، ساختارهای نشان‌دار و انتخاب دقیق بین چند ساختار درست است. در این سطح، کنترل گرامر پیچیده باید حتی هنگام تمرکز بر انتقال معنا حفظ شود؛ این با توصیفگرهای دقت دستوری CEFR در سطح C2 همراستاست.",
    accentHex: "#b45309",
    badgeBgHex: "#fffbeb",
    estimatedMinutesRange: "۷۵ تا ۹۰ دقیقه در هر درس",
  },
];

export const WEEKLY_GRAMMAR_PLAN: GrammarWeeklyDay[] = [
  {
    dayIndex: 1,
    labelFa: "روز اول",
    titleFa: "درس جدید ۱",
    descriptionFa: "اجرای کامل چرخهٔ ۷ مرحله‌ای درس اول هفته + تکمیل برگهٔ گرامر و تولید ۵ جملهٔ شخصی.",
    badgeFa: "درس جدید",
  },
  {
    dayIndex: 2,
    labelFa: "روز دوم",
    titleFa: "درس جدید ۲",
    descriptionFa: "مطالعهٔ درس دوم هفته همراه با تمرین کنترل‌شده، اصلاح خطا و مرور ۵ دقیقه‌ای روز اول.",
    badgeFa: "درس جدید",
  },
  {
    dayIndex: 3,
    labelFa: "روز سوم",
    titleFa: "درس جدید ۳",
    descriptionFa: "مطالعهٔ درس سوم هفته + مرور فعال درس روز اول (فاصلهٔ روز ۳).",
    badgeFa: "درس جدید",
  },
  {
    dayIndex: 4,
    labelFa: "روز چهارم",
    titleFa: "درس جدید ۴",
    descriptionFa: "مطالعهٔ درس چهارم هفته همراه با جمله‌سازی شخصی و کاربرد در مکالمهٔ کوتاه.",
    badgeFa: "درس جدید",
  },
  {
    dayIndex: 5,
    labelFa: "روز پنجم",
    titleFa: "درس جدید ۵",
    descriptionFa: "مطالعهٔ درس پنجم هفته و جمع‌بندی برگه‌های گرامر پنج درس جدید.",
    badgeFa: "درس جدید",
  },
  {
    dayIndex: 6,
    labelFa: "روز ششم",
    titleFa: "تمرین ترکیبی",
    descriptionFa: "ترکیب درس‌های هفته در یک متن کوتاه، مکالمه یا تمرین نوشتاری یکپارچه.",
    badgeFa: "ترکیب و تولید",
  },
  {
    dayIndex: 7,
    labelFa: "روز هفتم",
    titleFa: "آزمون و مرور",
    descriptionFa: "آزمون بدون جزوه، ثبت خطاها، تعیین درس‌هایی که باید دوباره مطالعه شوند یا استراحت هدفمند.",
    badgeFa: "آزمون / استراحت",
  },
];

export const MULTI_SESSION_TOPICS_FA = [
  "زمان‌های کامل (Present Perfect، Past Perfect، Future Perfect)",
  "شرطی‌های ترکیبی و وارونه (Mixed & Inverted Conditionals)",
  "مجهول پیشرفته و گزارش‌دهی غیرشخصی (Advanced & Reporting Passive)",
  "وارونگی و ساختارهای تأکیدی (Inversion & Cleft Sentences)",
  "بندهای غیرصرفی و وجه وصفی (Participle & Non-finite Clauses)",
];

export const WORKED_EXAMPLE_A2_06: {
  lessonId: string;
  titleFa: string;
  subtitleFa: string;
  stages: WorkedExampleStage[];
} = {
  lessonId: "a2-06",
  titleFa: "نمونهٔ اجرای کامل یک درس: گذشتهٔ ساده در برابر گذشتهٔ استمراری",
  subtitleFa: "فرض کنیم درس ششم سطح A2 را مطالعه می‌کنید. این ۷ مرحله نشان می‌دهند یک درس استاندارد دقیقاً چگونه اجرا می‌شود:",
  stages: [
    {
      stageFa: "مرحلهٔ اول",
      titleFa: "فهم مفهوم",
      pointsFa: [
        "گذشتهٔ ساده: اتفاقی که در گذشته رخ داده و تمام شده است.",
        "گذشتهٔ استمراری: فعالیتی که در زمان مشخصی در گذشته در جریان بوده است.",
      ],
    },
    {
      stageFa: "مرحلهٔ دوم",
      titleFa: "مقایسهٔ مثال‌ها",
      pointsFa: ["سه جملهٔ زیر را از نظر طول عمل و رابطهٔ زمانی با هم مقایسه کنید:"],
      codeLinesEn: [
        "I watched TV last night.",
        "I was watching TV at 8 p.m.",
        "I was watching TV when my friend called.",
      ],
    },
    {
      stageFa: "مرحلهٔ سوم",
      titleFa: "تشخیص ساختار",
      pointsFa: [
        "در مثال سوم، تماس دوست (called) یک اتفاق کوتاه است و تماشای تلویزیون (was watching) فعالیتی ادامه‌دار بوده که توسط آن اتفاق کوتاه قطع شده است.",
      ],
    },
    {
      stageFa: "مرحلهٔ چهارم",
      titleFa: "تمرین کنترل‌شده",
      pointsFa: [
        "بیست جمله طراحی یا حل کنید که باید بین Past Simple و Past Continuous یکی را انتخاب کنید و دلیل انتخاب هرکدام را مشخص کنید.",
      ],
    },
    {
      stageFa: "مرحلهٔ پنجم",
      titleFa: "اصلاح خطا",
      pointsFa: ["جمله‌های دارای خطا را اصلاح و علت هر خطا را بیان کنید:"],
      errorItems: [
        {
          wrong: "I was see him yesterday.",
          correct: "I saw him yesterday.",
          reasonFa: "پس از was/were نمی‌توان شکل سادهٔ فعل آورد؛ علاوه بر این، دیدن در یک لحظهٔ مشخص در گذشته با Past Simple بیان می‌شود.",
        },
        {
          wrong: "When I arrived, they watched TV.",
          correct: "When I arrived, they were watching TV.",
          reasonFa: "تماشای تلویزیون پیش از رسیدن من در جریان بوده است، پس فعالیت پس‌زمینه باید Past Continuous باشد.",
        },
        {
          wrong: "She were sleeping.",
          correct: "She was sleeping.",
          reasonFa: "برای ضمایر مفرد I / he / she / it باید از was استفاده کرد، نه were.",
        },
      ],
    },
    {
      stageFa: "مرحلهٔ ششم",
      titleFa: "تولید شخصی",
      pointsFa: [
        "یک داستان ۱۲۰ تا ۱۵۰ کلمه‌ای دربارهٔ اتفاقی غیرمنتظره بنویسید و حداقل پنج بار از هر دو زمان Past Simple و Past Continuous استفاده کنید.",
      ],
    },
    {
      stageFa: "مرحلهٔ هفتم",
      titleFa: "آزمون بدون جزوه",
      pointsFa: [
        "قاعده را در دو دقیقه با صدای بلند توضیح دهید و پنج جملهٔ جدید بسازید بدون اینکه به یادداشت‌های خود نگاه کنید.",
      ],
    },
  ],
};

export const GRAMMAR_MASTERY_CRITERIA: GrammarMasteryCriterion[] = [
  {
    key: "recognition",
    titleFa: "شناخت",
    descriptionFa: "تشخیص ساختار در متن و مکالمه",
    icon: "👁️",
  },
  {
    key: "explanation",
    titleFa: "توضیح",
    descriptionFa: "توضیح کاربرد و تفاوت آن با ساختارهای مشابه",
    icon: "💬",
  },
  {
    key: "construction",
    titleFa: "ساختن",
    descriptionFa: "تولید جملهٔ مثبت، منفی و سؤالی",
    icon: "🏗️",
  },
  {
    key: "correction",
    titleFa: "اصلاح",
    descriptionFa: "تشخیص و اصلاح خطاهای دستوری",
    icon: "🛠️",
  },
  {
    key: "application",
    titleFa: "کاربرد",
    descriptionFa: "استفادهٔ طبیعی در مکالمه و نوشتار",
    icon: "🚀",
  },
];

export const GRAMMAR_MASTERY_THRESHOLDS: GrammarThresholdItem[] = [
  {
    id: "diagnostic-85",
    labelFa: "حداقل ۸۵٪ پاسخ صحیح در تمرین‌های تشخیصی و ساختاری",
    targetPercent: 85,
  },
  {
    id: "production-80",
    labelFa: "حداقل ۸۰٪ کاربرد صحیح در جمله‌سازی و نوشتار",
    targetPercent: 80,
  },
  {
    id: "no-notes",
    labelFa: "توانایی استفاده از قاعده بدون نگاه به جزوه",
  },
  {
    id: "context-choice",
    labelFa: "توانایی تشخیص اینکه چرا یک ساختار در یک بافت مناسب‌تر از ساختار دیگر است",
  },
];

export const GRAMMAR_THRESHOLDS_DISCLAIMER_FA =
  "این درصدها معیارهای پیشنهادی برای برنامهٔ شخصی هستند، نه نمره‌ها یا مرزهای رسمی CEFR.";

export const GRAMMAR_RESOURCES: GrammarResourceItem[] = [
  {
    id: "british-council",
    name: "British Council LearnEnglish",
    linkLabelFa: "درس‌های گرامر بر اساس سطح",
    descriptionFa: "مناسب برای درس‌های سطح‌بندی‌شده، توضیح قواعد و تمرین تعاملی با الگوی آزمون اولیه، آموزش و آزمون مجدد.",
    url: "https://learnenglish.britishcouncil.org/grammar",
    badgeFa: "درس‌های سطح‌بندی‌شده",
    icon: "🎓",
  },
  {
    id: "cambridge-egt",
    name: "Cambridge Dictionary — English Grammar Today",
    linkLabelFa: "English Grammar Today",
    descriptionFa: "مناسب برای بررسی کاربرد واقعی، مثال‌های طبیعی، تفاوت‌های بریتیش/امریکن و ظرافت‌های قواعد.",
    url: "https://dictionary.cambridge.org/us/grammar/british-grammar/",
    badgeFa: "مرجع کاربرد واقعی",
    icon: "📘",
  },
  {
    id: "english-grammar-profile",
    name: "English Grammar Profile",
    linkLabelFa: "English Grammar Profile",
    descriptionFa: "برای بررسی اینکه ساختارهای مختلف معمولاً در کدام سطح CEFR ظاهر می‌شوند و چه تفاوت معنایی دارند.",
    url: "https://englishprofile.org/?menu=english-grammar-profile",
    badgeFa: "تطبیق با CEFR",
    icon: "🧭",
  },
];

export function buildGrammarAssessmentPrompt(params: {
  level: GrammarCefrLevel;
  lessonTitleFa?: string;
  lessonTitleEn?: string;
  studentProduction?: string;
}): string {
  const topicLine = params.lessonTitleEn
    ? `Target Grammar Lesson (${params.level}): ${params.lessonTitleEn} (${params.lessonTitleFa ?? ""})`
    : `Target CEFR Level: ${params.level}`;

  const sampleText = params.studentProduction?.trim()
    ? params.studentProduction.trim()
    : "[متن کوتاه، ۵ جملهٔ شخصی یا رونویسی مکالمهٔ خود را اینجا قرار دهید]";

  return [
    "You are an expert CEFR English grammar coach and assessor.",
    topicLine,
    "",
    "Evaluate my grammar usage below across the 5 mastery criteria (Recognition, Explanation, Construction, Error Correction, Natural Application):",
    "1. Estimate my grammar accuracy percentage (target >= 85% in structural accuracy, >= 80% in free production).",
    "2. List every grammar error with: Original -> Natural Correction -> Clear explanation in Persian.",
    "3. Point out where a more natural or level-appropriate structure fits the context better.",
    "4. Give me 3 targeted diagnostic/transformation drills without answers first, then an answer key at the bottom.",
    "",
    "My sentences / paragraph:",
    sampleText,
  ].join("\n");
}
