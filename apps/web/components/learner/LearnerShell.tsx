"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { EndooraWordmark, Button } from "@endoora/ui";

import { endooraApi, persistPreferredLocale } from "../../lib/endoora-api";
import {
  DashboardApiError,
  fetchLearnerHome,
  type LearnerHome,
  type Locale,
} from "../../lib/learner-dashboard";
import { PublicHeader } from "../marketing/PublicHeader";
import { PersianDockOverlay, PersianPanel } from "./PersianPanel";
import { StudentHeaderControls } from "./StudentHeaderControls";
import { StudentSurface } from "./StudentSurface";
import { PersianStudy } from "./PersianStudy";
import { setActiveUserId } from "../../lib/client-storage";
import { setTwinLearnerScope } from "../../lib/ai/learner-twin-store";
import {
  getStoredAvatarId,
  getAvatarById,
  AVATAR_CHANGE_EVENT,
} from "../../lib/student-avatars";

type ContextValue = {
  data: LearnerHome;
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

type IconName = "home" | "twin" | "learn" | "video" | "practice" | "teachers" | "account" | "download" | "bell" | "logout" | "fire" | "zap" | "school";

const LearnerContext = createContext<ContextValue | null>(null);

export function useLearnerHome(): ContextValue {
  const value = useContext(LearnerContext);
  if (!value) throw new Error("useLearnerHome must be used inside LearnerShell.");
  return value;
}

const labels = {
  fa: {
    home: "داشبورد و خانه",
    twin: "دوقلوی یادگیرنده (AI)",
    learn: "یادگیری و دروس",
    videoCourses: "دوره‌های ویدیویی",
    practice: "جعبه لایتنر",
    teachers: "کلاس‌ها و تکالیف",
    account: "حساب کاربری و تنظیمات",
    downloads: "کتاب‌ها",
    school: "تمرین تا ۲۰ (نهایی)",
    logout: "خروج از حساب",
    loggingOut: "در حال خروج…",
    switch: "English",
    context: "خانه یادگیری ایندورا",
    notifications: "اعلان‌ها",
    noNotifications: "اعلان تازه‌ای نداری. همه چیز به‌روز است! ✨",
    close: "بستن",
    localeError: "تغییر زبان ذخیره نشد؛ دوباره تلاش کن.",
    learnerBadge: "پنل دانش‌آموز",
    streakUnit: "روز پیاپی",
    levelTier: "سطح یادگیرنده",
  },
  en: {
    home: "Dashboard & Home",
    twin: "Learner Twin (AI)",
    learn: "Learn & Lessons",
    videoCourses: "Video Courses",
    practice: "Leitner Box",
    teachers: "Classes & Assignments",
    account: "Account & Settings",
    downloads: "Books",
    school: "Practice to 20 (Finals)",
    logout: "Log out",
    loggingOut: "Logging out…",
    switch: "فارسی",
    context: "Endoora Learner Home",
    notifications: "Notifications",
    noNotifications: "No new notifications. You're all caught up! ✨",
    close: "Close",
    localeError: "The language change was not saved. Please retry.",
    learnerBadge: "Student Panel",
    streakUnit: "day streak",
    levelTier: "Learner Tier",
  },
} as const;

const gateCopy = {
  fa: {
    loading: ["در حال آماده‌کردن خانه یادگیری…", "مأموریت و برنامه‌های امروز شما در حال بارگیری است."],
    login: ["برای ادامه وارد حساب شو", "خانه یادگیری فقط بعد از ورود امن نمایش داده می‌شود."],
    denied: [
      "این بخش برای زبان‌آموزان و معلم‌های تأییدشده ۳ مرحله‌ای است",
      "اگر حساب مدرس دارید، با تکمیل فرآیند تأیید ۳ مرحله‌ای دسترسی شما به بخش یادگیری باز می‌شود.",
    ],
    offline: ["اتصال اینترنت در دسترس نیست", "بعد از بازگشت اتصال دوباره تلاش کن."],
    error: ["خانه یادگیری بارگیری نشد", "سرویس موقتاً پاسخ نداد. اطلاعات حساب شما تغییری نکرده است."],
    loginAction: "ورود امن",
    homeAction: "بازگشت به صفحه اصلی",
    retry: "تلاش دوباره",
    switch: "English",
  },
  en: {
    loading: ["Preparing your learning home…", "Your mission and steps for today are loading."],
    login: ["Sign in to continue", "Your learning home appears only after a secure sign-in."],
    denied: ["This area is for learner accounts", "Your current role cannot access this learning home."],
    offline: ["You are offline", "Retry when your connection returns."],
    error: ["Your learning home did not load", "The service did not respond. Your account data is unchanged."],
    loginAction: "Secure sign in",
    homeAction: "Return home",
    retry: "Try again",
    switch: "فارسی",
  },
} as const;

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10.5V20h13v-9.5M9.5 20v-5h5v5" /></>,
    twin: <><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-5.04z" /><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-5.04z" /><circle cx="12" cy="12" r="1.5" /><path d="m19 4 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" /></>,
    learn: <><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v18H7.5A3.5 3.5 0 0 0 4 23.5Z" /><path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H13v18h3.5a3.5 3.5 0 0 1 3.5 3.5Z" /></>,
    video: <><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></>,
    practice: <><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="10" y1="15" x2="14" y2="15" /></>,
    teachers: <><path d="M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" /><path d="M2.5 21a7 7 0 0 1 14 0M17 8.5a3.2 3.2 0 0 1 0 6.2M18 16.5a5.3 5.3 0 0 1 3.5 4.5" /></>,
    account: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>,
    bell: <><path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
    fire: <><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3.5z" /></>,
    zap: <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></>,
    school: <><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>,
  };

  return (
    <svg className="learner-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Gate({
  kind,
  locale,
  retry,
}: {
  kind: "loading" | "login" | "denied" | "offline" | "error";
  locale: Locale;
  retry: () => void;
}) {
  const copy = gateCopy[locale];
  const content = copy[kind];

  return (
    <main
      className="learner-gate"
      dir={locale === "fa" ? "rtl" : "ltr"}
      lang={locale}
      aria-busy={kind === "loading"}
    >
      <section className="learner-gate__card" aria-live="polite">
        <div className="learner-gate__header">
          <EndooraWordmark />
        </div>
        <span className="learner-gate__symbol" aria-hidden="true">E</span>
        <h1>{content[0]}</h1>
        <p>{content[1]}</p>
        {kind === "login" ? (
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Link className="learner-button learner-button--primary" href="/auth/login">
              {copy.loginAction}
            </Link>
            <Link className="learner-button learner-button--secondary" href="/account">
              {locale === "fa" ? "مشاهده حساب کاربری 👤" : "View Account 👤"}
            </Link>
          </div>
        ) : null}
        {kind === "denied" ? (
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Link className="learner-button learner-button--primary" href="/teacher/verification">
              {locale === "fa" ? "تکمیل تأیید ۳ مرحله‌ای مدرس" : "Complete 3-Stage Verification"}
            </Link>
            <Link className="learner-button learner-button--secondary" href="/">
              {copy.homeAction}
            </Link>
          </div>
        ) : null}
        {kind === "offline" || kind === "error" ? (
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Button className="learner-button learner-button--primary" type="button" onClick={retry}>
              {copy.retry}
            </Button>
            <Link className="learner-button learner-button--secondary" href="/account">
              {locale === "fa" ? "مشاهده حساب کاربری 👤" : "View Account 👤"}
            </Link>
          </div>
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
}: {
  href: string;
  label: string;
  icon: IconName;
  active: boolean;
  badge?: string;
}) {
  return (
    <Link
      className="learner-nav__item"
      data-active={active ? "true" : "false"}
      href={href}
      aria-current={active ? "page" : undefined}
    >
      <Icon name={icon} />
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex: 1, gap: "0.35rem" }}>
        <span>{label}</span>
        {badge ? (
          <span
            className="learner-nav__badge"
            style={{
              fontSize: "0.62rem",
              fontWeight: 800,
              padding: "0.1rem 0.42rem",
              borderRadius: "9999px",
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #d946ef 100%)",
              color: "#ffffff",
              letterSpacing: "0.04em",
              boxShadow: "0 2px 8px rgba(139, 92, 246, 0.45)",
              display: "inline-flex",
              alignItems: "center",
              lineHeight: 1.2,
              flexShrink: 0,
            }}
          >
            {badge}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

const PUBLIC_DOCK_PREFIXES = [
  "/books",
  "/placement",
  "/lessons",
  "/courses",
  "/ielts",
  "/high-school",
  "/skills",
];

const STANDALONE_PREFIXES = [
  ...PUBLIC_DOCK_PREFIXES,
  "/en/placement",
  "/en/lessons",
  "/en/courses",
  "/en/ielts",
  "/en/high-school",
  "/en/skills",
];

function isLearnerRouteActive(currentPath: string, targetHref: string) {
  if (targetHref === "/twin") {
    return currentPath === "/twin" || currentPath.startsWith("/twin/");
  }
  if (targetHref === "/dashboard") {
    if (currentPath.startsWith("/dashboard/classes")) return false;
    return (
      currentPath === "/dashboard" ||
      currentPath === "/today" ||
      currentPath.startsWith("/dashboard/")
    );
  }
  if (targetHref === "/learn/video") {
    return currentPath === "/learn/video" || currentPath.startsWith("/learn/video/");
  }
  if (targetHref === "/learn") {
    if (currentPath.startsWith("/learn/video")) return false;
    return (
      currentPath === "/learn" ||
      currentPath.startsWith("/learn/") ||
      currentPath === "/path" ||
      currentPath.startsWith("/path/") ||
      currentPath === "/high-school" ||
      currentPath.startsWith("/high-school/") ||
      currentPath === "/courses" ||
      currentPath.startsWith("/courses/") ||
      currentPath === "/lessons" ||
      currentPath.startsWith("/lessons/")
    );
  }
  if (targetHref === "/leitner" || targetHref === "/practice-ai") {
    return (
      currentPath === "/leitner" ||
      currentPath.startsWith("/leitner/") ||
      currentPath === "/practice-ai" ||
      currentPath.startsWith("/practice-ai/") ||
      currentPath === "/practice" ||
      currentPath.startsWith("/practice/") ||
      currentPath === "/mistakes" ||
      currentPath.startsWith("/mistakes/")
    );
  }
  if (targetHref === "/dashboard/classes" || targetHref === "/teachers") {
    return (
      currentPath === "/dashboard/classes" ||
      currentPath.startsWith("/dashboard/classes/") ||
      currentPath === "/teachers" ||
      currentPath.startsWith("/teachers/") ||
      currentPath === "/my-teachers" ||
      currentPath.startsWith("/my-teachers/") ||
      currentPath === "/classes" ||
      currentPath.startsWith("/classes/") ||
      currentPath === "/classroom" ||
      currentPath.startsWith("/classroom/") ||
      currentPath === "/bookings" ||
      currentPath.startsWith("/bookings/") ||
      currentPath === "/assignments" ||
      currentPath.startsWith("/assignments/")
    );
  }
  if (targetHref === "/account") {
    return (
      currentPath === "/account" ||
      currentPath.startsWith("/account/") ||
      currentPath === "/achievements" ||
      currentPath.startsWith("/achievements/") ||
      currentPath === "/badges" ||
      currentPath.startsWith("/badges/") ||
      currentPath === "/grades" ||
      currentPath.startsWith("/grades/") ||
      currentPath === "/progress" ||
      currentPath.startsWith("/progress/")
    );
  }
  if (targetHref === "/books" || targetHref === "/downloads") {
    return (
      currentPath === "/books" ||
      currentPath.startsWith("/books/") ||
      currentPath === "/downloads" ||
      currentPath.startsWith("/downloads/")
    );
  }
  return currentPath === targetHref || currentPath.startsWith(`${targetHref}/`);
}

const DEFAULT_DEMO_LEARNER: LearnerHome = {
  user_id: "student_10482",
  greeting_name: "علی رضایی",
  preferred_locale: "fa",
  dashboard_state: "returning",
  primary_action: {
    id: "continue_mission",
    href: "/learn",
    title_fa: "ادامه یادگیری",
    title_en: "Continue Learning",
    description_fa: "آمادگی امتحان نهایی پایه دوازدهم",
    description_en: "Grade 12 final exam preparation",
    reason_fa: "استمرار در یادگیری",
    reason_en: "Consistent learning",
  },
  today_mission: null,
  path_progress_percent: 78,
  path_steps: [
    { id: "placement", label_fa: "تعیین سطح", label_en: "Placement", state: "complete" },
    { id: "personal_path", label_fa: "مسیر نهایی ۲۰", label_en: "Path", state: "current" },
    { id: "daily_growth", label_fa: "رشد روزانه", label_en: "Daily Growth", state: "locked" },
  ],
  path_message_fa: "مسیر پیشرفت امتحان نهایی دوازدهم فعال است.",
  path_message_en: "Grade 12 final exam path active.",
  skills: [
    { id: "grammar", label_fa: "گرامر", label_en: "Grammar", status_fa: "تسلط ۹۲٪", status_en: "92% Mastered" },
    { id: "vocabulary", label_fa: "واژگان", label_en: "Vocabulary", status_fa: "تسلط ۸۸٪", status_en: "88% Mastered" },
    { id: "listening", label_fa: "شنیداری", label_en: "Listening", status_fa: "تسلط ۸۵٪", status_en: "85% Mastered" },
    { id: "reading", label_fa: "درک مطلب", label_en: "Reading", status_fa: "تسلط ۸۰٪", status_en: "80% Mastered" },
  ],
  srs_available: true,
  srs_due_count: 5,
  assignment: null,
  next_class: null,
  active_course: null,
  xp_available: true,
  xp: 1420,
  streak_days: 7,
  notifications_available: true,
  notification_count: 5,
  limitations_fa: [],
  limitations_en: [],
  generated_at: "2026-11-11T00:00:00.000Z",
};

function subscribeToAvatar(refresh: () => void) {
  window.addEventListener(AVATAR_CHANGE_EVENT, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(AVATAR_CHANGE_EVENT, refresh);
    window.removeEventListener("storage", refresh);
  };
}

function rememberLocale(locale: Locale) {
  document.cookie = `endoora_journey_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function LearnerShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathnameHook = usePathname();
  const currentPath =
    pathnameHook ||
    (typeof window !== "undefined" ? window.location.pathname : "");
  const pathname = currentPath;
  const isStandaloneRoute = STANDALONE_PREFIXES.some(
    (prefix) => currentPath === prefix || currentPath.startsWith(`${prefix}/`)
  );
  const isSkillsGameRoute = /^\/skills\/[^/]+\/game(\/|$)/.test(pathname);
  const isPublicDockRoute = !isSkillsGameRoute && PUBLIC_DOCK_PREFIXES.some(
    (prefix) => currentPath === prefix || currentPath.startsWith(`${prefix}/`)
  );
  const isAccountRoute = currentPath.startsWith("/account");
  const [data, setData] = useState<LearnerHome | null>(() => (isAccountRoute ? DEFAULT_DEMO_LEARNER : null));
  const [locale, setLocale] = useState<Locale>("fa");
  const [localeError, setLocaleError] = useState("");
  const [status, setStatus] = useState<
    "loading" | "ready" | "login" | "denied" | "offline" | "error"
  >(() => (isAccountRoute ? "ready" : "loading"));
  const [reloadKey, setReloadKey] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const avatarId = useSyncExternalStore(subscribeToAvatar, getStoredAvatarId, () => "owl");
  const activeAvatar = getAvatarById(avatarId);

  useEffect(() => {
    if (!isStandaloneRoute) return;
    const controller = new AbortController();
    void fetchLearnerHome(controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setActiveUserId(result.user_id);
      setTwinLearnerScope(result.user_id);
      if ((isSkillsGameRoute || isPublicDockRoute) && result.preferred_locale === "fa" && result.viewer_role === "learner") {
        setData(result);
        setLocale("fa");
        setStatus("ready");
      } else {
        setData(null);
      }
    }).catch(() => {
      if (!controller.signal.aborted) {
        setTwinLearnerScope(null);
        setData(null);
      }
    });
    return () => controller.abort();
  }, [isStandaloneRoute, isSkillsGameRoute, isPublicDockRoute, pathname]);

  useEffect(() => {
    if (isStandaloneRoute) return;
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "fa" ? "rtl" : "ltr";
  }, [locale, isStandaloneRoute]);

  useEffect(() => {
    const activePath =
      pathnameHook ||
      (typeof window !== "undefined" ? window.location.pathname : "");
    if (
      STANDALONE_PREFIXES.some(
        (prefix) => activePath === prefix || activePath.startsWith(`${prefix}/`)
      )
    ) {
      return;
    }
    const controller = new AbortController();
    let mounted = true;

    async function load() {
      if (!navigator.onLine) {
        if (activePath.startsWith("/account") || currentPath.startsWith("/account")) {
          setData((prev) => prev ?? DEFAULT_DEMO_LEARNER);
          setStatus("ready");
          return;
        }
        setStatus("offline");
        return;
      }

      if (!isAccountRoute) {
        setStatus("loading");
      }

      try {
        const result = await fetchLearnerHome(controller.signal);
        if (!mounted) return;
        setActiveUserId(result.user_id);
        setTwinLearnerScope(result.user_id);
        setData(result);
        setLocale(result.preferred_locale ?? "fa");
        setStatus("ready");
      } catch (error) {
        if (!mounted || controller.signal.aborted) return;

        // If currently on /account, /books, or /downloads, NEVER block the student with the error gate!
        if (
          activePath.startsWith("/account") ||
          currentPath.startsWith("/account") ||
          activePath.startsWith("/books") ||
          currentPath.startsWith("/books") ||
          activePath.startsWith("/downloads") ||
          currentPath.startsWith("/downloads")
        ) {
          setData((prev) => prev ?? DEFAULT_DEMO_LEARNER);
          setStatus("ready");
          return;
        }

        const errObj = error as { status?: number; name?: string } | null;
        const errStatus =
          error instanceof DashboardApiError
            ? error.status
            : typeof errObj?.status === "number"
              ? errObj.status
              : null;

        if (errStatus === 401) {
          setActiveUserId(null);
          setStatus("login");
          return;
        }
        if (error instanceof DashboardApiError && error.status === 403) {
          setStatus("denied");
          return;
        }
        setStatus(!navigator.onLine ? "offline" : "error");
      }
    }

    void load();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [reloadKey, isStandaloneRoute, pathnameHook, currentPath, isAccountRoute]);

  useEffect(() => {
    // Already authenticated editors own their offline draft and reconnect lifecycle.
    if (isStandaloneRoute || (locale === "fa" && status === "ready" &&
        data?.viewer_role === "learner" &&
        (currentPath === "/writing" || currentPath.startsWith("/assignments/")))) return;
    const online = () => setReloadKey((value) => value + 1);
    const offline = () => setStatus("offline");
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);

    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, [currentPath, data?.viewer_role, isStandaloneRoute, locale, status]);

  async function handleLocaleChange(nextLocale: Locale) {
    const previousLocale = locale;
    setLocale(nextLocale);
    setLocaleError("");
    if (!data) return;

    try {
      await persistPreferredLocale(nextLocale);
      rememberLocale(nextLocale);
      setData((current) => current ? { ...current, preferred_locale: nextLocale } : current);
    } catch {
      setLocale(previousLocale);
      setLocaleError(labels[previousLocale].localeError);
    }
  }

  const value = data ? { data, locale, setLocale: handleLocaleChange } : null;

  if (isStandaloneRoute && !(isSkillsGameRoute && status === "ready" && value?.data.viewer_role === "learner" && locale === "fa")) {
    const showPublicDock =
      isPublicDockRoute &&
      status === "ready" &&
      value?.data.viewer_role === "learner" &&
      locale === "fa" &&
      value.data !== DEFAULT_DEMO_LEARNER;
    return (
      <>
        {children}
        {showPublicDock ? <PersianDockOverlay pathname={pathname} /> : null}
      </>
    );
  }

  if (status !== "ready" || !value) {
    const gateKind = status === "ready" ? "error" : status;
    return (
      <div className="learner-shell" dir={locale === "fa" ? "rtl" : "ltr"} lang={locale}>
        <Gate
          kind={gateKind}
          locale={locale}
          retry={() => setReloadKey((current) => current + 1)}
        />
      </div>
    );
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await endooraApi<null>("/auth/logout/", {
        method: "POST",
        json: {},
      });
      setActiveUserId(null);
      setTwinLearnerScope(null);
      router.replace("/auth/login");
    } catch {
      setLoggingOut(false);
      setLocaleError(locale === "fa" ? "خروج تأیید نشد. دوباره تلاش کنید." : "Sign-out failed. Please retry.");
    }
  }

  const t = labels[locale];
  if (locale === "fa" && value.data !== DEFAULT_DEMO_LEARNER) {
    return (
      <LearnerContext.Provider value={value}>
        <PersianStudy key={value.data.user_id} owner={value.data.user_id}>
        <PersianPanel
          data={value.data}
          pathname={pathname}
          avatar={activeAvatar.symbol}
          onLogout={() => void handleLogout()}
          loggingOut={loggingOut}
          error={localeError}
          immersive={isSkillsGameRoute}
        >
          <StudentSurface.Provider value={isSkillsGameRoute}>{children}</StudentSurface.Provider>
        </PersianPanel>
        </PersianStudy>
      </LearnerContext.Provider>
    );
  }
  const studentShortId = value.data.user_id ? `EN-${value.data.user_id.slice(-6).toUpperCase()}` : "EN-10482";
  const currentLevel = Math.max(1, Math.floor((value.data.xp || 0) / 200) + 1);

  const navItems = [
    { href: "/dashboard", label: t.home, icon: "home" as const },
    { href: "/twin", label: t.twin, icon: "twin" as const, badge: "AI" },
    { href: "/learn", label: t.learn, icon: "learn" as const },
    { href: "/learn/video", label: t.videoCourses, icon: "video" as const },
    { href: "/leitner", label: t.practice, icon: "practice" as const },
    { href: "/dashboard/classes", label: t.teachers, icon: "teachers" as const },
    { href: "/account", label: t.account, icon: "account" as const },
    { href: "/books", label: t.downloads, icon: "download" as const },
  ];

  return (
    <LearnerContext.Provider value={value}>
      <div className="learner-shell" dir={locale === "fa" ? "rtl" : "ltr"} lang={locale}>
        <a className="learner-skip-link" href="#learner-main">
          {locale === "fa" ? "پرش به محتوای اصلی" : "Skip to main content"}
        </a>

        {/* Global Endoora Header (هدر سراسری و رسمی ایندورا) */}
        <PublicHeader
          locale={locale}
          currentPath={pathname}
          sectionThemeOverride="student"
          onLocaleChange={(nextLocale) => void handleLocaleChange(nextLocale)}
          hideAuthActions
          extraActions={
            <StudentHeaderControls
              userId={value.data.user_id}
              greetingName={value.data.greeting_name}
              pathname={pathname}
              locale={locale}
              avatar={activeAvatar.symbol}
              isVerifiedTeacher={Boolean(value.data.is_verified_teacher)}
              onLogout={() => void handleLogout()}
              loggingOut={loggingOut}
            />
          }
        />

        {/* Desktop Modern Glassmorphic Right Sidebar (سایدبار سمت راست با مشخصات دانش‌آموز) */}
        <aside className="learner-sidebar" aria-label={locale === "fa" ? "سایدبار مشخصات و ناوبری" : "Student profile and navigation sidebar"}>
          {/* 1. Student Profile Card (کارت شیشه‌ای مشخصات دانش‌آموز) */}
          <div className="learner-profile-card">
            <div className="learner-profile-card__top">
              <div
                className="learner-profile-card__avatar-box"
                aria-hidden="true"
                style={{
                  background: activeAvatar.gradient,
                  boxShadow: `0 4px 12px ${activeAvatar.glow}`,
                  border: `2px solid ${activeAvatar.borderColor}`,
                  fontSize: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span>{activeAvatar.symbol}</span>
                <span className="learner-profile-card__online-indicator" title={locale === "fa" ? "آنلاین" : "Online"} />
              </div>

              <div className="learner-profile-card__info">
                <strong className="learner-profile-card__name">
                  {value.data.greeting_name || (locale === "fa" ? "زبان‌آموز ایندورا" : "Endoora Learner")}
                </strong>
                <span className="learner-profile-card__id">
                  {locale === "fa" ? "شناسه: " : "ID: "}
                  <bdi>{studentShortId}</bdi>
                </span>
              </div>
            </div>

            <div className="learner-profile-card__chips">
              <span className="learner-profile-chip learner-profile-chip--tier">
                <span className="learner-profile-chip__dot" />
                {locale === "fa" ? `سطح ${currentLevel}` : `Tier ${currentLevel}`}
              </span>
              <span className="learner-profile-chip learner-profile-chip--membership">
                {value.data.is_verified_teacher
                  ? locale === "fa"
                    ? "مدرس تأیید ۳ مرحله‌ای ✓"
                    : "3-Stage Verified Teacher ✓"
                  : locale === "fa"
                    ? "عضویت فعال"
                    : "Active Member"}
              </span>
            </div>

            {value.data.is_verified_teacher ? (
              <Link
                href="/teacher"
                className="learner-profile-card__edit-btn"
                style={{ marginBottom: "0.5rem" }}
              >
                <span>{locale === "fa" ? "بازگشت به پنل مدرس" : "Back to Teacher Panel"}</span>
                <span aria-hidden="true">{locale === "fa" ? "←" : "→"}</span>
              </Link>
            ) : null}

            <Link href="/account" className="learner-profile-card__edit-btn">
              <span>{locale === "fa" ? "مشاهده و ویرایش مشخصات" : "View & Edit Profile"}</span>
              <span aria-hidden="true">{locale === "fa" ? "←" : "→"}</span>
            </Link>
          </div>

          <div className="learner-sidebar__divider" aria-hidden="true" />

          {/* 2. Organized Navigation Menu (ناوبری مرتب و شیک) */}
          <nav className="learner-nav" aria-label={locale === "fa" ? "ناوبری زبان‌آموز" : "Learner navigation"}>
            <span className="learner-nav__category-label">
              {locale === "fa" ? "منوی اصلی" : "Main Menu"}
            </span>
            {navItems.map((item) => (
              <NavItem
                key={item.href}
                {...item}
                active={isLearnerRouteActive(pathname, item.href)}
              />
            ))}
          </nav>

          {/* 3. Sidebar Footer */}
          <div className="learner-sidebar__footer">
            <button
              type="button"
              className="learner-nav__item learner-nav__item--logout"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              aria-label={t.logout}
            >
              <Icon name="logout" />
              <span>{loggingOut ? t.loggingOut : t.logout}</span>
            </button>
            <p className="learner-sidebar__note">
              {locale === "fa" ? "هر روز، یک قدم روشن و مؤثر." : "Every day, one clear step."}
            </p>
          </div>
        </aside>

        {localeError ? <p className="learner-locale-error" role="alert">{localeError}</p> : null}

        {/* Main Content Area */}
        <main className="learner-main" id="learner-main">
          {children}
        </main>

        {/* Mobile Floating Bottom Navigation Dock */}
        <nav className="learner-bottom-nav" aria-label={locale === "fa" ? "ناوبری سریع موبایل" : "Mobile quick navigation"}>
          {navItems.filter(item => ["/dashboard","/learn","/leitner","/dashboard/classes","/account"].includes(item.href)).map((item) => (
            <NavItem
              key={item.href}
              {...item}
              active={isLearnerRouteActive(pathname, item.href)}
            />
          ))}
        </nav>
      </div>
    </LearnerContext.Provider>
  );
}
