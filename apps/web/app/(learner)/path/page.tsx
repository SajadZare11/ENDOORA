"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useJourneyLocale } from "@/lib/journey-locale";
import { useLearnerHome } from "@/components/learner/LearnerShell";
import {
  type CurriculumRecommendation,
  type LearnerClassStatus,
  type ScheduleSlot,
  cancelClassEnrollmentRequest,
  parseCohortSchedule,
  submitClassEnrollmentRequest,
  updateLearnerGoal,
} from "../../../lib/curriculum-classes";
import { AdobeConnectLauncherModal } from "../../../components/classroom/AdobeConnectLauncherModal";
import { VisualSkillTree } from "../../../components/learner/path";
import styles from "./path.module.css";

interface FocusArea {
  skill: string;
  label_fa: string;
  label_en: string;
  score_percentage: number;
  priority: "high" | "medium" | "maintenance";
  recommendation_fa: string;
  recommendation_en: string;
  action_href: string;
}

interface SectionScore {
  section: string;
  label_fa: string;
  label_en: string;
  score_percentage: number;
  answered: number;
  total: number;
  objectives_covered: string[];
}

interface TimelineItem {
  id: string;
  title_fa: string;
  title_en: string;
  status: "complete" | "current" | "upcoming" | "planned" | "locked";
  description_fa: string;
  description_en: string;
  evidence?: string[];
  action_href?: string;
}

interface TelemetrySkillInfo {
  baseline_score?: number | null;
  fused_score?: number;
  trend?: "improving" | "stable" | "needs_attention" | string;
  confidence?: string;
  evidence_events?: number;
  active_weaknesses?: string[];
}

interface TelemetryProfile {
  mastery_model?: string;
  total_evidence_events?: number;
  skills?: Record<string, TelemetrySkillInfo>;
  srs?: {
    total?: number;
    mastered?: number;
    due_now?: number;
    leeches?: number;
  };
  active_mistakes?: Array<{
    tag?: string;
    title_fa?: string;
    title_en?: string;
    category?: string;
    severity?: string;
  }>;
  acoustic_l1_flags?: string[];
}

interface LearningPathData {
  placement_completed: boolean;
  estimated_cefr_level: string | null;
  overall_percentage: number | null;
  learning_goal?: string;
  preferred_daily_minutes?: number | null;
  generated_from: string[];
  next_best_step: string;
  next_best_step_fa: string;
  next_best_step_en: string;
  next_best_step_href: string;
  focus_areas: FocusArea[];
  section_scores: SectionScore[];
  timeline: TimelineItem[];
  curriculum_recommendation?: CurriculumRecommendation;
  class_status?: LearnerClassStatus;
  telemetry_profile?: TelemetryProfile;
  limitations_fa: string[];
  limitations_en: string[];
}

type ActiveTab = "curriculum" | "skills" | "enroll";

const FALLBACK_UNPLACED: LearningPathData = {
  placement_completed: false,
  estimated_cefr_level: null,
  overall_percentage: null,
  learning_goal: "general_english",
  generated_from: ["onboarding", "learner_twin"],
  next_best_step: "start_placement",
  next_best_step_fa: "شروع ارزیابی تعیین سطح ۶ مهارت",
  next_best_step_en: "Start 6-Skill Placement Assessment",
  next_best_step_href: "/placement",
  focus_areas: [],
  section_scores: [],
  timeline: [
    {
      id: "onboarding_profiling",
      title_fa: "گام ۱: مشخصات و هدف‌گذاری آموزشی",
      title_en: "Step 1: Onboarding & Goal Profiling",
      status: "complete",
      description_fa: "ثبت مشخصات و اهداف یادگیری اولیه.",
      description_en: "Profile registration and learning objectives.",
      action_href: "/dashboard",
    },
    {
      id: "placement",
      title_fa: "گام ۲: ارزیابی تعیین سطح ۶ مهارتی",
      title_en: "Step 2: 6-Skill Diagnostic Placement Test",
      status: "current",
      description_fa: "ارزیابی ۶ مهارت برای تعیین دقیق نقشه راه یادگیری.",
      description_en: "6-skill placement to establish your exact baseline.",
      action_href: "/placement",
    },
    {
      id: "baseline_diagnosis",
      title_fa: "گام ۳: گزارش تحلیل سطح و تشخیص CEFR",
      title_en: "Step 3: Placement Analysis & CEFR Diagnosis Report",
      status: "locked",
      description_fa: "کارنامه تحلیلی نقاط قوت و نیازمند رشد پس از ارسال آزمون فعال می‌شود.",
      description_en: "Diagnostic breakdown unlocks upon completing the placement test.",
      action_href: "/placement",
    },
    {
      id: "curriculum_roadmap",
      title_fa: "گام ۴: مسیر اختصاصی و نقشه کتب آموزشی",
      title_en: "Step 4: Personalized Path & Visual Curriculum Roadmap",
      status: "locked",
      description_fa: "انتخاب خودکار کتاب استاندارد و سرفصل آموزشی متناسب.",
      description_en: "Standard textbook matching and syllabus milestones.",
      action_href: "/path#curriculum",
    },
    {
      id: "class_enrollment",
      title_fa: "گام ۵: ثبت‌نام کلاس آنلاین با مدرس",
      title_en: "Step 5: Live Online Class Enrollment & Matching",
      status: "locked",
      description_fa: "تنظیم روزها و ساعات آزاد و انتخاب نوع کلاس (انفرادی یا گروهی تا ۴ نفر).",
      description_en: "Select availability and class size to match a verified teacher.",
      action_href: "/path#enroll",
    },
    {
      id: "adaptive_practice",
      title_fa: "گام ۶: مأموریت‌های روزانه (تکالیف مدرس + SRS)",
      title_en: "Step 6: Adaptive Daily Mission",
      status: "upcoming",
      description_fa: "برنامه تمرین روزانه شخصی‌سازی‌شده متناسب با سطح شما.",
      description_en: "Daily practice missions tailored to your pace and goals.",
      action_href: "/today",
    },
    {
      id: "ai_labs",
      title_fa: "گام ۷: آزمایشگاه‌های هوش مصنوعی و تمرین عمیق",
      title_en: "Step 7: AI Labs & Deep Practice",
      status: "planned",
      description_fa: "منتور نگارش، آزمایشگاه صوت و تلفظ، شبیه‌ساز مکالمه و تمرین اشتباهات پرتکرار.",
      description_en: "Writing Mentor, Voice/Pronunciation Lab, AI Roleplay, and Mistake Genome drills.",
      action_href: "/practice-ai",
    },
  ],
  limitations_fa: [
    "مسیر یادگیری اختصاصی نیازمند شواهد عملکرد شما در آزمون تعیین سطح است.",
    "بدون ارزیابی واقعی، هیچ سطح یا نمره اولیه‌ای حدس زده نمی‌شود.",
  ],
  limitations_en: [
    "A personalized path requires verified evidence from your placement test.",
    "No initial level or score is fabricated without real learning data.",
  ],
};

const GOAL_OPTIONS = [
  { key: "general_english", fa: "زبان عمومی", en: "General English" },
  { key: "conversation", fa: "مکالمه", en: "Conversation" },
  { key: "ielts", fa: "آیلتس (IELTS)", en: "IELTS" },
  { key: "academic", fa: "آکادمیک", en: "Academic" },
  { key: "work", fa: "کار و مهاجرت", en: "Work & Career" },
  { key: "travel", fa: "سفر", en: "Travel" },
  { key: "school", fa: "امتحانات مدرسه", en: "School" },
] as const;

const AVAILABLE_DAYS = [
  { key: "sat", fa: "شنبه", en: "Saturday" },
  { key: "sun", fa: "یکشنبه", en: "Sunday" },
  { key: "mon", fa: "دوشنبه", en: "Monday" },
  { key: "tue", fa: "سه‌شنبه", en: "Tuesday" },
  { key: "wed", fa: "چهارشنبه", en: "Wednesday" },
  { key: "thu", fa: "پنج‌شنبه", en: "Thursday" },
  { key: "fri", fa: "جمعه", en: "Friday" },
] as const;

const TIME_WINDOWS = [
  { key: "morning", fa: "صبح (۹ تا ۱۲)", en: "Morning (9–12)" },
  { key: "afternoon", fa: "عصر (۱۴ تا ۱۸)", en: "Afternoon (14–18)" },
  { key: "evening", fa: "شب (۱۸ تا ۲۲)", en: "Evening (18–22)" },
] as const;

const SCHEDULE_PRESETS: Array<{
  id: string;
  fa: string;
  en: string;
  slots: ScheduleSlot[];
}> = [
  {
    id: "even_evenings",
    fa: "شب‌های زوج (ش، د، چ)",
    en: "Sat / Mon / Wed Evenings",
    slots: [
      { day: "sat", time_window: "evening" },
      { day: "mon", time_window: "evening" },
      { day: "wed", time_window: "evening" },
    ],
  },
  {
    id: "odd_evenings",
    fa: "شب‌های فرد (ی، س، پ)",
    en: "Sun / Tue / Thu Evenings",
    slots: [
      { day: "sun", time_window: "evening" },
      { day: "tue", time_window: "evening" },
      { day: "thu", time_window: "evening" },
    ],
  },
  {
    id: "weekend",
    fa: "آخر هفته (پنج‌شنبه و جمعه)",
    en: "Weekend (Thu & Fri)",
    slots: [
      { day: "thu", time_window: "afternoon" },
      { day: "fri", time_window: "morning" },
      { day: "fri", time_window: "afternoon" },
    ],
  },
];

const texts = {
  fa: {
    pageTitle: "برنامه و کتاب پیشنهادی من",
    pageSubtitle: "نقشه راه شخصی‌شده بر اساس تعیین سطح، پیشرفت واقعی و هدف یادگیری شما",
    backToLearn: "بازگشت به درس‌ها",
    backToDashboard: "داشبورد یادگیرنده",
    tabCurriculum: "کتاب و سرفصل",
    tabSkills: "تحلیل ۶ مهارت",
    tabEnroll: "کلاس آنلاین",
    kicker: "نقشه رشد زبانی اختصاصی",
    unplacedKicker: "شروع هوشمندانه مسیر",
    unplacedTitle: "نقطه شروع واقعی خود را کشف کن",
    unplacedDesc:
      "با یک آزمون تشخیصی ۶ مهارتی (۱۰ تا ۱۵ دقیقه)، سطح دقیق CEFR، کتاب استاندارد مناسب، اولویت تمرین مهارت‌ها و کلاس آنلاین هم‌سطح برای تو فعال می‌شود.",
    startPlacementBtn: "شروع ارزیابی تعیین سطح ۶ مهارت",
    demoBtn: "مشاهده پیش‌نمایش دمو",
    goalLabel: "هدف یادگیری:",
    goalSaved: "هدف ذخیره شد و برنامه به‌روزرسانی گردید.",
    overallScoreLabel: "میانگین کل تعیین سطح",
    nextStepLabel: "اقدام بعدی پیشنهادی برای تو",
    nextStepReason: "بر پایه ضعیف‌ترین مهارت و داده‌های زنده تمرین",
    startNextStepBtn: "شروع اقدام پیشنهادی",
    viewReportBtn: "کارنامه کامل تعیین سطح",
    retakePlacementBtn: "ارزیابی مجدد تعیین سطح",
    twinBtn: "دوقلوی یادگیرنده (AI)",
    loading: "در حال بارگیری نقشه راه شخصی شما...",
    loadError: "مسیر یادگیری بارگیری نشد.",
    retry: "تلاش دوباره",
    unitProgressLabel: "پیشرفت سرفصل کتاب",
    unitsSectionTitle: "سرفصل واحدهای کتاب",
    unitsSectionDesc: "مسیر گام‌به‌گام کتاب پیشنهادی متناسب با سطح فعلی شما",
    resourcesTitle: "منابع متصل در ایندورا",
    resourcesDesc: "برای تسلط کامل روی این کتاب، مستقیم وارد بخش‌های تمرینی زیر شو:",
    openModule: "ورود به بخش",
    speakingGoalsTitle: "اهداف گفتاری و مکالمه",
    grammarTitle: "ساختارهای کلیدی گرامر",
    vocabularyTitle: "محورهای واژگان",
    futureMilestonesTitle: "مراحل پیش‌رو تا اتمام کتاب",
    focusTitle: "اولویت‌بندی ۶ مهارت اصلی",
    focusDesc: "ترکیب نمره تعیین سطح با عملکرد زنده در تمرین‌ها، لایتنر و تلفظ",
    baselineLabel: "تعیین سطح:",
    priorityHigh: "اولویت بالا",
    priorityMedium: "اولویت متوسط",
    priorityMaintenance: "تثبیت و حفظ",
    trendNeedsAttention: "نیازمند تمرکز",
    trendImproving: "رو به رشد",
    trendStable: "پایدار",
    startPractice: "شروع تمرین این مهارت",
    timelineTitle: "مراحل ۷ گانه مسیر یادگیری",
    timelineDesc: "تصویر کامل مسیر از تعیین سطح تا کلاس آنلاین و آزمایشگاه‌های هوش مصنوعی",
    statusComplete: "تکمیل‌شده",
    statusCurrent: "در حال انجام",
    statusUpcoming: "گام بعدی",
    statusPlanned: "برنامه‌ریزی‌شده",
    statusLocked: "قفل تا تعیین سطح",
    evidenceTitle: "اصول شفافیت و ارزیابی صادقانه",
    enrollTitle: "ثبت‌نام کلاس آنلاین با مدرس تأییدشده",
    enrollEditTitle: "ویرایش درخواست کلاس آنلاین",
    enrollDesc:
      "قالب کلاس و زمان‌های آزاد هفتگی خود را انتخاب کن تا یکی از مدرسان تأییدشده کلاس تو را دقیقاً بر اساس همین کتاب برگزار کند.",
    formatLabel: "قالب کلاسی مورد نظر:",
    formatGroupTitle: "کلاس گروهی (حداکثر ۴ نفر)",
    formatGroupSub: "تمرین مکالمه تعاملی با حداکثر ۳ همکلاسی هم‌سطح",
    formatSoloTitle: "کلاس خصوصی (۱ به ۱)",
    formatSoloSub: "تمرکز ۱۰۰٪ مدرس روی سرعت و هدف شخصی تو",
    daysTitle: "روزها و بازه‌های آزاد هفتگی:",
    presetsLabel: "انتخاب سریع:",
    notesLabel: "یادداشت یا هدف ویژه برای مدرس (اختیاری):",
    notesPlaceholder: "مثلاً: تمرکز بیشتر روی مکالمه روزمره یا آمادگی آیلتس...",
    submitEnrollBtn: "ثبت درخواست کلاس آنلاین",
    saveEditEnrollBtn: "ذخیره تغییرات درخواست",
    cancelEditBtn: "انصراف",
    submitting: "در حال ارسال...",
    activeCohortTitle: "کلاس آنلاین فعال شما",
    teacherLabel: "مدرس:",
    scheduleLabel: "زمان‌بندی:",
    capacityLabel: "ظرفیت کلاس:",
    nextSessionLabel: "جلسه بعدی:",
    meetingLinkBtn: "ورود به کلاس آنلاین",
    allClassesBtn: "مدیریت کلاس‌ها و تکالیف",
    latestSessionNotes: "گزارش آخرین جلسه مدرس",
    unitsCoveredLabel: "بخش‌های تدریس‌شده:",
    grammarCoveredLabel: "گرامر جلسه:",
    teacherNotesLabel: "یادداشت مدرس:",
    homeworkLabel: "تکلیف جلسه:",
    pendingRequestTitle: "درخواست کلاس شما در صف مدرسان است",
    pendingRequestBadge: "به‌محض پذیرش توسط یکی از مدرسان تأییدشده، زمان‌بندی نهایی و لینک کلاس اینجا فعال می‌شود.",
    editRequestBtn: "ویرایش زمان‌ها و جزئیات",
    cancelRequestBtn: "لغو درخواست",
    confirmCancelText: "از لغو درخواست کلاس مطمئن هستی؟",
    confirmCancelYes: "بله، لغو کن",
    confirmCancelNo: "خیر",
    cancelling: "در حال لغو...",
    unplacedBookPreviewTitle: "پیش‌نمایش کتاب پیشنهادی بر اساس هدف تو",
    unplacedBookPreviewDesc: "پس از انجام تعیین سطح ۶ مهارتی، سطح دقیق کتاب متناسب با عملکرد واقعی تو تنظیم می‌شود.",
    unitDone: "گذرانده‌شده",
    unitCurrent: "واحد فعلی",
    unitUpcoming: "پیش‌رو",
    milestoneDone: "تکمیل‌شده",
    milestoneActive: "در حال انجام",
    milestonePlanned: "پیش‌رو",
    badgeActiveClass: "فعال",
    badgePendingClass: "در انتظار",
  },
  en: {
    pageTitle: "My Study Plan & Curriculum",
    pageSubtitle: "Your personalized learning roadmap powered by placement evidence, live mastery telemetry, and your goal",
    backToLearn: "Back to Lessons",
    backToDashboard: "Learner Dashboard",
    tabCurriculum: "Textbook & Syllabus",
    tabSkills: "6-Skill Analysis",
    tabEnroll: "Live Class",
    kicker: "Language Growth Roadmap",
    unplacedKicker: "Smart Start",
    unplacedTitle: "Discover Your Exact Starting Point",
    unplacedDesc:
      "Take our 6-skill diagnostic placement test (10–15 min) to unlock your verified CEFR estimate, standard textbook track, skill priorities, and live teacher matching.",
    startPlacementBtn: "Start 6-Skill Placement Test",
    demoBtn: "Try Demo Preview",
    goalLabel: "Learning goal:",
    goalSaved: "Goal saved and study plan refreshed.",
    overallScoreLabel: "Placement average",
    nextStepLabel: "Recommended Next Action",
    nextStepReason: "Based on your highest-priority skill and live practice signals",
    startNextStepBtn: "Start Recommended Action",
    viewReportBtn: "Full Placement Report",
    retakePlacementBtn: "Retake Placement Test",
    twinBtn: "Learner Twin (AI)",
    loading: "Loading your personal learning path...",
    loadError: "Your learning path could not be loaded.",
    retry: "Try again",
    unitProgressLabel: "Textbook syllabus progress",
    unitsSectionTitle: "Unit-by-Unit Syllabus",
    unitsSectionDesc: "Step-by-step progression matched to your assigned textbook",
    resourcesTitle: "Connected Endoora Modules",
    resourcesDesc: "Reinforce every unit of this book directly inside Endoora:",
    openModule: "Open module",
    speakingGoalsTitle: "Speaking Outcomes",
    grammarTitle: "Key Grammar Milestones",
    vocabularyTitle: "Vocabulary Themes",
    futureMilestonesTitle: "Roadmap Phases to Completion",
    focusTitle: "6-Skill Growth Priorities",
    focusDesc: "Fusing placement baseline scores with live SRS, writing, and pronunciation telemetry",
    baselineLabel: "Placement:",
    priorityHigh: "High Priority",
    priorityMedium: "Medium Priority",
    priorityMaintenance: "Maintenance",
    trendNeedsAttention: "Needs focus",
    trendImproving: "Improving",
    trendStable: "Stable",
    startPractice: "Practice this skill",
    timelineTitle: "The 7 Steps of Your Learning Journey",
    timelineDesc: "From placement and curriculum matching to live classes and AI labs",
    statusComplete: "Complete",
    statusCurrent: "Current",
    statusUpcoming: "Up Next",
    statusPlanned: "Planned",
    statusLocked: "Locked until placement",
    evidenceTitle: "Transparency & Honest Assessment",
    enrollTitle: "Enroll in a Live Online Class",
    enrollEditTitle: "Edit Class Enrollment Request",
    enrollDesc:
      "Pick your preferred format and weekly availability so a verified teacher can run your live class following this exact textbook.",
    formatLabel: "Preferred class format:",
    formatGroupTitle: "Small Group (up to 4 students)",
    formatGroupSub: "Interactive speaking practice with up to 3 level-matched classmates",
    formatSoloTitle: "Private Solo (1-on-1)",
    formatSoloSub: "100% personalized pacing and teacher focus",
    daysTitle: "Weekly available days & time windows:",
    presetsLabel: "Quick presets:",
    notesLabel: "Notes or goals for your teacher (optional):",
    notesPlaceholder: "e.g., Focus on speaking fluency or IELTS preparation...",
    submitEnrollBtn: "Submit Class Request",
    saveEditEnrollBtn: "Save Request Changes",
    cancelEditBtn: "Cancel",
    submitting: "Submitting...",
    activeCohortTitle: "Your Active Live Online Class",
    teacherLabel: "Teacher:",
    scheduleLabel: "Schedule:",
    capacityLabel: "Class size:",
    nextSessionLabel: "Next session:",
    meetingLinkBtn: "Enter Live Classroom",
    allClassesBtn: "Classes & Assignments",
    latestSessionNotes: "Latest Teacher Session Recap",
    unitsCoveredLabel: "Units covered:",
    grammarCoveredLabel: "Grammar focus:",
    teacherNotesLabel: "Teacher notes:",
    homeworkLabel: "Assigned homework:",
    pendingRequestTitle: "Your Class Request Is in the Teacher Pool",
    pendingRequestBadge: "A verified teacher will claim your cohort shortly and publish your class schedule here.",
    editRequestBtn: "Edit Schedule & Details",
    cancelRequestBtn: "Cancel Request",
    confirmCancelText: "Are you sure you want to cancel your pending class request?",
    confirmCancelYes: "Yes, cancel",
    confirmCancelNo: "Keep it",
    cancelling: "Cancelling...",
    unplacedBookPreviewTitle: "Preview Textbook Matched to Your Goal",
    unplacedBookPreviewDesc: "Once you complete the 6-skill placement test, we will calibrate the exact book level to your verified proficiency.",
    unitDone: "Done",
    unitCurrent: "Current Unit",
    unitUpcoming: "Upcoming",
    milestoneDone: "Completed",
    milestoneActive: "In Progress",
    milestonePlanned: "Planned",
    badgeActiveClass: "Active",
    badgePendingClass: "Pending",
  },
} as const;

function toLocaleNumber(value: number | string, locale: "fa" | "en"): string {
  const str = String(value);
  if (locale !== "fa") return str;
  return str.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatSlotLabel(slot: ScheduleSlot, locale: "fa" | "en"): string {
  const dayObj = AVAILABLE_DAYS.find((d) => d.key === slot.day);
  const twObj = TIME_WINDOWS.find((tw) => tw.key === slot.time_window);
  const dayLabel = dayObj ? (locale === "fa" ? dayObj.fa : dayObj.en) : slot.day;
  const twLabel = twObj ? (locale === "fa" ? twObj.fa : twObj.en) : slot.time_window;
  return `${dayLabel} · ${twLabel}`;
}

function getInitialTabFromHash(): ActiveTab {
  if (typeof window === "undefined") return "curriculum";
  const hash = window.location.hash.replace("#", "").toLowerCase();
  if (hash === "enroll") return "enroll";
  if (hash === "skills" || hash === "journey") return "skills";
  return "curriculum";
}

function formatNextSessionDate(iso: string | null, locale: "fa" | "en"): string | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  } catch {
    return dt.toLocaleString();
  }
}

export default function LearningPathPage() {
  const { locale, data } = useLearnerHome();
  return <CurriculumPage persian={locale === "fa"} canEditGoal={data.viewer_role === "learner"} />;
}

function CurriculumPage({ persian, canEditGoal }: { persian: boolean; canEditGoal: boolean }) {
  const { locale: journeyLocale } = useJourneyLocale();
  const locale: "fa" | "en" = persian ? "fa" : journeyLocale;
  const isFa = locale === "fa";
  const t = texts[locale];

  const [viewMode, setViewMode] = useState<"curriculum" | "tree">("curriculum");
  const [activeTab, setActiveTab] = useState<ActiveTab>("curriculum");
  const [pathData, setPathData] = useState<LearningPathData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Goal update state
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalFeedback, setGoalFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Step 5 Class Enrollment Form State
  const [isEditingRequest, setIsEditingRequest] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [preferredFormat, setPreferredFormat] = useState<"solo" | "group">("group");
  const [selectedSlots, setSelectedSlots] = useState<ScheduleSlot[]>([
    { day: "sat", time_window: "evening" },
    { day: "mon", time_window: "evening" },
  ]);
  const [enrollNotes, setEnrollNotes] = useState("");
  const [isSubmittingEnroll, setIsSubmittingEnroll] = useState(false);
  const [enrollSuccessMsg, setEnrollSuccessMsg] = useState<string | null>(null);
  const [enrollErrorMsg, setEnrollErrorMsg] = useState<string | null>(null);
  const [showCohortLauncher, setShowCohortLauncher] = useState(false);

  const fetchPathData = useCallback(async () => {
    try {
      const res = await fetch("/api/learner-twin/path/", {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const fetched = (await res.json()) as LearningPathData;
        setPathData(fetched);
        setLoadError(false);
      } else if (res.status === 401 || res.status === 403) {
        setPathData(FALLBACK_UNPLACED);
        setLoadError(false);
      } else {
        setLoadError(true);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadInitialPath() {
      try {
        const res = await fetch("/api/learner-twin/path/", {
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        if (cancelled) return;
        if (res.ok) {
          const fetched = (await res.json()) as LearningPathData;
          setPathData(fetched);
          setLoadError(false);
        } else if (res.status === 401 || res.status === 403) {
          setPathData(FALLBACK_UNPLACED);
          setLoadError(false);
        } else {
          setLoadError(true);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadInitialPath();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const next = getInitialTabFromHash();
      setActiveTab((prev) => (prev === next ? prev : next));
    };
    const timer = window.setTimeout(syncFromHash, 0);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  const data = pathData || FALLBACK_UNPLACED;
  const isPlaced = data.placement_completed && data.overall_percentage !== null;
  const curriculum = data.curriculum_recommendation;
  const classStatus = data.class_status;
  const telemetry = data.telemetry_profile;
  const activeGoal = data.learning_goal || curriculum?.learning_goal || "general_english";

  const sectionScoreByKey = useMemo(() => {
    const map: Record<string, SectionScore> = {};
    for (const s of data.section_scores || []) {
      map[s.section] = s;
    }
    return map;
  }, [data.section_scores]);

  const parsedCohortSchedule = useMemo(
    () =>
      parseCohortSchedule(
        classStatus?.cohort?.schedule_summary,
        classStatus?.cohort?.next_session_at,
      ),
    [classStatus?.cohort?.schedule_summary, classStatus?.cohort?.next_session_at],
  );

  const switchTab = (next: ActiveTab) => {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${next}`);
    }
  };

  const handleGoalChange = async (nextGoal: string) => {
    if (savingGoal || nextGoal === activeGoal) return;
    setSavingGoal(true);
    setGoalFeedback(null);
    const result = await updateLearnerGoal(nextGoal);
    if (result.success) {
      await fetchPathData();
      setGoalFeedback({ type: "ok", text: t.goalSaved });
    } else {
      setGoalFeedback({
        type: "err",
        text: result.error || (isFa ? "تغییر هدف ذخیره نشد." : "Could not update learning goal."),
      });
    }
    setSavingGoal(false);
  };

  const toggleSlot = (day: string, time_window: string) => {
    const exists = selectedSlots.some((s) => s.day === day && s.time_window === time_window);
    if (exists) {
      setSelectedSlots(selectedSlots.filter((s) => !(s.day === day && s.time_window === time_window)));
    } else {
      setSelectedSlots([...selectedSlots, { day, time_window }]);
    }
  };

  const startEditingPendingRequest = () => {
    const req = classStatus?.request;
    if (req) {
      setPreferredFormat(req.preferred_format === "solo" ? "solo" : "group");
      setSelectedSlots(
        req.available_slots && req.available_slots.length > 0
          ? req.available_slots
          : [
              { day: "sat", time_window: "evening" },
              { day: "mon", time_window: "evening" },
            ],
      );
      setEnrollNotes(req.notes || "");
    }
    setEnrollErrorMsg(null);
    setEnrollSuccessMsg(null);
    setConfirmCancel(false);
    setIsEditingRequest(true);
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSlots.length === 0) {
      setEnrollErrorMsg(
        isFa ? "لطفاً حداقل یک روز و بازه زمانی را انتخاب کنید." : "Please select at least one day and time slot.",
      );
      return;
    }
    setIsSubmittingEnroll(true);
    setEnrollErrorMsg(null);
    setEnrollSuccessMsg(null);

    const result = await submitClassEnrollmentRequest({
      preferred_format: preferredFormat,
      max_classmates: preferredFormat === "group" ? 3 : 1,
      available_slots: selectedSlots,
      notes: enrollNotes.trim(),
    });

    setIsSubmittingEnroll(false);
    if (result.success) {
      setEnrollSuccessMsg(
        isFa
          ? result.message_fa || "درخواست شما با موفقیت ثبت شد."
          : "Your class enrollment request was saved.",
      );
      setIsEditingRequest(false);
      await fetchPathData();
    } else {
      setEnrollErrorMsg(result.error || (isFa ? "خطا در ثبت درخواست" : "Failed to submit request"));
    }
  };

  const handleCancelRequest = async () => {
    setIsCancelling(true);
    setEnrollErrorMsg(null);
    setEnrollSuccessMsg(null);
    const result = await cancelClassEnrollmentRequest();
    setIsCancelling(false);
    setConfirmCancel(false);
    if (result.success) {
      setEnrollSuccessMsg(
        isFa
          ? result.message_fa || "درخواست کلاس آنلاین شما لغو شد."
          : result.message_en || "Your class request has been cancelled.",
      );
      setIsEditingRequest(false);
      await fetchPathData();
    } else {
      setEnrollErrorMsg(result.error || (isFa ? "خطا در لغو درخواست" : "Could not cancel request"));
    }
  };

  const unitPercent = curriculum
    ? Math.min(100, Math.round((curriculum.current_unit / Math.max(1, curriculum.total_units)) * 100))
    : 0;

  const srsDue = telemetry?.srs?.due_now ?? 0;
  const activeMistakeCount = telemetry?.active_mistakes?.length ?? 0;
  const l1FlagCount = telemetry?.acoustic_l1_flags?.length ?? 0;
  const hasTelemetrySignals = srsDue > 0 || activeMistakeCount > 0 || l1FlagCount > 0;

  const renderTimeline = (items: TimelineItem[]) => (
    <div className={styles.timelineList}>
      {items.map((item, idx) => {
        const isComplete = item.status === "complete";
        const isCurrent = item.status === "current";
        const isUpcoming = item.status === "upcoming";
        const isLocked = item.status === "locked";

        const stepNumClass = isComplete
          ? styles.timelineStepNumberComplete
          : isCurrent
          ? styles.timelineStepNumberCurrent
          : isLocked
          ? styles.timelineStepNumberLocked
          : styles.timelineStepNumber;

        const statusClass = isComplete
          ? styles.statusPillComplete
          : isCurrent
          ? styles.statusPillCurrent
          : isUpcoming
          ? styles.statusPillUpcoming
          : isLocked
          ? styles.statusPillLocked
          : styles.statusPillPlanned;

        const statusLabel = isComplete
          ? t.statusComplete
          : isCurrent
          ? t.statusCurrent
          : isUpcoming
          ? t.statusUpcoming
          : isLocked
          ? t.statusLocked
          : t.statusPlanned;

        const href = item.action_href || "";
        const isInternalHashTab = href === "/path#enroll" || href === "/path#curriculum" || href === "/path";

        return (
          <div
            key={item.id}
            className={`${styles.timelineItem} ${isCurrent ? styles.timelineItemCurrent : ""} ${
              isComplete ? styles.timelineItemComplete : ""
            } ${isLocked ? styles.timelineItemLocked : ""}`}
          >
            <div className={`${styles.timelineStepNumber} ${stepNumClass}`} aria-hidden="true">
              {isComplete ? "✓" : isLocked ? "🔒" : toLocaleNumber(idx + 1, locale)}
            </div>
            <div className={styles.timelineContent}>
              <div className={styles.timelineContentHeader}>
                <h3 className={styles.timelineTitle}>{isFa ? item.title_fa : item.title_en}</h3>
                <span className={`${styles.statusPill} ${statusClass}`}>{statusLabel}</span>
              </div>
              <p className={styles.timelineDesc}>{isFa ? item.description_fa : item.description_en}</p>

              {!isLocked && href ? (
                isInternalHashTab && isPlaced ? (
                  <button
                    type="button"
                    className={styles.actionLinkSmall}
                    style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
                    onClick={() => switchTab(href.includes("#enroll") ? "enroll" : "curriculum")}
                  >
                    {t.openModule} {isFa ? "←" : "→"}
                  </button>
                ) : (
                  <Link href={href} className={styles.actionLinkSmall}>
                    {t.openModule} {isFa ? "←" : "→"}
                  </Link>
                )
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderGoalBar = () => {
    if (!canEditGoal) return null;
    return (
      <div className={styles.goalBar} role="group" aria-label={t.goalLabel}>
        <span className={styles.goalLabel}>{t.goalLabel}</span>
        {GOAL_OPTIONS.map((g) => {
          const isActive = activeGoal === g.key;
          return (
            <button
              key={g.key}
              type="button"
              disabled={savingGoal}
              aria-pressed={isActive}
              className={`${styles.goalChip} ${isActive ? styles.goalChipActive : ""}`}
              onClick={() => void handleGoalChange(g.key)}
            >
              {isFa ? g.fa : g.en}
            </button>
          );
        })}
        {goalFeedback ? (
          <span className={goalFeedback.type === "ok" ? styles.goalFeedback : styles.goalFeedbackError}>
            {goalFeedback.text}
          </span>
        ) : null}
      </div>
    );
  };

  const nextSessionFormatted = formatNextSessionDate(classStatus?.cohort?.next_session_at ?? null, locale);

  return (
    <div dir={isFa ? "rtl" : "ltr"} className={styles.page}>
      {/* Compact Top Header */}
      <header className={styles.topHeader}>
        <div className={styles.topTitleGroup}>
          <h1 className={styles.pageTitle}>{t.pageTitle}</h1>
          <p className={styles.pageSubtitle}>{t.pageSubtitle}</p>
        </div>

        <div className={styles.topActions}>
          {!persian ? (
            <div className={styles.viewSwitch} role="group" aria-label="View mode">
              <button
                type="button"
                className={`${styles.viewSwitchBtn} ${viewMode === "curriculum" ? styles.viewSwitchBtnActive : ""}`}
                aria-pressed={viewMode === "curriculum"}
                onClick={() => setViewMode("curriculum")}
              >
                {t.tabCurriculum}
              </button>
              <button
                type="button"
                className={`${styles.viewSwitchBtn} ${viewMode === "tree" ? styles.viewSwitchBtnActive : ""}`}
                aria-pressed={viewMode === "tree"}
                onClick={() => setViewMode("tree")}
              >
                Interactive Skill Tree
              </button>
            </div>
          ) : null}

          <Link href={persian ? "/learn" : "/dashboard"} className={styles.backPill}>
            {persian ? `${t.backToLearn} ←` : `← ${t.backToDashboard}`}
          </Link>
        </div>
      </header>

      {loadError ? (
        <div className={styles.card} role="alert">
          <p style={{ margin: "0 0 0.9rem" }}>{t.loadError}</p>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setLoadError(false);
              setLoading(true);
              void fetchPathData();
            }}
          >
            {t.retry}
          </button>
        </div>
      ) : !persian && viewMode === "tree" ? (
        <VisualSkillTree />
      ) : loading ? (
        <div className={styles.loadingBox} aria-busy="true">
          <span className={styles.spinner} aria-hidden="true" />
          <p style={{ margin: 0 }}>{t.loading}</p>
        </div>
      ) : !isPlaced ? (
        /* ==================== UNPLACED EXPERIENCE ==================== */
        <>
          <section className={styles.heroCard} aria-label={t.unplacedTitle}>
            <div className={styles.unplacedHero}>
              <div className={styles.unplacedHeaderRow}>
                <div className={styles.unplacedCopy}>
                  <span className={styles.kicker}>{t.unplacedKicker}</span>
                  <h2>{t.unplacedTitle}</h2>
                  <p>{t.unplacedDesc}</p>
                </div>
                <div className={styles.nextStepActions}>
                  <Link href="/placement" className={styles.primaryButton}>
                    {t.startPlacementBtn} {isFa ? "←" : "→"}
                  </Link>
                  <Link href="/placement/demo" className={styles.secondaryButton}>
                    {t.demoBtn}
                  </Link>
                </div>
              </div>

              <div className={styles.unplacedHighlights}>
                <div className={styles.highlightTile}>
                  <strong>{isFa ? "۶ مهارت واقعی" : "6 Core Skills"}</strong>
                  <span>{isFa ? "گرامر، واژگان، درک مطلب، شنیداری، گفتاری و نگارش" : "Grammar, Vocab, Reading, Listening, Speaking & Writing"}</span>
                </div>
                <div className={styles.highlightTile}>
                  <strong>{isFa ? "کتاب و سرفصل استاندارد" : "Standard Textbook Match"}</strong>
                  <span>{isFa ? "تطبیق خودکار با AEF، آیلتس یا مسیر کودک و نوجوان" : "Matched automatically to AEF, IELTS, or Young Learners"}</span>
                </div>
                <div className={styles.highlightTile}>
                  <strong>{isFa ? "خودآموز یا با مدرس" : "Self-Study or Live Teacher"}</strong>
                  <span>{isFa ? "اتصال مستقیم به درس‌های تعاملی یا کلاس خصوصی/گروهی" : "Connects straight to interactive lessons or live classes"}</span>
                </div>
              </div>

              {renderGoalBar()}
            </div>
          </section>

          {/* Preview matched textbook based on chosen goal even before placement */}
          {curriculum ? (
            <section className={styles.bookCard} aria-labelledby="unplaced-book-preview">
              <div className={styles.sectionHead} style={{ marginBottom: 0 }}>
                <div>
                  <h2 id="unplaced-book-preview">{t.unplacedBookPreviewTitle}</h2>
                  <p>{t.unplacedBookPreviewDesc}</p>
                </div>
              </div>

              <div className={styles.bookHeader}>
                <div>
                  <div className={styles.bookBadgeRow}>
                    <span className={styles.bookBadge}>
                      {isFa ? curriculum.track_display_fa : curriculum.track.replace(/_/g, " ").toUpperCase()}
                    </span>
                    <span className={styles.bookBadge}>{curriculum.target_cefr}</span>
                  </div>
                  <h3 className={styles.bookTitle}>{curriculum.book_title}</h3>
                  <p className={styles.bookPublisher}>
                    {curriculum.publisher}
                    {curriculum.edition ? ` — ${curriculum.edition}` : ""}
                  </p>
                </div>
                <div className={styles.pacePills}>
                  <span className={styles.pacePill}>
                    {toLocaleNumber(curriculum.total_units, locale)} {isFa ? "واحد" : "Units"}
                  </span>
                  {curriculum.estimated_weeks ? (
                    <span className={styles.pacePill}>
                      ~{toLocaleNumber(curriculum.estimated_weeks, locale)} {isFa ? "هفته" : "Weeks"}
                    </span>
                  ) : null}
                </div>
              </div>

              {(isFa ? curriculum.description_fa : curriculum.description_en) ? (
                <p className={styles.bookDesc}>{isFa ? curriculum.description_fa : curriculum.description_en}</p>
              ) : null}

              {curriculum.sample_units && curriculum.sample_units.length > 0 ? (
                <div className={styles.unitGrid}>
                  {curriculum.sample_units.slice(0, 4).map((u) => (
                    <div key={u.unit} className={styles.unitCard}>
                      <div className={styles.unitTopRow}>
                        <span className={styles.unitNumber}>
                          {isFa ? `واحد ${toLocaleNumber(u.unit, locale)}` : `Unit ${u.unit}`}
                        </span>
                      </div>
                      <h4 className={styles.unitTitle}>{u.title}</h4>
                      <p className={styles.unitDetail}>
                        <strong>{isFa ? "گرامر:" : "Grammar:"}</strong> {u.grammar}
                      </p>
                      <p className={styles.unitDetail}>
                        <strong>{isFa ? "مکالمه:" : "Speaking:"}</strong> {u.speaking}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {/* 7-Step Journey Preview */}
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <div>
                <h2>{t.timelineTitle}</h2>
                <p>{t.timelineDesc}</p>
              </div>
            </div>
            {renderTimeline(data.timeline)}
          </section>

          <section className={styles.noticeBox}>
            <h4>{t.evidenceTitle}</h4>
            {data.limitations_fa.map((lim, i) => (
              <p key={i}>{isFa ? lim : data.limitations_en[i] || lim}</p>
            ))}
          </section>
        </>
      ) : (
        /* ==================== PLACED PERSONALIZED EXPERIENCE ==================== */
        <>
          {/* Unified Executive Summary Hero */}
          <section className={styles.heroCard} aria-label={t.kicker}>
            <div className={styles.heroPlacedGrid}>
              <div className={styles.heroDiagnostic}>
                <span className={styles.kicker}>{t.kicker}</span>
                <div className={styles.cefrHeaderRow}>
                  <span className={styles.cefrBadge}>{data.estimated_cefr_level || "B1"}</span>
                  <div className={styles.cefrMeta}>
                    <span className={styles.scoreLine}>
                      {t.overallScoreLabel}: {toLocaleNumber(Math.round(data.overall_percentage ?? 0), locale)}%
                    </span>
                    {curriculum ? (
                      <span className={styles.bookInlineMeta}>
                        {curriculum.book_title} ·{" "}
                        {isFa
                          ? `واحد ${toLocaleNumber(curriculum.current_unit, locale)} از ${toLocaleNumber(curriculum.total_units, locale)}`
                          : `Unit ${curriculum.current_unit} of ${curriculum.total_units}`}
                        {curriculum.estimated_weeks
                          ? isFa
                            ? ` (~${toLocaleNumber(curriculum.estimated_weeks, locale)} هفته)`
                            : ` (~${curriculum.estimated_weeks} wks)`
                          : ""}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className={styles.nextStepBox}>
                <div>
                  <span className={styles.nextStepLabel}>{t.nextStepLabel}</span>
                  <h2 className={styles.nextStepTitle}>
                    {isFa ? data.next_best_step_fa : data.next_best_step_en}
                  </h2>
                  <p className={styles.nextStepHint}>{t.nextStepReason}</p>
                </div>
                <div className={styles.nextStepActions}>
                  <Link href={data.next_best_step_href || "/today"} className={styles.primaryButton}>
                    {t.startNextStepBtn} {isFa ? "←" : "→"}
                  </Link>
                  <Link href="/placement/report" className={styles.secondaryButton}>
                    {t.viewReportBtn}
                  </Link>
                </div>
              </div>
            </div>

            {renderGoalBar()}
          </section>

          {/* Live Telemetry Signals Strip (BKT / SRS / Mistake Genome / Acoustic) */}
          {hasTelemetrySignals ? (
            <div className={styles.telemetryStrip} aria-label={isFa ? "سیگنال‌های زنده یادگیری" : "Live learning signals"}>
              {srsDue > 0 ? (
                <Link href="/review" className={`${styles.telemetryChip} ${styles.telemetryChipInfo}`}>
                  <span>🗂️</span>
                  <span>
                    {isFa
                      ? `${toLocaleNumber(srsDue, locale)} واژه موعدرسیده برای مرور لایتنر`
                      : `${srsDue} due SRS flashcards ready`}
                  </span>
                </Link>
              ) : null}

              {activeMistakeCount > 0 ? (
                <Link href="/mistakes" className={`${styles.telemetryChip} ${styles.telemetryChipWarn}`}>
                  <span>🧬</span>
                  <span>
                    {isFa
                      ? `${toLocaleNumber(activeMistakeCount, locale)} الگوی خطای فعال در ژنوم اشتباهات`
                      : `${activeMistakeCount} active Mistake Genome patterns`}
                  </span>
                </Link>
              ) : null}

              {l1FlagCount > 0 ? (
                <Link href="/pronunciation" className={`${styles.telemetryChip} ${styles.telemetryChipWarn}`}>
                  <span>🎙️</span>
                  <span>
                    {isFa
                      ? `${toLocaleNumber(l1FlagCount, locale)} نکته تلفظی ویژه فارسی‌زبانان`
                      : `${l1FlagCount} L1 pronunciation focus alerts`}
                  </span>
                </Link>
              ) : null}

              <Link href="/twin" className={styles.telemetryChip}>
                <span>✨</span>
                <span>{t.twinBtn}</span>
              </Link>
            </div>
          ) : null}

          {/* 3-Tab Navigation Bar */}
          <div className={styles.tabBar} role="tablist" aria-label={t.pageTitle}>
            <button
              type="button"
              role="tab"
              id="tab-curriculum"
              aria-selected={activeTab === "curriculum"}
              aria-controls="panel-curriculum"
              className={`${styles.tabButton} ${activeTab === "curriculum" ? styles.tabButtonActive : ""}`}
              onClick={() => switchTab("curriculum")}
            >
              <span>📚</span>
              <span>{t.tabCurriculum}</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-skills"
              aria-selected={activeTab === "skills"}
              aria-controls="panel-skills"
              className={`${styles.tabButton} ${activeTab === "skills" ? styles.tabButtonActive : ""}`}
              onClick={() => switchTab("skills")}
            >
              <span>📊</span>
              <span>{t.tabSkills}</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-enroll"
              aria-selected={activeTab === "enroll"}
              aria-controls="panel-enroll"
              className={`${styles.tabButton} ${activeTab === "enroll" ? styles.tabButtonActive : ""}`}
              onClick={() => switchTab("enroll")}
            >
              <span>🎥</span>
              <span>{t.tabEnroll}</span>
              {classStatus?.is_enrolled ? (
                <span className={styles.tabBadge}>{t.badgeActiveClass}</span>
              ) : classStatus?.has_active_request ? (
                <span className={styles.tabBadge}>{t.badgePendingClass}</span>
              ) : null}
            </button>
          </div>

          {/* ==================== TAB 1: CURRICULUM & SYLLABUS ==================== */}
          {activeTab === "curriculum" && (
            <div id="panel-curriculum" role="tabpanel" aria-labelledby="tab-curriculum" className={styles.tabPanel}>
              {curriculum ? (
                <>
                  <section id="curriculum" className={styles.bookCard}>
                    <div className={styles.bookHeader}>
                      <div>
                        <div className={styles.bookBadgeRow}>
                          <span className={styles.bookBadge}>
                            {isFa ? curriculum.track_display_fa : curriculum.track.replace(/_/g, " ").toUpperCase()}
                          </span>
                          <span className={styles.bookBadge}>{curriculum.target_cefr}</span>
                          {curriculum.edition ? <span className={styles.bookBadge}>{curriculum.edition}</span> : null}
                        </div>
                        <h2 className={styles.bookTitle}>{curriculum.book_title}</h2>
                        <p className={styles.bookPublisher}>{curriculum.publisher}</p>
                      </div>

                      <div className={styles.pacePills}>
                        <span className={styles.pacePill}>
                          {toLocaleNumber(curriculum.total_units, locale)} {isFa ? "واحد درسی" : "Units"}
                        </span>
                        {curriculum.estimated_weeks ? (
                          <span className={styles.pacePill}>
                            ~{toLocaleNumber(curriculum.estimated_weeks, locale)} {isFa ? "هفته" : "Weeks"}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {(isFa ? curriculum.description_fa : curriculum.description_en) ? (
                      <p className={styles.bookDesc}>{isFa ? curriculum.description_fa : curriculum.description_en}</p>
                    ) : null}

                    {/* Syllabus Progress Meter */}
                    <div className={styles.progressBox}>
                      <div className={styles.progressHeader}>
                        <span>
                          {t.unitProgressLabel}:{" "}
                          {isFa
                            ? `واحد ${toLocaleNumber(curriculum.current_unit, locale)} از ${toLocaleNumber(curriculum.total_units, locale)}`
                            : `Unit ${curriculum.current_unit} of ${curriculum.total_units}`}
                        </span>
                        <span>{toLocaleNumber(unitPercent, locale)}%</span>
                      </div>
                      <div className={styles.scoreTrack}>
                        <div className={styles.scoreFill} style={{ width: `${Math.max(8, unitPercent)}%` }} />
                      </div>
                    </div>

                    {/* Unit-by-Unit Sample Syllabus */}
                    {curriculum.sample_units && curriculum.sample_units.length > 0 ? (
                      <div>
                        <div className={styles.sectionHead}>
                          <div>
                            <h3>{t.unitsSectionTitle}</h3>
                            <p>{t.unitsSectionDesc}</p>
                          </div>
                        </div>
                        <div className={styles.unitGrid}>
                          {curriculum.sample_units.map((u) => {
                            const isDone = u.unit < curriculum.current_unit;
                            const isCurrent = u.unit === curriculum.current_unit;
                            return (
                              <div
                                key={u.unit}
                                className={`${styles.unitCard} ${isCurrent ? styles.unitCardCurrent : ""} ${
                                  isDone ? styles.unitCardDone : ""
                                }`}
                              >
                                <div className={styles.unitTopRow}>
                                  <span className={styles.unitNumber}>
                                    {isFa ? `واحد ${toLocaleNumber(u.unit, locale)}` : `Unit ${u.unit}`}
                                  </span>
                                  <span
                                    className={`${styles.unitStatusPill} ${
                                      isCurrent
                                        ? styles.unitStatusCurrent
                                        : isDone
                                        ? styles.unitStatusDone
                                        : ""
                                    }`}
                                  >
                                    {isDone ? t.unitDone : isCurrent ? t.unitCurrent : t.unitUpcoming}
                                  </span>
                                </div>
                                <h4 className={styles.unitTitle}>{u.title}</h4>
                                <p className={styles.unitDetail}>
                                  <strong>{isFa ? "گرامر:" : "Grammar:"}</strong> {u.grammar}
                                </p>
                                <p className={styles.unitDetail}>
                                  <strong>{isFa ? "مکالمه:" : "Speaking:"}</strong> {u.speaking}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {/* Connected Endoora Learning Modules */}
                    {curriculum.recommended_resources && curriculum.recommended_resources.length > 0 ? (
                      <div>
                        <div className={styles.sectionHead}>
                          <div>
                            <h3>{t.resourcesTitle}</h3>
                            <p>{t.resourcesDesc}</p>
                          </div>
                        </div>
                        <div className={styles.resourceGrid}>
                          {curriculum.recommended_resources.map((res) => (
                            <Link key={`${res.kind}-${res.href}`} href={res.href} className={styles.resourceCard}>
                              <div>
                                <div className={styles.resourceTitle}>{isFa ? res.label_fa : res.label_en}</div>
                                <div className={styles.resourceDesc}>{isFa ? res.desc_fa : res.desc_en}</div>
                              </div>
                              <span className={styles.resourceCta}>
                                {t.openModule} {isFa ? "←" : "→"}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* 3-Column Competencies */}
                    <div className={styles.syllabusColumnsGrid}>
                      <div className={styles.syllabusColumnCard}>
                        <h3 className={styles.syllabusColumnTitle}>
                          <span>🗣️</span> {t.speakingGoalsTitle}
                        </h3>
                        <ul className={styles.bulletList}>
                          {curriculum.speaking_goals.map((goal, idx) => (
                            <li key={idx} className={styles.bulletItem}>
                              <span className={styles.bulletDot}>•</span>
                              <span>{goal}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className={styles.syllabusColumnCard}>
                        <h3 className={styles.syllabusColumnTitle}>
                          <span>✍️</span> {t.grammarTitle}
                        </h3>
                        <ul className={styles.bulletList}>
                          {curriculum.grammar_milestones.slice(0, 6).map((gm, idx) => (
                            <li key={idx} className={styles.bulletItem}>
                              <span className={styles.bulletDot}>•</span>
                              <span>{gm}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className={styles.syllabusColumnCard}>
                        <h3 className={styles.syllabusColumnTitle}>
                          <span>📖</span> {t.vocabularyTitle}
                        </h3>
                        <ul className={styles.bulletList}>
                          {curriculum.vocabulary_themes.slice(0, 6).map((vt, idx) => (
                            <li key={idx} className={styles.bulletItem}>
                              <span className={styles.bulletDot}>•</span>
                              <span>{vt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* 3-Phase Future Milestones */}
                    {curriculum.future_milestones && curriculum.future_milestones.length > 0 ? (
                      <div>
                        <div className={styles.sectionHead}>
                          <h3>{t.futureMilestonesTitle}</h3>
                        </div>
                        <div className={styles.milestonesGrid}>
                          {curriculum.future_milestones.map((ms, idx) => {
                            const isDone = ms.status === "completed";
                            const isActive = ms.status === "in_progress";
                            return (
                              <div
                                key={idx}
                                className={`${styles.milestoneCard} ${isActive ? styles.milestoneCardActive : ""} ${
                                  isDone ? styles.milestoneCardDone : ""
                                }`}
                              >
                                <div className={styles.milestoneTop}>
                                  <span className={styles.milestoneUnitsBadge}>
                                    {isFa ? ms.units : ms.units_en || ms.units}
                                  </span>
                                  <span
                                    className={`${styles.unitStatusPill} ${
                                      isActive ? styles.unitStatusCurrent : isDone ? styles.unitStatusDone : ""
                                    }`}
                                  >
                                    {isDone ? t.milestoneDone : isActive ? t.milestoneActive : t.milestonePlanned}
                                  </span>
                                </div>
                                <h4 className={styles.milestonePhaseTitle}>{isFa ? ms.phase : ms.phase_en}</h4>
                                <p className={styles.milestoneMeta}>
                                  <strong>{isFa ? "گرامر:" : "Grammar:"}</strong> {ms.grammar_focus.join(isFa ? "، " : ", ")}
                                </p>
                                {ms.vocabulary_focus && ms.vocabulary_focus.length > 0 ? (
                                  <p className={styles.milestoneMeta}>
                                    <strong>{isFa ? "واژگان:" : "Vocabulary:"}</strong>{" "}
                                    {ms.vocabulary_focus.join(isFa ? "، " : ", ")}
                                  </p>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </section>
                </>
              ) : null}
            </div>
          )}

          {/* ==================== TAB 2: 6-SKILL ANALYSIS & JOURNEY ==================== */}
          {activeTab === "skills" && (
            <div id="panel-skills" role="tabpanel" aria-labelledby="tab-skills" className={styles.tabPanel}>
              {data.focus_areas && data.focus_areas.length > 0 ? (
                <section>
                  <div className={styles.sectionHead}>
                    <div>
                      <h2>{t.focusTitle}</h2>
                      <p>{t.focusDesc}</p>
                    </div>
                  </div>

                  <div className={styles.focusGrid}>
                    {data.focus_areas.map((area) => {
                      const priorityClass =
                        area.priority === "high"
                          ? styles.priorityBadgeHigh
                          : area.priority === "medium"
                          ? styles.priorityBadgeMedium
                          : styles.priorityBadgeMaintenance;
                      const priorityText =
                        area.priority === "high"
                          ? t.priorityHigh
                          : area.priority === "medium"
                          ? t.priorityMedium
                          : t.priorityMaintenance;

                      const baseline = sectionScoreByKey[area.skill];
                      const liveMeta = telemetry?.skills?.[area.skill];
                      const trend = liveMeta?.trend;
                      const roundedScore = Math.round(area.score_percentage);
                      const baselineRounded = baseline ? Math.round(baseline.score_percentage) : null;

                      return (
                        <div key={area.skill} className={styles.focusCard}>
                          <div>
                            <div className={styles.focusCardTop}>
                              <span className={styles.focusCardTitle}>
                                {isFa ? area.label_fa : area.label_en}
                              </span>
                              <span className={priorityClass}>{priorityText}</span>
                            </div>

                            <div className={styles.scoreTrack} style={{ marginTop: "0.65rem" }}>
                              <div
                                className={styles.scoreFill}
                                style={{ width: `${Math.max(8, Math.min(100, roundedScore))}%` }}
                              />
                            </div>

                            <div className={styles.skillScoreRow}>
                              <span className={styles.skillScoreValue}>
                                {toLocaleNumber(roundedScore, locale)}%
                              </span>
                              <div style={{ display: "inline-flex", gap: "0.35rem", flexWrap: "wrap", alignItems: "center" }}>
                                {baselineRounded !== null && Math.abs(baselineRounded - roundedScore) >= 2 ? (
                                  <span>
                                    {t.baselineLabel} {toLocaleNumber(baselineRounded, locale)}%
                                  </span>
                                ) : null}
                                {trend === "needs_attention" ? (
                                  <span className={`${styles.trendChip} ${styles.trendWarn}`}>
                                    {t.trendNeedsAttention}
                                  </span>
                                ) : trend === "improving" ? (
                                  <span className={`${styles.trendChip} ${styles.trendUp}`}>
                                    {t.trendImproving}
                                  </span>
                                ) : trend === "stable" ? (
                                  <span className={styles.trendChip}>{t.trendStable}</span>
                                ) : null}
                              </div>
                            </div>

                            <p className={styles.recommendationText}>
                              {isFa ? area.recommendation_fa : area.recommendation_en}
                            </p>
                          </div>

                          <Link href={area.action_href} className={styles.actionLinkSmall}>
                            {t.startPractice} {isFa ? "←" : "→"}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* 7-Step Journey */}
              <section className={styles.card}>
                <div className={styles.sectionHead}>
                  <div>
                    <h2>{t.timelineTitle}</h2>
                    <p>{t.timelineDesc}</p>
                  </div>
                </div>
                {renderTimeline(data.timeline)}
              </section>

              {/* Honest Assessment Notice & Actions */}
              <section className={styles.noticeBox}>
                <h4>{t.evidenceTitle}</h4>
                {data.limitations_fa.map((lim, i) => (
                  <p key={i}>{isFa ? lim : data.limitations_en[i] || lim}</p>
                ))}
              </section>

              <div className={styles.actionsRow}>
                <Link href="/placement/report" className={styles.primaryButton}>
                  {t.viewReportBtn}
                </Link>
                <Link href="/placement" className={styles.secondaryButton}>
                  {t.retakePlacementBtn}
                </Link>
                <Link href="/twin" className={styles.secondaryButton}>
                  {t.twinBtn}
                </Link>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: LIVE ONLINE CLASS ==================== */}
          {activeTab === "enroll" && (
            <div id="panel-enroll" role="tabpanel" aria-labelledby="tab-enroll" className={styles.tabPanel}>
              <section id="enroll" aria-label={t.enrollTitle}>
                {enrollSuccessMsg ? (
                  <div className={styles.alertSuccess} role="status">
                    {enrollSuccessMsg}
                  </div>
                ) : null}
                {enrollErrorMsg ? (
                  <div className={styles.alertError} role="alert">
                    {enrollErrorMsg}
                  </div>
                ) : null}

                {classStatus?.is_enrolled && classStatus.cohort ? (
                  /* Active Enrolled Cohort */
                  <div className={styles.activeCohortCard}>
                    <div className={styles.cohortTitleRow}>
                      <div>
                        <span className={styles.bookBadge}>{t.activeCohortTitle}</span>
                        <h2 className={styles.bookTitle} style={{ marginTop: "0.45rem" }}>
                          {classStatus.cohort.title}
                        </h2>
                        <div className={styles.cohortMetaGrid}>
                          <span className={styles.metaPill}>
                            {t.teacherLabel} {classStatus.cohort.teacher_name}
                          </span>
                          <span className={styles.metaPill}>
                            {t.scheduleLabel} {classStatus.cohort.schedule_summary || (isFa ? "هفتگی" : "Weekly")}
                          </span>
                          <span className={styles.metaPill}>
                            {t.capacityLabel} {toLocaleNumber(classStatus.cohort.students_count, locale)} /{" "}
                            {toLocaleNumber(classStatus.cohort.max_capacity, locale)}
                          </span>
                          {nextSessionFormatted ? (
                            <span className={styles.metaPill}>
                              {t.nextSessionLabel} {nextSessionFormatted}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className={styles.nextStepActions}>
                        <button
                          type="button"
                          onClick={() => setShowCohortLauncher(true)}
                          className={styles.primaryButton}
                        >
                          🎥 {t.meetingLinkBtn}
                        </button>
                        <Link href="/dashboard/classes" className={styles.secondaryButton}>
                          {t.allClassesBtn}
                        </Link>
                      </div>
                    </div>

                    {classStatus.latest_session_log ? (
                      <div className={styles.latestSessionRecap}>
                        <h4>
                          {t.latestSessionNotes} (
                          {isFa
                            ? `جلسه ${toLocaleNumber(classStatus.latest_session_log.session_number, locale)}`
                            : `Session #${classStatus.latest_session_log.session_number}`}
                          )
                        </h4>
                        <p className={styles.sessionField}>
                          <strong>{t.unitsCoveredLabel}</strong> {classStatus.latest_session_log.units_covered}
                        </p>
                        {classStatus.latest_session_log.grammar_covered ? (
                          <p className={styles.sessionField}>
                            <strong>{t.grammarCoveredLabel}</strong> {classStatus.latest_session_log.grammar_covered}
                          </p>
                        ) : null}
                        {classStatus.latest_session_log.vocabulary_list &&
                        classStatus.latest_session_log.vocabulary_list.length > 0 ? (
                          <div className={styles.vocabRow}>
                            {classStatus.latest_session_log.vocabulary_list.map((word, idx) => (
                              <span key={idx} className={styles.vocabChip}>
                                {word}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        {classStatus.latest_session_log.teacher_notes ? (
                          <p className={styles.sessionField}>
                            <strong>{t.teacherNotesLabel}</strong> {classStatus.latest_session_log.teacher_notes}
                          </p>
                        ) : null}
                        {classStatus.latest_session_log.homework_description ? (
                          <div className={styles.homeworkBox}>
                            {t.homeworkLabel} {classStatus.latest_session_log.homework_description}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : classStatus?.has_active_request && classStatus.request && !isEditingRequest ? (
                  /* Pending Request Card with Edit & Cancel */
                  <div className={styles.pendingCard}>
                    <div className={styles.cohortTitleRow}>
                      <div>
                        <span className={styles.bookBadge}>{classStatus.request.status_display}</span>
                        <h2 className={styles.bookTitle} style={{ marginTop: "0.45rem" }}>
                          {t.pendingRequestTitle}
                        </h2>
                        <p className={styles.bookDesc} style={{ marginTop: "0.3rem" }}>
                          {t.pendingRequestBadge}
                        </p>
                      </div>
                    </div>

                    <div className={styles.slotChipsRow}>
                      <span className={styles.slotSummaryChip}>
                        {classStatus.request.preferred_format_display}
                      </span>
                      {classStatus.request.target_book_title ? (
                        <span className={styles.slotSummaryChip}>
                          📚 {classStatus.request.target_book_title}
                        </span>
                      ) : null}
                      {classStatus.request.available_slots.map((s, idx) => (
                        <span key={`${s.day}-${s.time_window}-${idx}`} className={styles.slotSummaryChip}>
                          🗓️ {formatSlotLabel(s, locale)}
                        </span>
                      ))}
                    </div>

                    {classStatus.request.notes ? (
                      <p className={styles.sessionField}>
                        <strong>{t.notesLabel}</strong> {classStatus.request.notes}
                      </p>
                    ) : null}

                    {classStatus.request.status === "pending" ? (
                      confirmCancel ? (
                        <div className={styles.confirmInline} role="alert">
                          <span>{t.confirmCancelText}</span>
                          <button
                            type="button"
                            className={styles.dangerButton}
                            disabled={isCancelling}
                            onClick={() => void handleCancelRequest()}
                          >
                            {isCancelling ? t.cancelling : t.confirmCancelYes}
                          </button>
                          <button
                            type="button"
                            className={styles.secondaryButton}
                            disabled={isCancelling}
                            onClick={() => setConfirmCancel(false)}
                          >
                            {t.confirmCancelNo}
                          </button>
                        </div>
                      ) : (
                        <div className={styles.actionsRow}>
                          <button
                            type="button"
                            className={styles.secondaryButton}
                            onClick={startEditingPendingRequest}
                          >
                            ✏️ {t.editRequestBtn}
                          </button>
                          <button
                            type="button"
                            className={styles.dangerButton}
                            onClick={() => setConfirmCancel(true)}
                          >
                            {t.cancelRequestBtn}
                          </button>
                        </div>
                      )
                    ) : null}
                  </div>
                ) : (
                  /* Interactive Enrollment Form (New or Editing) */
                  <div className={styles.enrollmentCard}>
                    <div>
                      <span className={styles.bookBadge}>{isFa ? "گام ۵" : "Step 5"}</span>
                      <h2 className={styles.bookTitle} style={{ marginTop: "0.45rem" }}>
                        {isEditingRequest ? t.enrollEditTitle : t.enrollTitle}
                      </h2>
                      <p className={styles.bookDesc} style={{ marginTop: "0.3rem" }}>
                        {t.enrollDesc}
                      </p>
                    </div>

                    <form onSubmit={handleEnrollSubmit}>
                      {/* Format Toggle */}
                      <div className={styles.formGroup}>
                        <span className={styles.formLabel}>{t.formatLabel}</span>
                        <div className={styles.formatToggleRow}>
                          <button
                            type="button"
                            aria-pressed={preferredFormat === "group"}
                            className={`${styles.formatButton} ${
                              preferredFormat === "group" ? styles.formatButtonActive : ""
                            }`}
                            onClick={() => setPreferredFormat("group")}
                          >
                            <strong>👥 {t.formatGroupTitle}</strong>
                            <span>{t.formatGroupSub}</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={preferredFormat === "solo"}
                            className={`${styles.formatButton} ${
                              preferredFormat === "solo" ? styles.formatButtonActive : ""
                            }`}
                            onClick={() => setPreferredFormat("solo")}
                          >
                            <strong>👤 {t.formatSoloTitle}</strong>
                            <span>{t.formatSoloSub}</span>
                          </button>
                        </div>
                      </div>

                      {/* Schedule Picker + Quick Presets */}
                      <div className={styles.formGroup}>
                        <div className={styles.progressHeader}>
                          <span className={styles.formLabel}>{t.daysTitle}</span>
                          <span style={{ color: "var(--p-accent)" }}>
                            {isFa
                              ? `${toLocaleNumber(selectedSlots.length, locale)} زمان انتخاب‌شده`
                              : `${selectedSlots.length} selected`}
                          </span>
                        </div>

                        <div className={styles.presetRow}>
                          <span className={styles.goalLabel}>{t.presetsLabel}</span>
                          {SCHEDULE_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              className={styles.presetChip}
                              onClick={() => setSelectedSlots(preset.slots)}
                            >
                              {isFa ? preset.fa : preset.en}
                            </button>
                          ))}
                        </div>

                        <div className={styles.slotGrid}>
                          {AVAILABLE_DAYS.map((day) => (
                            <div key={day.key} className={styles.slotDayRow}>
                              <span className={styles.slotDayLabel}>{isFa ? day.fa : day.en}</span>
                              <div className={styles.slotButtonsGroup}>
                                {TIME_WINDOWS.map((tw) => {
                                  const isSelected = selectedSlots.some(
                                    (s) => s.day === day.key && s.time_window === tw.key,
                                  );
                                  return (
                                    <button
                                      type="button"
                                      key={tw.key}
                                      aria-pressed={isSelected}
                                      className={`${styles.slotBadge} ${isSelected ? styles.slotBadgeActive : ""}`}
                                      onClick={() => toggleSlot(day.key, tw.key)}
                                    >
                                      {isFa ? tw.fa : tw.en}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Notes */}
                      <div className={styles.formGroup}>
                        <label htmlFor="enrollNotes" className={styles.formLabel}>
                          {t.notesLabel}
                        </label>
                        <textarea
                          id="enrollNotes"
                          value={enrollNotes}
                          onChange={(e) => setEnrollNotes(e.target.value)}
                          placeholder={t.notesPlaceholder}
                          rows={3}
                          className={styles.notesTextarea}
                        />
                      </div>

                      <div className={styles.actionsRow}>
                        <button type="submit" className={styles.primaryButton} disabled={isSubmittingEnroll}>
                          {isSubmittingEnroll
                            ? t.submitting
                            : isEditingRequest
                            ? t.saveEditEnrollBtn
                            : t.submitEnrollBtn}
                        </button>
                        {isEditingRequest ? (
                          <button
                            type="button"
                            className={styles.secondaryButton}
                            disabled={isSubmittingEnroll}
                            onClick={() => setIsEditingRequest(false)}
                          >
                            {t.cancelEditBtn}
                          </button>
                        ) : null}
                      </div>
                    </form>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}

      {showCohortLauncher && classStatus?.cohort ? (
        <AdobeConnectLauncherModal
          isOpen={showCohortLauncher}
          onClose={() => setShowCohortLauncher(false)}
          classId={classStatus.cohort.id}
          classTitle={classStatus.cohort.title}
          scheduleDays={parsedCohortSchedule.scheduleDays}
          scheduleTimeStart={parsedCohortSchedule.scheduleTimeStart}
          scheduleTimeEnd={parsedCohortSchedule.scheduleTimeEnd}
          classroomProvider={classStatus.cohort.classroom_provider}
          bbbRecordEnabled={classStatus.cohort.bbb_record_enabled}
          meetingUrl={classStatus.cohort.meeting_url}
          isTeacher={false}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
