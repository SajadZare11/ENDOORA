"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { endooraApi } from "@/lib/endoora-api";
import { setActiveUserId } from "@/lib/client-storage";
import { setTwinLearnerScope } from "@/lib/ai/learner-twin-store";
import {
  AVATAR_CHANGE_EVENT,
  getAvatarById,
  getStoredAvatarId,
} from "@/lib/student-avatars";
import { ThemeToggle } from "../theme/ThemeToggle";
import { SchoolBell, SchoolProvider, useOptionalSchool } from "./PersianSchool";
import styles from "./student-header-controls.module.css";

const RESOURCES = [
  [
    "یادگیری",
    [
      ["/learn", "مسیر یادگیری"],
      ["/path", "برنامه و کتاب پیشنهادی"],
      ["/learn/grammar", "گرامر خودمونی"],
      ["/courses", "دوره‌ها"],
      ["/learn/video", "درس‌های ویدیویی"],
      ["/books", "کتاب‌ها"],
      ["/leitner", "واژگان من"],
      ["/practice", "تمرین مهارت‌ها"],
      ["/mistakes", "مرور اشتباهات"],
    ],
  ],
  [
    "تمرین زبان",
    [
      ["/pronunciation", "مکالمه و تلفظ"],
      ["/writing", "تمرین نوشتن"],
      ["/listening", "تمرین شنیداری"],
    ],
  ],
  [
    "کلاس و مدرس",
    [
      ["/dashboard/classes", "کلاس‌ها و تقویم"],
      ["/my-teachers", "مدرس‌های من"],
      ["/assignments", "تکالیف"],
      ["/grades", "نمره‌ها"],
    ],
  ],
  [
    "ارزیابی و پیشرفت",
    [
      ["/placement", "تعیین سطح"],
      ["/twin", "وضعیت یادگیری من"],
      ["/achievements", "دستاوردها"],
      ["/high-school", "امتحان نهایی"],
      ["/ielts", "آیلتس"],
    ],
  ],
] as const;

const COPY = {
  fa: {
    toolsAria: "همه ابزارها",
    toolsTitle: "همه ابزارهای پنل دانش‌آموز",
    toolsSubtitle: "دسترسی سریع به بخش‌های یادگیری، تمرین و کلاس‌ها",
    accountAria: "حساب کاربری",
    panelSubtitle: "پنل دانش‌آموز",
    dashboard: "داشبورد پنل",
    accountSettings: "حساب کاربری و تنظیمات",
    teacherPanel: "پنل مدرس",
    siteHome: "صفحه اصلی سایت",
    darkMode: "حالت تاریک",
    logout: "خروج از حساب",
    loggingOut: "در حال خروج…",
    logoutFailed: "خروج تأیید نشد. دوباره تلاش کنید.",
  },
  en: {
    toolsAria: "All tools",
    toolsTitle: "All Student Panel Tools",
    toolsSubtitle: "Quick access to learning, practice, and classes",
    accountAria: "Account",
    panelSubtitle: "Student Panel",
    dashboard: "Panel Dashboard",
    accountSettings: "Account & Settings",
    teacherPanel: "Teacher Panel",
    siteHome: "Site Home",
    darkMode: "Dark mode",
    logout: "Log out",
    loggingOut: "Logging out…",
    logoutFailed: "Sign-out failed. Please retry.",
  },
} as const;

const GREETING_CACHE_PREFIX = "endoora:student_greeting_name:";

export function cacheStudentGreetingName(userId: string, name: string) {
  if (typeof window === "undefined" || !userId || !name.trim()) return;
  try {
    sessionStorage.setItem(`${GREETING_CACHE_PREFIX}${userId}`, name.trim());
  } catch {
    // Ignore storage restriction.
  }
}

export function getCachedStudentGreetingName(userId: string): string | null {
  if (typeof window === "undefined" || !userId) return null;
  try {
    return sessionStorage.getItem(`${GREETING_CACHE_PREFIX}${userId}`);
  } catch {
    return null;
  }
}

function subscribeToAvatar(refresh: () => void) {
  window.addEventListener(AVATAR_CHANGE_EVENT, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(AVATAR_CHANGE_EVENT, refresh);
    window.removeEventListener("storage", refresh);
  };
}

export type StudentHeaderControlsProps = {
  userId: string;
  greetingName: string;
  pathname: string;
  locale?: "fa" | "en";
  avatar?: ReactNode;
  isVerifiedTeacher?: boolean;
  onLogout?: () => void;
  loggingOut?: boolean;
  onError?: (message: string) => void;
  onLoggedOut?: () => void;
};

function ControlsInner({
  userId,
  greetingName,
  pathname,
  locale = "fa",
  avatar,
  isVerifiedTeacher = false,
  onLogout,
  loggingOut,
  onError,
  onLoggedOut,
}: StudentHeaderControlsProps) {
  const router = useRouter();
  const controlsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);

  const [profileOpenPath, setProfileOpenPath] = useState<string | null>(null);
  const [internalLoggingOut, setInternalLoggingOut] = useState(false);
  const profileOpen = profileOpenPath === pathname;

  const avatarId = useSyncExternalStore(
    subscribeToAvatar,
    getStoredAvatarId,
    () => "owl",
  );
  const resolvedAvatar = avatar ?? getAvatarById(avatarId).symbol;
  const resolvedGreetingName =
    greetingName || getCachedStudentGreetingName(userId) || (locale === "fa" ? "زبان‌آموز" : "Student");
  const isLoggingOut = loggingOut ?? internalLoggingOut;
  const t = COPY[locale];

  useEffect(() => {
    if (greetingName) {
      cacheStudentGreetingName(userId, greetingName);
    }
  }, [userId, greetingName]);

  const clearHoverCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const getHeaderRoot = useCallback((): HTMLElement | null => {
    return controlsRef.current?.closest("header") ?? controlsRef.current;
  }, []);

  const closeHeaderDetails = useCallback(
    (except?: HTMLDetailsElement) => {
      const root = getHeaderRoot();
      root?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        if (menu !== except) menu.open = false;
      });
    },
    [getHeaderRoot],
  );

  const closeAllMenus = useCallback(() => {
    clearHoverCloseTimer();
    setProfileOpenPath(null);
    closeHeaderDetails();
  }, [clearHoverCloseTimer, closeHeaderDetails]);

  useEffect(() => {
    return () => clearHoverCloseTimer();
  }, [clearHoverCloseTimer]);

  useEffect(() => {
    clearHoverCloseTimer();
    closeHeaderDetails();
  }, [pathname, clearHoverCloseTimer, closeHeaderDetails]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      const root = getHeaderRoot();
      if (!(target instanceof Node)) return;

      if (profileRef.current && !profileRef.current.contains(target)) {
        clearHoverCloseTimer();
        setProfileOpenPath(null);
      }

      root?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        if (!menu.contains(target)) menu.open = false;
      });
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      const root = getHeaderRoot();
      if (!(target instanceof Node)) return;

      if (profileRef.current && !profileRef.current.contains(target)) {
        clearHoverCloseTimer();
        setProfileOpenPath(null);
      }

      root?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        if (!menu.contains(target)) menu.open = false;
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const root = getHeaderRoot();
      const focusInsideProfile =
        document.activeElement instanceof Node &&
        Boolean(profileRef.current?.contains(document.activeElement));

      if (profileOpen) {
        clearHoverCloseTimer();
        setProfileOpenPath(null);
        if (focusInsideProfile) {
          profileButtonRef.current?.focus();
        }
      }

      root?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        const focusInsideMenu =
          document.activeElement instanceof Node && menu.contains(document.activeElement);
        menu.open = false;
        if (focusInsideMenu) {
          menu.querySelector("summary")?.focus();
        }
      });
    };

    const onDetailsToggle = (event: Event) => {
      const opened = event.target;
      const root = getHeaderRoot();
      if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
      if (!root?.contains(opened)) return;
      clearHoverCloseTimer();
      setProfileOpenPath(null);
      closeHeaderDetails(opened);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("toggle", onDetailsToggle, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("toggle", onDetailsToggle, true);
    };
  }, [clearHoverCloseTimer, closeHeaderDetails, getHeaderRoot, profileOpen]);

  const handleProfilePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    clearHoverCloseTimer();
    if (!profileOpen) {
      hoverOpenedAtRef.current = Date.now();
      closeHeaderDetails();
      setProfileOpenPath(pathname);
    }
  };

  const handleProfilePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    clearHoverCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setProfileOpenPath(null);
      closeTimerRef.current = null;
    }, 180);
  };

  const handleProfileToggle = () => {
    clearHoverCloseTimer();
    if (profileOpen) {
      if (Date.now() - hoverOpenedAtRef.current < 300) {
        return;
      }
      setProfileOpenPath(null);
      return;
    }
    closeHeaderDetails();
    setProfileOpenPath(pathname);
  };

  const handleLogout = async () => {
    if (onLogout) {
      onLogout();
      return;
    }
    if (internalLoggingOut) return;
    setInternalLoggingOut(true);
    try {
      await endooraApi<null>("/auth/logout/", {
        method: "POST",
        json: {},
      });
      try {
        sessionStorage.removeItem(`${GREETING_CACHE_PREFIX}${userId}`);
      } catch {
        // Ignore storage restriction.
      }
      setActiveUserId(null);
      setTwinLearnerScope(null);
      closeAllMenus();
      onLoggedOut?.();
      router.replace("/auth/login");
    } catch {
      setInternalLoggingOut(false);
      onError?.(t.logoutFailed);
    }
  };

  return (
    <div
      ref={controlsRef}
      className={styles.headerControls}
      data-student-header-controls=""
    >
      {/* 1. Four-squares tools icon (no label text) */}
      <details className={styles.tools}>
        <summary aria-label={t.toolsAria} title={t.toolsAria}>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
          </svg>
        </summary>
        <div className={styles.resources}>
          <div className={styles.resourcesHead}>
            <strong>{t.toolsTitle}</strong>
            <span>{t.toolsSubtitle}</span>
          </div>
          <div className={styles.resourcesGrid}>
            {RESOURCES.map(([title, items]) => (
              <section key={title}>
                <strong>{title}</strong>
                {items.map(([href, label]) => (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    aria-current={pathname === href ? "page" : undefined}
                    onClick={closeAllMenus}
                  >
                    {label}
                  </Link>
                ))}
              </section>
            ))}
          </div>
        </div>
      </details>

      {/* 2. Bell notifications icon (no label text) */}
      <SchoolBell />

      {/* 3. Avatar icon (hover on desktop + click/tap on mobile/keyboard, no username/chevron) */}
      <div
        ref={profileRef}
        className={styles.profile}
        data-open={profileOpen ? "true" : "false"}
        onPointerEnter={handleProfilePointerEnter}
        onPointerLeave={handleProfilePointerLeave}
      >
        <button
          ref={profileButtonRef}
          type="button"
          className={styles.avatarTrigger}
          aria-label={t.accountAria}
          title={resolvedGreetingName || t.accountAria}
          aria-haspopup="menu"
          aria-expanded={profileOpen}
          onClick={handleProfileToggle}
        >
          <span className={styles.avatar} aria-hidden="true">
            {resolvedAvatar}
          </span>
        </button>

        {profileOpen ? (
          <div className={styles.menuWrap}>
            <div className={styles.menu} role="menu" aria-label={t.accountAria}>
              <div className={styles.profileHead}>
                <span className={styles.avatar} aria-hidden="true">
                  {resolvedAvatar}
                </span>
                <div className={styles.profileMeta}>
                  <strong>
                    <bdi>{resolvedGreetingName}</bdi>
                  </strong>
                  <span>{t.panelSubtitle}</span>
                </div>
              </div>
              <div className={styles.menuDivider} aria-hidden="true" />
              <Link href="/dashboard" role="menuitem" onClick={closeAllMenus}>
                {t.dashboard}
              </Link>
              <Link href="/account" role="menuitem" onClick={closeAllMenus}>
                {t.accountSettings}
              </Link>
              {isVerifiedTeacher ? (
                <Link href="/teacher" role="menuitem" onClick={closeAllMenus}>
                  {t.teacherPanel}
                </Link>
              ) : null}
              <Link href="/" role="menuitem" onClick={closeAllMenus}>
                {t.siteHome}
              </Link>
              <div className={styles.menuDivider} aria-hidden="true" />
              <div className={styles.theme}>
                <span>{t.darkMode}</span>
                <ThemeToggle />
              </div>
              <div className={styles.menuDivider} aria-hidden="true" />
              <button
                type="button"
                role="menuitem"
                className={styles.logoutBtn}
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
              >
                {isLoggingOut ? t.loggingOut : t.logout}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function StudentHeaderControls(props: StudentHeaderControlsProps) {
  const existingSchool = useOptionalSchool();
  if (existingSchool) {
    return <ControlsInner {...props} />;
  }
  return (
    <SchoolProvider owner={props.userId}>
      <ControlsInner {...props} />
    </SchoolProvider>
  );
}
