"use client";

import { EndooraWordmark, Button } from "@endoora/ui";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearActiveUser } from "../../lib/client-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PublicHeader } from "../marketing/PublicHeader";

import { endooraApi, persistPreferredLocale } from "../../lib/endoora-api";
import {
  fetchTeacherHome,
  TeacherDashboardApiError,
  type TeacherHome,
  type TeacherLocale,
  type TeacherStagePermissions,
} from "../../lib/teacher-dashboard";

import { fetchTeacherClasses, fetchTeacherUsageSummary, type ActiveClassInfo } from "../../lib/teacheros-api";
import type { TeacherUsageSummary } from "@endoora/contracts";

export type TeacherContextValue = {
  data: TeacherHome;
  locale: TeacherLocale;
  online: boolean;
  activeClass: ActiveClassInfo | null;
  setActiveClass: (cls: ActiveClassInfo | null) => void;
  classesList: ActiveClassInfo[];
};

type TeacherIconName =
  | "home"
  | "classes"
  | "grading"
  | "onlineExams"
  | "question"
  | "gradebook"
  | "planning"
  | "resources"
  | "marketplace"
  | "verification"
  | "learning"
  | "account"
  | "logout";

const TeacherContext = createContext<TeacherContextValue | null>(null);

export function useTeacherHome(): TeacherContextValue {
  const value = useContext(TeacherContext);
  if (!value) throw new Error("useTeacherHome must be used inside TeacherShell.");
  return value;
}

export function useTeacherClassContext() {
  const { activeClass, setActiveClass, classesList } = useTeacherHome();
  return { activeClass, setActiveClass, classesList };
}

const labels = {
  fa: {
    sectionWorkspace: "فضای اصلی",
    sectionStudio: "استودیو و سنجش",
    sectionGrowth: "خدمات و مدیریت",
    home: "میزکار مدرس",
    classes: "کلاس‌های من",
    grading: "صف تصحیح و بازخورد",
    onlineExams: "آزمون‌های آنلاین",
    questionBank: "بانک سؤالات",
    gradebook: "دفتر نمرات و کارنامه",
    planning: "طرح درس و محتوا (AI)",
    resources: "کتابخانه منابع",
    marketplace: "بازارچه تدریس",
    verification: "تأیید ۳ مرحله‌ای",
    learning: "بخش یادگیری",
    learningLocked: "بخش یادگیری (قفل)",
    account: "تنظیمات و حساب",
    logout: "خروج از حساب",
    loggingOut: "در حال خروج…",
    noActiveClass: "کلاسی انتخاب نشده",
    activeClassLabel: "کلاس فعال:",
    selectClass: "انتخاب کلاس...",
    dailyQuota: "اعتبار امروز: ۲۵ / ۳۰",
    quotaTooltip: "اعتبار روزانه تولید با هوش مصنوعی: ۲۵ از ۳۰ باقی‌مانده",
    switch: "English",
    workspace: "TeacherOS · پنل مدرس",
    verified: "تأیید ۳ مرحله‌ای ✓",
    unverified: "تکمیل تأیید ۳ مرحله‌ای",
    localeError: "تنظیمات زبان ذخیره نشد. دوباره تلاش کنید.",
    offline: "اتصال قطع است؛ اطلاعات بارگیری‌شده قبلی در دسترس است.",
    navigation: "ناوبری مدرس",
    bottomNavigation: "ناوبری پایین مدرس",
    skip: "پرش به محتوای اصلی",
    viewProfile: "مشاهده و ویرایش مشخصات",
    teacherPanel: "پنل مدرسی",
    idLabel: "شناسه: ",
    teacherFallback: "مدرس ایندورا",
    sidebarNote: "هر روز، یک گام مؤثر در آموزش زبان.",
    sidebarAria: "سایدبار مشخصات و ناوبری مدرس",
  },
  en: {
    sectionWorkspace: "Workspace",
    sectionStudio: "Studio & Assessment",
    sectionGrowth: "Management & Growth",
    home: "Dashboard",
    classes: "My Classes",
    grading: "Grading Queue",
    onlineExams: "Online Exams",
    questionBank: "Question Bank",
    gradebook: "Gradebook",
    planning: "Lesson Planner (AI)",
    resources: "Resources Library",
    marketplace: "Tutoring Requests",
    verification: "3-Stage Verification",
    learning: "Learning Hub",
    learningLocked: "Learning Hub (Locked)",
    account: "Account Settings",
    logout: "Log out",
    loggingOut: "Logging out…",
    noActiveClass: "No Class Selected",
    activeClassLabel: "Active Class:",
    selectClass: "Select class...",
    dailyQuota: "Daily Quota: 25 / 30",
    quotaTooltip: "Daily AI generation allowance: 25 of 30 remaining",
    switch: "فارسی",
    workspace: "TeacherOS · Educator Hub",
    verified: "3-Stage Verified ✓",
    unverified: "Complete 3-Stage Verification",
    localeError: "Your language preference could not be saved. Try again.",
    offline: "You are offline; already-loaded information remains available.",
    navigation: "Teacher navigation",
    bottomNavigation: "Teacher bottom navigation",
    skip: "Skip to main content",
    viewProfile: "View & Edit Profile",
    teacherPanel: "Educator Hub",
    idLabel: "ID: ",
    teacherFallback: "Endoora Teacher",
    sidebarNote: "Every day, inspiring confident learners.",
    sidebarAria: "Teacher profile and navigation sidebar",
  },
} as const;

const iconPaths: Record<TeacherIconName, ReactNode> = {
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5.5 9.5V21h13V9.5M9 21v-7h6v7" />
    </>
  ),
  classes: (
    <>
      <path d="M4 4h16v12H4z" />
      <path d="M8 21h8M12 16v5M8.5 10.5l2 2 5-5" />
    </>
  ),
  grading: (
    <>
      <path d="m4 18 1-4L15.5 3.5a2.1 2.1 0 0 1 3 3L8 17z" />
      <path d="m13.5 5.5 3 3M4 21h16" />
    </>
  ),
  onlineExams: (
    <>
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="2" />
      <path d="m9 14 2 2 4-4" />
    </>
  ),
  question: (
    <>
      <path d="M5 3h14v18H5z" />
      <path d="M9 8h6M9 12h4M9 16h6" />
    </>
  ),
  gradebook: (
    <>
      <path d="M3 3v18h18" />
      <path d="m19 9-5 5-4-4-3 3" />
    </>
  ),
  planning: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="m9 9 2 2 4-4" />
    </>
  ),
  resources: (
    <>
      <path d="M5 4.5A3.5 3.5 0 0 1 8.5 1H12v19H8.5A3.5 3.5 0 0 0 5 23z" />
      <path d="M19 4.5A3.5 3.5 0 0 0 15.5 1H12v19h3.5A3.5 3.5 0 0 1 19 23z" />
    </>
  ),
  marketplace: (
    <>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </>
  ),
  verification: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  learning: (
    <>
      <path d="M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
    </>
  ),
  account: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 22a8 8 0 0 1 16 0" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
};

function TeacherIcon({ name }: { name: TeacherIconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Gate({
  kind,
  locale,
  onLocaleChange,
  retry,
}: {
  kind: "loading" | "login" | "denied" | "offline" | "error";
  locale: TeacherLocale;
  onLocaleChange: () => void;
  retry: () => void;
}) {
  const content = {
    fa: {
      loading: ["در حال آماده‌سازی میزکار مدرس…", "بارگیری اطلاعات و اولویت‌های آموزشی روز"],
      login: ["ورود به حساب مدرسی", "فضای تدریس اختصاصی مدرسان پس از ورود فعال است."],
      denied: ["دسترسی اختصاصی حساب مدرس", "نقش کاربری فعلی اجازه دسترسی به پنل مدرس را ندارد."],
      offline: ["ارتباط با اینترنت برقرار نیست", "پس از اتصال دوباره دکمه تلاش مجدد را بزنید."],
      error: ["بارگیری پنل مدرس با خطا مواجه شد", "اتصال به اینترنت را بررسی و مجدداً امتحان کنید."],
      loginAction: "ورود به حساب",
      back: "بازگشت به صفحه اصلی",
      retry: "تلاش دوباره",
      switch: "English",
    },
    en: {
      loading: ["Preparing Educator Workspace…", "Loading today's classes and teaching priorities."],
      login: ["Sign in to continue", "Teacher workspace is available for registered educators."],
      denied: ["Teacher Account Required", "Your current role cannot access the teacher workspace."],
      offline: ["You are offline", "Please check your network connection and retry."],
      error: ["Workspace could not load", "Check network connection and try again."],
      loginAction: "Sign in",
      back: "Back to home",
      retry: "Try again",
      switch: "فارسی",
    },
  }[locale];

  return (
    <main className="teacher-gate" dir={locale === "fa" ? "rtl" : "ltr"} lang={locale} aria-busy={kind === "loading"}>
      <section className="teacher-gate__card" aria-live="polite">
        <div className="teacher-gate__top">
          <Link href="/" aria-label="Endoora" style={{ display: "inline-flex", textDecoration: "none" }}>
            <EndooraWordmark compact />
          </Link>
          <Button type="button" className="teacher-language" onClick={onLocaleChange}>
            {content.switch}
          </Button>
        </div>
        <div className="teacher-gate__mark" aria-hidden="true">
          <TeacherIcon name="classes" />
        </div>
        <h1>{content[kind][0]}</h1>
        <p>{content[kind][1]}</p>
        {kind === "login" ? (
          <Link className="teacher-button teacher-button--primary" href="/auth/login">
            {content.loginAction}
          </Link>
        ) : null}
        {kind === "denied" ? (
          <Link className="teacher-button teacher-button--secondary" href="/">
            {content.back}
          </Link>
        ) : null}
        {kind === "offline" || kind === "error" ? (
          <Button className="teacher-button teacher-button--primary" type="button" onClick={retry}>
            {content.retry}
          </Button>
        ) : null}
      </section>
    </main>
  );
}

function NavItem({
  href,
  label,
  icon,
  active,
  badge,
  locked,
}: {
  href: string;
  label: string;
  icon: TeacherIconName;
  active: boolean;
  badge?: string;
  locked?: boolean;
}) {
  return (
    <Link
      className="teacher-nav__item"
      data-active={active ? "true" : "false"}
      href={href}
      aria-current={active ? "page" : undefined}
      style={locked ? { opacity: 0.78 } : undefined}
    >
      <TeacherIcon name={icon} />
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex: 1, gap: "0.35rem" }}>
        <span>{label}</span>
        {badge ? (
          <span
            style={{
              fontSize: "0.66rem",
              fontWeight: 700,
              padding: "0.1rem 0.42rem",
              borderRadius: "999px",
              background: locked ? "rgba(245, 158, 11, 0.16)" : "rgba(59, 130, 246, 0.14)",
              color: locked ? "#b45309" : "#1d4ed8",
              flexShrink: 0,
              lineHeight: 1.35,
            }}
          >
            {badge}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

type RouteStageCheck =
  | { mode: "open" }
  | {
      mode: "banner";
      title: string;
      message: string;
    }
  | {
      mode: "locked";
      featureTitle: string;
      requiredTier: 1 | 2 | 3;
      unlockMessage: string;
    };

function deriveStagePermissions(data: TeacherHome): TeacherStagePermissions {
  if (data.stage_permissions) return data.stage_permissions;
  const verified = Boolean(data.capabilities.teacher_verified);
  const tier = verified ? 3 : 0;
  return {
    tier,
    tier_label_fa: verified ? "تأییدشده ۳ مرحله‌ای (دسترسی کامل ✓)" : "مرحله ۰ (پیش‌نمایش تا تأیید ویدیو)",
    ai_daily_limit: verified ? 30 : 2,
    question_bank: verified ? "full" : "read_only",
    online_exams: verified ? "full" : "read_only",
    resources: verified ? "full" : "preview",
    availability: verified ? "published" : "locked",
    classes: verified ? "full" : "locked",
    grading: verified ? "full" : "locked",
    gradebook: verified ? "full" : "locked",
    marketplace: verified ? "full" : "locked",
    learning_hub: verified ? "full" : "locked",
  };
}

function evaluateRouteStageAccess(
  pathname: string,
  perms: TeacherStagePermissions,
  locale: TeacherLocale,
): RouteStageCheck {
  const isFa = locale === "fa";
  const tier = perms.tier;
  if (tier >= 3) return { mode: "open" };

  if (pathname.startsWith("/teacher/grading")) {
    return {
      mode: "locked",
      featureTitle: isFa ? "صف تصحیح و بازخورد" : "Grading Queue",
      requiredTier: 3,
      unlockMessage: isFa
        ? "صف تصحیح و ارائه بازخورد به زبان‌آموزان پس از تکمیل تأیید ۳ مرحله‌ای (مصاحبه آنلاین) فعال می‌شود."
        : "Grading queue unlocks after completing 3-stage verification.",
    };
  }
  if (pathname.startsWith("/teacher/gradebook")) {
    return {
      mode: "locked",
      featureTitle: isFa ? "دفتر نمرات و کارنامه" : "Gradebook",
      requiredTier: 3,
      unlockMessage: isFa
        ? "دفتر نمرات و صدور کارنامه کلاس‌ها پس از تکمیل تأیید ۳ مرحله‌ای فعال می‌شود."
        : "Gradebook unlocks after completing 3-stage verification.",
    };
  }
  if (pathname.startsWith("/marketplace")) {
    return {
      mode: "locked",
      featureTitle: isFa ? "بازارچه تدریس و دریافت درخواست‌ها" : "Tutoring Marketplace",
      requiredTier: 3,
      unlockMessage: isFa
        ? "دریافت درخواست زبان‌آموزان و انتشار پروفایل در بازارچه پس از تأیید ۳ مرحله‌ای باز می‌شود."
        : "Tutoring marketplace unlocks after 3-stage verification.",
    };
  }
  if (pathname.startsWith("/teacher/earnings") || pathname.startsWith("/earnings")) {
    return {
      mode: "locked",
      featureTitle: isFa ? "درآمد و تسویه‌حساب" : "Earnings & Payouts",
      requiredTier: 3,
      unlockMessage: isFa
        ? "بخش درآمد و تسویه مالی پس از تأیید ۳ مرحله‌ای و فعال شدن کلاس‌ها باز می‌شود."
        : "Earnings unlock after 3-stage verification.",
    };
  }
  if (pathname.startsWith("/teacher/students") || pathname.startsWith("/teacher/interventions")) {
    return {
      mode: "locked",
      featureTitle: isFa ? "مدیریت زبان‌آموزان" : "Learner Management",
      requiredTier: 3,
      unlockMessage: isFa
        ? "مدیریت و پیگیری پیشرفت زبان‌آموزان پس از تکمیل تأیید ۳ مرحله‌ای فعال می‌شود."
        : "Learner management unlocks after 3-stage verification.",
    };
  }
  if (pathname.startsWith("/teacher/availability")) {
    if (tier < 2) {
      return {
        mode: "locked",
        featureTitle: isFa ? "تنظیم تقویم دسترسی" : "Availability Schedule",
        requiredTier: 2,
        unlockMessage: isFa
          ? "تنظیم پیش‌نویس تقویم دسترسی پس از تأیید مرحله ۲ (احراز هویت کارت ملی) باز می‌شود و پس از مرحله ۳ در بازارچه منتشر خواهد شد."
          : "Draft availability unlocks after Stage 2 (National ID) approval.",
      };
    }
    return {
      mode: "banner",
      title: isFa ? "حالت پیش‌نویس تقویم (مرحله ۲ تأییدشده)" : "Draft Availability Mode (Stage 2 Approved)",
      message: isFa
        ? "می‌توانید ساعات آزاد خود را از همین حالا تنظیم کنید؛ این تقویم بلافاصله پس از تأیید مصاحبه آنلاین (مرحله ۳) به زبان‌آموزان نمایش داده می‌شود."
        : "You can prepare your schedule now; it publishes publicly after Stage 3 approval.",
    };
  }
  if (pathname.startsWith("/teacher/online-exams/create") && tier < 1) {
    return {
      mode: "locked",
      featureTitle: isFa ? "ساخت پیش‌نویس آزمون آنلاین" : "Create Online Exam Draft",
      requiredTier: 1,
      unlockMessage: isFa
        ? "ساخت پیش‌نویس آزمون آنلاین پس از تأیید مرحله ۱ (ویدیوی انگلیسی) باز می‌شود. فعلاً در حالت پیش‌نمایش هستید."
        : "Creating exam drafts unlocks after Stage 1 (English video) approval.",
    };
  }
  if (pathname.startsWith("/teacher/online-exams")) {
    return {
      mode: "banner",
      title:
        tier === 0
          ? isFa
            ? "حالت مشاهده (قبل از تأیید مرحله ۱)"
            : "Read-only Preview (Stage 0)"
          : isFa
            ? `حالت ساخت پیش‌نویس (مرحله ${tier} تأییدشده)`
            : `Draft Mode (Stage ${tier} Approved)`,
      message:
        tier === 0
          ? isFa
            ? "پس از تأیید ویدیوی انگلیسی (مرحله ۱) امکان ساخت پیش‌نویس آزمون و پس از مرحله ۳ امکان انتشار برای کلاس باز می‌شود."
            : "Draft creation unlocks after Stage 1; publishing unlocks after Stage 3."
          : isFa
            ? "می‌توانید پیش‌نویس آزمون بسازید؛ انتشار آزمون برای زبان‌آموزان پس از تأیید مرحله ۳ فعال می‌شود."
            : "You can build exam drafts now; publishing to students unlocks after Stage 3.",
    };
  }
  if (pathname.startsWith("/teacher/question-bank")) {
    return {
      mode: "banner",
      title:
        tier === 0
          ? isFa
            ? "حالت مشاهده بانک سؤال (قبل از تأیید مرحله ۱)"
            : "Read-only Question Bank"
          : isFa
            ? `بانک سؤال در حالت پیش‌نویس (مرحله ${tier} تأییدشده)`
            : "Draft Question Bank Mode",
      message:
        tier === 0
          ? isFa
            ? "برای ساخت و ذخیره سؤال‌های اختصاصی، ابتدا مرحله ۱ (ویدیوی انگلیسی) را تکمیل کنید."
            : "Complete Stage 1 (English video) to create draft questions."
          : isFa
            ? "می‌توانید پیش‌نویس سؤال آماده کنید؛ اتصال به کلاس و انتشار پس از تأیید مرحله ۳ باز می‌شود."
            : "Draft questions are enabled; publishing to classes unlocks after Stage 3.",
    };
  }
  if (pathname.startsWith("/teacher/resources") || pathname.startsWith("/resources")) {
    return {
      mode: "banner",
      title:
        tier === 0
          ? isFa
            ? "پیش‌نمایش کتابخانه منابع (مرحله ۰)"
            : "Resources Preview (Stage 0)"
          : tier === 1
            ? isFa
              ? "منابع آمادگی مصاحبه (مرحله ۱ تأییدشده)"
              : "Interview Prep Resources (Stage 1)"
            : isFa
              ? "دسترسی کامل مشاهده منابع (مرحله ۲ تأییدشده)"
              : "Full View Resources (Stage 2)",
      message:
        tier === 0
          ? isFa
            ? "پس از تأیید ویدیوی انگلیسی (مرحله ۱) منابع بیشتر و سهمیه AI ۱۰ تایی و پس از مرحله ۳ دانلود کامل PDF/Word باز می‌شود."
            : "More resources unlock after Stage 1; full PDF/Word exports unlock after Stage 3."
          : isFa
            ? "می‌توانید برای آمادگی مصاحبه آنلاین از منابع استفاده کنید؛ دانلود مستقیم فایل‌های PDF/Word پس از تأیید ۳ مرحله‌ای فعال می‌شود."
            : "Browse resources to prepare for your interview; direct PDF/Word downloads unlock at Stage 3.",
    };
  }
  return { mode: "open" };
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/teacher") return pathname === "/teacher";
  if (href === "/teacher/account") return pathname.startsWith("/teacher/account") || pathname.startsWith("/account");
  return pathname.startsWith(href);
}

export function TeacherShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [logoutError, setLogoutError] = useState(false);
  const pathname = usePathname();
  const [data, setData] = useState<TeacherHome | null>(null);
  const [locale, setLocale] = useState<TeacherLocale>("fa");
  const [status, setStatus] = useState<"loading" | "ready" | "login" | "denied" | "offline" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [online, setOnline] = useState(true);
  const [savingLocale, setSavingLocale] = useState(false);
  const [localeError, setLocaleError] = useState(false);

  // Active Class State with localStorage persistence
  const [classesList, setClassesList] = useState<ActiveClassInfo[]>([]);
  const [activeClass, setActiveClassState] = useState<ActiveClassInfo | null>(null);
  const [usage, setUsage] = useState<TeacherUsageSummary | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(false);
    try {
      await endooraApi<null>("/auth/logout/", {
        method: "POST",
        json: {},
      });
      clearActiveUser();
      router.replace("/auth/login");
    } catch {
      setLoggingOut(false);
      setLogoutError(true);
    }
  }

  const setActiveClass = (cls: ActiveClassInfo | null) => {
    setActiveClassState(cls);
    try {
      if (cls?.id) {
        window.localStorage.setItem("endoora_active_class_id", cls.id);
      } else {
        window.localStorage.removeItem("endoora_active_class_id");
      }
    } catch {
      // In case localStorage is disabled or restricted
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "fa" ? "rtl" : "ltr";
  }, [locale]);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    async function load() {
      const browserOnline = navigator.onLine;
      setOnline(browserOnline);
      if (!browserOnline) {
        setStatus("offline");
        return;
      }
      setStatus("loading");
      try {
        const result = await fetchTeacherHome(controller.signal);
        if (!mounted) return;
        setData(result);
        setLocale(result.preferred_locale ?? "fa");
        setStatus("ready");

        // Load classes for active switcher and restore from localStorage
        const classes = await fetchTeacherClasses();
        if (mounted) {
          setClassesList(classes);
          if (classes.length > 0) {
            let initialClass: ActiveClassInfo | null = null;
            try {
              const savedId = window.localStorage.getItem("endoora_active_class_id");
              if (savedId) {
                initialClass = classes.find((c) => c.id === savedId) ?? null;
              }
            } catch {
              // ignore storage error
            }
            setActiveClassState(initialClass ?? classes[0]);
          }
        }

        // Load live teacher usage and quota
        fetchTeacherUsageSummary()
          .then((u) => {
            if (mounted) setUsage(u);
          })
          .catch(() => {});
      } catch (error) {
        if (!mounted || controller.signal.aborted) return;
        if (error instanceof TeacherDashboardApiError && error.status === 401) {
          setStatus("login");
          return;
        }
        if (error instanceof TeacherDashboardApiError && error.status === 403) {
          setStatus("denied");
          return;
        }
        setStatus(!navigator.onLine ? "offline" : "error");
      }
    }
    void load();
    const handleOnline = () => {
      setOnline(true);
      setReloadKey((value) => value + 1);
    };
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      mounted = false;
      controller.abort();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [reloadKey]);

  async function changeLocale(targetLocale?: TeacherLocale) {
    if (savingLocale) return;
    const previous = locale;
    const next = targetLocale ?? (previous === "fa" ? "en" : "fa");
    if (next === previous) return;
    setLocale(next);
    setLocaleError(false);
    setSavingLocale(true);
    try {
      await persistPreferredLocale(next);
      setData((current) => (current ? { ...current, preferred_locale: next } : current));
    } catch {
      setLocale(previous);
      setLocaleError(true);
    } finally {
      setSavingLocale(false);
    }
  }

  if (status !== "ready" || !data) {
    const gateKind =
      status === "loading" || status === "login" || status === "denied" || status === "offline"
        ? status
        : "error";
    return (
      <div className="teacher-shell" dir={locale === "fa" ? "rtl" : "ltr"} lang={locale}>
        <Gate
          kind={gateKind}
          locale={locale}
          onLocaleChange={() => void changeLocale()}
          retry={() => setReloadKey((value) => value + 1)}
        />
      </div>
    );
  }

  const t = labels[locale];

  const verified = data.capabilities.teacher_verified;
  const stagePerms = deriveStagePermissions(data);
  const tier = stagePerms.tier;
  const routeGate = evaluateRouteStageAccess(pathname, stagePerms, locale);

  const lockLabel = locale === "fa" ? "🔒 مرحله ۳" : "🔒 Stage 3";
  const examBadge =
    stagePerms.online_exams === "read_only"
      ? locale === "fa"
        ? "مشاهده"
        : "View"
      : stagePerms.online_exams === "draft"
        ? locale === "fa"
          ? "پیش‌نویس"
          : "Draft"
        : undefined;
  const qbankBadge =
    stagePerms.question_bank === "read_only"
      ? locale === "fa"
        ? "مشاهده"
        : "View"
      : stagePerms.question_bank === "draft"
        ? locale === "fa"
          ? "پیش‌نویس"
          : "Draft"
        : undefined;
  const resourcesBadge =
    stagePerms.resources === "preview"
      ? locale === "fa"
        ? "نمونه"
        : "Preview"
      : stagePerms.resources === "interview_prep"
        ? locale === "fa"
          ? "مصاحبه"
          : "Prep"
        : stagePerms.resources === "full_view"
          ? locale === "fa"
            ? "مشاهده"
            : "View"
          : undefined;

  const navGroups = [
    {
      title: t.sectionWorkspace,
      items: [
        { href: "/teacher", label: t.home, icon: "home" as const },
        {
          href: "/teacher/verification",
          label: t.verification,
          icon: "verification" as const,
          badge: tier < 3 ? (locale === "fa" ? `پله ${tier}/۳` : `${tier}/3`) : "✓",
        },
        {
          href: "/teacher/classes",
          label: t.classes,
          icon: "classes" as const,
          locked: tier < 3,
          badge: tier < 3 ? lockLabel : undefined,
        },
        {
          href: "/teacher/grading",
          label: t.grading,
          icon: "grading" as const,
          locked: tier < 3,
          badge: tier < 3 ? lockLabel : undefined,
        },
      ],
    },
    {
      title: t.sectionStudio,
      items: [
        {
          href: "/teacher/online-exams",
          label: t.onlineExams,
          icon: "onlineExams" as const,
          badge: examBadge,
        },
        {
          href: "/teacher/question-bank",
          label: t.questionBank,
          icon: "question" as const,
          badge: qbankBadge,
        },
        {
          href: "/teacher/gradebook",
          label: t.gradebook,
          icon: "gradebook" as const,
          locked: tier < 3,
          badge: tier < 3 ? lockLabel : undefined,
        },
      ],
    },
    {
      title: t.sectionGrowth,
      items: [
        {
          href: verified ? "/learn" : "/teacher/verification",
          label: verified ? t.learning : t.learningLocked,
          icon: "learning" as const,
          locked: tier < 3,
          badge: tier < 3 ? lockLabel : undefined,
        },
        {
          href: "/teacher/resources",
          label: t.resources,
          icon: "resources" as const,
          badge: resourcesBadge,
        },
        {
          href: "/marketplace/requests",
          label: t.marketplace,
          icon: "marketplace" as const,
          locked: tier < 3,
          badge: tier < 3 ? lockLabel : undefined,
        },
        { href: "/teacher/account", label: t.account, icon: "account" as const },
      ],
    },
  ];

  const bottomNav = [
    { href: "/teacher", label: t.home, icon: "home" as const },
    { href: "/teacher/verification", label: t.verification, icon: "verification" as const },
    { href: "/teacher/classes", label: t.classes, icon: "classes" as const },
    {
      href: verified ? "/learn" : "/teacher/verification",
      label: t.learning,
      icon: "learning" as const,
    },
    { href: "/teacher/account", label: t.account, icon: "account" as const },
  ];

  const userInitials = (data.greeting_name || "م")[0]?.toUpperCase() || "T";
  const teacherShortId = data.user_id ? `EN-T${data.user_id.slice(-5).toUpperCase()}` : "EN-T10482";

  if (pathname.includes("/live")) {
    return (
      <TeacherContext.Provider value={{ data, locale, online, activeClass, setActiveClass, classesList }}>
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, backgroundColor: "#090d16" }}>
          {children}
        </div>
      </TeacherContext.Provider>
    );
  }

  return (
    <TeacherContext.Provider value={{ data, locale, online, activeClass, setActiveClass, classesList }}>
      <div className="teacher-shell" dir={locale === "fa" ? "rtl" : "ltr"} lang={locale}>
        <a className="teacher-skip-link" href="#teacher-main">
          {t.skip}
        </a>

        {/* Global Endoora Header (هدر سراسری و رسمی ایندورا) */}
        <PublicHeader
          locale={locale}
          currentPath={pathname}
          onLocaleChange={(nextLocale) => void changeLocale(nextLocale)}
        />

        {/* 1. Sleek Modern Glassmorphic Right Sidebar (Student-Panel Style) */}
        <aside className="teacher-sidebar" aria-label={t.sidebarAria}>
          {/* Teacher Profile Card */}
          <div className="teacher-profile-card">
            <div className="teacher-profile-card__top">
              <div className="teacher-profile-card__avatar-box" aria-hidden="true">
                <span className="teacher-profile-card__initial">
                  {userInitials}
                </span>
                <span className="teacher-profile-card__online-indicator" title={locale === "fa" ? "آنلاین" : "Online"} />
              </div>

              <div className="teacher-profile-card__info">
                <strong className="teacher-profile-card__name">
                  {data.greeting_name
                    ? (locale === "fa" ? `استاد ${data.greeting_name}` : `Teacher ${data.greeting_name}`)
                    : t.teacherFallback}
                </strong>
                <span className="teacher-profile-card__id">
                  {t.idLabel}
                  <bdi>{teacherShortId}</bdi>
                </span>
              </div>
            </div>

            <div className="teacher-profile-card__chips">
              <Link
                href="/teacher/verification"
                className={`teacher-profile-chip ${verified ? "teacher-profile-chip--verified" : "teacher-profile-chip--warning"}`}
                style={{ textDecoration: "none" }}
              >
                <span className="teacher-profile-chip__dot" aria-hidden="true" />
                {verified ? t.verified : t.unverified}
              </Link>
              <span className="teacher-profile-chip teacher-profile-chip--role">
                {t.teacherPanel}
              </span>
            </div>

            <Link href="/teacher/account" className="teacher-profile-card__edit-btn">
              <span>{t.viewProfile}</span>
              <span aria-hidden="true">{locale === "fa" ? "←" : "→"}</span>
            </Link>
          </div>

          <div className="teacher-sidebar__divider" aria-hidden="true" />

          <nav className="teacher-nav" aria-label={t.navigation}>
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="teacher-nav__group">
                <span className="teacher-nav__group-title">{group.title}</span>
                <div className="teacher-nav__group-items">
                  {group.items.map((item) => (
                    <NavItem key={item.href} {...item} active={isActive(pathname, item.href)} />
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="teacher-sidebar__footer">
            <button
              type="button"
              className="teacher-nav__item teacher-nav__item--logout"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              aria-label={t.logout}
            >
              <TeacherIcon name="logout" />
              <span>{loggingOut ? t.loggingOut : t.logout}</span>
            </button>
            <p className="teacher-sidebar__note">
              {t.sidebarNote}
            </p>
          </div>
        </aside>

        {/* 2. Top Minimal App Header */}
        <header className="teacher-header">
          <div className="teacher-header__start">
            <div className="teacher-header__title">
              <strong>{t.workspace}</strong>
            </div>

            {classesList.length > 0 ? (
              <div className="teacher-class-selector-wrap">
                <span className="teacher-header-divider" aria-hidden="true">/</span>
                <span className="teacher-class-label">{t.activeClassLabel}</span>
                <select
                  value={activeClass?.id ?? ""}
                  onChange={(e) => {
                    const found = classesList.find((c) => c.id === e.target.value);
                    if (found) setActiveClass(found);
                  }}
                  className="teacher-class-select"
                  aria-label={t.activeClassLabel}
                >
                  {classesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.level})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {/* Quota Pill & Locale Switch */}
          <div className="teacher-header__controls">
            <span
              className="teacher-quota-badge"
              title={
                usage
                  ? locale === "fa"
                    ? `اعتبار هوش مصنوعی امروز: ${usage.remaining_today} از ${usage.daily_limit} باقیمانده`
                    : `Daily AI generation allowance: ${usage.remaining_today} of ${usage.daily_limit} remaining`
                  : t.quotaTooltip
              }
            >
              <span className="teacher-quota-badge__dot" aria-hidden="true" />
              <span>
                {usage
                  ? locale === "fa"
                    ? `اعتبار هوش مصنوعی: ${usage.remaining_today} / ${usage.daily_limit}`
                    : `AI Quota: ${usage.remaining_today} / ${usage.daily_limit}`
                  : locale === "fa"
                    ? `سهمیه روزانه AI: ${stagePerms.ai_daily_limit}`
                    : `Daily AI Limit: ${stagePerms.ai_daily_limit}`}
              </span>
            </span>

            <Button
              className="teacher-language"
              type="button"
              onClick={() => void changeLocale()}
              disabled={savingLocale}
              aria-busy={savingLocale}
            >
              {t.switch}
            </Button>
          </div>
        </header>

        {logoutError && <div role="alert">{locale === "fa" ? "خروج تأیید نشد. دوباره تلاش کنید." : "Sign-out failed. Please retry."}</div>}
        {localeError ? (
          <div className="teacher-shell-message teacher-shell-message--error" role="alert">
            {t.localeError}
          </div>
        ) : null}
        {!online ? (
          <div className="teacher-shell-message" role="status">
            {t.offline}
          </div>
        ) : null}

        {/* 3. Main Content Container */}
        <main className="teacher-main" id="teacher-main">
          {routeGate.mode === "locked" ? (
            <section
              style={{
                maxWidth: "40rem",
                margin: "2.5rem auto",
                padding: "2rem",
                borderRadius: "1rem",
                border: "1px solid var(--color-border, #e2e8f0)",
                background: "var(--color-surface, #ffffff)",
                boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                textAlign: "center",
                alignItems: "center",
              }}
            >
              <div style={{ fontSize: "2.25rem" }} aria-hidden="true">🔒</div>
              <h1 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 800 }}>
                {routeGate.featureTitle}
              </h1>
              <p style={{ margin: 0, color: "var(--color-text-secondary, #475569)", lineHeight: 1.7 }}>
                {routeGate.unlockMessage}
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: "0.5rem",
                  marginTop: "0.25rem",
                }}
              >
                {[
                  { t: 1, fa: "مرحله ۱: ویدیو انگلیسی", en: "Stage 1: English Video" },
                  { t: 2, fa: "مرحله ۲: کارت ملی", en: "Stage 2: National ID" },
                  { t: 3, fa: "مرحله ۳: مصاحبه آنلاین", en: "Stage 3: Online Interview" },
                ].map((step) => {
                  const passed = tier >= step.t;
                  const required = routeGate.requiredTier === step.t;
                  return (
                    <span
                      key={step.t}
                      style={{
                        padding: "0.35rem 0.75rem",
                        borderRadius: "999px",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        background: passed
                          ? "#dcfce7"
                          : required
                            ? "#fef3c7"
                            : "#f1f5f9",
                        color: passed
                          ? "#166534"
                          : required
                            ? "#92400e"
                            : "#64748b",
                        border: passed
                          ? "1px solid #86efac"
                          : required
                            ? "1px solid #fcd34d"
                            : "1px solid #e2e8f0",
                      }}
                    >
                      {passed ? "✓ " : required ? "★ " : ""}
                      {locale === "fa" ? step.fa : step.en}
                    </span>
                  );
                })}
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                <Link href="/teacher/verification" className="teacher-button teacher-button--primary">
                  {locale === "fa" ? "ادامه فرآیند تأیید ۳ مرحله‌ای ←" : "Continue 3-Stage Verification →"}
                </Link>
                <Link href="/teacher" className="teacher-button teacher-button--secondary">
                  {locale === "fa" ? "بازگشت به میزکار مدرس" : "Back to Dashboard"}
                </Link>
              </div>
            </section>
          ) : (
            <>
              {routeGate.mode === "banner" ? (
                <div
                  role="status"
                  style={{
                    marginBlockEnd: "1rem",
                    padding: "0.85rem 1.15rem",
                    borderRadius: "0.85rem",
                    border: "1px solid #93c5fd",
                    background: "#eff6ff",
                    color: "#1e3a8a",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                    <strong style={{ fontSize: "0.86rem" }}>{routeGate.title}</strong>
                    <span style={{ fontSize: "0.78rem", opacity: 0.9 }}>{routeGate.message}</span>
                  </div>
                  <Link
                    href="/teacher/verification"
                    style={{
                      padding: "0.45rem 0.9rem",
                      borderRadius: "0.6rem",
                      background: "#1d4ed8",
                      color: "#ffffff",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {locale === "fa" ? "ارتقا با تکمیل تأیید ۳ مرحله‌ای ←" : "Upgrade Verification →"}
                  </Link>
                </div>
              ) : null}
              {children}
            </>
          )}
        </main>

        {/* 4. Mobile Bottom Navigation */}
        <nav className="teacher-bottom-nav" aria-label={t.bottomNavigation}>
          {bottomNav.map((item) => (
            <NavItem key={item.href} {...item} active={isActive(pathname, item.href)} />
          ))}
        </nav>
      </div>
    </TeacherContext.Provider>
  );
}
