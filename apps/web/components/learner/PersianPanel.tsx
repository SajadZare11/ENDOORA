"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import type { LearnerHome } from "@/lib/learner-dashboard";
import { PublicHeader } from "../marketing/PublicHeader";
import { ThemeToggle } from "../theme/ThemeToggle";
import styles from "./persian-panel.module.css";
import { SchoolProvider, SchoolBell } from "./PersianSchool";
import { getScopedStorageKey } from "@/lib/client-storage";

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

const resources = [
  ["یادگیری", [["/path","مسیر یادگیری"],["/learn/grammar","گرامر خودمونی"],["/courses","دوره‌ها"],["/learn/video","درس‌های ویدیویی"],
    ["/books","کتاب‌ها"],["/leitner","واژگان من"],["/practice","تمرین مهارت‌ها"],["/mistakes","مرور اشتباهات"]]],
  ["تمرین زبان", [["/pronunciation","مکالمه و تلفظ"],["/writing","تمرین نوشتن"],["/listening","تمرین شنیداری"]]],
  ["کلاس و مدرس", [["/dashboard/classes","کلاس‌ها و تقویم"],["/my-teachers","مدرس‌های من"],["/assignments","تکالیف"],["/grades","نمره‌ها"]]],
  ["ارزیابی و پیشرفت", [["/placement","تعیین سطح"],["/twin","وضعیت یادگیری من"],["/achievements","دستاوردها"],
    ["/high-school","امتحان نهایی"],["/ielts","آیلتس"]]],
] as const;

type PanelProps = {
  data: LearnerHome;
  pathname: string;
  avatar: ReactNode;
  onEnglish: () => void;
  onLogout: () => void;
  loggingOut: boolean;
  error: string;
  children: ReactNode;
};

export function PersianPanel({ data, pathname, avatar, onEnglish, onLogout, loggingOut, error, children }: PanelProps) {
  const header = useRef<HTMLElement>(null);
  const route = pathname.startsWith("/dashboard/classes") ? "classes" : pathname.split("/")[1];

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

  const closeHeaderMenus = () => {
    header.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
      menu.open = false;
    });
  };

  useEffect(() => {
    closeHeaderMenus();
  }, [pathname]);

  useEffect(() => {
    const closeMenus = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      header.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        if (event instanceof KeyboardEvent) menu.querySelector("summary")?.focus();
        else if (event.target instanceof Node && menu.contains(event.target)) return;
        menu.open = false;
      });
    };
    const keepSingleMenuOpen = (event: Event) => {
      const opened = event.target;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
      if (!header.current?.contains(opened)) return;
      header.current.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        if (menu !== opened) menu.open = false;
      });
    };
    document.addEventListener("pointerdown", closeMenus);
    document.addEventListener("focusin", closeMenus);
    document.addEventListener("keydown", closeMenus);
    document.addEventListener("toggle", keepSingleMenuOpen, true);
    return () => {
      document.removeEventListener("pointerdown", closeMenus);
      document.removeEventListener("focusin", closeMenus);
      document.removeEventListener("keydown", closeMenus);
      document.removeEventListener("toggle", keepSingleMenuOpen, true);
    };
  }, []);

  const headerControls = (
    <div className={styles.headerControls}>
      <details className={styles.tools}>
        <summary aria-label="همه ابزارها" title="همه ابزارها">
          <PanelIcon name="tools" />
          <span className={styles.toolsLabel}>ابزارها</span>
        </summary>
        <div className={styles.resources}>
          <div className={styles.resourcesHead}>
            <strong>همه ابزارهای پنل دانش‌آموز</strong>
            <span>دسترسی سریع به بخش‌های یادگیری، تمرین و کلاس‌ها</span>
          </div>
          <div className={styles.resourcesGrid}>
            {resources.map(([title, items]) => (
              <section key={title}>
                <strong>{title}</strong>
                {items.map(([href, label]) => (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    aria-current={pathname === href ? "page" : undefined}
                    onClick={closeHeaderMenus}
                  >
                    {label}
                  </Link>
                ))}
              </section>
            ))}
          </div>
        </div>
      </details>

      <SchoolBell />

      <details className={styles.profile}>
        <summary aria-label="حساب کاربری" title={data.greeting_name || "حساب کاربری"}>
          <span className={styles.avatar} aria-hidden="true">{avatar}</span>
          <span className={styles.name}>{data.greeting_name}</span>
          <span className={styles.chevron} aria-hidden="true">
            <PanelIcon name="down" />
          </span>
        </summary>
        <div className={styles.menu}>
          <div className={styles.profileHead}>
            <span className={styles.avatar} aria-hidden="true">{avatar}</span>
            <div className={styles.profileMeta}>
              <strong><bdi>{data.greeting_name}</bdi></strong>
              <span>پنل دانش‌آموز</span>
            </div>
          </div>
          <div className={styles.menuDivider} aria-hidden="true" />
          <Link href="/dashboard" onClick={closeHeaderMenus}>داشبورد پنل</Link>
          <Link href="/account" onClick={closeHeaderMenus}>حساب کاربری و تنظیمات</Link>
          {data.is_verified_teacher && (
            <Link href="/teacher" onClick={closeHeaderMenus}>پنل مدرس</Link>
          )}
          <Link href="/" onClick={closeHeaderMenus}>صفحه اصلی سایت</Link>
          <div className={styles.menuDivider} aria-hidden="true" />
          <button type="button" onClick={onEnglish} lang="en">English</button>
          <div className={styles.theme}>
            <span>حالت تاریک</span>
            <ThemeToggle />
          </div>
          <div className={styles.menuDivider} aria-hidden="true" />
          <button
            type="button"
            className={styles.logoutBtn}
            disabled={loggingOut}
            onClick={onLogout}
          >
            {loggingOut ? "در حال خروج…" : "خروج از حساب"}
          </button>
        </div>
      </details>
    </div>
  );

  return (
    <SchoolProvider owner={data.user_id}><div className={`learner-shell ${styles.panel}`} dir="rtl" lang="fa">
      <a className="learner-skip-link" href="#learner-main">پرش به محتوای اصلی</a>
      <PublicHeader
        locale="fa"
        currentPath={pathname}
        hideAuthActions
        fullWidth
        headerRef={header}
        extraActions={headerControls}
      />
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="پنل دانش‌آموز">
          {sections.map(([icon, label, href, routes]) => (
            <Link key={href} href={href} aria-current={routes.some((item) => item === route) ? "page" : undefined}>
              <PanelIcon name={icon} />{label}
            </Link>
          ))}
        </nav>
        <main className={styles.main} id="learner-main">
          {["books","high-school"].includes(route) && <Link href="/learn" className={styles.back}>بازگشت به یادگیری</Link>}
          {error && <p role="alert">{error}</p>}
          {children}
        </main>
      </div>
    </div></SchoolProvider>
  );
}
