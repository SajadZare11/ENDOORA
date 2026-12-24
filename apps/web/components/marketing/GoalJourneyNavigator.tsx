"use client";

import Link from "next/link";
import {
  accountPath,
  localizedPath,
  type PublicLocale,
} from "../../lib/public-site";
import styles from "./marketing.module.css";

export type GoalKey = "general" | "school" | "ielts" | "self-study" | "kids";

export type DetailWidgetKey =
  | "placement6"
  | "generalBooks"
  | "liveClass"
  | "dailyAndAi"
  | "schoolGrades"
  | "tamrin20"
  | "schoolSkills"
  | "ieltsDiagnostic"
  | "ieltsHub"
  | "examBooks"
  | "ieltsMockAndTeacher"
  | "skillsHub"
  | "dailyMission"
  | "aiLabs"
  | "kidsAges"
  | "kidsBooks"
  | "kidsHabit";

export interface JourneyStation {
  number: string;
  key: string;
  titleFa: string;
  titleEn: string;
  menuBadgeFa: string;
  menuBadgeEn: string;
  shortDescFa: string;
  shortDescEn: string;
  fullBodyFa: string;
  fullBodyEn: string;
  badgeFa: string;
  badgeEn: string;
  icon: string;
  href: string;
  ctaFa: string;
  ctaEn: string;
  secondaryHref?: string;
  secondaryLabelFa?: string;
  secondaryLabelEn?: string;
  highlightsFa: string[];
  highlightsEn: string[];
  detailWidget: DetailWidgetKey;
}

export interface GoalTrack {
  id: GoalKey;
  theme: "general" | "school" | "ielts" | "skills" | "kids";
  icon: string;
  labelFa: string;
  labelEn: string;
  quickChipFa: string;
  quickChipEn: string;
  taglineFa: string;
  taglineEn: string;
  summaryFa: string;
  summaryEn: string;
  startCtaFa: string;
  startCtaEn: string;
  stations: JourneyStation[];
}

export const GOAL_TRACKS: GoalTrack[] = [
  {
    id: "general",
    theme: "general",
    icon: "🗣️",
    labelFa: "مکالمه روان و زبان عمومی",
    labelEn: "Fluency & General English",
    quickChipFa: "مکالمه روان",
    quickChipEn: "General Fluency",
    taglineFa: "از سطح A1 تا C2، قدم‌به‌قدم تا مکالمه واقعی",
    taglineEn: "A1 to C2 structured path with classes & AI",
    summaryFa:
      "اگه می‌خوای اصولی از صفر یا سطح فعلیت به مکالمه روان برسی، این دقیقاً ترتیبِ استفاده از بخش‌های ایندوراست:",
    summaryEn:
      "Follow this 4-stop sequence to go from diagnostic level to confident everyday speaking:",
    startCtaFa: "شروع مسیر مکالمه از تعیین سطح",
    startCtaEn: "Start Fluency Path with Placement",
    stations: [
      {
        number: "01",
        key: "general-placement",
        titleFa: "تعیین سطح رایگان",
        titleEn: "Free 6-Skill Placement",
        menuBadgeFa: "شروع سریع · تعیین سطح",
        menuBadgeEn: "Quick Start · Placement",
        shortDescFa: "در چند دقیقه سطح واقعی‌ت رو تو ۶ مهارت می‌سنجیم تا مسیرت دقیق چیده بشه.",
        shortDescEn: "Pinpoint your real CEFR level across all 6 core skills in minutes.",
        fullBodyFa:
          "قبل از انتخاب کتاب یا کلاس، توی چند دقیقه بدون استرس گرامر، لغت، شنیداری، خواندن، صحبت کردن و نوشتن رو می‌سنجیم و یه کارنامه شفاف CEFR (از A1 تا C2) تحویلت می‌دیم.",
        fullBodyEn:
          "Before picking a coursebook or class, take our adaptive diagnostic across Grammar, Vocabulary, Reading, Listening, Speaking, and Writing to receive a transparent CEFR profile.",
        badgeFa: "ایستگاه ۱ · نقطه شروع",
        badgeEn: "Stop 1 · Starting Point",
        icon: "🧠",
        href: "/placement",
        ctaFa: "ورود به آزمون تعیین سطح رایگان",
        ctaEn: "Start Free Placement Test",
        secondaryHref: "/placement/report",
        secondaryLabelFa: "دیدن نمونه کارنامه CEFR",
        secondaryLabelEn: "View Sample CEFR Report",
        highlightsFa: [
          "سنجش هوشمند ۶ مهارت بدون سوالات تکراری و خسته‌کننده",
          "مشخص شدن سطح بین‌المللی دقیق تو از A1 تا C2",
          "نمودار نقاط قوت و مهارت‌هایی که بیشتر نیاز به تمرین دارن",
        ],
        highlightsEn: [
          "Adaptive 6-skill testing without repetitive guesswork",
          "Clear international CEFR benchmark from A1 to C2",
          "Radar breakdown showing strengths and priority gaps",
        ],
        detailWidget: "placement6",
      },
      {
        number: "02",
        key: "general-books",
        titleFa: "کتاب و نقشه راه اختصاصی",
        titleEn: "Books & Personal Roadmap",
        menuBadgeFa: "منو: کتاب‌ها",
        menuBadgeEn: "Menu: Books",
        shortDescFa: "بر اساس کارنامه‌ت بهترین کتاب روز دنیا و برنامه درس‌به‌درس برات باز می‌شه.",
        shortDescEn: "Matched automatically to the right Oxford/Cambridge coursebook and syllabus.",
        fullBodyFa:
          "دیگه لازم نیست حدس بزنی چه کتابی بخونی. سیستم بر اساس کارنامه تعیین سطحت، معتبرترین کتاب استاندارد (مثل مجموعه American English File) رو برات می‌چینه و درس به درس همراهت میاد.",
        fullBodyEn:
          "No guessing which textbook fits you. Endoora maps your diagnostic evidence to standard international coursebooks like American English File and builds your unit-by-unit roadmap.",
        badgeFa: "ایستگاه ۲ · نقشه و منبع",
        badgeEn: "Stop 2 · Syllabus & Books",
        icon: "📚",
        href: "/books",
        ctaFa: "مشاهده کتاب‌ها و منابع سطح‌بندی‌شده",
        ctaEn: "Explore Leveled Books",
        secondaryHref: "/path",
        secondaryLabelFa: "باز کردن نقشه راه من",
        secondaryLabelEn: "Open My Roadmap",
        highlightsFa: [
          "انتخاب خودکار کتاب متناسب با سطح دقیق تو (Starter تا Level 5)",
          "نمایش درس‌به‌درس پیشرفت و هدف هفتگی",
          "دسترسی یکپارچه به لغات و تمرین‌های هر درس",
        ],
        highlightsEn: [
          "Automatic textbook matching from Starter to Advanced",
          "Clear unit-by-unit milestone progression",
          "Connected vocabulary and practice aligned to each lesson",
        ],
        detailWidget: "generalBooks",
      },
      {
        number: "03",
        key: "general-classes",
        titleFa: "کلاس زنده آنلاین با استاد",
        titleEn: "Live Online Classes",
        menuBadgeFa: "منو: کلاس‌ها و مدرس‌ها",
        menuBadgeEn: "Menu: Classes & Teachers",
        shortDescFa: "تک‌نفره یا تو گروه‌های صمیمی ۲ تا ۴ نفره هم‌سطح، زمان کلاس رو خودت انتخاب کن.",
        shortDescEn: "Pick 1-on-1 private sessions or lively small cohorts (max 4 peers).",
        fullBodyFa:
          "روزها و ساعت‌های خالی‌ت رو مشخص کن! می‌تونی با استاد دلخواهت کلاس خصوصی برداری یا توی گروه‌های صمیمی حداکثر ۴ نفره با هم‌سطح‌های خودت بدون خجالت مکالمه کنی.",
        fullBodyEn:
          "Choose your weekly availability for solo 1-on-1 tutoring or smart-matched small groups of up to 4 learners at your exact CEFR level. Teachers log taught topics and homework right after class.",
        badgeFa: "ایستگاه ۳ · همراهی استاد",
        badgeEn: "Stop 3 · Live Guidance",
        icon: "👥",
        href: "/classes",
        ctaFa: "دیدن کلاس‌ها و انتخاب زمان",
        ctaEn: "Browse Live Classes",
        secondaryHref: "/teachers",
        secondaryLabelFa: "مشاهده لیست مدرس‌ها",
        secondaryLabelEn: "Meet Our Teachers",
        highlightsFa: [
          "کلاس خصوصی ۱ نفره یا گروهی با حداکثر ۳ همکلاسی هم‌سطح",
          "انتخاب آزادانه روز و ساعت کلاس مطابق برنامه خودت",
          "ثبت گزارش درس و تکلیف اختصاصی استاد بعد از هر جلسه",
        ],
        highlightsEn: [
          "1-on-1 dedicated or small cohort (max 4 students)",
          "Flexible weekly scheduling around your calendar",
          "Post-session teacher logs feeding straight into your daily plan",
        ],
        detailWidget: "liveClass",
      },
      {
        number: "04",
        key: "general-daily-ai",
        titleFa: "تمرین ۱۰ دقیقه‌ای + هوش مصنوعی",
        titleEn: "10-Min Daily Mission & AI Labs",
        menuBadgeFa: "منو: یادگیری",
        menuBadgeEn: "Menu: Learn",
        shortDescFa: "بین جلسات کلاس، روزی ۱۰ دقیقه تکلیف و مکالمه ۲۴ ساعته با هوش مصنوعی تمرین کن.",
        shortDescEn: "Lock in progress between classes with 10-min SRS & 24/7 AI speaking labs.",
        fullBodyFa:
          "راز یادگیری ماندگار پیوستگیه؛ روزی فقط ۱۰ تا ۱۵ دقیقه تکالیف استادت و فلش‌کارت‌های هوشمند رو انجام بده و هر ساعتی خواستی با AI Roleplay و Voice Lab مکالمه و تلفظت رو صیقل بده.",
        fullBodyEn:
          "Stay sharp with bite-sized 10–15 minute daily missions combining teacher homework and Spaced Repetition (SRS), plus unlimited 24/7 practice across AI Roleplay, Voice Lab, and Writing Mentor.",
        badgeFa: "ایستگاه ۴ · تثبیت و تسلط",
        badgeEn: "Stop 4 · Daily Mastery",
        icon: "⚡",
        href: "/learn",
        ctaFa: "ورود به بخش یادگیری و تمرین هوشمند",
        ctaEn: "Open Learn & AI Practice",
        secondaryHref: "/practice-ai",
        secondaryLabelFa: "رفتن مستقیم به آزمایشگاه هوش مصنوعی",
        secondaryLabelEn: "Jump to AI Labs",
        highlightsFa: [
          "اولویت اول با تکالیف جلسه آخر استادت برای آمادگی جلسه بعد",
          "مرور هوشمند لغات (SRS) برای انتقال به حافظه بلندمدت",
          "مکالمه واقعی با هوش مصنوعی در سناریوهای کافه، سفر و مصاحبه",
        ],
        highlightsEn: [
          "Priority #1 teacher homework synced from your latest session",
          "Scientific Spaced Repetition (SRS) vocabulary retention",
          "24/7 AI Roleplay, Voice Lab, Writing Mentor & Mistake Genome",
        ],
        detailWidget: "dailyAndAi",
      },
    ],
  },
  {
    id: "school",
    theme: "school",
    icon: "🎓",
    labelFa: "زبان دبیرستان و امتحان نهایی",
    labelEn: "High School & Final Exams",
    quickChipFa: "زبان دبیرستان و نهایی",
    quickChipEn: "High School 20/20",
    taglineFa: "پایه دهم، یازدهم و دوازدهم + پکیج تمرین تا ۲۰",
    taglineEn: "Grades 10–12 curriculum & Exam Mastery (Tamrin 20)",
    summaryFa:
      "دانش‌آموز دهم، یازدهم یا دوازدهمی؟ برای گرفتن نمره ۲۰ قطعی و بستن امتحان نهایی، دقیقاً به این ترتیب پیش برو:",
    summaryEn:
      "Studying for Grades 10, 11, or the Grade 12 national final exam? Follow these 4 steps to lock in a top score:",
    startCtaFa: "شروع از بخش زبان دبیرستان",
    startCtaEn: "Start High School Track",
    stations: [
      {
        number: "01",
        key: "school-hub",
        titleFa: "انتخاب پایه و مرور کتاب درسی",
        titleEn: "Pick Grade & Study Lessons",
        menuBadgeFa: "منو: زبان دبیرستان",
        menuBadgeEn: "Menu: High School English",
        shortDescFa: "پایه خودت (دهم، یازدهم یا دوازدهم) رو انتخاب کن و درس‌به‌درس مسلط شو.",
        shortDescEn: "Select Grade 10, 11, or 12 and master every lesson of Vision 1–3.",
        fullBodyFa:
          "اولین قدم، ورود به بخش اختصاصی «زبان دبیرستان» هست. اونجا پایه‌ت رو انتخاب می‌کنی و واژگان، مکالمه، ریدینگ و گرامر هر درس کتاب درسی (Vision 1, 2, 3) رو خیلی ساده و منظم یاد می‌گیری.",
        fullBodyEn:
          "Start in the dedicated High School English hub. Choose your grade (10, 11, or 12) to walk through every textbook lesson—vocabulary, dialogues, grammar, and reading passages—with clear Persian guidance.",
        badgeFa: "ایستگاه ۱ · آموزش درس‌به‌درس",
        badgeEn: "Stop 1 · Lesson Mastery",
        icon: "🏫",
        href: "/skills/school",
        ctaFa: "ورود به بخش زبان دبیرستان",
        ctaEn: "Open High School Hub",
        secondaryHref: "/high-school/grade-12",
        secondaryLabelFa: "ورود مستقیم به پایه دوازدهم",
        secondaryLabelEn: "Go Directly to Grade 12",
        highlightsFa: [
          "پوشش کامل کتاب‌های Vision 1 (دهم)، Vision 2 (یازدهم) و Vision 3 (دوازدهم)",
          "توضیح روان گرامر و نکات تستی و تشریحی هر درس",
          "تمرین‌های دسته‌بندی‌شده مطابق بارم‌بندی امتحان مدرسه و نهایی",
        ],
        highlightsEn: [
          "Complete coverage of Grades 10, 11, and 12 curriculum",
          "Clear Persian explanations of every grammar rule and writing task",
          "Structured lesson drills aligned with official exam rubrics",
        ],
        detailWidget: "schoolGrades",
      },
      {
        number: "02",
        key: "school-tamrin20",
        titleFa: "تمرین تا ۲۰ (شبیه‌ساز نهایی)",
        titleEn: "Tamrin 20 Exam Simulator",
        menuBadgeFa: "زیربخش: تمرین تا ۲۰",
        menuBadgeEn: "Spotlight: Tamrin 20",
        shortDescFa: "سوالات واقعی امتحان نهایی رو حل کن، همون لحظه پاسخ تشریحی و نکته طلایی بگیر.",
        shortDescEn: "Drill real final-exam style questions with instant green/red feedback.",
        fullBodyFa:
          "بعد از مرور هر درس، بیا توی «تمرین تا ۲۰»! سوالات استاندارد امتحان نهایی رو حل می‌کنی؛ همون لحظه جواب درست و غلطت مشخص می‌شه و دلیل کامل هر گزینه به زبان خودمونی برات باز می‌شه.",
        fullBodyEn:
          "Move straight into Tamrin 20 right after studying a lesson. Solve authentic final-exam style items with instant color-coded feedback, revealed answers, and concise pedagogical breakdowns.",
        badgeFa: "ایستگاه ۲ · تسلط امتحانی",
        badgeEn: "Stop 2 · Exam Drills",
        icon: "🏆",
        href: "/high-school/grade-12/tamrin20",
        ctaFa: "شروع تمرین تا ۲۰ (دوازدهم)",
        ctaEn: "Launch Tamrin 20",
        highlightsFa: [
          "بازخورد آنی سبز و قرمز روی هر سوال برای تثبیت سریع",
          "توضیح کوتاه، تشریحی و «نکته طلایی» برای جلوگیری از دام‌های طراح سوال",
          "پوشش بخش‌های کلیدی گرامر، واژگان، نگارش و درک مطلب نهایی",
        ],
        highlightsEn: [
          "Instant visual feedback loop on every single question",
          "Concise explanations + golden rules for common exam traps",
          "Covers grammar, vocabulary, writing, and reading comprehension",
        ],
        detailWidget: "tamrin20",
      },
      {
        number: "03",
        key: "school-skills",
        titleFa: "بستن نقاط ضعف گرامر و رایتینگ",
        titleEn: "Fix Grammar & Writing Gaps",
        menuBadgeFa: "منو: مهارت‌ها",
        menuBadgeEn: "Menu: Skills",
        shortDescFa: "اگر تو گرامر، درک مطلب یا پاراگراف‌نویسی گیر داری، مستقیم تو بخش مهارت‌ها حلش کن.",
        shortDescEn: "Patch weak spots in grammar, reading, or paragraph writing fast.",
        fullBodyFa:
          "توی تمرین‌ها دیدی مثلاً تو گرامر یا پاراگراف‌نویسی نمره از دست می‌دی؟ برو توی بخش «مهارت‌ها» تا با رفع خطاهای رایج فارسی‌زبان‌ها (L1 Fixes) و مینی‌تمرین‌ها، اون نقطه ضعف رو برای همیشه ببندی.",
        fullBodyEn:
          "Spotted a weak area like tenses, reading comprehension, or paragraph structure? Jump into the Skills Hub for Persian-learner L1 fixes, quick toolkits, and interactive mini-drills.",
        badgeFa: "ایستگاه ۳ · رفع اشکال هدفمند",
        badgeEn: "Stop 3 · Targeted Fixes",
        icon: "🧩",
        href: "/skills/grammar",
        ctaFa: "ورود به مهارت گرامر و تمرین‌ها",
        ctaEn: "Open Grammar & Skills",
        secondaryHref: "/skills",
        secondaryLabelFa: "مشاهده هر ۶ مهارت اصلی",
        secondaryLabelEn: "View All 6 Core Skills",
        highlightsFa: [
          "مقایسه اشتباهات پرتکرار دانش‌آموزان ایرانی (❌ در برابر ✅)",
          "مینی‌بازی‌ها و تمرین‌های سریع برای تثبیت قواعد",
          "تکنیک‌های عملی برای پاسخ سریع به سوالات Reading و Writing",
        ],
        highlightsEn: [
          "Side-by-side Persian learner mistake fixes (❌ vs ✅)",
          "Interactive skill games and fast practice drills",
          "Practical templates for high-scoring reading & writing answers",
        ],
        detailWidget: "schoolSkills",
      },
      {
        number: "04",
        key: "school-teacher",
        titleFa: "کلاس جمع‌بندی با مدرس (اختیاری)",
        titleEn: "Pre-Exam Tutor Session (Optional)",
        menuBadgeFa: "منو: مدرس‌ها و کلاس‌ها",
        menuBadgeEn: "Menu: Teachers & Classes",
        shortDescFa: "نزدیک امتحانه و یه جمع‌بندی سریع می‌خوای؟ با مدرس اختصاصی رفع اشکال زنده بردار.",
        shortDescEn: "Need a pre-exam sprint? Book a focused 1-on-1 or small group review.",
        fullBodyFa:
          "اگه نزدیک امتحان میان‌ترم یا نهایی هستی و می‌خوای تمام اشکالاتت رو تو چند جلسه با یه استاد حرفه‌ای ببندی، از بخش «مدرس‌ها» کلاس خصوصی یا گروهی هم‌پایه رزرو کن.",
        fullBodyEn:
          "Approaching midterms or finals and want human review? Book a focused 1-on-1 or small-group revision session with a verified teacher from the Teachers directory.",
        badgeFa: "ایستگاه ۴ · جمع‌بندی مطمئن",
        badgeEn: "Stop 4 · Final Polish",
        icon: "👨‍🏫",
        href: "/teachers",
        ctaFa: "مشاهده مدرس‌ها و رزرو کلاس",
        ctaEn: "Find a Teacher",
        secondaryHref: "/classes",
        secondaryLabelFa: "مشاهده فرمت کلاس‌ها",
        secondaryLabelEn: "Explore Class Formats",
        highlightsFa: [
          "جلسات هدفمند جمع‌بندی و رفع اشکال دقیقاً متناسب با کتاب درسی",
          "امکان کلاس تک‌نفره یا گروهی با دوستان هم‌پایه",
          "تمرین و تکلیف اختصاصی برای شب امتحان",
        ],
        highlightsEn: [
          "Focused exam-prep revision tailored to your school grade",
          "Solo 1-on-1 or small group with classmates",
          "Custom homework checklist right before exam day",
        ],
        detailWidget: "liveClass",
      },
    ],
  },
  {
    id: "ielts",
    theme: "ielts",
    icon: "🎯",
    labelFa: "آمادگی آزمون IELTS",
    labelEn: "IELTS Exam Mastery",
    quickChipFa: "آزمون IELTS",
    quickChipEn: "IELTS Prep",
    taglineFa: "کلینیک‌ها، ارزیابی AI رایتینگ و اسپیکینگ، آزمون Mock",
    taglineEn: "Diagnostic band check, clinics, AI evaluation & mocks",
    summaryFa:
      "هدفت نمره ۶.۵، ۷ یا بالاتر در آیلتس برای مهاجرت یا اپلای هست؟ با این ۴ ایستگاه، دقیق و بدون اتلاف وقت جلو برو:",
    summaryEn:
      "Targeting Band 6.5, 7.0+ for migration or university admission? Use Endoora's IELTS ecosystem in this exact order:",
    startCtaFa: "شروع مسیر آیلتس از تعیین سطح",
    startCtaEn: "Start IELTS Track",
    stations: [
      {
        number: "01",
        key: "ielts-diagnostic",
        titleFa: "سنجش سطح و فاصله تا نمره هدف",
        titleEn: "Level & Band Gap Check",
        menuBadgeFa: "شروع سریع · تعیین سطح",
        menuBadgeEn: "Quick Start · Placement",
        shortDescFa: "اول ببین الان روی چه سطحی هستی و کدوم مهارتت برای آیلتس عقب‌تره.",
        shortDescEn: "Measure your current CEFR baseline and spot which skill holds your band back.",
        fullBodyFa:
          "قبل از اینکه مستقیم بری سراغ تست‌های کمبریج، با تعیین سطح ۶ مهارته می‌فهمی پایه گرامر، لغت، شنیداری و اسپیکینگت دقیقاً کجاست تا وقتت رو روی مهارتی بذاری که بیشترین رشد نمره رو میاره.",
        fullBodyEn:
          "Before burning through Cambridge past papers, run our 6-skill diagnostic to see your exact CEFR baseline and pinpoint which skills will give you the biggest band jump.",
        badgeFa: "ایستگاه ۱ · تشخیص دقیق",
        badgeEn: "Stop 1 · Baseline",
        icon: "📊",
        href: "/placement",
        ctaFa: "شروع تعیین سطح ۶ مهارت",
        ctaEn: "Take 6-Skill Diagnostic",
        secondaryHref: "/placement/report",
        secondaryLabelFa: "مشاهده نمونه کارنامه",
        secondaryLabelEn: "View Sample Report",
        highlightsFa: [
          "تطبیق سطح فعلی تو با معیار استاندارد CEFR",
          "تفکیک شفاف نمره در هر ۶ مهارت برای برنامه‌ریزی دقیق آیلتس",
          "جلوگیری از شروع زودهنگام یا اشتباه منابع آزمونی",
        ],
        highlightsEn: [
          "Standardized CEFR mapping before exam drilling",
          "Separate diagnostic visibility across all 6 core skills",
          "Prevents wasting months on mismatched study materials",
        ],
        detailWidget: "ieltsDiagnostic",
      },
      {
        number: "02",
        key: "ielts-hub",
        titleFa: "هاب IELTS، کلینیک‌ها و ارزیابی AI",
        titleEn: "IELTS Hub, Clinics & AI Evaluator",
        menuBadgeFa: "منو: IELTS",
        menuBadgeEn: "Menu: IELTS",
        shortDescFa: "تکنیک‌های هر ۴ مهارت، کلینیک رفع اشکال و تصحیح هوشمند رایتینگ و اسپیکینگ.",
        shortDescEn: "Master exam strategies with specialized clinics and AI Writing/Speaking evaluation.",
        fullBodyFa:
          "قلب آمادگی آیلتس اینجاست! توی بخش «IELTS» تکنیک‌های مدیریت زمان، کارگاه‌ها و کلینیک‌های تخصصی رو می‌بینی و رایتینگ و اسپیکینگت رو بر اساس ۴ معیار رسمی آیلتس ارزیابی می‌کنی.",
        fullBodyEn:
          "Your main IELTS command center: access specialized skill clinics, workshops, Speaking reports, and the AI Writing Evaluator scored transparently against official band descriptors.",
        badgeFa: "ایستگاه ۲ · آموزش و کلینیک",
        badgeEn: "Stop 2 · Clinics & AI Eval",
        icon: "🏛️",
        href: "/ielts",
        ctaFa: "ورود به بخش تخصصی IELTS",
        ctaEn: "Open IELTS Hub",
        secondaryHref: "/ielts/writing/ai-evaluator",
        secondaryLabelFa: "تست ارزیابی هوشمند رایتینگ",
        secondaryLabelEn: "Try AI Writing Evaluator",
        highlightsFa: [
          "ارزیابی هوشمند Task 1 & Task 2 رایتینگ با تحلیل معیارهای نمره‌دهی",
          "کلینیک‌های تخصصی و کارگاه‌های حل سوالات چالشی",
          "تحلیل اسپیکینگ، روانی کلام و واژگان آکادمیک",
        ],
        highlightsEn: [
          "AI Writing Evaluator covering Task 1 & Task 2 band criteria",
          "Focused clinics & workshops for tricky question types",
          "Speaking fluency, pronunciation & academic lexical feedback",
        ],
        detailWidget: "ieltsHub",
      },
      {
        number: "03",
        key: "ielts-books",
        titleFa: "منابع کمبریج و لغات آکادمیک",
        titleEn: "Cambridge & Exam Coursebooks",
        menuBadgeFa: "منو: کتاب‌ها",
        menuBadgeEn: "Menu: Books",
        shortDescFa: "کار منظم روی مجموعه Cambridge IELTS، Target Band 7 و لغات ضروری آزمون.",
        shortDescEn: "Structured study with Cambridge IELTS, Target Band 7 & high-frequency lexis.",
        fullBodyFa:
          "تکنیک بدون منبع معتبر کافی نیست. توی بخش «کتاب‌ها» به مسیر منظم منابع اصلی مثل Cambridge IELTS، Road to IELTS، Target Band 7 و لغات کلیدی دسترسی داری.",
        fullBodyEn:
          "Pair exam techniques with proven materials. Use the Books library to work systematically through Cambridge IELTS, Target Band 7, Road to IELTS, and high-frequency vocabulary corpora.",
        badgeFa: "ایستگاه ۳ · منابع استاندارد",
        badgeEn: "Stop 3 · Proven Resources",
        icon: "📖",
        href: "/books",
        ctaFa: "مشاهده منابع و کتاب‌های آزمونی",
        ctaEn: "Browse Exam Books",
        highlightsFa: [
          "مجموعه تست‌های رسمی Cambridge IELTS با تمرین هدفمند",
          "منابع تکمیلی Target Band 7 و Road to IELTS و تافل",
          "پوشش واژگان ضروری و آکادمیک با مرور فاصله‌دار",
        ],
        highlightsEn: [
          "Official Cambridge IELTS series & structured practice",
          "Supplemental Target Band 7, Road to IELTS & TOEFL prep",
          "Academic vocabulary reinforcement via Spaced Repetition",
        ],
        detailWidget: "examBooks",
      },
      {
        number: "04",
        key: "ielts-mock",
        titleFa: "آزمون آزمایشی (Mock) + مدرس آیلتس",
        titleEn: "Mock Exam + IELTS Tutor Review",
        menuBadgeFa: "منو: IELTS و مدرس‌ها",
        menuBadgeEn: "Menu: IELTS & Teachers",
        shortDescFa: "شبیه‌سازی کامل آزمون زیر فشار زمان + بازخورد انسانی مدرس متخصص آیلتس.",
        shortDescEn: "Sit timed full Mock simulations and get human examiner-style feedback.",
        fullBodyFa:
          "قبل از روز آزمون اصلی، توی بخش آزمون آزمایشی (Mock) خودت رو دقیقاً در شرایط واقعی بسنج و با یک مدرس متخصص آیلتس، ریزه‌کاری‌های اسپیکینگ و رایتینگ رو تا نمره هدف صیقل بده.",
        fullBodyEn:
          "Simulate real test-day pressure in the IELTS Mock center, review your attempt history, and pair with a verified IELTS teacher for human speaking & writing polish before test day.",
        badgeFa: "ایستگاه ۴ · شبیه‌سازی و جمع‌بندی",
        badgeEn: "Stop 4 · Test-Day Ready",
        icon: "⏱️",
        href: "/ielts/mock",
        ctaFa: "ورود به آزمون آزمایشی Mock",
        ctaEn: "Open IELTS Mock Exams",
        secondaryHref: "/teachers",
        secondaryLabelFa: "انتخاب مدرس متخصص آیلتس",
        secondaryLabelEn: "Book an IELTS Teacher",
        highlightsFa: [
          "آزمون‌های شبیه‌سازی‌شده با زمان‌بندی واقعی و کارنامه تحلیلی",
          "ثبت تاریخچه پیشرفت در تمام آزمون‌های قبلی",
          "تکمیل ارزیابی هوشمند با بازخورد دقیق مدرس انسانی",
        ],
        highlightsEn: [
          "Timed full Mock exams with detailed attempt history",
          "Track band trajectory across practice attempts",
          "Human IELTS teacher review where nuance matters most",
        ],
        detailWidget: "ieltsMockAndTeacher",
      },
    ],
  },
  {
    id: "self-study",
    theme: "skills",
    icon: "🚀",
    labelFa: "خودخوان و تقویت مهارت‌ها",
    labelEn: "Self-Study & Specific Skills",
    quickChipFa: "خودخوان و مهارت‌ها",
    quickChipEn: "Self-Study & Skills",
    taglineFa: "تمرین مستقل روی ۶ مهارت، ویدیوها، بازی‌ها و هوش مصنوعی",
    taglineEn: "Independent mastery with 6 skills, games, videos & 24/7 AI",
    summaryFa:
      "دوست داری مستقل، منعطف و بدون وابستگی به زمان کلاس جلو بری یا فقط یه مهارت خاص رو قوی کنی؟ این مسیر توئه:",
    summaryEn:
      "Prefer studying at your own pace or targeting a specific skill like Listening, Grammar, or Pronunciation? Go in this order:",
    startCtaFa: "شروع از هاب ۶ مهارت اصلی",
    startCtaEn: "Start from the Skills Hub",
    stations: [
      {
        number: "01",
        key: "self-skills",
        titleFa: "انتخاب مهارت و بازی‌های آموزشی",
        titleEn: "Pick Your Skill & Mini-Games",
        menuBadgeFa: "منو: مهارت‌ها",
        menuBadgeEn: "Menu: Skills",
        shortDescFa: "از بین ۶ مهارت اصلی یا Small Talk انتخاب کن؛ جعبه‌ابزار فوری + مینی‌تمرین و بازی.",
        shortDescEn: "Jump straight into any of the 6 core skills, Small Talk & skill games.",
        fullBodyFa:
          "توی بخش «مهارت‌ها» دقیقاً دست بذار روی چیزی که می‌خوای قوی بشه: لیسنینگ، اسپیکینگ، ریدینگ، رایتینگ، لغت، گرامر یا فرهنگ و Small Talk. هر کدوم جعبه‌ابزار آماده، مینی‌تمرین، رفع خطای ایرانی‌ها و بازی داره.",
        fullBodyEn:
          "Open the Skills Hub and target Listening, Speaking, Reading, Writing, Vocabulary, Grammar, or Cultural Small Talk. Each skill comes with a quick toolkit, interactive mini-practice, Persian L1 fixes, and games.",
        badgeFa: "ایستگاه ۱ · تمرین هدفمند مهارت",
        badgeEn: "Stop 1 · Skill Hub",
        icon: "🎯",
        href: "/skills",
        ctaFa: "ورود به بخش مهارت‌ها",
        ctaEn: "Explore 6 Skills Hub",
        secondaryHref: "/skills/culture",
        secondaryLabelFa: "دیدن بخش فرهنگ و Small Talk",
        secondaryLabelEn: "Explore Small Talk & Culture",
        highlightsFa: [
          "۶ مهارت مستقل با تمرین تعاملی و پاسخ تشریحی فوری",
          "بخش اختصاصی Small Talk و مکالمات طبیعی و روزمره",
          "رفع اشتباهات رایج ما فارسی‌زبان‌ها در هر مهارت",
        ],
        highlightsEn: [
          "6 dedicated skill pages with instant interactive practice",
          "Real-world Small Talk & natural cultural expressions",
          "Targeted fixes for recurring Persian-to-English traps",
        ],
        detailWidget: "skillsHub",
      },
      {
        number: "02",
        key: "self-learn",
        titleFa: "یادگیری ویدیویی و ریتم ۱۰ دقیقه‌ای",
        titleEn: "Video Lessons & 10-Min Habit",
        menuBadgeFa: "منو: یادگیری",
        menuBadgeEn: "Menu: Learn",
        shortDescFa: "ویدیوهای سطح‌بندی‌شده، مأموریت روزانه و فلش‌کارت لایتنر تا هرگز از مسیر نیفتی.",
        shortDescEn: "Leveled videos, daily micro-missions, and Leitner/SRS flashcards.",
        fullBodyFa:
          "بخش «یادگیری» موتور عادت‌سازی روزانه توئه! ویدیوهای آموزشی متناسب با سطحت رو ببین و با روزی ۱۰ تا ۱۵ دقیقه مرور لایتنر (SRS)، بدون خستگی هر روز یه قدم واقعی جلو برو.",
        fullBodyEn:
          "The Learn hub keeps your self-study momentum alive with leveled video lessons, bite-sized daily missions, and smart Spaced Repetition flashcards so new vocabulary actually sticks.",
        badgeFa: "ایستگاه ۲ · عادت روزانه",
        badgeEn: "Stop 2 · Daily Rhythm",
        icon: "🎬",
        href: "/learn",
        ctaFa: "ورود به بخش یادگیری و ویدیوها",
        ctaEn: "Open Learn Hub",
        secondaryHref: "/today",
        secondaryLabelFa: "دیدن مأموریت امروز",
        secondaryLabelEn: "View Today's Mission",
        highlightsFa: [
          "ریتم کوتاه ۱۰ الی ۱۵ دقیقه‌ای مناسب آدم‌های پرمشغله",
          "سیستم مرور فاصله‌دار (Leitner / SRS) ضد فراموشی لغت",
          "ویدیوهای آموزشی دسته‌بندی‌شده بر اساس سطح",
        ],
        highlightsEn: [
          "Sustainable 10–15 minute daily habit for busy schedules",
          "Leitner / SRS flashcards timed right before forgetting",
          "Structured video lessons organized by CEFR level",
        ],
        detailWidget: "dailyMission",
      },
      {
        number: "03",
        key: "self-ai",
        titleFa: "آزمایشگاه ۲۴ ساعته هوش مصنوعی",
        titleEn: "24/7 AI Practice Labs",
        menuBadgeFa: "بخش: تمرین هوشمند",
        menuBadgeEn: "Hub: AI Practice",
        shortDescFa: "با هوش مصنوعی حرف بزن، تلفظت رو بسنج، انشا اصلاح کن و خطاهای پرتکرارت رو بشناس.",
        shortDescEn: "Practice speaking, pronunciation, writing & recurring mistakes anytime.",
        fullBodyFa:
          "تنهایی تمرین می‌کنی ولی بازخورد می‌خوای؟ توی آزمایشگاه هوش مصنوعی ایندورا هر ساعتی از شبانه‌روز بدون استرس مکالمه کن (Roleplay)، لهجه و تلفظت رو چک کن (Voice Lab) و متنت رو اصلاح کن (Writing Mentor).",
        fullBodyEn:
          "Studying solo shouldn't mean zero feedback. Jump into AI Roleplay for real-life conversations, Voice Lab for pronunciation & stress scoring, Writing Mentor for essays, and Mistake Genome for pattern fixes.",
        badgeFa: "ایستگاه ۳ · مربی هوشمند ۲۴ ساعته",
        badgeEn: "Stop 3 · Unlimited AI Coach",
        icon: "🔬",
        href: "/practice-ai",
        ctaFa: "ورود به آزمایشگاه هوش مصنوعی",
        ctaEn: "Open AI Practice Labs",
        highlightsFa: [
          "AI Roleplay: شبیه‌سازی مکالمه در فرودگاه، کافه، هتل و مصاحبه کاری",
          "Voice Lab: تحلیل تلفظ، استرس کلمات و روانی گفتار",
          "AI Writing Mentor + Mistake Genome برای رفع خطاهای تکراری",
        ],
        highlightsEn: [
          "AI Roleplay across travel, cafe, and interview scenarios",
          "Voice Lab for real-time pronunciation & fluency metrics",
          "AI Writing Mentor + Mistake Genome surgical error drills",
        ],
        detailWidget: "aiLabs",
      },
      {
        number: "04",
        key: "self-books",
        titleFa: "کتابخانه و مطالعه ساختارمند",
        titleEn: "Library & Graded Books",
        menuBadgeFa: "منو: کتاب‌ها",
        menuBadgeEn: "Menu: Books",
        shortDescFa: "برای مطالعه عمیق‌تر و گسترش دایره لغت، از کتاب‌های سطح‌بندی‌شده استفاده کن.",
        shortDescEn: "Deepen fluency and vocabulary with leveled textbooks and graded readers.",
        fullBodyFa:
          "هر وقت خواستی مطالعه منظم‌تری داشته باشی، بخش «کتاب‌ها» بهترین منابع استاندارد روز دنیا رو بر اساس سطحت در اختیارت می‌ذاره تا دایره لغات و درک مطلبت جهش کنه.",
        fullBodyEn:
          "Whenever you're ready for deeper structured reading, browse our leveled Books library to build high-frequency vocabulary and reading fluency step by step.",
        badgeFa: "ایستگاه ۴ · مطالعه عمیق",
        badgeEn: "Stop 4 · Deep Reading",
        icon: "📚",
        href: "/books",
        ctaFa: "گشت‌وگذار در کتابخانه",
        ctaEn: "Explore the Book Library",
        highlightsFa: [
          "کتاب‌های سطح‌بندی‌شده از A1 تا C2 به همراه منابع واژگان",
          "مناسب برای مطالعه خودخوان در کنار تمرین‌های روزانه",
          "امکان اتصال به کلاس آنلاین هر زمان که نیاز به استاد داشتی",
        ],
        highlightsEn: [
          "Leveled books from A1 to C2 plus high-frequency vocab series",
          "Designed to pair smoothly with self-paced daily practice",
          "Optional bridge to live teachers whenever you want feedback",
        ],
        detailWidget: "generalBooks",
      },
    ],
  },
  {
    id: "kids",
    theme: "kids",
    icon: "🧒",
    labelFa: "کودکان و نوجوانان",
    labelEn: "Kids & Juniors (4–12)",
    quickChipFa: "کودکان و نوجوانان",
    quickChipEn: "Kids (4–12)",
    taglineFa: "مسیر شاد و بدون استرس برای ۴ تا ۷ و ۸ تا ۱۲ سال",
    taglineEn: "Playful phonics, stories & live classes for ages 4–12",
    summaryFa:
      "می‌خوای فرزندت با علاقه، شعر، داستان و بدون فشار زبان رو از پایه درست یاد بگیره؟ این ۴ قدم رو دنبال کن:",
    summaryEn:
      "Want your child to build natural English confidence through stories, songs, and friendly teachers? Follow these 4 steps:",
    startCtaFa: "ساخت پروفایل رایگان کودک",
    startCtaEn: "Create Free Learner Profile",
    stations: [
      {
        number: "01",
        key: "kids-age",
        titleFa: "انتخاب گروه سنی و ثبت‌نام",
        titleEn: "Age Bracket & Profile Setup",
        menuBadgeFa: "شروع سریع · ثبت‌نام",
        menuBadgeEn: "Quick Start · Profile",
        shortDescFa: "بگو فرزندت در رده ۴–۷ سال (خردسال) هست یا ۸–۱۲ سال (کودک و نوجوان).",
        shortDescEn: "Calibrate the journey for early learners (4–7) or juniors (8–12).",
        fullBodyFa:
          "روش یادگیری یک کودک ۵ ساله با یک نوجوان ۱۱ ساله کاملاً فرق داره. در اولین قدم با ثبت‌نام رایگان و انتخاب گروه سنی، فضای آموزشی و محتوای کاملاً متناسب با سن فرزندت آماده می‌شه.",
        fullBodyEn:
          "A 5-year-old and an 11-year-old learn very differently. Start with free registration and age calibration so books, games, and classroom pacing match your child from day one.",
        badgeFa: "ایستگاه ۱ · تنظیم بر اساس سن",
        badgeEn: "Stop 1 · Age Calibration",
        icon: "🎈",
        href: "/auth/register",
        ctaFa: "ثبت‌نام رایگان و انتخاب سن",
        ctaEn: "Start Free Registration",
        highlightsFa: [
          "خردسالان (۴ تا ۷ سال): شعر، بازی، داستان مصور و تلفظ صوتی حروف",
          "کودکان و نوجوانان (۸ تا ۱۲ سال): داستان‌های ماجراجویی و اعتمادبه‌نفس مکالمه",
          "محیط امن، جذاب و بدون فشار امتحانی",
        ],
        highlightsEn: [
          "Ages 4–7: songs, picture stories, and strong phonics foundations",
          "Ages 8–12: curiosity-driven stories and spoken confidence",
          "Safe, joyful, pressure-free learning environment",
        ],
        detailWidget: "kidsAges",
      },
      {
        number: "02",
        key: "kids-books",
        titleFa: "کتاب‌های استاندارد کودک و نوجوان",
        titleEn: "Standard Kids Coursebooks",
        menuBadgeFa: "منو: کتاب‌ها",
        menuBadgeEn: "Menu: Books",
        shortDescFa: "معتبرترین مجموعه‌های آکسفورد و کمبریج مثل Family & Friends و Oxford Discover.",
        shortDescEn: "World-class series like Family & Friends, Oxford Discover & Super Minds.",
        fullBodyFa:
          "توی بخش «کتاب‌ها»، منابع استاندارد بین‌المللی مخصوص هر سن (از Family & Friends برای خردسالان تا Oxford Discover، Super Minds و Fly High برای نوجوانان) به‌صورت ساختارمند پیش می‌ره.",
        fullBodyEn:
          "Our Books catalog maps each age group to proven international kids' series—Family and Friends for phonics & early speech, and Oxford Discover, Super Minds, or Fly High for juniors.",
        badgeFa: "ایستگاه ۲ · منابع استاندارد سنی",
        badgeEn: "Stop 2 · Age-Matched Books",
        icon: "📖",
        href: "/books",
        ctaFa: "مشاهده کتاب‌های کودک و نوجوان",
        ctaEn: "Explore Kids Books",
        highlightsFa: [
          "Family and Friends برای یادگیری اصولی فونیکس و مکالمه پایه",
          "Oxford Discover و Super Minds برای پرورش تفکر و مکالمه روان",
          "پیشروی درس‌به‌درس همراه با گزارش واضح برای والدین",
        ],
        highlightsEn: [
          "Family and Friends for phonics, songs, and starter fluency",
          "Oxford Discover & Super Minds for inquiry and real conversation",
          "Unit-by-unit roadmap visible to parents at every step",
        ],
        detailWidget: "kidsBooks",
      },
      {
        number: "03",
        key: "kids-classes",
        titleFa: "کلاس آنلاین با استاد متخصص کودک",
        titleEn: "Live Class with Kids Tutors",
        menuBadgeFa: "منو: کلاس‌ها و مدرس‌ها",
        menuBadgeEn: "Menu: Classes & Teachers",
        shortDescFa: "کلاس تک‌نفره یا گروهی ۲ تا ۴ نفره با هم‌سن و هم‌سطح‌های خودش.",
        shortDescEn: "Private 1-on-1 or joyful small groups of 2–4 same-age peers.",
        fullBodyFa:
          "توی بخش «کلاس‌ها» و «مدرس‌ها»، می‌تونی کلاس خصوصی یا گروه صمیمی ۲ تا ۴ نفره هم‌سن انتخاب کنی تا فرزندت در محیطی شاد و تعاملی، بدون خجالت شروع به انگلیسی صحبت کردن کنه.",
        fullBodyEn:
          "Book a private 1-on-1 tutor or a cheerful small cohort of 2–4 same-age peers in our Classes & Teachers section so your child enjoys speaking English naturally without shyness.",
        badgeFa: "ایستگاه ۳ · کلاس شاد و تعاملی",
        badgeEn: "Stop 3 · Interactive Class",
        icon: "👩‍🏫",
        href: "/classes",
        ctaFa: "دیدن کلاس‌های آنلاین",
        ctaEn: "Explore Live Classes",
        secondaryHref: "/teachers",
        secondaryLabelFa: "آشنایی با مدرس‌ها",
        secondaryLabelEn: "Meet Teachers",
        highlightsFa: [
          "گروه‌بندی هوشمند فقط با هم‌سن‌ها و هم‌سطح‌ها (حداکثر ۴ نفر)",
          "انتخاب روز و ساعت کلاس مطابق برنامه مدرسه و خانواده",
          "گزارش منظم استاد از پیشرفت هر جلسه برای والدین",
        ],
        highlightsEn: [
          "Smart cohort matching with same-age peers (max 4 students)",
          "Schedule smoothly around school and family routines",
          "Clear post-session lesson notes and homework for parents",
        ],
        detailWidget: "liveClass",
      },
      {
        number: "04",
        key: "kids-habit",
        titleFa: "بازی‌ها و تمرین کوتاه روزانه",
        titleEn: "Games & Short Daily Practice",
        menuBadgeFa: "منو: یادگیری و مهارت‌ها",
        menuBadgeEn: "Menu: Learn & Skills",
        shortDescFa: "فقط ۱۰ دقیقه تمرین و بازی در روز تا کلمات با شادی تو ذهنش موندگار بشن.",
        shortDescEn: "Just 10 playful minutes a day to reinforce homework and new words.",
        fullBodyFa:
          "بعد از هر جلسه کلاس، تکالیف کوتاه و بازی‌گونه توی «مأموریت امروز» و بخش «مهارت‌ها» میاد تا فرزندت با روزی ۱۰ دقیقه تمرین شاد، بدون دلزدگی کلمات جدید رو برای همیشه یاد بگیره.",
        fullBodyEn:
          "Between live classes, bite-sized 10-minute missions and interactive skill games reinforce the teacher's latest lesson so children build a joyful daily habit with zero burnout.",
        badgeFa: "ایستگاه ۴ · تثبیت با بازی",
        badgeEn: "Stop 4 · Playful Retention",
        icon: "🎮",
        href: "/today",
        ctaFa: "مشاهده مأموریت روزانه",
        ctaEn: "View Daily Mission",
        secondaryHref: "/skills",
        secondaryLabelFa: "دیدن بازی‌ها و مهارت‌ها",
        secondaryLabelEn: "Explore Skill Games",
        highlightsFa: [
          "تمرین‌های ۱۰ دقیقه‌ای کوتاه و متناسب با تمرکز کودک",
          "انجام راحت تکالیف استاد با بازخورد فوری و تشویقی",
          "تثبیت لغات و تلفظ از طریق بازی و تکرار هوشمند",
        ],
        highlightsEn: [
          "10-minute sessions designed for young attention spans",
          "Teacher homework with friendly instant encouragement",
          "Game-like repetition for effortless vocabulary retention",
        ],
        detailWidget: "kidsHabit",
      },
    ],
  },
];

function StationDetailWidget({
  widget,
  locale,
}: {
  widget: DetailWidgetKey;
  locale: PublicLocale;
}) {
  const isFa = locale === "fa";

  if (widget === "placement6") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>
            {isFa ? "🧠 سنجش هوشمند ۶ مهارت اصلی در چند دقیقه" : "🧠 Adaptive 6-Skill Diagnostic Engine"}
          </strong>
          <small>{isFa ? "خروجی: کارنامه شفاف CEFR از A1 تا C2" : "Output: Transparent CEFR Report (A1–C2)"}</small>
        </div>
        <div className={styles.skillChipGrid}>
          {[
            { en: "Grammar", fa: "گرامر و ساختار" },
            { en: "Vocabulary", fa: "دایره واژگان" },
            { en: "Reading", fa: "درک مطلب" },
            { en: "Listening", fa: "مهارت شنیداری" },
            { en: "Speaking", fa: "مکالمه و تلفظ" },
            { en: "Writing", fa: "نگارش درست" },
          ].map((skill) => (
            <div key={skill.en} className={styles.showcaseBookCard} style={{ textAlign: "center", padding: "0.65rem" }}>
              <span className={styles.showcaseBookLevel} dir="ltr">{skill.en}</span>
              <strong className={styles.showcaseBookTitle} style={{ fontSize: "0.82rem" }}>
                {isFa ? skill.fa : skill.en}
              </strong>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (widget === "generalBooks") {
    const books = [
      {
        level: isFa ? "مبتدی (A1)" : "Beginner (A1)",
        book: "American English File Starter",
        desc: isFa ? "شروع مکالمه‌های ساده، کلمات پرکاربرد روزمره و تلفظ پایه" : "Starter speaking, core daily vocabulary & phonics",
      },
      {
        level: isFa ? "مقدماتی (A2)" : "Elementary (A2)",
        book: "American English File 1 & 2",
        desc: isFa ? "مکالمه روزمره، جمله‌سازی راحت و زمان‌های پرکاربرد" : "Everyday fluency, sentence building & core tenses",
      },
      {
        level: isFa ? "متوسط (B1)" : "Intermediate (B1)",
        book: "American English File 3",
        desc: isFa ? "اصطلاحات کاربردی، بحث درباره موضوعات واقعی و روانی کلام" : "Natural idioms, discussion skills & active vocabulary",
      },
      {
        level: isFa ? "فوق‌متوسط (B2)" : "Upper-Intermediate (B2)",
        book: "American English File 4",
        desc: isFa ? "مکالمه پیوسته، بیان نظر و ساختارهای پیشرفته‌تر" : "Nuanced debate, complex grammar & semi-academic texts",
      },
      {
        level: isFa ? "پیشرفته (C1–C2)" : "Advanced (C1–C2)",
        book: "American English File 5 & CAE",
        desc: isFa ? "تسلط نزدیک به زبان مادری و متون پیشرفته" : "Near-native mastery & Cambridge Advanced prep",
      },
      {
        level: isFa ? "تقویت واژگان" : "Vocabulary Boost",
        book: "4000 Essential English Words",
        desc: isFa ? "کلمات پرکاربرد با مرور فاصله‌دار برای ماندگاری در ذهن" : "High-frequency vocabulary reinforced with SRS",
      },
    ];
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>
            {isFa ? "📚 کتاب‌های استانداردی که بر اساس سطحت چیده می‌شن" : "📚 Standard Coursebooks Matched to Your Level"}
          </strong>
          <small>{isFa ? "درس‌به‌درس با نمودار پیشرفت" : "Unit-by-unit progression graph"}</small>
        </div>
        <div className={styles.showcaseBooksMatrix}>
          {books.map((b) => (
            <div key={b.book} className={styles.showcaseBookCard}>
              <span className={styles.showcaseBookLevel}>{b.level}</span>
              <strong className={styles.showcaseBookTitle} dir="ltr">{b.book}</strong>
              <small className={styles.detailCardDesc}>{b.desc}</small>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (widget === "liveClass") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>
            {isFa ? "👥 فرمت کلاس‌های آنلاین؛ اونجور که راحتی یاد بگیر" : "👥 Flexible Live Class Formats"}
          </strong>
        </div>
        <div className={styles.detailCards3}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "فرمت ۱ · خصوصی" : "Format 1 · Solo 1-on-1"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "استاد اختصاصی برای خودت" : "Private Dedicated Class"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تمرکز ۱۰۰٪ استاد روی هدف تو، زمان‌بندی منعطف و رفع اشکال دقیق." : "100% teacher focus on your pace, flexible times & bespoke review."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "فرمت ۲ · گروه صمیمی" : "Format 2 · Small Cohort"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "۲ تا ۴ نفره با هم‌سطح‌های خودت" : "Up to 3 Peers (Max 4 Students)"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "مکالمه بدون خجالت، فضای پرانرژی و هزینه اقتصادی‌تر." : "Peer conversation, energetic classroom dynamics & cost-effective pricing."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "اتصال به برنامه روزانه" : "Synced Follow-Up"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "ثبت درس و تکلیف بعد از هر جلسه" : "Post-Session Lesson & Homework Log"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "استاد تمرین‌های جلسه بعد رو ثبت می‌کنه تا مستقیم بیاد توی مأموریت روزانه‌ت." : "Teachers log taught topics and homework directly into your Daily Mission."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "dailyAndAi" || widget === "aiLabs") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>
            {widget === "dailyAndAi"
              ? isFa ? "🔬 ۴ ابزار هوش مصنوعی + ریتم ۱۰ دقیقه‌ای روزانه" : "🔬 4 Specialized AI Labs + 10-Min Daily Habit"
              : isFa ? "🔬 ۴ آزمایشگاه هوشمند برای تمرین ۲۴ ساعته" : "🔬 4 Specialized 24/7 AI Deep Practice Labs"}
          </strong>
        </div>
        <div className={styles.detailCards4}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>🎭 AI Roleplay</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "مکالمه در موقعیت واقعی" : "Situational Roleplay"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تمرین مکالمه بدون استرس در کافه، فرودگاه، هتل یا مصاحبه کاری." : "Live interactive dialogues for travel, work & daily scenarios."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>🎙️ Voice Lab</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "استودیوی تلفظ و لهجه" : "Pronunciation Lab"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تحلیل صدای تو، اصلاح استرس کلمات و افزایش روانی صحبت." : "Phonetic clarity, word stress, cadence & real-time fluency scoring."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>✍️ Writing Mentor</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "مربی نگارش و انشا" : "Essay & Text Mentor"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "اصلاح گرامر و پیشنهاد بازنویسی طبیعی‌تر و حرفه‌ای‌تر." : "Grammar fixes, natural phrasing & structured rubric feedback."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>🧬 Mistake Genome</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "رفع اشتباهات پرتکرار" : "Mistake Pattern Genome"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "شناسایی خطاهای تکراری فارسی‌زبان‌ها و تبدیلشون به نقطه قوت." : "Pinpoints recurring L1 error patterns with targeted micro-drills."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "schoolGrades") {
    const grades = [
      {
        badge: isFa ? "پایه دهم · Vision 1" : "Grade 10 · Vision 1",
        title: isFa ? "زبان انگلیسی دهم" : "Grade 10 English",
        desc: isFa ? "۴ درس کامل: واژگان، گرامر پایه، مکالمه و نمونه سوال" : "4 full lessons: vocabulary, foundational grammar & quizzes",
        href: "/high-school/grade-10",
      },
      {
        badge: isFa ? "پایه یازدهم · Vision 2" : "Grade 11 · Vision 2",
        title: isFa ? "زبان انگلیسی یازدهم" : "Grade 11 English",
        desc: isFa ? "۳ درس کامل با تمرکز بر درک مطلب، گرامر و نگارش" : "3 full lessons focused on reading, grammar & writing",
        href: "/high-school/grade-11",
      },
      {
        badge: isFa ? "پایه دوازدهم · امتحان نهایی" : "Grade 12 · National Final",
        title: isFa ? "زبان انگلیسی دوازدهم" : "Grade 12 English (Vision 3)",
        desc: isFa ? "۳ درس کامل + آمادگی صددرصدی برای نمره ۲۰ امتحان نهایی" : "3 full lessons + complete prep for the national final exam",
        href: "/high-school/grade-12",
      },
    ];
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "🏫 مستقیم برو سراغ پایه خودت:" : "🏫 Jump Straight to Your Grade:"}</strong>
        </div>
        <div className={styles.detailCards3}>
          {grades.map((g) => (
            <Link key={g.href} href={localizedPath(locale, g.href)} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
              <span className={styles.showcaseBookLevel}>{g.badge}</span>
              <strong className={styles.showcaseBookTitle}>{g.title}</strong>
              <small className={styles.detailCardDesc}>{g.desc}</small>
              <span className={styles.detailCardLink}>
                {isFa ? "ورود به درس‌ها ←" : "Open lessons →"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (widget === "tamrin20") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "🏆 چطور «تمرین تا ۲۰» نمره‌ت رو تضمین می‌کنه؟" : "🏆 How Tamrin 20 Builds Exam Mastery"}</strong>
        </div>
        <div className={styles.detailCards3}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۱. بازخورد فوری" : "1. Instant Loop"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "تشخیص آنی درست و غلط" : "Immediate Green/Red Feedback"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "همون لحظه پاسخ صحیح و خطات رو می‌بینی تا اشتباه تو ذهنت نمونه." : "See right/wrong immediately so mistakes never get reinforced."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۲. نکته طلایی" : "2. Golden Rule"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "توضیح کوتاه و خودمونی" : "Clear Pedagogical Breakdown"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "برای هر سوال دلیل گرامری یا واژگانی رو در دو خط ساده یاد می‌گیری." : "Every item includes a concise rule explaining why the answer works."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۳. سبک نهایی" : "3. Final Exam Style"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "شبیه‌سازی بارم‌بندی واقعی" : "Authentic Question Types"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "دقیقاً تیپ سوالاتی که توی برگه امتحان نهایی دوازدهم میاد." : "Modeled directly on official Grade 12 final exam rubrics."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "schoolSkills") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "🧩 سریع‌ترین مسیر برای بستن اشکالات امتحانی" : "🧩 Fast Track to Fix Exam Weak Spots"}</strong>
        </div>
        <div className={styles.detailCards3}>
          <Link href={localizedPath(locale, "/skills/grammar")} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
            <span className={styles.showcaseBookLevel}>📐 Grammar</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "گرامر و زمان‌ها" : "Grammar & Structures"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "مجهول، جملات شرطی، ضمایر موصولی و خطاهای پرتکرار امتحانی." : "Passive voice, conditionals, clauses & L1 trap fixes."}
            </small>
          </Link>
          <Link href={localizedPath(locale, "/skills/vocabulary")} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
            <span className={styles.showcaseBookLevel}>💡 Vocabulary</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "واژگان و کالوکیشن‌ها" : "Vocabulary & Collocations"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "معنی دقیق لغات، هم‌نشینی کلمات و جمله‌سازی کاربردی." : "Contextual meanings, collocations & active recall drills."}
            </small>
          </Link>
          <Link href={localizedPath(locale, "/skills/writing")} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
            <span className={styles.showcaseBookLevel}>✍️ Writing & Reading</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "پاراگراف‌نویسی و درک مطلب" : "Paragraph Writing & Reading"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "ساختار Topic Sentence، جملات پشتیبان و تکنیک‌های پاسخ به متن." : "Topic sentences, supporting ideas & fast comprehension cues."}
            </small>
          </Link>
        </div>
      </div>
    );
  }

  if (widget === "ieltsDiagnostic") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "📊 نقشه وضعیت فعلی تا نمره هدف آیلتس" : "📊 From Current CEFR Level to Target IELTS Band"}</strong>
        </div>
        <div className={styles.detailCards3}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>B1 → Band 5.0–5.5</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "تقویت پایه قبل از تست‌زنی" : "Foundation First"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "اول گرامر و واژگان پایه رو ببند تا روی تست‌های آیلتس گیر نکنی." : "Strengthen core grammar & vocabulary before timed test drilling."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>B2 → Band 6.0–6.5</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "ورود به تکنیک‌ها و کلینیک‌ها" : "Strategy & Clinics"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تمرکز روی مدیریت زمان، ساختار رایتینگ و کلینیک‌های تخصصی." : "Focus on timing, essay structure, and skill-specific clinics."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>C1 → Band 7.0–8.0+</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "صیقل نمره با Mock و استاد" : "Precision Polish & Mocks"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "آزمون آزمایشی منظم + رفع ریزه‌کاری‌های Lexical و Coherence." : "Timed Mock simulations + high-band lexical & coherence polish."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "ieltsHub") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "🏛️ ابزارهای آماده در بخش IELTS ایندورا" : "🏛️ Inside the Endoora IELTS Command Center"}</strong>
        </div>
        <div className={styles.detailCards3}>
          <Link href={localizedPath(locale, "/ielts/writing/ai-evaluator")} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
            <span className={styles.showcaseBookLevel}>✍️ AI Writing Evaluator</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "ارزیابی هوشمند رایتینگ" : "Instant Essay Scoring"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تحلیل Task Response، انسجام، واژگان و گرامر با پیشنهاد ارتقا." : "Feedback on Task Response, Coherence, Lexical Resource & Grammar."}
            </small>
          </Link>
          <Link href={localizedPath(locale, "/ielts/clinics")} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
            <span className={styles.showcaseBookLevel}>🩺 IELTS Clinics</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "کلینیک‌های تخصصی مهارت" : "Targeted Skill Clinics"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "حل ریشه‌ای چالش‌های True/False/Not Given، Matching و Task 1." : "Focused drills for notorious exam bottlenecks & question types."}
            </small>
          </Link>
          <Link href={localizedPath(locale, "/ielts/speaking")} className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}>
            <span className={styles.showcaseBookLevel}>🎙️ Speaking Studio</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "تمرین و گزارش اسپیکینگ" : "Speaking Practice & Report"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تمرین Part 1, 2, 3 به همراه گزارش روانی گفتار و تلفظ." : "Part 1, 2 & 3 simulations with fluency and pronunciation reports."}
            </small>
          </Link>
        </div>
      </div>
    );
  }

  if (widget === "examBooks") {
    const books = [
      {
        level: "IELTS Core",
        book: "Cambridge IELTS Series",
        desc: isFa ? "تست‌های رسمی کمبریج برای تسلط کامل روی ریدینگ و لیسنینگ" : "Official Cambridge past papers & realistic timing practice",
      },
      {
        level: "IELTS Strategy",
        book: "Road to IELTS & Target Band 7",
        desc: isFa ? "تکنیک‌های نمره‌آوری، مدیریت زمان و الگوهای پاسخ استاندارد" : "Proven band-raising tactics, pacing & model responses",
      },
      {
        level: "TOEFL iBT",
        book: "Barron's TOEFL iBT & Delta",
        desc: isFa ? "منابع معتبر برای متقاضیان تافل و رایتینگ ترکیبی آکادمیک" : "Integrated writing, lectures & academic reading prep",
      },
      {
        level: "Academic Vocab",
        book: "4000 Essential English Words",
        desc: isFa ? "گسترش هدفمند دایره لغات برای نمره ۷ به بالا" : "Core high-frequency & academic vocabulary mastery",
      },
    ];
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "📖 منابع استاندارد آزمونی در کتابخانه ایندورا" : "📖 Official Exam Prep Series in Our Library"}</strong>
        </div>
        <div className={styles.showcaseBooksMatrix}>
          {books.map((b) => (
            <div key={b.book} className={styles.showcaseBookCard}>
              <span className={styles.showcaseBookLevel} dir="ltr">{b.level}</span>
              <strong className={styles.showcaseBookTitle} dir="ltr">{b.book}</strong>
              <small className={styles.detailCardDesc}>{b.desc}</small>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (widget === "ieltsMockAndTeacher") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "⏱️ ترکیب برنده قبل از روز آزمون: Mock + بازخورد انسانی" : "⏱️ Winning Pre-Exam Combo: Mock + Human Coach"}</strong>
        </div>
        <div className={styles.detailCards3}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۱. شبیه‌سازی کامل" : "1. Timed Mock"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "آزمون آزمایشی زیر فشار زمان" : "Realistic Exam Conditions"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تمرین استقامت ذهنی و مدیریت دقیق دقیقه به دقیقه آزمون." : "Build test-day stamina and minute-by-minute pacing confidence."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۲. تاریخچه رشد" : "2. Attempt History"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "روند پیشرفت در آزمون‌ها" : "Clear Progress Tracking"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "ببین از آزمون اول تا الان چقدر خطاهات کمتر شده." : "Compare attempts side-by-side to confirm readiness."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۳. مدرس متخصص" : "3. Human Examiner View"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "بازخورد نهایی استاد آیلتس" : "Final Human Review"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "هوش مصنوعی سرعت می‌ده؛ استاد واقعی ریزه‌کاری‌های نمره بالا رو چک می‌کنه." : "AI accelerates daily drills; verified teachers catch subtle band-7+ nuances."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "skillsHub") {
    const skills = [
      { icon: "🎧", titleFa: "لیسنینگ", titleEn: "Listening", href: "/skills/listening" },
      { icon: "🗣️", titleFa: "اسپیکینگ", titleEn: "Speaking", href: "/skills/speaking" },
      { icon: "📖", titleFa: "ریدینگ", titleEn: "Reading", href: "/skills/reading" },
      { icon: "✍️", titleFa: "رایتینگ", titleEn: "Writing", href: "/skills/writing" },
      { icon: "💡", titleFa: "واژگان", titleEn: "Vocabulary", href: "/skills/vocabulary" },
      { icon: "📐", titleFa: "گرامر", titleEn: "Grammar", href: "/skills/grammar" },
    ];
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "🎯 روی هر مهارتی می‌خوای کلیک کن و مستقیم وارد شو:" : "🎯 Pick Any Skill to Jump Right In:"}</strong>
          <small>{isFa ? "شامل جعبه‌ابزار + مینی‌تمرین + رفع خطای ایرانی‌ها" : "Toolkit + Interactive Practice + L1 Fixes"}</small>
        </div>
        <div className={styles.skillChipGrid}>
          {skills.map((s) => (
            <Link
              key={s.href}
              href={localizedPath(locale, s.href)}
              className={`${styles.showcaseBookCard} ${styles.clickableDetailCard}`}
              style={{ textAlign: "center", padding: "0.7rem" }}
            >
              <span style={{ fontSize: "1.35rem" }} aria-hidden="true">{s.icon}</span>
              <strong className={styles.showcaseBookTitle} style={{ fontSize: "0.84rem" }}>
                {isFa ? s.titleFa : s.titleEn}
              </strong>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (widget === "dailyMission" || widget === "kidsHabit") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>
            {widget === "kidsHabit"
              ? isFa ? "🎮 چطور روزی ۱۰ دقیقه برای کودک عادت شیرین می‌شه؟" : "🎮 How 10 Playful Minutes Build Lasting Habits"
              : isFa ? "⚡ برنامه روزانه‌ت چطوری چیده می‌شه؟" : "⚡ How Your 10–15 Min Daily Mission Works"}
          </strong>
        </div>
        <div className={styles.detailCards3}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "⭐ اولویت اول" : "⭐ Priority #1"}</span>
            <strong className={styles.showcaseBookTitle}>
              {widget === "kidsHabit" ? (isFa ? "تکالیف جذاب کلاس" : "Fun Class Follow-Up") : (isFa ? "تمرین و ویدیوی روز" : "Priority Homework & Videos")}
            </strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "تمرین‌های کوتاه همسو با آخرین درسی که خوندی یا استادت داده." : "Short exercises aligned directly with your latest lesson."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "🔄 اولویت دوم" : "🔄 Priority #2"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "فلش‌کارت هوشمند (SRS)" : "Spaced Repetition (SRS)"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "مرور کلمات جدید دقیقاً قبل از فراموشی برای ثبت در حافظه بلندمدت." : "Reviews scheduled at the optimal moment right before forgetting."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "⏱ ریتم پایدار" : "⏱ Zero Burnout"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "۱۰ الی ۱۵ دقیقه در روز" : "10–15 Minutes Daily"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "کوتاه و جمع‌وجور تا بدون خستگی هر روز استمرار داشته باشی." : "Bite-sized sessions built for effortless daily consistency."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "kidsAges") {
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "🎈 دو مسیر کاملاً جدا بر اساس سن فرزند شما" : "🎈 Two Age-Calibrated Tracks for Young Learners"}</strong>
        </div>
        <div className={styles.detailCards2}>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۴ تا ۷ سال · خردسالان" : "Ages 4–7 · Early Childhood"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "شعر، بازی و آشنایی با صداها (Phonics)" : "Songs, Picture Stories & Phonics"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "علاقه‌مند کردن کودک به انگلیسی از طریق آهنگ، داستان مصور و بازی‌های شاد بدون هیچ فشار نوشتاری." : "Sparking joy for English through playful songs, illustrated stories, and strong phonetic foundations."}
            </small>
          </div>
          <div className={styles.showcaseBookCard}>
            <span className={styles.showcaseBookLevel}>{isFa ? "۸ تا ۱۲ سال · کودک و نوجوان" : "Ages 8–12 · Juniors"}</span>
            <strong className={styles.showcaseBookTitle}>{isFa ? "داستان‌های ماجراجویی و اعتمادبه‌نفس مکالمه" : "Discovery Stories & Spoken Confidence"}</strong>
            <small className={styles.detailCardDesc}>
              {isFa ? "پروژه‌های جذاب، کلمات کاربردی و تمرین صحبت کردن روان در جمع هم‌سن‌ها." : "Curiosity-driven themes, active vocabulary, and natural conversation with same-age peers."}
            </small>
          </div>
        </div>
      </div>
    );
  }

  if (widget === "kidsBooks") {
    const books = [
      {
        level: isFa ? "۴ تا ۷ سال" : "Ages 4–7",
        book: "Family and Friends (Oxford)",
        desc: isFa ? "آهنگ‌های شاد، داستان مصور و آموزش اصولی صداها و حروف الفبا" : "Joyful songs, stories & strong phonics mastery",
      },
      {
        level: isFa ? "۸ تا ۱۲ سال" : "Ages 8–12",
        book: "Oxford Discover",
        desc: isFa ? "یادگیری زبان از طریق پرسشگری، داستان و پروژه‌های خلاقانه" : "Inquiry-based discovery & real-world communication",
      },
      {
        level: isFa ? "۸ تا ۱۲ سال" : "Ages 8–12",
        book: "Super Minds / Fly High",
        desc: isFa ? "تقویت اعتمادبه‌نفس مکالمه، بازی‌های فکری و گرامر روان" : "Spoken confidence, creative stories & structured progression",
      },
    ];
    return (
      <div className={styles.showcaseInteractiveBox}>
        <div className={styles.detailBoxHeader}>
          <strong>{isFa ? "📖 کتاب‌های بین‌المللی کودک و نوجوان در ایندورا" : "📖 International Kids & Juniors Series"}</strong>
        </div>
        <div className={styles.detailCards3}>
          {books.map((b) => (
            <div key={b.book} className={styles.showcaseBookCard}>
              <span className={styles.showcaseBookLevel}>{b.level}</span>
              <strong className={styles.showcaseBookTitle} dir="ltr">{b.book}</strong>
              <small className={styles.detailCardDesc}>{b.desc}</small>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export interface GoalJourneyNavigatorProps {
  locale: PublicLocale;
  selectedGoal: GoalKey;
  selectedStepIndex: number;
  onSelectGoal: (goal: GoalKey) => void;
  onSelectStep: (index: number) => void;
}

export function GoalJourneyNavigator({
  locale,
  selectedGoal,
  selectedStepIndex,
  onSelectGoal,
  onSelectStep,
}: GoalJourneyNavigatorProps) {
  const isFa = locale === "fa";
  const activeTrack =
    GOAL_TRACKS.find((track) => track.id === selectedGoal) ?? GOAL_TRACKS[0];
  const safeStepIndex = Math.min(
    Math.max(selectedStepIndex, 0),
    activeTrack.stations.length - 1,
  );
  const activeStation = activeTrack.stations[safeStepIndex] ?? activeTrack.stations[0];
  const firstStation = activeTrack.stations[0];
  const nextStation = activeTrack.stations[safeStepIndex + 1];

  const resolveHref = (href: string) =>
    href.startsWith("/auth/")
      ? accountPath(locale, href as "/auth/login" | "/auth/register")
      : localizedPath(locale, href);

  return (
    <div className={styles.navigatorInner}>
      <div className={styles.navigatorHeader}>
          <span className={styles.sectionLabel}>
            {isFa ? "مسیریاب هوشمند ایندورا" : "Smart Goal-to-Journey Navigator"}
          </span>
          <h2 id="goal-navigator-heading">
            {isFa
              ? "هدفت چیه؟ انتخاب کن تا بگیم به ترتیب کدوم بخش‌ها بری"
              : "Pick your goal — we'll map the exact order of sections for you"}
          </h2>
          <p>
            {isFa
              ? "سایت بخش‌های متنوعی داره؛ ولی لازم نیست گیج بشی! فقط هدفت رو انتخاب کن تا نقشه ۴ ایستگاهیِ مخصوص خودت باز بشه:"
              : "Endoora has dedicated hubs for every learner. Choose your goal below to see your exact 4-stop route across the platform:"}
          </p>
        </div>

        {/* 1. Goal Selector Tabs */}
        <div
          className={styles.goalTabsRow}
          role="tablist"
          aria-label={isFa ? "انتخاب هدف یادگیری" : "Select your learning goal"}
        >
          {GOAL_TRACKS.map((track) => {
            const isSelected = track.id === activeTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`goal-panel-${track.id}`}
                id={`goal-tab-${track.id}`}
                data-active={isSelected ? "true" : undefined}
                data-tab-theme={track.theme}
                className={styles.goalTabButton}
                onClick={() => onSelectGoal(track.id)}
              >
                <span className={styles.goalTabIcon} aria-hidden="true">
                  {track.icon}
                </span>
                <span className={styles.goalTabCopy}>
                  <strong>{isFa ? track.labelFa : track.labelEn}</strong>
                  <small>{isFa ? track.taglineFa : track.taglineEn}</small>
                </span>
              </button>
            );
          })}
        </div>

        {/* 2. Selected Track Panel */}
        <div
          id={`goal-panel-${activeTrack.id}`}
          role="tabpanel"
          aria-labelledby={`goal-tab-${activeTrack.id}`}
          className={styles.journeyPanel}
        >
          {/* Compact Summary Banner + Start from Step 1 CTA */}
          <div className={styles.journeySummaryBar}>
            <div className={styles.journeySummaryCopy}>
              <span className={styles.journeyStepCountPill}>
                {isFa ? `مسیر ۴ ایستگاهی · ${activeTrack.labelFa}` : `4-Stop Route · ${activeTrack.labelEn}`}
              </span>
              <p>{isFa ? activeTrack.summaryFa : activeTrack.summaryEn}</p>
            </div>
            <Link
              className={`${styles.primaryButton} ${styles.goalAccentButton}`}
              href={resolveHref(firstStation.href)}
            >
              <span>{isFa ? activeTrack.startCtaFa : activeTrack.startCtaEn}</span>
              <span aria-hidden="true">{isFa ? "←" : "→"}</span>
            </Link>
          </div>

          {/* 3. Connected 4-Stop Visual Stepper */}
          <ol className={styles.journeyStepper}>
            {activeTrack.stations.map((station, idx) => {
              const isActive = idx === safeStepIndex;
              const isCompleted = idx < safeStepIndex;
              return (
                <li
                  key={station.key}
                  className={styles.journeyStationCard}
                  data-active={isActive ? "true" : undefined}
                  data-passed={isCompleted ? "true" : undefined}
                  onMouseEnter={() => onSelectStep(idx)}
                  onClick={() => onSelectStep(idx)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectStep(idx);
                    }
                  }}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${station.number}: ${isFa ? station.titleFa : station.titleEn}`}
                >
                  <div className={styles.stationTopRow}>
                    <span className={styles.stationNumberOrb}>{station.number}</span>
                    <span className={styles.stationMenuBadge}>
                      {isFa ? station.menuBadgeFa : station.menuBadgeEn}
                    </span>
                  </div>

                  <div className={styles.stationHeaderRow}>
                    <span className={styles.stationIconBubble} aria-hidden="true">
                      {station.icon}
                    </span>
                    <h3 className={styles.stationTitle}>
                      {isFa ? station.titleFa : station.titleEn}
                    </h3>
                  </div>

                  <p className={styles.stationShortDesc}>
                    {isFa ? station.shortDescFa : station.shortDescEn}
                  </p>

                  <div className={styles.stationCardFooter}>
                    <span className={styles.stationInspectHint}>
                      {isActive
                        ? isFa ? "در حال مشاهده جزئیات" : "Viewing details"
                        : isFa ? "دیدن جزئیات این ایستگاه" : "Inspect this stop"}
                    </span>
                    <Link
                      href={resolveHref(station.href)}
                      className={styles.stationDirectLink}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isFa ? "ورود ←" : "Open →"}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* 4. Interactive Station Detail Showcase */}
          <div className={`${styles.dynamicShowcase} ${styles.goalShowcase}`} key={activeStation.key}>
            <div className={styles.showcaseTop}>
              <div className={styles.showcaseTitleGroup}>
                <div className={styles.showcaseBigIcon} aria-hidden="true">
                  {activeStation.icon}
                </div>
                <div>
                  <div className={styles.showcaseMetaRow}>
                    <span className={styles.showcaseMenuLocation}>
                      {isFa ? activeStation.menuBadgeFa : activeStation.menuBadgeEn}
                    </span>
                  </div>
                  <h4 className={styles.showcaseHeading}>
                    {activeStation.number}. {isFa ? activeStation.titleFa : activeStation.titleEn}
                  </h4>
                </div>
              </div>
              <span className={styles.showcaseBadge}>
                {isFa ? activeStation.badgeFa : activeStation.badgeEn}
              </span>
            </div>

            <p className={styles.showcaseBodyText}>
              {isFa ? activeStation.fullBodyFa : activeStation.fullBodyEn}
            </p>

            {/* Interactive Details Box (Books, Classes, AI Labs, High School Grades, IELTS Tools, etc.) */}
            <StationDetailWidget widget={activeStation.detailWidget} locale={locale} />

            {/* Highlights */}
            <div className={styles.showcaseHighlightsGrid}>
              {(isFa ? activeStation.highlightsFa : activeStation.highlightsEn).map((item) => (
                <div key={item} className={styles.showcaseHighlightItem}>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Footer CTAs + Guided Next Station Button */}
            <div className={styles.showcaseFooter}>
              <div className={styles.showcaseCtaGroup}>
                <Link
                  className={`${styles.primaryButton} ${styles.goalAccentButton}`}
                  href={resolveHref(activeStation.href)}
                >
                  <span>{isFa ? activeStation.ctaFa : activeStation.ctaEn}</span>
                  <span aria-hidden="true">{isFa ? "←" : "→"}</span>
                </Link>
                {activeStation.secondaryHref && activeStation.secondaryLabelFa && (
                  <Link
                    className={styles.secondaryButton}
                    href={resolveHref(activeStation.secondaryHref)}
                  >
                    <span>
                      {isFa ? activeStation.secondaryLabelFa : activeStation.secondaryLabelEn}
                    </span>
                  </Link>
                )}
              </div>

              {nextStation ? (
                <button
                  type="button"
                  className={styles.nextStationButton}
                  onClick={() => onSelectStep(safeStepIndex + 1)}
                >
                  <span>
                    {isFa
                      ? `ایستگاه بعدی (${nextStation.number}): ${nextStation.titleFa}`
                      : `Next Stop (${nextStation.number}): ${nextStation.titleEn}`}
                  </span>
                  <span aria-hidden="true">{isFa ? "←" : "→"}</span>
                </button>
              ) : (
                <Link
                  className={styles.textLink}
                  href={localizedPath(locale, "/how-it-works")}
                >
                  <span>{isFa ? "راهنمای کامل سیستم ایندورا" : "Read full platform guide"}</span>
                  <span aria-hidden="true">{isFa ? "←" : "→"}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
    </div>
  );
}
