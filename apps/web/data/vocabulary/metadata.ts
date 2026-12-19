import type {
  VocabCefrLevel,
  VocabEvaluationCriterion,
  VocabLevelMeta,
} from "./types";

export const VOCAB_LEVELS: VocabLevelMeta[] = [
  {
    level: "A1",
    orderLabelFa: "بخش اول",
    titleEn: "Beginner",
    titleFa: "مبتدی",
    goalFa: "واژگان پایه برای نیازهای ساده و روزمره درباره خود، خانواده، خانه، غذا، زمان و خرید",
    mainFocusFa: "کلمات پایه و عبارت‌های بسیار ساده",
    dailyTargetUnitsFa: "۶ تا ۸ واحد",
    writingTargetFa: "حدود ۵۰ کلمه",
    writingMinWords: 45,
    writingMaxWords: 65,
    focusPointsFa: [
      "شناخت کلمات پرکاربرد",
      "یادگیری اسم‌ها و فعل‌های پایه",
      "صفات ساده",
      "زمان‌ها، اعداد و مکان‌ها",
      "عبارت‌های آماده و کاربردی",
      "ساخت جمله‌های کوتاه",
    ],
    roadmapSummaryFa: "معرفی خود، خانواده، خانه، غذا و نیازهای روزمره",
    accentColor: "#059669",
    badgeBg: "#ecfdf5",
    badgeText: "#047857",
  },
  {
    level: "A2",
    orderLabelFa: "بخش دوم",
    titleEn: "Elementary",
    titleFa: "پیش‌متوسط پایه",
    goalFa: "مدیریت موقعیت‌های روزمره با استقلال بیشتر؛ پرسش، توضیح و تبادل اطلاعات ساده",
    mainFocusFa: "نیازهای روزمره و موقعیت‌های قابل پیش‌بینی",
    dailyTargetUnitsFa: "۸ تا ۱۰ واحد",
    writingTargetFa: "حدود ۷۰ کلمه",
    writingMinWords: 65,
    writingMaxWords: 90,
    focusPointsFa: [
      "گذار از کلمات منفرد به عبارت‌ها و الگوهای کاربردی",
      "واژگان سفر، حمل‌ونقل و اقامت",
      "توصیف علائم سلامت و نیازهای درمانی",
      "تفاوت واژگان نزدیک (trip/journey، learn/study، job/work)",
      "سؤال‌پرسیدن و توضیح‌دادن موقعیت‌های روزمره",
    ],
    roadmapSummaryFa: "سفر، سلامت، تحصیل، کار و تفریح",
    accentColor: "#0284c7",
    badgeBg: "#f0f9ff",
    badgeText: "#0369a1",
  },
  {
    level: "B1",
    orderLabelFa: "بخش سوم",
    titleEn: "Intermediate",
    titleFa: "متوسط",
    goalFa: "گسترش واژگان برای توضیح تجربه‌ها، احساسات، علت‌ها، عقاید و موضوعات متنوع",
    mainFocusFa: "موضوعات آشنا، توصیف و توضیح",
    dailyTargetUnitsFa: "۸ تا ۱۰ واحد",
    writingTargetFa: "حدود ۱۰۰ کلمه",
    writingMinWords: 90,
    writingMaxWords: 125,
    focusPointsFa: [
      "فعل‌های عبارتی (Phrasal Verbs)",
      "خانواده‌های واژگانی (Word Families)",
      "ترکیب‌های رایج و طبیعی (Collocations)",
      "واژگان انتزاعی مقدماتی",
      "بیان تجربه، نظر و عبارت‌های ارتباطی",
      "کاهش وابستگی به ترجمه فارسی و تکیه بر تعریف انگلیسی",
    ],
    roadmapSummaryFa: "تجربه، روابط، فناوری و مسائل اجتماعی",
    accentColor: "#2563eb",
    badgeBg: "#eff6ff",
    badgeText: "#1d4ed8",
  },
  {
    level: "B2",
    orderLabelFa: "بخش چهارم",
    titleEn: "Upper Intermediate",
    titleFa: "فرامتوسط",
    goalFa: "تسلط بر واژگان عمومی پیشرفته، اصطلاحات تخصصی متداول و انتخاب هم‌آیی‌های دقیق",
    mainFocusFa: "مفاهیم عمومی و تخصصی، هم‌آیی‌ها",
    dailyTargetUnitsFa: "۶ تا ۸ واحد",
    writingTargetFa: "حدود ۱۵۰ کلمه",
    writingMinWords: 135,
    writingMaxWords: 180,
    focusPointsFa: [
      "هم‌آیی‌های پیشرفته (Collocations)",
      "فعل‌های عبارتی پیشرفته‌تر",
      "واژه‌سازی (Word Formation)",
      "واژگان انتزاعی و اصطلاحات تخصصی",
      "تمایز مترادف‌ها (Synonym Differentiation)",
      "بیان استدلال، نقد و مقایسه",
    ],
    roadmapSummaryFa: "علم، اقتصاد، محیط زیست و فرهنگ",
    accentColor: "#7c3aed",
    badgeBg: "#f5f3ff",
    badgeText: "#6d28d9",
  },
  {
    level: "C1",
    orderLabelFa: "بخش پنجم",
    titleEn: "Advanced",
    titleFa: "پیشرفته",
    goalFa: "انتخاب دقیق‌ترین گزینه واژگانی در موضوعات پیچیده، دانشگاهی و تخصصی",
    mainFocusFa: "دقت، ظرافت، رسمیت و واژگان انتزاعی",
    dailyTargetUnitsFa: "۵ تا ۷ واحد",
    writingTargetFa: "حدود ۱۸۰ تا ۲۲۰ کلمه",
    writingMinWords: 180,
    writingMaxWords: 230,
    focusPointsFa: [
      "ظرافت معنایی (Nuance of Meaning)",
      "تناسب سطح رسمیت (Register: Formal vs. Informal)",
      "هم‌آیی‌های پیشرفته و دانشگاهی",
      "اصطلاحات دقیق (Idiomatic Expressions)",
      "واژگان آکادمیک و دقت واژگانی (Lexical Precision)",
    ],
    roadmapSummaryFa: "سیاست‌گذاری، پژوهش، حقوق و مدیریت",
    accentColor: "#d97706",
    badgeBg: "#fffbeb",
    badgeText: "#b45309",
  },
  {
    level: "C2",
    orderLabelFa: "بخش ششم",
    titleEn: "Proficiency",
    titleFa: "تسلط کامل",
    goalFa: "ظرافت معنایی، انتخاب کاملاً طبیعی واژگان، درک کنایه و طنز و انعطاف سبکی",
    mainFocusFa: "انتخاب واژگان دقیق، بار معنایی و ظرافت سبکی",
    dailyTargetUnitsFa: "۴ تا ۶ واحد",
    writingTargetFa: "حدود ۲۵۰ کلمه یا بیشتر",
    writingMinWords: 240,
    writingMaxWords: 340,
    focusPointsFa: [
      "تمایزهای بسیار ظریف معنایی و بار عاطفی واژگان",
      "درک و تولید طنز، کنایه، زیرمتن و بلاغت",
      "انعطاف سبکی و تطبیق لحن با مخاطب و موقعیت",
      "نقد ادبی، تاریخ‌نگاری، فلسفه علم و اخلاق کاربردی",
      "تسلط هم‌زمان بر زبان آکادمیک سطح بالا و محاوره طبیعی",
    ],
    roadmapSummaryFa: "بلاغت، نقد ادبی، فلسفه، اخلاق و طنز",
    accentColor: "#db2777",
    badgeBg: "#fdf2f8",
    badgeText: "#be185d",
  },
];

export function getVocabLevelMeta(level: VocabCefrLevel): VocabLevelMeta {
  return VOCAB_LEVELS.find((l) => l.level === level) ?? VOCAB_LEVELS[0];
}

export interface ScientificPrinciple {
  id: string;
  titleEn: string;
  titleFa: string;
  descriptionFa: string;
  icon: string;
}

export const FOUR_CORE_PRINCIPLES: ScientificPrinciple[] = [
  {
    id: "contextual",
    titleEn: "Contextual Learning",
    titleFa: "یادگیری در بافت واقعی",
    descriptionFa: "یادگیری کلمه درون متن، صوت و موقعیت واقعی، نه به‌صورت فهرست منفرد و بی‌بافت.",
    icon: "🧩",
  },
  {
    id: "active-recall",
    titleEn: "Active Recall",
    titleFa: "بازیابی فعال از حافظه",
    descriptionFa: "تلاش آگاهانه برای به‌یادآوردن کلمه، معنی و کاربرد آن قبل از نگاه کردن به پاسخ.",
    icon: "🧠",
  },
  {
    id: "spaced-repetition",
    titleEn: "Spaced Repetition",
    titleFa: "مرور فاصله‌دار علمی",
    descriptionFa: "مرور کلمات در فاصله‌های روز ۱، ۳، ۷، ۱۴ و ۳۰ متصل به جعبه لایتنر برای ماندگاری بلندمدت.",
    icon: "📅",
  },
  {
    id: "active-usage",
    titleEn: "Active Usage",
    titleFa: "تولید و کاربرد فعال",
    descriptionFa: "تبدیل واژگان غیرفعال به فعال از طریق استفاده واقعی در مکالمه (Speaking) و نوشتار (Writing).",
    icon: "🗣️",
  },
];

export const PAUL_NATION_NOTE_FA =
  "این رویکرد با پژوهش‌های یادگیری واژگان زبان دوم و چارچوب چهارگانه پل نیشن (Paul Nation) همخوان است: تعادل میان دریافت معنادار (Meaning-focused Input)، تولید معنادار (Meaning-focused Output)، یادگیری آگاهانه زبان (Language-focused Learning) و افزایش روانی (Fluency Development). همچنین در مطالعه گسترده بهتر است حدود ۹۸٪ واژگان متن برای سطح شما قابل‌فهم باشد.";

export interface SrsScheduleItem {
  dayLabelFa: string;
  boxNumber: 1 | 2 | 3 | 4 | 5 | 0;
  taskFa: string;
}

export const SRS_SCHEDULE_ITEMS: SrsScheduleItem[] = [
  {
    dayLabelFa: "روز صفر (یادگیری)",
    boxNumber: 0,
    taskFa: "آشنایی در متن و صوت، تحلیل پرونده واژگانی و اولین بازیابی فعال.",
  },
  {
    dayLabelFa: "روز اول (خانه ۱ لایتنر)",
    boxNumber: 1,
    taskFa: "آزمون بازیابی بدون نگاه کردن به یادداشت‌ها.",
  },
  {
    dayLabelFa: "روز سوم (خانه ۲ لایتنر)",
    boxNumber: 2,
    taskFa: "بازیابی معنی و به‌کاربردن کلمه در یک جمله جدید.",
  },
  {
    dayLabelFa: "روز هفتم (خانه ۳ لایتنر)",
    boxNumber: 3,
    taskFa: "آزمون ترکیبی هفتگی همراه با واژگان چند روز گذشته.",
  },
  {
    dayLabelFa: "روز چهاردهم (خانه ۴ لایتنر)",
    boxNumber: 4,
    taskFa: "تولید جمله شخصی و استفاده در مکالمه و نوشتار.",
  },
  {
    dayLabelFa: "روز سی‌ام (خانه ۵ لایتنر)",
    boxNumber: 5,
    taskFa: "آزمون بلندمدت و سنجش تثبیت کامل در حافظه پایدار.",
  },
];

export const EXTRACTION_CRITERIA_FA: string[] = [
  "آیا در زندگی روزمره، تحصیل یا کار کاربرد واقعی دارد؟",
  "آیا احتمال دارد در منابع، مقالات یا مکالمات دیگر دوباره با آن روبه‌رو شوی؟",
  "آیا برای بیان یک مفهوم مهم و دقیق به آن نیاز داری؟",
  "آیا یک عبارت یا ترکیب طبیعی و پرکاربرد (Chunk / Collocation) است؟",
  "آیا با واژگان قبلی که بلدی قابل ارتباط و شبکه‌سازی است؟",
];

export interface WeeklyPlanRow {
  dayOrder: number;
  dayNameFa: string;
  topicSlot: number | "review";
  focusFa: string;
  badgeFa: string;
}

export const WEEKLY_STUDY_PLAN: WeeklyPlanRow[] = [
  { dayOrder: 1, dayNameFa: "شنبه", topicSlot: 1, focusFa: "ورودی جدید، تحلیل عمیق و تولید زبان", badgeFa: "جدید" },
  { dayOrder: 2, dayNameFa: "یکشنبه", topicSlot: 2, focusFa: "ورودی جدید + مرور واژگان شنبه از لایتنر", badgeFa: "جدید" },
  { dayOrder: 3, dayNameFa: "دوشنبه", topicSlot: 3, focusFa: "ورودی جدید + مرورهای موعدرسیده قبلی", badgeFa: "جدید" },
  { dayOrder: 4, dayNameFa: "سه‌شنبه", topicSlot: 4, focusFa: "ورودی جدید + بازیابی فعال ترکیبی", badgeFa: "جدید" },
  { dayOrder: 5, dayNameFa: "چهارشنبه", topicSlot: 5, focusFa: "ورودی جدید + تولید زبان گسترده‌تر", badgeFa: "جدید" },
  { dayOrder: 6, dayNameFa: "پنج‌شنبه", topicSlot: 6, focusFa: "ورودی جدید + مرور هفتگی اولیه", badgeFa: "جدید" },
  { dayOrder: 7, dayNameFa: "جمعه", topicSlot: "review", focusFa: "آزمون ترکیبی، مکالمه، نوشتار و ارزیابی ۷ معیاره", badgeFa: "مرور و ارزیابی" },
];

export const VOCAB_EVALUATION_CRITERIA: VocabEvaluationCriterion[] = [
  {
    key: "recognition",
    titleEn: "Recognition",
    titleFa: "تشخیص",
    questionFa: "آیا با دیدن یا شنیدن کلمه معنی دقیق آن را می‌فهمی؟",
  },
  {
    key: "recall",
    titleEn: "Recall",
    titleFa: "بازیابی فعال",
    questionFa: "آیا بدون دیدن کلمه می‌توانی آن را از حافظه به یاد بیاوری؟",
  },
  {
    key: "pronunciation",
    titleEn: "Pronunciation",
    titleFa: "تلفظ و تکیه",
    questionFa: "آیا می‌توانی کلمه را با تلفظ و استرس صحیح ادا کنی؟",
  },
  {
    key: "collocation",
    titleEn: "Collocation",
    titleFa: "هم‌آیی طبیعی",
    questionFa: "آیا می‌دانی چه فعل‌ها، صفت‌ها یا حروف اضافه‌ای معمولاً کنار آن می‌آیند؟",
  },
  {
    key: "context",
    titleEn: "Context",
    titleFa: "بافت و رسمیت",
    questionFa: "آیا می‌دانی در چه موقعیت و سطح رسمیتی (Register) باید استفاده شود؟",
  },
  {
    key: "production",
    titleEn: "Production",
    titleFa: "تولید واقعی",
    questionFa: "آیا می‌توانی از آن به‌شکل طبیعی در مکالمه و نوشتار استفاده کنی؟",
  },
  {
    key: "retention",
    titleEn: "Retention",
    titleFa: "ماندگاری بلندمدت",
    questionFa: "آیا یک هفته یا یک ماه بعد همچنان کلمه را به یاد داری؟",
  },
];

export const PRACTICAL_SUCCESS_TARGETS_FA: string[] = [
  "حداقل ۸۰٪ واژگان موضوع را بدون کمک بازیابی کنی.",
  "حداقل ۷۰٪ واژگان را در جملات جدید، گفتار و نوشتار به‌درستی به کار ببری.",
  "بتوانی درباره موضوع حداقل ۲ تا ۵ دقیقه بدون خواندن از روی متن صحبت کنی.",
  "بتوانی یک متن مستقل با حجم پیشنهادی سطحت بنویسی.",
  "در آزمون مرور یک‌ماهه (خانه ۵ لایتنر) همچنان واژگان اصلی را به یاد بیاوری.",
];

export const SIX_GOLDEN_PRINCIPLES_FA: { titleFa: string; detailFa: string }[] = [
  {
    titleFa: "۱. کلمه را بدون بافت یاد نگیر",
    detailFa: "به‌جای حفظ decision = تصمیم، ترکیب‌های make a decision، reach a decision و a difficult decision را یاد بگیر.",
  },
  {
    titleFa: "۲. مترادف‌ها را بدون بررسی تفاوتشان حفظ نکن",
    detailFa: "مثلاً Big، Large و Huge همیشه جایگزین هم نیستند؛ کاربرد و هم‌آیی طبیعی هرکدام را بشناس.",
  },
  {
    titleFa: "۳. بیشتر از نیازت واژگان جدید وارد نکن",
    detailFa: "خواندن ۳۰ کلمه در روز بدون توانایی استفاده از آن‌ها به پیشرفت واقعی منجر نمی‌شود.",
  },
  {
    titleFa: "۴. ورودی و خروجی را متعادل نگه دار",
    detailFa: "فقط خواندن و گوش‌دادن کافی نیست؛ باید صحبت کنی، بنویسی و بازخورد بگیری.",
  },
  {
    titleFa: "۵. یک کلمه باید در موقعیت‌های متفاوت دوباره ظاهر شود",
    detailFa: "مثلاً Environment را امروز در مقاله، فردا در پادکست و هفته بعد در مکالمه خودت به کار ببر.",
  },
  {
    titleFa: "۶. از B2 به بعد، عمق مهم‌تر از تعداد است",
    detailFa: "در C1 و C2 به تفاوت‌های ظریف معنایی، بار عاطفی، رسمیت و کاربرد اصطلاحات توجه کن.",
  },
];

export interface RecommendedVocabResource {
  id: string;
  name: string;
  badge: string;
  descriptionFa: string;
  url: string;
  icon: string;
}

export const RECOMMENDED_VOCAB_RESOURCES: RecommendedVocabResource[] = [
  {
    id: "oxford",
    name: "Oxford Learner's Dictionaries",
    badge: "تلفظ و معنی",
    descriptionFa: "بررسی معنی دقیق، تلفظ بریتانیایی و آمریکایی، نقش دستوری، مثال‌ها و سطح CEFR واژگان.",
    url: "https://www.oxfordlearnersdictionaries.com/",
    icon: "📘",
  },
  {
    id: "cambridge",
    name: "Cambridge Dictionary",
    badge: "هم‌آیی و مثال",
    descriptionFa: "بررسی معنی، هم‌آیی‌ها (Collocations)، سطح رسمیت و مثال‌های طبیعی زبان انگلیسی.",
    url: "https://dictionary.cambridge.org/",
    icon: "📗",
  },
  {
    id: "british-council",
    name: "British Council LearnEnglish",
    badge: "متن و صوت سطح‌بندی",
    descriptionFa: "منبعی عالی برای متن‌ها، فایل‌های شنیداری، تمرین‌ها و محتوای سطح‌بندی‌شده از A1 تا C1.",
    url: "https://learnenglish.britishcouncil.org/",
    icon: "🎧",
  },
  {
    id: "anki",
    name: "Anki",
    badge: "فلش‌کارت و مرور",
    descriptionFa: "ابزار تخصصی ساخت فلش‌کارت و مرور فاصله‌دار (می‌توانی دفتر واژگانت را با فرمت Anki از همین صفحه خروجی بگیری).",
    url: "https://apps.ankiweb.net/",
    icon: "🗂️",
  },
  {
    id: "lancslex",
    name: "LancsLex (BNC 2014)",
    badge: "مناسب B2 به بالا",
    descriptionFa: "بررسی فراوانی واژگان و ترکیبات چندکلمه‌ای در پیکره انگلیسی بریتانیایی (BNC 2014)؛ فوق‌العاده برای سطوح پیشرفته.",
    url: "https://lancslex.lancaster.ac.uk/",
    icon: "📊",
  },
];

export const FINAL_FORMULA_FA =
  "دریافت محتوا ← استخراج واژگان ← تحلیل عمیق ← بازیابی فعال ← استفاده در مکالمه ← استفاده در نوشتار ← مرور فاصله‌دار لایتنر ← ارزیابی.";

export function buildVocabAssessmentPrompt(params: {
  level: VocabCefrLevel;
  topicTitleEn?: string;
  targetWords?: string[];
  writingText?: string;
  speakingTranscript?: string;
}): string {
  const { level, topicTitleEn, targetWords, writingText, speakingTranscript } = params;
  const wordList =
    targetWords && targetWords.length > 0 ? targetWords.join(", ") : "[paste your target vocabulary list]";

  const lines: string[] = [
    `Please act as an expert CEFR (${level}) English vocabulary & lexical precision coach.`,
    `Evaluate my active vocabulary usage based on the 7-criterion vocabulary framework:`,
    `1. Recognition & Accuracy (correct meaning & part of speech)`,
    `2. Collocation Naturalness (natural word partnerships & chunks)`,
    `3. Context & Register Fit (appropriate tone/formality for ${level})`,
    `4. Grammatical Patterning (prepositions, verb patterns, word family forms)`,
    `5. Production Range (did I use at least 70% of the target words naturally?)`,
    `6. Nuance & Precision (upgrades for generic or repetitive words)`,
    `7. Actionable Next-Review Focus (which 3–5 words need extra spaced repetition)`,
    "",
    `CEFR Level: ${level}`,
  ];

  if (topicTitleEn) {
    lines.push(`Topic: ${topicTitleEn}`);
  }
  lines.push(`Target Vocabulary: ${wordList}`);

  if (speakingTranscript && speakingTranscript.trim()) {
    lines.push("", `My Speaking Transcript:`, speakingTranscript.trim());
  }
  if (writingText && writingText.trim()) {
    lines.push("", `My Writing Sample:`, writingText.trim());
  }

  lines.push(
    "",
    `Please give me:`,
    `- A score from 1 to 5 on each of the 7 criteria (Recognition, Recall, Pronunciation cues, Collocation, Context, Production, Retention readiness)`,
    `- Specific collocation & grammar corrections with natural C1/native-like rewrites appropriate for ${level}`,
    `- A short Persian summary of my top 3 priorities for my next review.`
  );

  return lines.join("\n");
}
