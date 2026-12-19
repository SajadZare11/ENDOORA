import { ALL_CULTURE_LESSONS, CULTURE_LESSON_COUNT_FA } from "./catalog";
import type {
  CoreCulturalInsight,
  CulturalThemeMeta,
  CultureCefrLevel,
  CultureDailyStepMeta,
  CultureLessonPillarMeta,
  CultureLevelMeta,
  CultureResourceItem,
  CultureRubricCriterion,
  EverydayIdiomItem,
  MovieAnalysisStep,
  NotebookFieldMeta,
  PragmaticQuizItem,
  ReviewIntervalMeta,
  UsUkVocabItem,
  WeeklyPlanDay,
} from "./types";

export const CULTURE_PROGRAM_INTRO = {
  badgeFa: `۶ سطح CEFR • ${CULTURE_LESSON_COUNT_FA} درس موقعیتی • ۶ پروژه عملی • چرخه ۷۵ دقیقه‌ای`,
  titleFa: "برنامهٔ جامع یادگیری انگلیسی کاربردی و فرهنگ آمریکایی از A1 تا C2",
  subtitleFa:
    "این برنامه یک هدف اصلی دارد: در موقعیت واقعی زندگی در آمریکا، فقط جملهٔ انگلیسی نسازید؛ بدانید چه چیزی بگویید، چگونه بگویید، چه زمانی بگویید و طرف مقابل احتمالاً چه منظوری دارد.",
  pragmaticsNoteFa:
    "دانستن معنی جملهٔ How are you? کافی نیست؛ باید بدانید در بسیاری از برخوردهای روزمرهٔ آمریکایی این عبارت نوعی سلام کوتاه است و پاسخ‌هایی مثل Good, thanks. How are you? طبیعی‌اند، یا بدانید Could you possibly help me with this? در چه موقعیتی مناسب‌تر از Help me with this است. در زبان‌شناسی این مهارت را «کاربردشناسی» یا Pragmatics می‌نامند.",
  diversityNoteFa:
    "نکتهٔ فرهنگی مهم: فرهنگ آمریکا یک فرهنگ یکپارچه و یکسان نیست. رفتار اجتماعی در نیویورک، تگزاس، کالیفرنیا و شهرهای کوچک ممکن است متفاوت باشد؛ همچنین نسل، خانواده، جامعهٔ محلی، حرفه و شخصیت افراد بر رفتار اثر می‌گذارد. بنابراین هر نکتهٔ فرهنگی در این دوره یک «گرایش یا الگوی رایج» است، نه قانونی مطلق برای همهٔ آمریکایی‌ها.",
  accentGoalNoteFa:
    "هدف، حذف لهجهٔ فارسی یا تقلید کامل از یک فرد آمریکایی نیست؛ هدف این است که واضح، طبیعی، مؤدبانه و متناسب با شرایط و بافت فرهنگی صحبت کنید.",
  roadmapOrderFa: [
    "A1 و A2: بتوانید کارهای روزمره را انجام دهید و تعامل اجتماعی ابتدایی داشته باشید.",
    "B1 و B2: بتوانید روابط بسازید، در محیط کار و دانشگاه فعالیت کنید و اختلاف‌ها و موقعیت‌های پیچیده را مدیریت کنید.",
    "C1 و C2: بتوانید منظور ضمنی، طنز، هویت اجتماعی، تفاوت‌های فرهنگی و ظرافت‌های ارتباطی را بفهمید و با سبک مناسب صحبت کنید.",
  ],
};

export const CULTURE_LESSON_PILLARS: CultureLessonPillarMeta[] = [
  {
    id: "situation",
    order: 1,
    titleEn: "Situation",
    titleFa: "موقعیت",
    descriptionFa: "کجا هستید، با چه کسی حرف می‌زنید و چه اتفاقی افتاده است؟",
    icon: "📍",
  },
  {
    id: "functional",
    order: 2,
    titleEn: "Functional English",
    titleFa: "زبان کاربردی",
    descriptionFa: "عبارت‌ها، اصطلاحات و جمله‌های طبیعی و پرکاربرد موردنیاز.",
    icon: "💬",
  },
  {
    id: "cultural",
    order: 3,
    titleEn: "Cultural Context",
    titleFa: "رفتار فرهنگی",
    descriptionFa: "هنجارها، انتظارات، رفتار غیرکلامی و استثناهایی که باید بشناسید.",
    icon: "🧭",
  },
  {
    id: "interaction",
    order: 4,
    titleEn: "Interaction",
    titleFa: "مکالمه و تعامل",
    descriptionFa: "تمرین مکالمه با سناریوهای واقعی و نقش‌های اجتماعی مختلف.",
    icon: "🎭",
  },
  {
    id: "performance",
    order: 5,
    titleEn: "Real-life Performance",
    titleFa: "تولید مستقل",
    descriptionFa: "اجرای کامل موقعیت بدون کمک متن همراه با ضبط صدا و ارزیابی.",
    icon: "🎙️",
  },
];

export const CULTURE_DAILY_STEPS: CultureDailyStepMeta[] = [
  {
    id: "observe",
    order: 1,
    durationMinutes: 10,
    titleFa: "مشاهدهٔ موقعیت واقعی",
    titleEn: "Observe Real Situation",
    descriptionFa:
      "مکالمه یا صحنه از زندگی آمریکایی را ببینید و بشنوید. قبل از توجه به کلمات، موقعیت، هدف و رابطهٔ افراد را تشخیص دهید.",
    pillarId: "situation",
    pillarLabelFa: "موقعیت",
    icon: "👀",
  },
  {
    id: "extract",
    order: 2,
    durationMinutes: 15,
    titleFa: "استخراج زبان طبیعی",
    titleEn: "Extract Natural English",
    descriptionFa:
      "عبارت‌ها و جمله‌های پرتکرار، اصطلاحات محاوره‌ای و پاسخ‌های طبیعی را با توجه به لحن و کاربردشان یادداشت کنید.",
    pillarId: "functional",
    pillarLabelFa: "زبان کاربردی",
    icon: "🧩",
  },
  {
    id: "analyze",
    order: 3,
    durationMinutes: 10,
    titleFa: "تحلیل فرهنگی و کاربردشناختی",
    titleEn: "Cultural & Pragmatic Analysis",
    descriptionFa:
      "بررسی کنید چرا این عبارت گفته شده، چه لحنی دارد، چه معنی ضمنی منتقل می‌کند و در چه موقعیتی ممکن است نامناسب باشد.",
    pillarId: "cultural",
    pillarLabelFa: "رفتار فرهنگی",
    icon: "🔍",
  },
  {
    id: "pronunciation",
    order: 4,
    durationMinutes: 10,
    titleFa: "تلفظ و شنیدار",
    titleEn: "Pronunciation & Listening",
    descriptionFa:
      "عبارت‌ها را با آهنگ جمله (Intonation)، تکیه، پیوند کلمات و کاهش‌های گفتاری آمریکایی تمرین کنید.",
    pillarId: "functional",
    pillarLabelFa: "زبان کاربردی",
    icon: "🎧",
  },
  {
    id: "roleplay",
    order: 5,
    durationMinutes: 15,
    titleFa: "تمرین نقش‌آفرینی",
    titleEn: "Multi-Role Roleplay",
    descriptionFa:
      "موقعیت را با نقش‌های متفاوت اجرا کنید: دوست، غریبه، کارمند، مدیر یا مشتری و لحن خود را متناسب تنظیم کنید.",
    pillarId: "interaction",
    pillarLabelFa: "مکالمه",
    icon: "🎭",
  },
  {
    id: "independent",
    order: 6,
    durationMinutes: 10,
    titleFa: "مکالمهٔ مستقل",
    titleEn: "Independent Performance",
    descriptionFa:
      "بدون نگاه به متن، مکالمه را از ابتدا تا انتها انجام دهید و صدای خود را ضبط و بازشنوایی کنید.",
    pillarId: "performance",
    pillarLabelFa: "تولید مستقل",
    icon: "🎙️",
  },
  {
    id: "notebook",
    order: 7,
    durationMinutes: 5,
    titleFa: "دفتر فرهنگ و بازخورد",
    titleEn: "Culture Notebook & Feedback",
    descriptionFa:
      "۹ بخش دفتر فرهنگ آمریکایی را ثبت کنید، عملکردتان را در ۷ معیار (۰ تا ۵) بسنجید و برنامهٔ مرور را فعال کنید.",
    pillarId: "cultural",
    pillarLabelFa: "دفتر فرهنگ",
    icon: "📓",
  },
];

export const CULTURE_NOTEBOOK_FIELDS: NotebookFieldMeta[] = [
  {
    key: "situation",
    labelFa: "موقعیت",
    placeholderFa: "مثلاً معرفی به همکار جدید در روز اول کار",
    guideFa: "کجا هستید و چه اتفاقی در حال افتادن است؟",
  },
  {
    key: "relationship",
    labelFa: "رابطه",
    placeholderFa: "غریبه، دوست، همکار، مدیر یا کارمند",
    guideFa: "میزان صمیمیت و جایگاه دو طرف چیست؟",
  },
  {
    key: "goal",
    labelFa: "هدف مکالمه",
    placeholderFa: "درخواست، معرفی، مخالفت، عذرخواهی و غیره",
    guideFa: "می‌خواهید در نهایت چه نتیجه‌ای بگیرید؟",
  },
  {
    key: "naturalPhrase",
    labelFa: "عبارت طبیعی",
    placeholderFa: "مثلاً Nice to meet you / Could you give me a hand?",
    guideFa: "عبارت‌های کلیدی و طبیعی انگلیسی آمریکایی این موقعیت",
  },
  {
    key: "tone",
    labelFa: "لحن",
    placeholderFa: "رسمی، دوستانه، صمیمی یا محتاطانه",
    guideFa: "سطح رسمیت و گرمی بیان چگونه باید باشد؟",
  },
  {
    key: "nonverbal",
    labelFa: "رفتار غیرکلامی",
    placeholderFa: "تماس چشمی، فاصله، حالت چهره و نوبت صحبت",
    guideFa: "زبان بدن، لبخند، فاصلهٔ شخصی و مکث‌های مناسب",
  },
  {
    key: "impliedMeaning",
    labelFa: "معنی ضمنی",
    placeholderFa: "منظور واقعی جمله فراتر از ترجمهٔ کلمه‌به‌کلمه",
    guideFa: "شنوندهٔ آمریکایی پشت این جمله دقیقاً چه می‌شنود؟",
  },
  {
    key: "culturalDifference",
    labelFa: "تفاوت فرهنگی",
    placeholderFa: "تفاوت احتمالی با شیوهٔ رایج در زبان مادری",
    guideFa: "در فارسی معمولاً چطور برخورد می‌شود و فرقش چیست؟",
  },
  {
    key: "exceptionsAndDiversity",
    labelFa: "استثنا و تنوع",
    placeholderFa: "موقعیت‌ها و افرادی که ممکن است متفاوت رفتار کنند",
    guideFa: "تفاوت منطقه‌ای، نسلی، خانوادگی یا حرفه‌ای",
  },
];

export const CULTURE_LEVELS: CultureLevelMeta[] = [
  {
    level: "A1",
    sectionNumberFa: "سطح اول",
    titleFa: "زنده ماندن و ارتباط پایه در محیط انگلیسی‌زبان",
    titleEn: "Survival & Everyday Basics",
    lessonCount: ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === "A1").length,
    goalFa:
      "بتوانید خودتان را معرفی کنید، خرید کنید، غذا سفارش دهید، آدرس بپرسید و مکالمه‌های بسیار کوتاه روزمره را مدیریت کنید.",
    introFa:
      "در این مرحله قرار نیست فرهنگ را به‌صورت نظری مطالعه کنید؛ باید با آداب ابتدایی و جمله‌های ضروری زندگی روزمره در آمریکا آشنا شوید.",
    outcomeLabelFa: "خروجی سطح A1",
    outcomeFa:
      "بتوانید یک روز ساده را در محیط آمریکایی مدیریت کنید؛ از سلام و سفارش غذا تا پرسیدن مسیر و خداحافظی.",
    accentColor: "#047857",
    badgeBg: "#ecfdf5",
    badgeText: "#065f46",
  },
  {
    level: "A2",
    sectionNumberFa: "سطح دوم",
    titleFa: "مدیریت زندگی روزمره در آمریکا",
    titleEn: "Navigating Daily Life in the U.S.",
    lessonCount: ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === "A2").length,
    goalFa:
      "تعامل مستقل‌تر با فروشندگان، همکاران، پزشکان، همسایه‌ها و افراد جامعه در موقعیت‌های واقعی روزانه.",
    introFa:
      "از رستوران و tipping گرفته تا مطب پزشک، اجارهٔ خانه، بانک، تلفن و عذرخواهی واقعی؛ در A2 ابزار مدیریت کارهای روزمره را می‌سازید.",
    outcomeLabelFa: "پروژهٔ پایان A2",
    outcomeFa:
      "یک هفته از زندگی فرضی خود در آمریکا را شبیه‌سازی کنید: خرید، مراجعهٔ پزشکی، تماس تلفنی، قرار اجتماعی، گفت‌وگوی کاری و یک مشکل خدماتی.",
    accentColor: "#0d9488",
    badgeBg: "#f0fdfa",
    badgeText: "#115e59",
  },
  {
    level: "B1",
    sectionNumberFa: "سطح سوم",
    titleFa: "ورود به اجتماع و ساختن روابط",
    titleEn: "Social Integration & Building Relationships",
    lessonCount: ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === "B1").length,
    goalFa:
      "بتوانید مکالمه را ادامه دهید، روابط اجتماعی بسازید، مشکلات را توضیح دهید، نظر بدهید و در موقعیت‌های غیرمنتظره واکنش مناسب نشان دهید.",
    introFa:
      "درس‌های B1 در سه محور ارتباط اجتماعی، جامعه و زندگی، و زندگی مستقل طراحی شده‌اند تا وارد تعامل واقعی با جامعهٔ آمریکایی شوید.",
    outcomeLabelFa: "پروژهٔ پایان B1",
    outcomeFa:
      "یک مکالمهٔ ۱۰ دقیقه‌ای ضبط کنید که در آن با یک فرد جدید آشنا شوید، گفت‌وگو را ادامه دهید، دربارهٔ علایق سؤال کنید، دعوتی دریافت یا ارائه کنید و محترمانه مکالمه را ببندید.",
    accentColor: "#0284c7",
    badgeBg: "#f0f9ff",
    badgeText: "#075985",
  },
  {
    level: "B2",
    sectionNumberFa: "سطح چهارم",
    titleFa: "تسلط بر موقعیت‌های حرفه‌ای، اجتماعی و پیچیده",
    titleEn: "Professional, Academic & Complex Interactions",
    lessonCount: ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === "B2").length,
    goalFa:
      "بتوانید در محیط حرفه‌ای، دانشگاه، اجتماع و روابط اجتماعی پیچیده، با اعتمادبه‌نفس و لحن متناسب صحبت کنید.",
    introFa:
      "از مصاحبهٔ شغلی و بازخورد سازنده تا فرهنگ‌های منطقه‌ای آمریکا، طنز و کنایه، امور مالی و مرزبندی شخصی را با دقت کاربردشناختی تمرین می‌کنید.",
    outcomeLabelFa: "پروژهٔ پایان B2",
    outcomeFa:
      "یک جلسهٔ شبیه‌سازی‌شدهٔ کاری را اجرا کنید: ارائهٔ یک مسئله، پیشنهاد راه‌حل، دریافت مخالفت، دفاع از موضع و رسیدن به توافق.",
    accentColor: "#4f46e5",
    badgeBg: "#eef2ff",
    badgeText: "#3730a3",
  },
  {
    level: "C1",
    sectionNumberFa: "سطح پنجم",
    titleFa: "فهم لایه‌های عمیق‌تر فرهنگ و ارتباط آمریکایی",
    titleEn: "Deep Cultural Layers & Pragmatic Precision",
    lessonCount: ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === "C1").length,
    goalFa:
      "بتوانید در موقعیت‌های پیچیده، زبان خود را متناسب با رابطه، قدرت، حساسیت موضوع، هویت اجتماعی و هدف مکالمه تنظیم کنید.",
    introFa:
      "تمرکز روی معنی ضمنی (Indirectness)، مذاکرهٔ پیشرفته، سواد رسانه‌ای، هویت و تنوع، فرهنگ محیط کار آمریکایی، لهجه‌ها و زبان دیپلماتیک.",
    outcomeLabelFa: "پروژهٔ پایان C1",
    outcomeFa:
      "یک بحث ۱۵ دقیقه‌ای دربارهٔ یک مسئلهٔ اجتماعی یا فرهنگی برگزار کنید؛ دیدگاه مخالف را منصفانه بازگو کنید، پرسش بپرسید، اختلاف را مدیریت کنید و جمع‌بندی نمایید.",
    accentColor: "#7c3aed",
    badgeBg: "#f5f3ff",
    badgeText: "#5b21b6",
  },
  {
    level: "C2",
    sectionNumberFa: "سطح ششم",
    titleFa: "تسلط فرهنگی و ارتباطی بسیار پیشرفته",
    titleEn: "Mastery of Nuance, Register & Cultural Codes",
    lessonCount: ALL_CULTURE_LESSONS.filter((lesson) => lesson.level === "C2").length,
    goalFa:
      "نه فقط فهمیدن انگلیسی، بلکه خواندن نشانه‌های فرهنگی، تشخیص ظرایف اجتماعی، انتخاب سبک بیان و برقراری ارتباط طبیعی در طیف گسترده‌ای از موقعیت‌ها.",
    introFa:
      "ظرایف کاربردشناختی، طنز و کنایهٔ وابسته به بافت، کدهای حرفه‌ای، حافظهٔ تاریخی، سبک‌شناسی مکالمه و شبیه‌سازی زندگی کامل در آمریکا.",
    outcomeLabelFa: "پروژهٔ پایان C2",
    outcomeFa:
      "یک مجموعهٔ شبیه‌سازی شامل مصاحبهٔ حرفه‌ای، جلسهٔ کاری، مهمانی، بحث فرهنگی، اختلاف نظر و سخنرانی عمومی برگزار کنید و سبک زبانی را متناسب با هر مخاطب تغییر دهید.",
    accentColor: "#be123c",
    badgeBg: "#fff1f2",
    badgeText: "#9f1239",
  },
];

export const CULTURAL_THEMES: CulturalThemeMeta[] = [
  {
    id: "etiquette",
    titleFa: "آداب معاشرت",
    titleEn: "Social Etiquette",
    topicsFa: "سلام و خداحافظی، معرفی، لبخند، فاصلهٔ شخصی، تماس چشمی",
    icon: "🤝",
  },
  {
    id: "politeness",
    titleFa: "ادب و درخواست",
    titleEn: "Politeness & Requests",
    topicsFa: "مستقیم و غیرمستقیم صحبت کردن، درخواست مؤدبانه، عذرخواهی و رد درخواست",
    icon: "✨",
  },
  {
    id: "privacy",
    titleFa: "حریم خصوصی",
    titleEn: "Privacy & Boundaries",
    topicsFa: "موضوعات شخصی، سؤال‌های حساس، مرزهای خانوادگی و مالی",
    icon: "🛡️",
  },
  {
    id: "social-relations",
    titleFa: "روابط اجتماعی",
    titleEn: "Social Relationships",
    topicsFa: "دوستی، دعوت، مهمانی، قرار ملاقات، آشنایی و پیگیری ارتباط",
    icon: "🫶",
  },
  {
    id: "time-planning",
    titleFa: "زمان و برنامه‌ریزی",
    titleEn: "Time & Scheduling",
    topicsFa: "وقت‌شناسی، تأخیر، قرار قبلی، لغو برنامه و RSVP",
    icon: "⏰",
  },
  {
    id: "work-culture",
    titleFa: "فرهنگ کار",
    titleEn: "Workplace Culture",
    topicsFa: "مسئولیت‌پذیری، استقلال، کار گروهی، بازخورد، سلسله‌مراتب و ارتباط با مدیر",
    icon: "💼",
  },
  {
    id: "academic-culture",
    titleFa: "فرهنگ دانشگاه",
    titleEn: "Academic Culture",
    topicsFa: "مشارکت کلاسی، پرسش از استاد، کار گروهی، صداقت علمی و بحث انتقادی",
    icon: "🎓",
  },
  {
    id: "consumer-culture",
    titleFa: "فرهنگ مصرف",
    titleEn: "Consumer Culture",
    topicsFa: "خرید، بازپرداخت، انعام (Tipping)، خدمات مشتری و قراردادها",
    icon: "🛍️",
  },
  {
    id: "food-family",
    titleFa: "غذا و خانواده",
    titleEn: "Food & Family",
    topicsFa: "آداب غذا خوردن، potluck، دعوت به خانه، Thanksgiving و مناسبت‌ها",
    icon: "🍽️",
  },
  {
    id: "media-culture",
    titleFa: "فرهنگ رسانه",
    titleEn: "Media & Entertainment",
    topicsFa: "اخبار، فیلم، ورزش، موسیقی، شبکه‌های اجتماعی و طنز",
    icon: "🎬",
  },
  {
    id: "society-identity",
    titleFa: "جامعه و هویت",
    titleEn: "Society & Identity",
    topicsFa: "مهاجرت، تنوع قومی، نژاد، جنسیت، مذهب و هویت محلی",
    icon: "🌎",
  },
  {
    id: "regional-culture",
    titleFa: "فرهنگ منطقه‌ای",
    titleEn: "Regional Cultures",
    topicsFa: "تفاوت‌های زبانی، رفتاری و اجتماعی مناطق مختلف آمریکا",
    icon: "🗺️",
  },
  {
    id: "civic-institutions",
    titleFa: "جامعه و نهادها",
    titleEn: "Civic & Public Institutions",
    topicsFa: "دولت فدرال و ایالتی، شهرداری، مدرسه، دادگاه و خدمات عمومی",
    icon: "🏛️",
  },
  {
    id: "history-memory",
    titleFa: "تاریخ و حافظهٔ جمعی",
    titleEn: "History & Collective Memory",
    topicsFa: "حقوق مدنی، مهاجرت، انقلاب آمریکا و جنبش‌های اجتماعی",
    icon: "📜",
  },
];

export const CORE_CULTURAL_INSIGHTS: CoreCulturalInsight[] = [
  {
    number: 1,
    titleFa: "Small Talk همیشه به معنی علاقهٔ عمیق شخصی نیست",
    bodyFa:
      "ممکن است فردی با شما دربارهٔ روزتان صحبت کند یا لبخند بزند، بدون آنکه انتظار شکل‌گیری دوستی نزدیک داشته باشد. این رفتار در بسیاری از برخوردهای روزمرهٔ آمریکایی نشانهٔ ادب و خوش‌رویی عادی است.",
    sourceNote: "الهام‌گرفته از راهنمای USAHello",
  },
  {
    number: 2,
    titleFa: "صراحت و ادب می‌توانند هم‌زمان وجود داشته باشند",
    bodyFa:
      "در بسیاری از محیط‌های آمریکایی، بیان روشن خواسته و نظر ارزشمند است؛ اما نحوهٔ بیان مخالفت، انتقاد یا درخواست (لحن و انتخاب واژه) همچنان اهمیت بسیار زیادی دارد.",
    sourceNote: "الهام‌گرفته از راهنمای USAHello",
  },
  {
    number: 3,
    titleFa: "حریم شخصی را جدی بگیرید",
    bodyFa:
      "سؤال‌هایی دربارهٔ درآمد، سن، مذهب، وضعیت خانوادگی یا باور سیاسی ممکن است در آشنایی اولیه بیش از حد شخصی تلقی شوند. بهتر است ابتدا میزان رابطه و موقعیت را بسنجید.",
    sourceNote: "منابع American English",
  },
  {
    number: 4,
    titleFa: "دوستانه بودن را با صمیمیت عمیق اشتباه نگیرید",
    bodyFa:
      "استفاده از نام کوچک (حتی برای مدیر یا استاد)، لبخند و گفت‌وگوی دوستانه ممکن است صرفاً بخشی از آداب استاندارد تعامل باشد، نه نشانهٔ صمیمیت بی‌مرز.",
  },
  {
    number: 5,
    titleFa: "قواعد فرهنگی را به‌صورت مطلق حفظ نکنید",
    bodyFa:
      "مثلاً دربارهٔ درآوردن کفش در خانه، نوع احوالپرسی، میزان رسمی بودن محل کار و نحوهٔ دعوت به مهمانی، تفاوت‌های خانوادگی و منطقه‌ای زیادی وجود دارد. پرسیدن مؤدبانه اغلب بهترین راه است.",
    sourceNote: "Texas Tech Guide to American Culture",
  },
];

export const US_UK_VOCAB_ITEMS: UsUkVocabItem[] = [
  {
    id: "apartment",
    usEn: "apartment",
    ukEn: "flat",
    meaningFa: "آپارتمان",
    contextNoteFa: "در آمریکا تقریباً همیشه apartment گفته می‌شود؛ flat ممکن است برای بعضی آمریکایی‌ها به معنی پنچر شدن لاستیک (flat tire) تداعی شود.",
    miniDialogue: {
      speakerA: "Did you find a place near campus?",
      speakerB: "Yeah, I just signed a lease on a one-bedroom apartment.",
    },
  },
  {
    id: "elevator",
    usEn: "elevator",
    ukEn: "lift",
    meaningFa: "آسانسور",
    contextNoteFa: "در آمریکا lift بیشتر به معنی «رساندن کسی با ماشین» (Can I give you a lift?) است، نه آسانسور.",
    miniDialogue: {
      speakerA: "Is the clinic on the fourth floor?",
      speakerB: "Yes, take the elevator right down that hall.",
    },
  },
  {
    id: "vacation",
    usEn: "vacation",
    ukEn: "holiday",
    meaningFa: "تعطیلات / مرخصی سفر",
    contextNoteFa: "در آمریکا holiday بیشتر به اعیاد و تعطیلات رسمی (مثل Thanksgiving) اشاره دارد و برای سفر تفریحی از vacation استفاده می‌شود.",
    miniDialogue: {
      speakerA: "Are you taking any time off this summer?",
      speakerB: "Yes, we're going on vacation to Colorado in July.",
    },
  },
  {
    id: "restroom",
    usEn: "restroom / bathroom",
    ukEn: "toilet / loo",
    meaningFa: "دستشویی",
    contextNoteFa: "در رستوران، فروشگاه و فضاهای عمومی آمریکا restroom طبیعی‌ترین و مؤدبانه‌ترین واژه است. در خانه معمولاً bathroom می‌گویند؛ پرسیدن مستقیم کلمهٔ toilet در آمریکا گاهی کمی زمخت به نظر می‌رسد.",
    miniDialogue: {
      speakerA: "Excuse me, where is the restroom?",
      speakerB: "It's right in the back, past the coffee counter.",
    },
  },
  {
    id: "line",
    usEn: "line",
    ukEn: "queue",
    meaningFa: "صف",
    contextNoteFa: "عبارت‌های wait in line، stand in line و get in line بسیار رایج‌اند (در نیویورک گاهی wait on line هم می‌شنوید).",
    miniDialogue: {
      speakerA: "Excuse me, are you in line?",
      speakerB: "Yes, I am — the line's moving pretty fast though.",
    },
  },
  {
    id: "parking-lot",
    usEn: "parking lot",
    ukEn: "car park",
    meaningFa: "پارکینگ روباز (و parking garage برای طبقاتی)",
    contextNoteFa: "در فروشگاه‌ها و مراکز خرید آمریکا از parking lot و برای پارکینگ مسقف طبقاتی از parking garage استفاده می‌شود.",
    miniDialogue: {
      speakerA: "Where did you park?",
      speakerB: "In the back of the parking lot — it was packed up front.",
    },
  },
  {
    id: "gas",
    usEn: "gas",
    ukEn: "petrol",
    meaningFa: "بنزین",
    contextNoteFa: "پمپ بنزین در آمریکا gas station نامیده می‌شود و پر کردن باک را get gas یا fill up می‌گویند.",
    miniDialogue: {
      speakerA: "Do we need to stop before getting on the highway?",
      speakerB: "Yeah, I'm almost out of gas. There's a gas station at the corner.",
    },
  },
  {
    id: "fries",
    usEn: "fries",
    ukEn: "chips",
    meaningFa: "سیب‌زمینی خلالی",
    contextNoteFa: "در آمریکا chips به معنی چیپس بسته‌ای است و سیب‌زمینی سرخ‌شدهٔ کنار ساندویچ fries یا French fries است.",
    miniDialogue: {
      speakerA: "Would you like fries or a side salad with your burger?",
      speakerB: "I'll go with the fries, please.",
    },
  },
  {
    id: "cell-phone",
    usEn: "cell phone",
    ukEn: "mobile phone",
    meaningFa: "تلفن همراه",
    contextNoteFa: "در گفتار روزمره بیشتر فقط phone یا cell می‌گویند (مثلاً Give me a call on my cell).",
    miniDialogue: {
      speakerA: "What's the best number to reach you at?",
      speakerB: "My cell phone is best — I barely check the office line.",
    },
  },
  {
    id: "check",
    usEn: "check",
    ukEn: "bill",
    meaningFa: "صورتحساب رستوران",
    contextNoteFa: "در رستوران‌های آمریکا عبارت Could we get the check, please? بسیار طبیعی‌تر از bill است (گرچه bill برای قبض برق و تلفن به کار می‌رود).",
    miniDialogue: {
      speakerA: "Can I get you anything else, like dessert or coffee?",
      speakerB: "We're all set, thanks! Could we just get the check whenever you get a chance?",
    },
  },
  {
    id: "sneakers",
    usEn: "sneakers",
    ukEn: "trainers",
    meaningFa: "کفش ورزشی",
    contextNoteFa: "در بخش‌هایی از آمریکا tennis shoes یا running shoes نیز بسیار پرکاربرد است.",
    miniDialogue: {
      speakerA: "We're going to be walking a lot downtown today.",
      speakerB: "Good call — I'll wear my comfortable sneakers.",
    },
  },
  {
    id: "sidewalk",
    usEn: "sidewalk",
    ukEn: "pavement",
    meaningFa: "پیاده‌رو",
    contextNoteFa: "در آمریکا pavement بیشتر به سطح آسفالت خیابان اشاره دارد، نه پیاده‌رو.",
    miniDialogue: {
      speakerA: "Watch out for the cyclist!",
      speakerB: "Wait, bikes aren't supposed to be on the sidewalk here.",
    },
  },
];

export const EVERYDAY_AMERICAN_IDIOMS: EverydayIdiomItem[] = [
  {
    phraseEn: "What's up?",
    meaningFa: "چه خبر؟ / چطوری؟",
    toneFa: "دوستانه و غیررسمی",
    whenToUseFa: "بین دوستان، همکلاسی‌ها و همکاران صمیمی به‌عنوان سلام سریع.",
    exampleEn: "Hey Sam, what's up? — Not much, just grabbing a coffee.",
    cautionFa: "پاسخ طبیعی معمولاً Not much یا Hey, how's it going? است؛ برای مصاحبهٔ رسمی یا غریبهٔ مسن‌تر مناسب نیست.",
  },
  {
    phraseEn: "Sounds good.",
    meaningFa: "موافقم / خوب به نظر می‌رسد.",
    toneFa: "دوستانه تا نیمه‌رسمی کاری",
    whenToUseFa: "تأیید سریع یک زمان قرار، پیشنهاد همکار یا برنامهٔ دوستانه.",
    exampleEn: "Let's meet at 2:30 in the lobby. — Sounds good, see you then!",
    cautionFa: "اگر لحن بی‌حوصله باشد می‌تواند سرد به نظر برسد؛ با آهنگ گرم بیان کنید.",
  },
  {
    phraseEn: "No worries.",
    meaningFa: "اشکالی ندارد / نگران نباش.",
    toneFa: "دوستانه و آرامش‌بخش",
    whenToUseFa: "پاسخ به عذرخواهی کوچک یا تشکر (در آمریکا خیلی وقت‌ها هم‌معنی You're welcome است).",
    exampleEn: "Sorry I'm five minutes late! — No worries at all, I just got here too.",
    cautionFa: "در عذرخواهی‌های جدی و رسمی کاری، عبارتی مثل I appreciate you letting me know حرفه‌ای‌تر است.",
  },
  {
    phraseEn: "I'm good.",
    meaningFa: "نیازی ندارم / مرسی کافیه / حالم خوبه",
    toneFa: "روزمره و بسیار پرکاربرد",
    whenToUseFa: "رد مؤدبانهٔ پیشنهاد (مثل نوشیدنی اضافه یا کیسه فروشگاه) یا پاسخ به How are you?",
    exampleEn: "Would you like a refill? — I'm good, thank you!",
    cautionFa: "همراه کردن thanks یا thank you آن را مؤدبانه‌تر و گرم‌تر می‌کند.",
  },
  {
    phraseEn: "That works for me.",
    meaningFa: "این زمان یا پیشنهاد برای من مناسب است.",
    toneFa: "کاری، نیمه‌رسمی و دوستانه",
    whenToUseFa: "هماهنگی ساعت جلسه، قرار ملاقات یا تقسیم وظایف.",
    exampleEn: "Does Thursday at 10 work for a quick call? — Yep, that works for me.",
    cautionFa: "برای رد مؤدبانهٔ زمان می‌توانید بگویید That doesn't quite work for me — how about Friday?",
  },
  {
    phraseEn: "I appreciate it.",
    meaningFa: "از آن قدردانی می‌کنم / خیلی ممنونم.",
    toneFa: "مؤدبانه، حرفه‌ای و صمیمی",
    whenToUseFa: "تشکر عمیق‌تر از یک Thanks ساده در محیط کار، خدمات مشتری یا کمک دوستانه.",
    exampleEn: "Thanks for covering my shift yesterday — I really appreciate it.",
    cautionFa: "در ایمیل و مکالمهٔ حرفه‌ای یکی از بهترین راه‌ها برای ابراز احترام بدون تعارف بیش‌ازحد است.",
  },
  {
    phraseEn: "Give me a heads-up.",
    meaningFa: "از قبل به من اطلاع بده.",
    toneFa: "نیمه‌رسمی کاری و دوستانه",
    whenToUseFa: "درخواست اطلاع‌رسانی پیشاپیش دربارهٔ تغییر برنامه، تأخیر یا موضوع مهم.",
    exampleEn: "If the deadline shifts, just give me a heads-up so I can plan ahead.",
    cautionFa: "در ایمیل خیلی رسمی می‌توان به جای آن گفت Please let me know in advance.",
  },
  {
    phraseEn: "I'm just looking.",
    meaningFa: "فقط دارم نگاه می‌کنم (ممنون).",
    toneFa: "مؤدبانه در فروشگاه",
    whenToUseFa: "پاسخ استاندارد به فروشنده وقتی می‌پرسد Can I help you find anything?",
    exampleEn: "Can I help you find a size? — I'm just looking, thanks! I'll let you know if I need anything.",
    cautionFa: "اضافه کردن thanks لحن را کاملاً محترمانه نگه می‌دارد و به فروشنده احترام می‌گذارد.",
  },
];

export const CULTURE_RESOURCES: CultureResourceItem[] = [
  {
    id: "everyday-conversations",
    order: 1,
    titleEn: "Everyday Conversations: Learning American English",
    levelRange: "A1–A2",
    publisherEn: "U.S. Department of State — American English",
    publisherFa: "وزارت امور خارجهٔ آمریکا",
    descriptionFa:
      "مجموعه‌ای از مکالمه‌های کوتاه با متن و فایل شنیداری دربارهٔ معرفی، صحبت کوتاه، خرید، مسیر پرسیدن، تماس تلفنی و سرگرمی.",
    links: [
      {
        labelFa: "مشاهدهٔ منبع رسمی",
        url: "https://americanenglish.state.gov/resources/everyday-conversations-learning-american-english",
      },
    ],
    icon: "📘",
  },
  {
    id: "more-dialogs",
    order: 2,
    titleEn: "More Dialogs for Everyday Use",
    levelRange: "B1–B2",
    publisherEn: "U.S. Department of State — American English",
    publisherFa: "وزارت امور خارجهٔ آمریکا",
    descriptionFa:
      "۳۶ مکالمهٔ موقعیتی با متن طولانی‌تر و یادداشت‌های زبانی؛ برای تمرین مکالمهٔ طبیعی و موقعیت‌های واقعی بسیار مناسب است.",
    links: [
      {
        labelFa: "مشاهدهٔ منبع رسمی",
        url: "https://americanenglish.state.gov/resources/more-dialogs-everyday-use",
      },
    ],
    icon: "💬",
  },
  {
    id: "teaching-pragmatics",
    order: 3,
    titleEn: "Teaching Pragmatics",
    levelRange: "B1–C2",
    publisherEn: "U.S. Department of State — American English",
    publisherFa: "وزارت امور خارجهٔ آمریکا",
    descriptionFa:
      "مجموعه‌ای از درس‌ها دربارهٔ درخواست، امتناع، تعریف و تمجید، شکایت، اصلاح نظر دیگران، گفت‌وگو و پایان دادن به مکالمه.",
    links: [
      {
        labelFa: "مشاهدهٔ درس‌های کاربردشناسی",
        url: "https://americanenglish.state.gov/resources/teaching-pragmatics",
      },
    ],
    icon: "🧭",
  },
  {
    id: "usahello",
    order: 4,
    titleEn: "USAHello — Life & Culture in the U.S.",
    levelRange: "A2–C1",
    publisherEn: "USAHello",
    publisherFa: "راهنمای زندگی در آمریکا",
    descriptionFa:
      "برای موضوعاتی مثل ارتباط در آمریکا، تفاوت‌های فرهنگی، زندگی روزمره، خدمات و سازگاری اجتماعی.",
    links: [
      {
        labelFa: "راهنمای ارتباط در آمریکا",
        url: "https://usahello.org/life-in-usa/culture/communication/",
      },
      {
        labelFa: "تفاوت‌های فرهنگی در آمریکا",
        url: "https://usahello.org/life-in-usa/culture/cultural-differences/",
      },
    ],
    icon: "🏡",
  },
  {
    id: "american-teens-talk",
    order: 5,
    titleEn: "American Teens Talk!",
    levelRange: "B1–C1",
    publisherEn: "U.S. Department of State — American English",
    publisherFa: "وزارت امور خارجهٔ آمریکا",
    descriptionFa:
      "مصاحبه‌های صوتی و متنی با نوجوانان آمریکایی؛ برای آشنایی با زندگی روزمره، دیدگاه‌ها و تجربیات نسل جوان.",
    usageNoteFa:
      "این منبع را به‌عنوان نمونه‌ای از یک گروه سنی ببینید، نه نمایندهٔ کل جامعهٔ آمریکا.",
    links: [
      {
        labelFa: "مشاهدهٔ مصاحبه‌ها",
        url: "https://americanenglish.state.gov/resources/american-teens-talk",
      },
    ],
    icon: "🎙️",
  },
  {
    id: "library-of-congress",
    order: 6,
    titleEn: "Library of Congress — Classroom Materials",
    levelRange: "C1–C2",
    publisherEn: "Library of Congress",
    publisherFa: "کتابخانهٔ کنگرهٔ آمریکا",
    descriptionFa:
      "برای شناخت تاریخ، اسناد، تصاویر و شکل‌گیری فرهنگ و گفتمان اجتماعی و مدنی آمریکا.",
    links: [
      {
        labelFa: "منابع آموزشی تاریخ آمریکا",
        url: "https://www.loc.gov/classroom-materials/american-revolution/",
      },
    ],
    icon: "🏛️",
  },
  {
    id: "texas-tech-guide",
    order: 7,
    titleEn: "Texas Tech University — Guide to American Culture",
    levelRange: "A2–B2",
    publisherEn: "Texas Tech University (ISSS)",
    publisherFa: "دانشگاه تگزاس تک",
    descriptionFa:
      "راهنمای دانشجویان بین‌المللی دربارهٔ آداب اجتماعی، ارتباط، حریم شخصی، وقت‌شناسی و زندگی دانشگاهی.",
    usageNoteFa:
      "مثال‌هایش را با توجه به اینکه از بافت یک دانشگاه در ایالت تگزاس می‌آیند تفسیر کنید.",
    links: [
      {
        labelFa: "راهنمای فرهنگ آمریکایی",
        url: "https://www.depts.ttu.edu/international/isss/studentlife/GuidetoAmericanCulture/index.php",
      },
    ],
    icon: "🎓",
  },
];

export const MOVIE_ANALYSIS_STEPS: MovieAnalysisStep[] = [
  {
    order: 1,
    titleFa: "تماشای اول بدون زیرنویس",
    detailFa: "هدف مکالمه، احساسات و رابطهٔ افراد را فقط از لحن، چهره و بافت حدس بزنید.",
  },
  {
    order: 2,
    titleFa: "تماشای دوم با زیرنویس انگلیسی",
    detailFa: "عبارت‌های طبیعی، اصطلاحات و واکنش‌های کوتاه را دقیقاً همان‌طور که گفته می‌شوند استخراج کنید.",
  },
  {
    order: 3,
    titleFa: "تمرکز بر لحن و موسیقی گفتار",
    detailFa: "بار سوم فقط به لحن، مکث، خنده، واکنش‌های کوتاه (Backchanneling) و قطع کردن صحبت توجه کنید.",
  },
  {
    order: 4,
    titleFa: "ثبت سه جمله + یک نکتهٔ فرهنگی",
    detailFa: "سه جملهٔ کاربردی و یک نکتهٔ فرهنگی/کاربردشناختی از آن صحنه در دفتر فرهنگ یادداشت کنید.",
  },
  {
    order: 5,
    titleFa: "بازسازی با موقعیت متفاوت",
    detailFa: "همان صحنه را با شخصیت‌ها یا مکان جدید (مثلاً به جای کافه در محل کار) بازسازی کنید.",
  },
  {
    order: 6,
    titleFa: "تغییر درجهٔ رسمیت (Register Shift)",
    detailFa: "همان مکالمه را یک بار با لحن رسمی‌تر و یک بار با لحن دوستانه‌تر تمرین کنید.",
  },
];

export const WORKED_MOVIE_SCENE_EXAMPLE = {
  situationFa: "همکار شما در محل کار می‌گوید:",
  quoteEn: "We should grab coffee sometime.",
  linguisticAnalysisFa: "یک پیشنهاد دوستانه برای دیدار کوتاه و گپ‌وگفت.",
  culturalAnalysisFa:
    "ممکن است صرفاً یک اظهار علاقهٔ اجتماعی و حسن نیت باشد و هنوز برنامهٔ مشخصی تعیین نشده باشد. نباید بدون توجه به بافت، آن را یک دعوت قطعی تلقی کنید.",
  continueResponseEn: "That would be great! Let me know when you're free.",
  continueResponseFa: "پاسخ مناسب برای ادامهٔ مکالمه (گرم و بدون فشار):",
  concreteResponseEn: "Are you free sometime this week?",
  concreteResponseFa: "پاسخ برای تبدیل آن به قرار واقعی:",
  exerciseGoalFa: "تشخیص تفاوت پیشنهاد اجتماعی، دعوت قطعی و هماهنگ‌کردن برنامه.",
  cautionFa:
    "نکته: دیالوگ‌های فیلم‌ها و سریال‌ها ممکن است نمایشی، اغراق‌شده یا وابسته به شخصیت باشند. آن‌ها را با مکالمه‌های روزمره، مصاحبه‌ها و منابع آموزشی مقایسه کنید.",
};

export const WEEKLY_CULTURE_SCHEDULE: WeeklyPlanDay[] = [
  {
    id: "sat",
    dayFa: "شنبه",
    activityFa: "درس موقعیتی اول + مکالمه",
    focusTagFa: "درس جدید ۱",
  },
  {
    id: "sun",
    dayFa: "یکشنبه",
    activityFa: "درس موقعیتی دوم + تحلیل فرهنگ",
    focusTagFa: "درس جدید ۲",
  },
  {
    id: "mon",
    dayFa: "دوشنبه",
    activityFa: "درس موقعیتی سوم + شنیدار و تلفظ",
    focusTagFa: "درس جدید ۳",
  },
  {
    id: "tue",
    dayFa: "سه‌شنبه",
    activityFa: "درس موقعیتی چهارم + نقش‌آفرینی",
    focusTagFa: "درس جدید ۴",
  },
  {
    id: "wed",
    dayFa: "چهارشنبه",
    activityFa: "درس موقعیتی پنجم + ضبط مکالمهٔ مستقل",
    focusTagFa: "درس جدید ۵",
  },
  {
    id: "thu",
    dayFa: "پنجشنبه",
    activityFa: "تحلیل یک ویدئوی فرهنگی، فیلم، سریال یا مصاحبه",
    focusTagFa: "فرهنگ و رسانه",
  },
  {
    id: "fri",
    dayFa: "جمعه",
    activityFa: "مرور فاصله‌دار، آزمون و اجرای سناریوی کامل",
    focusTagFa: "مرور و ارزیابی",
  },
];

export const WEEKLY_PACING_TIP_FA =
  "برای یک درس دشوار، به‌جای اینکه حتماً هر روز یک درس جدید تمام کنید، آن درس را در دو روز اجرا کنید.";

export const REVIEW_INTERVALS: ReviewIntervalMeta[] = [
  { day: 1, labelFa: "روز اول", activityFa: "یادگیری و اجرای اولیه" },
  { day: 2, labelFa: "روز دوم", activityFa: "اجرای دوباره بدون مشاهدهٔ متن" },
  { day: 4, labelFa: "روز چهارم", activityFa: "اجرای سناریو با تغییر شخصیت یا مکان" },
  { day: 8, labelFa: "روز هشتم", activityFa: "پاسخ به یک موقعیت غیرمنتظره" },
  { day: 15, labelFa: "روز پانزدهم", activityFa: "مکالمهٔ آزاد با همان عبارت‌ها" },
  { day: 30, labelFa: "روز سی‌ام", activityFa: "آزمون کاربردی کامل" },
];

export const CULTURE_RUBRIC_CRITERIA: CultureRubricCriterion[] = [
  {
    key: "fluency",
    titleEn: "Fluency",
    titleFa: "روانی بیان",
    questionFa: "آیا بدون مکث‌های طولانی و غیرطبیعی صحبت می‌کنید؟",
    maxScore: 5,
  },
  {
    key: "naturalness",
    titleEn: "Naturalness",
    titleFa: "طبیعی بودن عبارات",
    questionFa: "آیا عبارت‌ها طبیعی و رایج در انگلیسی آمریکایی‌اند؟",
    maxScore: 5,
  },
  {
    key: "pragmatics",
    titleEn: "Pragmatic appropriateness",
    titleFa: "تناسب کاربردشناختی",
    questionFa: "آیا لحن شما با مخاطب، رابطه و موقعیت هماهنگ است؟",
    maxScore: 5,
  },
  {
    key: "listening",
    titleEn: "Listening",
    titleFa: "درک منظور شنیداری",
    questionFa: "آیا منظور واقعی و ضمنی طرف مقابل را متوجه می‌شوید؟",
    maxScore: 5,
  },
  {
    key: "interaction",
    titleEn: "Interaction",
    titleFa: "تعامل و ادامهٔ مکالمه",
    questionFa: "آیا مکالمه را ادامه می‌دهید و سؤال متقابل می‌پرسید؟",
    maxScore: 5,
  },
  {
    key: "culturalAwareness",
    titleEn: "Cultural awareness",
    titleFa: "آگاهی فرهنگی",
    questionFa: "آیا نکات فرهنگی، حریم شخصی و تفاوت‌های احتمالی را تشخیص می‌دهید؟",
    maxScore: 5,
  },
  {
    key: "repairStrategies",
    titleEn: "Repair strategies",
    titleFa: "مدیریت سوءتفاهم",
    questionFa: "آیا هنگام نفهمیدن یا سوءتفاهم، مکالمه را محترمانه مدیریت می‌کنید؟",
    maxScore: 5,
  },
];

export const STARTER_SITUATIONAL_QUIZ: PragmaticQuizItem[] = [
  {
    id: "starter-1",
    promptEn: 'Someone says: "Hey, how\'s it going?"',
    promptFa: "۱. در راهرو یا فروشگاه کسی به شما می‌گوید: «Hey, how's it going?»",
    options: [
      {
        textEn: "I'm fine, thank you. I am very good today.",
        isBest: false,
        feedbackFa: "از نظر گرامری درست است اما کمی خشک و کتابی به نظر می‌رسد و سؤال متقابل ندارد.",
      },
      {
        textEn: "Pretty good, thanks! How about you?",
        isBest: true,
        feedbackFa: "عالی! دقیقاً پاسخ طبیعی، گرم و کوتاه آمریکایی همراه با برگرداندن سؤال به طرف مقابل.",
      },
      {
        textEn: "I want to explain my personal situation.",
        isBest: false,
        feedbackFa: "How's it going? در برخورد روزمره معمولاً نوعی سلام است، نه درخواست شرح مفصل مشکلات شخصی.",
      },
    ],
  },
  {
    id: "starter-2",
    promptEn: 'A coworker says: "We should get lunch sometime."',
    promptFa: "۲. همکارتان می‌گوید: «We should get lunch sometime.»",
    options: [
      {
        textEn: "You must tell me the exact date now.",
        isBest: false,
        feedbackFa: "بسیار تهاجمی و خلاف هنجار دوستانهٔ این پیشنهاد غیرقطعی است.",
      },
      {
        textEn: "That sounds nice! Are you free this week?",
        isBest: true,
        feedbackFa: "دقیقاً درست! با لحن گرم استقبال می‌کنید و محترمانه بررسی می‌کنید که آیا قرار واقعی در کار است یا نه.",
      },
      {
        textEn: "Why do you want to have lunch with me?",
        isBest: false,
        feedbackFa: "حالت تدافعی و سوءظن ایجاد می‌کند، در حالی که این جمله صرفاً نشانهٔ خوش‌رویی کاری است.",
      },
    ],
  },
  {
    id: "starter-3",
    promptEn: "You didn't understand what someone said.",
    promptFa: "۳. متوجه نشدید طرف مقابل چه گفت.",
    options: [
      {
        textEn: "What? Speak clearly.",
        isBest: false,
        feedbackFa: "لحن دستوری و تندی دارد و می‌تواند توهین‌آمیز تلقی شود.",
      },
      {
        textEn: "Sorry, could you say that again?",
        isBest: true,
        feedbackFa: "کاملاً طبیعی و مؤدبانه! در آمریکا پرسیدن دوباره بسیار بهتر از تظاهر به فهمیدن است.",
      },
      {
        textEn: "I don't understand your English.",
        isBest: false,
        feedbackFa: "تقصیر را به گردن گوینده می‌اندازد و فضای مکالمه را معذب می‌کند.",
      },
    ],
  },
  {
    id: "starter-4",
    promptEn: 'A shop assistant asks: "Can I help you find anything?"',
    promptFa: "۴. فروشندهٔ فروشگاه می‌پرسد: «Can I help you find anything?»",
    options: [
      {
        textEn: "I'm just looking, thanks.",
        isBest: true,
        feedbackFa: "دقیقاً استاندارد و مؤدبانه! به فروشنده اطلاع می‌دهد که فعلاً فقط تماشا می‌کنید و فضای محترمانه‌ای می‌سازد.",
      },
      {
        textEn: "No. Leave me alone.",
        isBest: false,
        feedbackFa: "بسیار تند و غیرمحترمانه است؛ فروشنده صرفاً وظیفهٔ خوشامدگویی خود را انجام می‌دهد.",
      },
      {
        textEn: "Why are you asking?",
        isBest: false,
        feedbackFa: "در فروشگاه‌های آمریکا این سؤال کاملاً معمول است و پرسیدن دلیل آن عجیب به نظر می‌رسد.",
      },
    ],
  },
  {
    id: "bonus-5",
    promptEn: 'In a team meeting, you disagree with a colleague\'s proposal (B2).',
    promptFa: "۵. (تمرین تکمیلی B2) در جلسهٔ کاری با پیشنهاد همکارتان موافق نیستید.",
    options: [
      {
        textEn: "Your idea doesn't make sense and won't work.",
        isBest: false,
        feedbackFa: "تهاجمی است و به جای نقد ایده، حس حملهٔ شخصی منتقل می‌کند.",
      },
      {
        textEn: "I see where you're coming from, though I'm a bit concerned about the timeline. Could we look at another option?",
        isBest: true,
        feedbackFa: "عالی! ابتدا دیدگاه همکار را می‌شنوید، سپس با لحن سازنده و حرفه‌ای نگرانی مشخص را مطرح می‌کنید.",
      },
      {
        textEn: "I agree completely.",
        isBest: false,
        feedbackFa: "اگر واقعاً نگرانی مهمی دارید، در فرهنگ کار آمریکایی سکوت کامل معمولاً به ضرر پروژه و اعتماد تیمی است.",
      },
    ],
  },
  {
    id: "bonus-6",
    promptEn: 'A senior manager writes: "Let\'s circle back on this next quarter." (C1)',
    promptFa: "۶. (تمرین تکمیلی C1) مدیر ارشد می‌نویسد: «Let's circle back on this next quarter.»",
    options: [
      {
        textEn: "It means the idea is approved immediately for this week.",
        isBest: false,
        feedbackFa: "خیر، این عبارت معمولاً نشانهٔ تعویق محترمانه یا پایین بودن اولویت فعلی است.",
      },
      {
        textEn: "It's a polite deferral — I should acknowledge it and ask whether any prep work is needed before next quarter.",
        isBest: true,
        feedbackFa: "تشخیص کاربردشناختی دقیق! به جای اصرار بی‌موقع، ضمن احترام به اولویت‌بندی، مسیر پیگیری را شفاف می‌کنید.",
      },
      {
        textEn: "It means I am being fired.",
        isBest: false,
        feedbackFa: "خیر، این یک اصطلاح کاملاً رایج مدیریتی برای به تعویق انداختن بحث یک موضوع است.",
      },
    ],
  },
];

export function getCultureLevelMeta(level: CultureCefrLevel): CultureLevelMeta {
  return CULTURE_LEVELS.find((item) => item.level === level) ?? CULTURE_LEVELS[0];
}

export function getCulturalThemeMeta(id: string): CulturalThemeMeta | undefined {
  return CULTURAL_THEMES.find((t) => t.id === id);
}

export function buildCultureEvaluatorPrompt(params: {
  level: CultureCefrLevel;
  lessonTitleEn?: string;
  lessonTitleFa?: string;
  situationFa?: string;
  transcriptOrNotes?: string;
}): string {
  const { level, lessonTitleEn, lessonTitleFa, situationFa, transcriptOrNotes } = params;
  const topicLine = lessonTitleEn
    ? `Lesson: ${lessonTitleEn}${lessonTitleFa ? ` (${lessonTitleFa})` : ""}`
    : "Lesson: American Practical English & Cultural Scenario";

  return [
    `You are an American English pragmatics and intercultural communication coach.`,
    `Evaluate my performance at CEFR level ${level}.`,
    topicLine,
    situationFa ? `Situation context (Persian): ${situationFa}` : "",
    "",
    "Score me from 0 to 5 on each of the 7 criteria (total /35):",
    "1. Fluency (smoothness without unnatural long pauses)",
    "2. Naturalness (authentic American phrasing & idioms)",
    "3. Pragmatic appropriateness (tone, politeness, directness for the relationship)",
    "4. Listening / implied meaning awareness",
    "5. Interaction (keeping the conversation going & follow-up questions)",
    "6. Cultural awareness (boundaries, norms, avoiding stereotypes)",
    "7. Repair strategies (handling misunderstandings politely)",
    "",
    "Also provide:",
    "- 3 more natural American ways to say my key lines (casual vs. polite/professional)",
    "- Any pragmatic or cultural blind spots a Persian speaker might miss here",
    "- One short unexpected follow-up turn from the American speaker so I can practice repairing or continuing.",
    "",
    transcriptOrNotes?.trim()
      ? `My transcript / notes:\n"""\n${transcriptOrNotes.trim()}\n"""`
      : "My transcript / recording summary:\n[Paste your spoken transcript or roleplay dialogue here]",
  ]
    .filter((line) => line !== "")
    .join("\n");
}
