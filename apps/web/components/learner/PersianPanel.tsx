"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { LearnerHome } from "@/lib/learner-dashboard";
import { PublicHeader } from "../marketing/PublicHeader";
import { StudentHeaderControls } from "./StudentHeaderControls";
import styles from "./persian-panel.module.css";
import { SchoolProvider } from "./PersianSchool";
import { getScopedStorageKey } from "@/lib/client-storage";

const DOCK_CHANGE_EVENT = "endoora:panel-dock-change";
const FOCUS_ROUTES = new Set(["exam", "writing", "listening", "pronunciation", "roleplay", "voice"]);
const dockFallbackState = new Map<string, boolean>();

function subscribeToDockState(refresh: () => void) {
  window.addEventListener(DOCK_CHANGE_EVENT, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(DOCK_CHANGE_EVENT, refresh);
    window.removeEventListener("storage", refresh);
  };
}

function readDockCollapsed(key: string): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === "1") return true;
    if (raw === "0") return false;
  } catch {
    // Fall back to in-memory preference when storage is restricted.
  }
  return dockFallbackState.get(key) ?? false;
}

const paths = {
  idea: "M9 17h6m-5 4h4M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8",
  audio: "M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  edit: "m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4",
  video: "M3 6h12v12H3zM15 10l6-3v10l-6-3",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l3 2",
  copy: "M8 8h12v13H8zM15 5V3H4v13h1",
  home: "M3 10 12 3l9 7v11h-7v-7h-4v7H3z",
  learn: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  review: "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2",
  classes: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-14 5h3m4 0h3",
  progress: "M4 20v-6m8 6V9m8 11V4",
  work: "M6 3h9l4 4v14H5V3h1m8 0v5h5m-10 5h6m-6 4h4",
  arrow: "M19 12H5m6-6-6 6 6 6",
  next: "M15 5l-7 7 7 7",
  down: "M6 9l6 6 6-6",
  dockOpen: "M8 12l4-4 4 4M6 16.5h12",
  check: "m4 12 5 5L20 6",
  tools: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
};

export type PanelIconName = keyof typeof paths;

export function PanelIcon({ name }: { name: PanelIconName }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const sections = [
  ["home", "خانه", "/dashboard", ["dashboard", "today"]],
  ["learn", "یادگیری", "/learn", ["learn", "path", "books", "high-school", "listening", "writing", "voice", "pronunciation", "roleplay", "skills", "courses", "lessons", "ielts"]],
  ["review", "مرور", "/review", ["review", "leitner", "vocabulary", "mistakes", "practice", "practice-ai"]],
  ["classes", "کلاس‌ها", "/dashboard/classes", ["assignments", "grades", "my-teachers", "exam", "classes", "teachers", "classroom", "bookings"]],
  ["progress", "پیشرفت", "/progress", ["progress", "twin", "badges", "achievements", "placement"]],
] as const;

type PanelProps = {
  data: LearnerHome;
  pathname: string;
  avatar: ReactNode;
  onLogout: () => void;
  loggingOut: boolean;
  error: string;
  immersive?: boolean;
  children: ReactNode;
};

function getActivePanelRoute(pathname: string) {
  return pathname.startsWith("/dashboard/classes") ? "classes" : pathname.split("/")[1];
}

function PanelDock({
  route,
  dockCollapsed,
  onToggle,
}: {
  route: string;
  dockCollapsed: boolean;
  onToggle: (nextCollapsed: boolean) => void;
}) {
  return (
    <>
      <nav
        className={styles.nav}
        aria-label="پنل دانش‌آموز"
        data-collapsed={dockCollapsed ? "true" : "false"}
      >
        <button
          type="button"
          className={styles.dockCollapseBtn}
          onClick={() => onToggle(true)}
          aria-label="جمع کردن منوی پنل"
          title="جمع کردن منو"
        >
          <PanelIcon name="down" />
        </button>
        <span className={styles.dockDivider} aria-hidden="true" />
        {sections.map(([icon, label, href, routes]) => (
          <Link key={href} href={href} aria-current={routes.some((item) => item === route) ? "page" : undefined}>
            <PanelIcon name={icon} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <button
        type="button"
        className={styles.dockReopenBtn}
        data-visible={dockCollapsed ? "true" : "false"}
        onClick={() => onToggle(false)}
        aria-label="باز کردن منوی پنل دانش‌آموز"
        aria-expanded={!dockCollapsed}
        aria-hidden={!dockCollapsed}
        tabIndex={dockCollapsed ? 0 : -1}
        title="باز کردن منوی پنل"
      >
        <PanelIcon name="dockOpen" />
      </button>
    </>
  );
}

export function PersianDockOverlay({ pathname }: { pathname: string }) {
  const route = getActivePanelRoute(pathname);
  const [expandedPath, setExpandedPath] = useState<string | null>(null);
  const dockCollapsed = expandedPath !== pathname;

  return (
    <div className={styles.dockOverlay} dir="rtl" lang="fa">
      <PanelDock
        route={route}
        dockCollapsed={dockCollapsed}
        onToggle={(nextCollapsed) => setExpandedPath(nextCollapsed ? null : pathname)}
      />
    </div>
  );
}

export function PersianPanel({ data, pathname, avatar, onLogout, loggingOut, error, immersive = false, children }: PanelProps) {
  const route = getActivePanelRoute(pathname);
  const isHighSchoolSkills = pathname === "/skills/school" || pathname.startsWith("/skills/school/");
  const isFocusRoute = FOCUS_ROUTES.has(route);
  const dockStorageKey = getScopedStorageKey("panel_dock_collapsed", data.user_id);
  const savedCollapsed = useSyncExternalStore(
    subscribeToDockState,
    () => readDockCollapsed(dockStorageKey),
    () => false,
  );
  const [focusExpandedPath, setFocusExpandedPath] = useState<string | null>(null);
  const dockCollapsed = isFocusRoute ? focusExpandedPath !== pathname : savedCollapsed;

  function setDockCollapsed(nextCollapsed: boolean) {
    if (isFocusRoute) {
      setFocusExpandedPath(nextCollapsed ? null : pathname);
      return;
    }
    dockFallbackState.set(dockStorageKey, nextCollapsed);
    try {
      window.localStorage.setItem(dockStorageKey, nextCollapsed ? "1" : "0");
    } catch {
      // Ignore storage restriction; fallback cache preserves state.
    }
    window.dispatchEvent(new Event(DOCK_CHANGE_EVENT));
  }

  // Lists often finish loading after the browser has tried restoring scroll.
  useEffect(() => {
    if (!["/learn","/books","/high-school","/grades","/assignments","/dashboard/classes","/progress"].includes(pathname)) return;
    const key = getScopedStorageKey("return_scroll:"+pathname, data.user_id);
    function remember(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== location.origin || link.pathname === pathname || event.ctrlKey || event.metaKey) return;
      if (!link.closest("#learner-main") || link.target === "_blank") return;
      try { sessionStorage.setItem(key, JSON.stringify([window.scrollY, Date.now()])); } catch { /* Optional. */ }
    }
    let observer: ResizeObserver | undefined;
    try {
      const [y, time] = JSON.parse(sessionStorage.getItem(key) || "[]");
      sessionStorage.removeItem(key);
      if (!location.hash && y > 0 && Date.now() - time < 1800000) {
        observer = new ResizeObserver(() => {
          if (document.documentElement.scrollHeight < y + innerHeight) return;
          window.scrollTo(0, y);
          observer?.disconnect();
        });
        observer.observe(document.body);
      }
    } catch { /* Native history restoration still works without storage. */ }
    const cancel = () => observer?.disconnect();
    const timer = setTimeout(cancel, 4000);
    window.addEventListener("pointerdown", cancel);
    window.addEventListener("wheel", cancel);
    document.addEventListener("click", remember, true);
    return () => {
      cancel(); clearTimeout(timer);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("wheel", cancel);
      document.removeEventListener("click", remember, true);
    };
  }, [data.user_id, pathname]);

  return (
    <SchoolProvider owner={data.user_id}><div className={`learner-shell ${styles.panel}`} dir="rtl" lang="fa">
      <a className="learner-skip-link" href="#learner-main">پرش به محتوای اصلی</a>
      <PublicHeader
        locale="fa"
        currentPath={pathname}
        sectionThemeOverride="student"
        hideAuthActions
        extraActions={
          <StudentHeaderControls
            userId={data.user_id}
            greetingName={data.greeting_name}
            pathname={pathname}
            locale="fa"
            avatar={avatar}
            isVerifiedTeacher={Boolean(data.is_verified_teacher)}
            onLogout={onLogout}
            loggingOut={loggingOut}
          />
        }
      />
      {immersive ? (
        <main className={styles.immersiveMain} id="learner-main">
          <div className={styles.immersiveBar}>
            <Link href="/learn?tab=skills" className={styles.back}>
              <PanelIcon name="arrow" />
              بازگشت به باشگاه مهارت‌ها
            </Link>
            <Link href="/skills" className={styles.immersiveSecondary}>
              همه بازی‌های مهارتی
            </Link>
          </div>
          {error && <p role="alert">{error}</p>}
          {children}
        </main>
      ) : (
        <div className={styles.layout} data-dock-collapsed={dockCollapsed ? "true" : "false"}>
          <main className={styles.main} id="learner-main">
            {(["books", "high-school"].includes(route) || isHighSchoolSkills) && (
              <Link href="/learn" className={styles.back}>بازگشت به یادگیری</Link>
            )}
            {route === "skills" && !isHighSchoolSkills && (
              <Link href="/learn?tab=skills" className={styles.back}>بازگشت به باشگاه مهارت‌ها</Link>
            )}
            {error && <p role="alert">{error}</p>}
            {children}
          </main>
          <PanelDock route={route} dockCollapsed={dockCollapsed} onToggle={setDockCollapsed} />
        </div>
      )}
    </div></SchoolProvider>
  );
}
