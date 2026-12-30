"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { localizedPath, type PublicLocale } from "../../lib/public-site";
import { ScrollReveal } from "../ui/ScrollReveal";
import styles from "./marketing.module.css";

export type GoalKey = "general" | "school" | "ielts" | "self-study";

/**
 * One step of a goal route. Every step answers three questions in plain words:
 * what to do, where to click on the site, and which button takes you there.
 */
export interface RouteStep {
  key: string;
  icon: string;
  titleFa: string;
  titleEn: string;
  /** What the learner should do in this step. */
  doFa: string;
  doEn: string;
  /** Exact place on the site (menu name → page → button). */
  whereFa: string;
  whereEn: string;
  href: string;
  ctaFa: string;
  ctaEn: string;
  /** Optional short side-note (e.g. the group-class alternative). */
  noteFa?: string;
  noteEn?: string;
  /** Marks the private-class-with-teacher step so it stands out. */
  withTeacher?: boolean;
}

export interface GoalTrack {
  id: GoalKey;
  theme: "general" | "school" | "ielts" | "skills";
  icon: string;
  labelFa: string;
  labelEn: string;
  taglineFa: string;
  taglineEn: string;
  summaryFa: string;
  summaryEn: string;
  steps: RouteStep[];
}

const PRIVATE_CLASS_WHERE_FA =
  "منو «مدرس‌ها» ← انتخاب معلم ← در صفحه‌اش «جلسه آزمایشی» و یک ساعت خالی رو بزن ← پرداخت (لینک کلاس بعد از رزرو برات باز می‌شه).";
const PRIVATE_CLASS_WHERE_EN =
  "Menu “Teachers” → pick a teacher → on their profile choose “Trial session” and a free slot → pay (your class link opens right after booking).";
const GROUP_NOTE_FA =
  "کلاس گروهی (حداکثر ۴ نفر هم‌سطح) می‌خوای؟ از منو «کلاس‌ها» انتخاب کن.";
const GROUP_NOTE_EN =
  "Prefer a small group (max 4, same level)? Choose one from the “Classes” menu.";

export const GOAL_TRACKS: GoalTrack[] = [
  {
    id: "general",
    theme: "general",
    icon: "🗣️",
    labelFa: "مکالمه روان",
    labelEn: "Fluent Speaking",
    taglineFa: "زبان عمومی از هر سطحی تا مکالمه راحت",
    taglineEn: "General English, from any level to confident speaking",
    summaryFa: "می‌خوای راحت انگلیسی حرف بزنی؟ این ۵ قدم رو به ترتیب برو:",
    summaryEn: "Want to speak English comfortably? Follow these 5 steps in order:",
    steps: [
      {
        key: "general-placement",
        icon: "🧠",
        titleFa: "سطحت رو بسنج",
        titleEn: "Find your level",
        doFa: "آزمون تعیین سطح رایگان ۶ مهارت رو بده تا سطحت (A1 تا C2) و مهارت‌های ضعیفت دقیق معلوم بشه.",
        doEn: "Take the free 6-skill placement test to see your level (A1–C2) and your weaker skills.",
        whereFa: "دکمه «تعیین سطح رایگان» ← بعد از آزمون، کارنامه ۶ مهارتت رو ببین.",
        whereEn: "“Free placement test” button → view your 6-skill report when you finish.",
        href: "/placement",
        ctaFa: "شروع تعیین سطح",
        ctaEn: "Start placement",
      },
      {
        key: "general-teacher",
        icon: "👩‍🏫",
        titleFa: "کلاس خصوصی با معلم",
        titleEn: "Private class with a teacher",
        doFa: "یه معلم مکالمه انتخاب کن و جلسه آزمایشی (با ۵۰٪ تخفیف) بگیر. معلم با کارنامه‌ات برنامه کلاس‌ها رو می‌چینه.",
        doEn: "Pick a speaking teacher and book a trial session (50% off). The teacher plans your classes from your report.",
        whereFa:
          "منو «مدرس‌ها» ← فیلتر مکالمه ← روی صفحه معلم «جلسه آزمایشی» و ساعت خالی رو بزن ← پرداخت.",
        whereEn:
          "Menu “Teachers” → Speaking filter → on their profile choose “Trial session” and a free slot → pay.",
        href: "/teachers?skill=speaking",
        ctaFa: "دیدن معلم‌های مکالمه",
        ctaEn: "See speaking teachers",
        noteFa: GROUP_NOTE_FA,
        noteEn: GROUP_NOTE_EN,
        withTeacher: true,
      },
      {
        key: "general-skills",
        icon: "🎮",
        titleFa: "بازی و تمرین مهارت‌ها",
        titleEn: "Skill games & targeted practice",
        doFa: "مهارت گفتاری، شنیداری، واژگان، گرامر و مکالمات روزمره (فرهنگ) رو با بازی‌های سرعتی و درس‌نامه‌های تعاملی قوی کن.",
        doEn: "Sharpen speaking, listening, vocabulary, grammar and everyday culture with fast skill games and interactive guides.",
        whereFa:
          "منو «مهارت‌ها» ← بالا: بازی‌های مهارتی (آرکید) ← پایین: بخش گفتاری، شنیداری، واژگان و فرهنگ.",
        whereEn:
          "Menu “Skills” → Top: Skill Arcade Games → Bottom: Speaking, Listening, Vocabulary & Culture hubs.",
        href: "/skills",
        ctaFa: "رفتن به مهارت‌ها و بازی‌ها",
        ctaEn: "Go to Skills & Games",
      },
      {
        key: "general-learn-books",
        icon: "📚",
        titleFa: "مسیر روزانه یادگیری و کتاب هم‌سطح",
        titleEn: "Daily lessons & your level book",
        doFa: "هر روز ۱۰ دقیقه درس‌های سطح‌بندی‌شده، ویدیوها و جعبه لایتنر رو جلو ببر و کنارش کتاب سطحت (مثل American English File) رو بخون.",
        doEn: "Spend 10 minutes a day on leveled lessons, videos and Leitner flashcards, paired with the coursebook for your level.",
        whereFa:
          "منو «یادگیری» (درخت دروس، ویدیوها و جعبه لایتنر) و منو «کتاب‌ها» ← کتاب هم‌سطح خودت.",
        whereEn:
          "Menu “Learn” (lesson tree, videos & Leitner box) and Menu “Books” → the book for your level.",
        href: "/learn",
        ctaFa: "رفتن به یادگیری",
        ctaEn: "Go to Learn",
      },
      {
        key: "general-ai",
        icon: "🤖",
        titleFa: "مکالمه آزاد با هوش مصنوعی",
        titleEn: "Real-life speaking with AI",
        doFa: "بین جلسه‌های کلاس، هر ساعتی خواستی تو موقعیت‌های واقعی (فرودگاه، کافه، مصاحبه و…) با هوش مصنوعی انگلیسی حرف بزن.",
        doEn: "Between classes, practise real-life conversations (airport, café, interview…) with AI any time.",
        whereFa: "بخش «مکالمه با AI» ← یک سناریو انتخاب کن و حرف زدن رو شروع کن.",
        whereEn: "“AI Roleplay” page → pick a scenario and start speaking.",
        href: "/roleplay",
        ctaFa: "شروع مکالمه با AI",
        ctaEn: "Start AI speaking",
      },
    ],
  },
  {
    id: "school",
    theme: "school",
    icon: "🎓",
    labelFa: "زبان دبیرستان",
    labelEn: "High School English",
    taglineFa: "دهم، یازدهم، دوازدهم و امتحان نهایی",
    taglineEn: "Grades 10–12 and the national final exam",
    summaryFa:
      "دانش‌آموزی و نمره ۲۰ امتحان مدرسه یا نهایی می‌خوای؟ این ۴ قدم رو به ترتیب برو:",
    summaryEn:
      "A high-school student aiming for a top school or final-exam score? Follow these 4 steps:",
    steps: [
      {
        key: "school-lessons",
        icon: "🏫",
        titleFa: "درس‌های کتابت رو بخون",
        titleEn: "Study your textbook lessons",
        doFa: "پایه‌ات (دهم، یازدهم یا دوازدهم) رو انتخاب کن و لغت، گرامر و ریدینگ هر درس Vision رو با توضیح فارسی یاد بگیر.",
        doEn: "Choose your grade (10, 11 or 12) and learn each Vision lesson’s vocabulary, grammar and reading with Persian help.",
        whereFa: "منو «زبان دبیرستان» ← پایه دهم، یازدهم یا دوازدهم ← درس مورد نظر.",
        whereEn: "Menu “High School English” → Grade 10, 11 or 12 → your lesson.",
        href: "/skills/school",
        ctaFa: "رفتن به زبان دبیرستان",
        ctaEn: "Go to High School English",
      },
      {
        key: "school-tamrin20",
        icon: "🏆",
        titleFa: "تست امتحانی بزن (تمرین تا ۲۰)",
        titleEn: "Practise exam questions (Tamrin 20)",
        doFa: "بعد از هر درس، سؤال‌های شبیه امتحان نهایی رو حل کن؛ همون لحظه جواب درست و توضیح تشریحی میاد.",
        doEn: "After each lesson, solve final-exam style questions; answers and explanations appear instantly.",
        whereFa: "منو «زبان دبیرستان» ← پایه دوازدهم ← «تمرین تا ۲۰».",
        whereEn: "Menu “High School English” → Grade 12 → “Tamrin 20”.",
        href: "/high-school/grade-12/tamrin20",
        ctaFa: "شروع تمرین تا ۲۰",
        ctaEn: "Start Tamrin 20",
      },
      {
        key: "school-skills",
        icon: "🎮",
        titleFa: "بستن نقاط ضعف با مهارت‌ها و بازی‌ها",
        titleEn: "Fix weak spots with Skills & Games",
        doFa: "توی گرامر، درک مطلب، لغت یا نوشتن نمره از دست می‌دی؟ درس‌نامه و تمرین همان مهارت رو بزن و با بازی‌هایش تثبیتش کن.",
        doEn: "Losing marks in grammar, reading, vocabulary or writing? Practise that skill and lock it in with skill games.",
        whereFa: "منو «مهارت‌ها» ← بالا: بازی‌های مهارتی ← پایین: گرامر، خواندن، نوشتن یا واژگان.",
        whereEn: "Menu “Skills” → Top: Skill Games → Bottom: Grammar, Reading, Writing or Vocabulary.",
        href: "/skills",
        ctaFa: "رفتن به مهارت‌ها و بازی‌ها",
        ctaEn: "Go to Skills & Games",
      },
      {
        key: "school-teacher",
        icon: "👩‍🏫",
        titleFa: "کلاس خصوصی جمع‌بندی با معلم",
        titleEn: "Private review class with a teacher",
        doFa: "نزدیک امتحان، با یک معلم جلسه خصوصی بگیر تا اشکال‌هات رفع بشه و کل کتاب رو جمع‌بندی کنی.",
        doEn: "Close to the exam, book a private session with a teacher to clear up problems and review the whole book.",
        whereFa: PRIVATE_CLASS_WHERE_FA,
        whereEn: PRIVATE_CLASS_WHERE_EN,
        href: "/teachers",
        ctaFa: "دیدن معلم‌ها",
        ctaEn: "See teachers",
        noteFa: GROUP_NOTE_FA,
        noteEn: GROUP_NOTE_EN,
        withTeacher: true,
      },
    ],
  },
  {
    id: "ielts",
    theme: "ielts",
    icon: "🎯",
    labelFa: "آمادگی آیلتس",
    labelEn: "IELTS Preparation",
    taglineFa: "برای مهاجرت، اپلای یا مدرک",
    taglineEn: "For migration, university or certification",
    summaryFa: "نمره مشخصی توی آیلتس لازم داری؟ این ۵ قدم رو به ترتیب برو:",
    summaryEn: "Need a specific IELTS band? Follow these 5 steps in order:",
    steps: [
      {
        key: "ielts-placement",
        icon: "📊",
        titleFa: "سطحت رو بسنج",
        titleEn: "Find your level",
        doFa: "آزمون تعیین سطح رایگان ۶ مهارت رو بده تا ببینی الان کجایی و کدوم مهارتت برای آیلتس عقب‌تره.",
        doEn: "Take the free 6-skill placement test to see your baseline and which skill is holding your band back.",
        whereFa: "دکمه «تعیین سطح رایگان» ← بعد از آزمون، کارنامه ۶ مهارتت رو ببین.",
        whereEn: "“Free placement test” button → view your 6-skill report when you finish.",
        href: "/placement",
        ctaFa: "شروع تعیین سطح",
        ctaEn: "Start placement",
      },
      {
        key: "ielts-teacher",
        icon: "👩‍🏫",
        titleFa: "کلاس خصوصی با معلم آیلتس",
        titleEn: "Private class with an IELTS teacher",
        doFa: "یه معلم متخصص آیلتس انتخاب کن و جلسه آزمایشی بگیر تا برای نمره هدفت برنامه بریزه و اسپیکینگ و رایتینگت رو بررسی کنه.",
        doEn: "Pick an IELTS specialist and book a trial session so they can plan for your target band and review your speaking & writing.",
        whereFa:
          "منو «مدرس‌ها» ← فیلتر آیلتس ← روی صفحه معلم «جلسه آزمایشی» و ساعت خالی رو بزن ← پرداخت.",
        whereEn:
          "Menu “Teachers” → IELTS filter → on their profile choose “Trial session” and a free slot → pay.",
        href: "/teachers?skill=ielts_prep",
        ctaFa: "دیدن معلم‌های آیلتس",
        ctaEn: "See IELTS teachers",
        noteFa: GROUP_NOTE_FA,
        noteEn: GROUP_NOTE_EN,
        withTeacher: true,
      },
      {
        key: "ielts-skills",
        icon: "🎮",
        titleFa: "تقویت پایه مهارت‌ها با بازی و تمرین",
        titleEn: "Build core skills with Games & Drills",
        doFa: "سرعت واژگان، مترادف‌ها، گرامر، شنیداری و خواندنت رو با بازی‌های سطح B2–C2 و درس‌نامه‌های مهارتی بالا ببر تا تو تست‌های آیلتس کم نیاری.",
        doEn: "Boost vocabulary speed, synonyms, grammar, listening and reading with B2–C2 skill games and dedicated skill hubs.",
        whereFa:
          "منو «مهارت‌ها» ← بالا: بازی‌های مهارتی (آرکید) ← پایین: مراکز شنیداری، خواندن، نوشتن، گفتاری، واژگان و گرامر.",
        whereEn:
          "Menu “Skills” → Top: Skill Arcade Games → Bottom: Listening, Reading, Writing, Speaking, Vocabulary & Grammar.",
        href: "/skills",
        ctaFa: "رفتن به مهارت‌ها و بازی‌ها",
        ctaEn: "Go to Skills & Games",
      },
      {
        key: "ielts-hub",
        icon: "🏛️",
        titleFa: "تمرین ۴ مهارت آیلتس و منابع کمبریج",
        titleEn: "Practise the 4 IELTS skills & Cambridge books",
        doFa: "تمرین‌های تک‌مهارتی، ترفندها و اشتباهات رایج و شبیه‌ساز رایتینگ و اسپیکینگ رو بزن و کنارش کتاب‌های Cambridge IELTS رو کار کن.",
        doEn: "Use single-skill practice, tips & common-mistake clinics, Writing & Speaking simulators, plus Cambridge IELTS books.",
        whereFa:
          "منو «IELTS» ← تمرین تک‌مهارتی، ترفندها، شبیه‌ساز رایتینگ و اسپیکینگ | و منو «کتاب‌ها» برای کتاب‌های کمبریج.",
        whereEn:
          "Menu “IELTS” → Single-skill practice, Clinics, Writing & Speaking simulators | and Menu “Books” for Cambridge.",
        href: "/ielts",
        ctaFa: "رفتن به بخش IELTS",
        ctaEn: "Go to IELTS",
      },
      {
        key: "ielts-mock",
        icon: "⏱️",
        titleFa: "آزمون کامل آزمایشی (Mock)",
        titleEn: "Take a full mock test",
        doFa: "قبل از آزمون اصلی، یک آزمون کامل چهارمهارتی با زمان واقعی بده و کارنامه‌اش رو با معلمت مرور کن.",
        doEn: "Before test day, sit a full timed 4-skill mock and review the report with your teacher.",
        whereFa: "منو «IELTS» ← «آزمون کامل آیلتس».",
        whereEn: "Menu “IELTS” → “Full IELTS Mock”.",
        href: "/ielts/mock",
        ctaFa: "شروع آزمون کامل آیلتس",
        ctaEn: "Start a mock test",
      },
    ],
  },
  {
    id: "self-study",
    theme: "skills",
    icon: "🚀",
    labelFa: "خودخوان",
    labelEn: "Self-Study",
    taglineFa: "بدون کلاس، با سرعت و زمان خودت",
    taglineEn: "No classes, at your own pace",
    summaryFa: "می‌خوای بدون کلاس و با برنامه خودت جلو بری؟ این ۵ قدم رو به ترتیب برو:",
    summaryEn: "Want to learn without classes, on your own schedule? Follow these 5 steps:",
    steps: [
      {
        key: "self-placement",
        icon: "🧠",
        titleFa: "سطحت رو بسنج",
        titleEn: "Find your level",
        doFa: "آزمون تعیین سطح رایگان ۶ مهارت رو بده تا بدونی از کجا شروع کنی و روی کدوم مهارت‌ها بیشتر وقت بذاری.",
        doEn: "Take the free 6-skill placement test so you know where to start and which skills need the most work.",
        whereFa: "دکمه «تعیین سطح رایگان» ← بعد از آزمون، کارنامه ۶ مهارتت رو ببین.",
        whereEn: "“Free placement test” button → view your 6-skill report when you finish.",
        href: "/placement",
        ctaFa: "شروع تعیین سطح",
        ctaEn: "Start placement",
      },
      {
        key: "self-skills",
        icon: "🎮",
        titleFa: "بازی و تمرین مهارت‌ها",
        titleEn: "Skill games & interactive hubs",
        doFa: "قلب مسیر خودخوان اینجاست! با بازی‌های مهارتی (A1 تا C2) پرانرژی تمرین کن و در درس‌نامه‌های شنیداری، گفتاری، خواندن، نوشتن، واژگان، گرامر و فرهنگ نقاط ضعفت رو ببند.",
        doEn: "The heart of self-study: train daily with A1–C2 skill games and close your gaps across all 7 skill hubs (Listening, Speaking, Reading, Writing, Vocabulary, Grammar & Culture).",
        whereFa:
          "منو «مهارت‌ها» ← بالا: بازی‌های مهارتی (آرکید) ← پایین: انتخاب هر کدوم از ۷ مهارت.",
        whereEn:
          "Menu “Skills” → Top: Skill Arcade Games → Bottom: pick any of the 7 skill hubs.",
        href: "/skills",
        ctaFa: "رفتن به مهارت‌ها و بازی‌ها",
        ctaEn: "Go to Skills & Games",
      },
      {
        key: "self-daily",
        icon: "🎬",
        titleFa: "هر روز ۱۰ دقیقه درس، ویدیو و لایتنر",
        titleEn: "10 minutes a day: lessons, videos & Leitner",
        doFa: "درس‌های سطح‌بندی‌شده، دوره‌های ویدیویی و مرور لغت (جعبه لایتنر) رو روزانه جلو ببر تا یادگیریت قطع نشه.",
        doEn: "Keep momentum every day with leveled lessons, video courses and Leitner vocabulary review.",
        whereFa:
          "منو «یادگیری» ← درخت دروس سطح خودت، «دوره‌های ویدیویی» و «جعبه لایتنر».",
        whereEn:
          "Menu “Learn” → your level lesson tree, “Video Courses” and “Leitner Box”.",
        href: "/learn",
        ctaFa: "رفتن به یادگیری",
        ctaEn: "Go to Learn",
      },
      {
        key: "self-ai",
        icon: "🤖",
        titleFa: "مکالمه و تمرین با هوش مصنوعی",
        titleEn: "Practise speaking with AI",
        doFa: "بدون نیاز به کلاس، هر زمان خواستی تو موقعیت‌های واقعی با هوش مصنوعی مکالمه کن و بازخورد فوری بگیر.",
        doEn: "No class needed — talk with AI in real-life scenarios any time and get instant feedback.",
        whereFa: "بخش «مکالمه با AI» ← یک سناریو انتخاب کن و حرف زدن رو شروع کن.",
        whereEn: "“AI Roleplay” page → pick a scenario and start speaking.",
        href: "/roleplay",
        ctaFa: "شروع مکالمه با AI",
        ctaEn: "Start AI speaking",
      },
      {
        key: "self-books",
        icon: "📚",
        titleFa: "مطالعه منظم با کتاب هم‌سطح",
        titleEn: "Follow a book at your level",
        doFa: "برای پیشروی اصولی‌تر، کتاب مناسب سطحت رو انتخاب کن و درس‌به‌درس کنار تمرین‌های روزانه بخون.",
        doEn: "For a steadier plan, work through the coursebook for your level lesson by lesson.",
        whereFa: "منو «کتاب‌ها» ← کتاب هم‌سطح خودت.",
        whereEn: "Menu “Books” → the book for your level.",
        href: "/books",
        ctaFa: "رفتن به کتاب‌ها",
        ctaEn: "Go to Books",
      },
    ],
  },
];

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const toFaDigits = (value: number) =>
  String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);

interface GoalJourneyNavigatorProps {
  locale: PublicLocale;
  selectedGoal: GoalKey;
  onSelectGoal: (goal: GoalKey) => void;
}

export function GoalJourneyNavigator({
  locale,
  selectedGoal,
  onSelectGoal,
}: GoalJourneyNavigatorProps) {
  const isFa = locale === "fa";
  const [hasSwitchedTab, setHasSwitchedTab] = useState(false);
  const activeTrack =
    GOAL_TRACKS.find((track) => track.id === selectedGoal) ?? GOAL_TRACKS[0];
  const arrow = isFa ? "←" : "→";

  const handleSelectGoal = (goal: GoalKey) => {
    if (goal !== activeTrack.id) {
      setHasSwitchedTab(true);
      onSelectGoal(goal);
    }
  };

  return (
    <div className={styles.navigatorInner}>
      <ScrollReveal
        className={styles.navigatorHeader}
        distance={20}
        mobileDistance={12}
        duration={480}
        mobileDuration={360}
      >
        <span className={styles.sectionLabel}>
          {isFa ? "از کجا شروع کنم؟" : "Where do I start?"}
        </span>
        <h2 id="goal-navigator-heading">
          {isFa
            ? "هدفت رو انتخاب کن تا قدم‌به‌قدم بگیم چیکار کنی"
            : "Pick your goal and we’ll show you what to do, step by step"}
        </h2>
        <p>
          {isFa
            ? "برای هر هدف، کارهایی که باید بکنی به ترتیب نوشته شده و کنار هر قدم گفتیم دقیقاً کدوم قسمت سایت بری."
            : "Each goal lists what to do in order, and every step tells you exactly where to go on the site."}
        </p>
      </ScrollReveal>

      <ScrollReveal
        className={styles.goalTabsRow}
        staggerChildren
        stagger={55}
        staggerCount={GOAL_TRACKS.length}
        distance={16}
        mobileDistance={12}
        duration={440}
        mobileDuration={360}
        role="tablist"
        aria-label={isFa ? "انتخاب هدف یادگیری" : "Select your learning goal"}
      >
        {GOAL_TRACKS.map((track, index) => {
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
              style={{ "--reveal-item-index": index } as CSSProperties}
              onClick={() => handleSelectGoal(track.id)}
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
      </ScrollReveal>

      <ScrollReveal
        id={`goal-panel-${activeTrack.id}`}
        role="tabpanel"
        aria-labelledby={`goal-tab-${activeTrack.id}`}
        className={styles.journeyPanel}
        distance={18}
        mobileDistance={12}
        duration={460}
        mobileDuration={360}
        threshold={0.08}
      >
        <p className={styles.routeSummary}>
          {isFa ? activeTrack.summaryFa : activeTrack.summaryEn}
        </p>

        <ol className={styles.routeSteps} key={activeTrack.id}>
          {activeTrack.steps.map((step, index) => {
            const note = isFa ? step.noteFa : step.noteEn;
            const cappedIndex = Math.min(index, 4);
            return (
              <ScrollReveal
                as="li"
                key={step.key}
                className={
                  hasSwitchedTab
                    ? `${styles.routeStep} ${styles.routeStepSwap}`
                    : styles.routeStep
                }
                data-teacher={step.withTeacher ? "true" : undefined}
                disabled={hasSwitchedTab}
                delay={cappedIndex * 65}
                mobileDelay={0}
                distance={20}
                mobileDistance={12}
                duration={480}
                mobileDuration={360}
                style={
                  hasSwitchedTab
                    ? ({ "--step-index": cappedIndex } as CSSProperties)
                    : undefined
                }
              >
                <span className={styles.routeStepNumber} aria-hidden="true">
                  {isFa ? toFaDigits(index + 1) : index + 1}
                </span>
                <div className={styles.routeStepBody}>
                  <div className={styles.routeStepHead}>
                    <span className={styles.routeStepIcon} aria-hidden="true">
                      {step.icon}
                    </span>
                    <h3>
                      <span className={styles.srOnly}>
                        {isFa
                          ? `قدم ${toFaDigits(index + 1)}: `
                          : `Step ${index + 1}: `}
                      </span>
                      {isFa ? step.titleFa : step.titleEn}
                    </h3>
                    {step.withTeacher && (
                      <span className={styles.routeTeacherTag}>
                        {isFa ? "کلاس با معلم" : "With a teacher"}
                      </span>
                    )}
                  </div>
                  <p className={styles.routeStepDo}>
                    {isFa ? step.doFa : step.doEn}
                  </p>
                  <p className={styles.routeStepWhere}>
                    <strong>{isFa ? "کجا بری: " : "Where: "}</strong>
                    {isFa ? step.whereFa : step.whereEn}
                  </p>
                  {note && <p className={styles.routeStepNote}>{note}</p>}
                </div>
                <Link
                  className={styles.routeStepButton}
                  href={localizedPath(locale, step.href)}
                >
                  <span>{isFa ? step.ctaFa : step.ctaEn}</span>
                  <span aria-hidden="true">{arrow}</span>
                </Link>
              </ScrollReveal>
            );
          })}
        </ol>
      </ScrollReveal>
    </div>
  );
}
