"use client";

import Link from "next/link";
import Image from "next/image";
import type { ReactNode, Ref } from "react";
import {
  localizedPath,
  type PublicLocale,
} from "../../lib/public-site";
import styles from "./public-shell.module.css";
import { AccountActions, useAccountSession } from "./AccountEntryLink";
import {
  StudentHeaderControls,
  getCachedStudentGreetingName,
} from "../learner/StudentHeaderControls";

export const PUBLIC_NAV = [
  { path: "/skills/school", fa: "زبان دبیرستان", en: "High School English" },
  { path: "/teachers", fa: "مدرس‌ها", en: "Teachers" },
  { path: "/classes", fa: "کلاس‌ها", en: "Classes" },
  { path: "/skills", fa: "مهارت‌ها", en: "Skills" },
  { path: "/learn", fa: "یادگیری", en: "Learn" },
  { path: "/ielts", fa: "IELTS", en: "IELTS" },
  { path: "/books", fa: "کتاب‌ها", en: "Books" },
  { path: "/pricing", fa: "اشتراک", en: "Membership" },
] as const;

export type HeaderSectionTheme =
  | "school"
  | "teachers"
  | "classes"
  | "skills"
  | "learn"
  | "ielts"
  | "pricing"
  | "books"
  | "student"
  | "home";

export function getHeaderSectionTheme(currentPath: string): HeaderSectionTheme {
  if (
    currentPath === "/skills/school" ||
    currentPath.startsWith("/skills/school/") ||
    currentPath === "/high-school" ||
    currentPath.startsWith("/high-school/")
  ) {
    return "school";
  }
  if (currentPath === "/teachers" || currentPath.startsWith("/teachers/")) {
    return "teachers";
  }
  if (currentPath === "/classes" || currentPath.startsWith("/classes/")) {
    return "classes";
  }
  if (currentPath === "/skills" || currentPath.startsWith("/skills/")) {
    return "skills";
  }
  if (currentPath === "/learn" || currentPath.startsWith("/learn/")) {
    return "learn";
  }
  if (currentPath === "/ielts" || currentPath.startsWith("/ielts/")) {
    return "ielts";
  }
  if (currentPath === "/pricing" || currentPath.startsWith("/pricing/")) {
    return "pricing";
  }
  if (currentPath === "/books" || currentPath.startsWith("/books/")) {
    return "books";
  }
  return "home";
}

export function isCurrentRoute(currentPath: string, path: string) {
  if (path === "/") return currentPath === "/";
  if (path === "/skills/school") {
    return (
      currentPath === "/skills/school" ||
      currentPath.startsWith("/skills/school/") ||
      currentPath === "/high-school" ||
      currentPath.startsWith("/high-school/")
    );
  }
  if (path === "/skills") {
    if (currentPath === "/skills/school" || currentPath.startsWith("/skills/school/")) {
      return false;
    }
  }
  return currentPath === path || currentPath.startsWith(`${path}/`);
}

export type PublicHeaderProps = {
  locale: PublicLocale;
  currentPath: string;
  onLocaleChange?: (locale: PublicLocale) => void;
  extraActions?: ReactNode;
  hideAuthActions?: boolean;
  fullWidth?: boolean;
  headerRef?: Ref<HTMLElement>;
  sectionThemeOverride?: HeaderSectionTheme;
};

export function PublicHeader({
  locale,
  currentPath,
  extraActions,
  hideAuthActions = false,
  fullWidth = false,
  headerRef,
  sectionThemeOverride,
}: PublicHeaderProps) {
  const isFa = locale === "fa";
  const sectionTheme = sectionThemeOverride ?? getHeaderSectionTheme(currentPath);
  const [session, setSession] = useAccountSession(!hideAuthActions);
  const authenticatedLearner =
    !hideAuthActions &&
    session.kind === "authenticated" &&
    session.account.role === "learner"
      ? session.account
      : null;
  const hasCompactControls = Boolean(extraActions || authenticatedLearner);
  const showDefaultAuthActions = !hideAuthActions && !authenticatedLearner;

  const learnerUserId = authenticatedLearner?.id
    ? String(authenticatedLearner.id)
    : "";
  const learnerGreetingName = authenticatedLearner
    ? getCachedStudentGreetingName(learnerUserId) ||
      authenticatedLearner.email?.split("@")[0] ||
      (isFa ? "زبان‌آموز" : "Student")
    : "";

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-section-theme={sectionTheme}
      data-panel-mode={fullWidth ? "true" : undefined}
      data-compact-controls={hasCompactControls ? "true" : undefined}
    >
      <div className={styles.headerInner}>
        <Link
          className={styles.brand}
          href={localizedPath(locale, "/")}
          aria-label={isFa ? "Endoora — A new door to your English — صفحه اصلی ایندورا" : "Endoora — A new door to your English — Home"}
        >
          <Image
            className={styles.brandLogo}
            src="/images/endoora-mark.png"
            alt=""
            width={38}
            height={45}
            priority
          />
          <div className={styles.brandCopy}>
            <span className={styles.brandName} dir="ltr">Endoora</span>
            <span className={styles.motto} dir="ltr">A new door to your English.</span>
          </div>
        </Link>

        <nav className={styles.desktopNav} aria-label={isFa ? "ناوبری اصلی" : "Primary navigation"}>
          {PUBLIC_NAV.map((item, index) => {
            const active = isCurrentRoute(currentPath, item.path);
            return (
              <Link
                key={item.path}
                href={localizedPath(locale, item.path)}
                className={active ? styles.navActiveLink : styles.navLink}
                data-home-inlay={sectionTheme === "home" ? index : undefined}
                aria-current={active ? "page" : undefined}
              >
                <span>{isFa ? item.fa : item.en}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          {extraActions}
          {authenticatedLearner ? (
            <StudentHeaderControls
              userId={learnerUserId}
              greetingName={learnerGreetingName}
              pathname={currentPath}
              locale={locale}
              onLoggedOut={() => setSession({ kind: "anonymous" })}
            />
          ) : null}
          {showDefaultAuthActions ? (
            <div className={styles.desktopAuthGroup}>
              <AccountActions
                locale={locale}
                session={session}
                primaryClassName={styles.primaryCta}
                secondaryClassName={styles.secondaryCta}
              />
            </div>
          ) : null}
          <details className={styles.mobileMenu}>
            <summary aria-label={isFa ? "باز کردن منوی اصلی" : "Open main menu"}>
              <span aria-hidden="true" className={styles.menuIcon} />
              <span>{isFa ? "منو" : "Menu"}</span>
            </summary>
            <nav aria-label={isFa ? "ناوبری موبایل" : "Mobile navigation"}>
              <div className={styles.mobileNavLinks}>
                {PUBLIC_NAV.map((item) => (
                  <Link
                    key={item.path}
                    href={localizedPath(locale, item.path)}
                    className={isCurrentRoute(currentPath, item.path) ? styles.mobileActiveLink : undefined}
                    aria-current={isCurrentRoute(currentPath, item.path) ? "page" : undefined}
                    onClick={(event) => {
                      event.currentTarget.closest("details")?.removeAttribute("open");
                    }}
                  >
                    {isFa ? item.fa : item.en}
                  </Link>
                ))}
              </div>
              {showDefaultAuthActions ? (
                <div className={styles.mobileAuthSection}>
                  <AccountActions
                    locale={locale}
                    session={session}
                    primaryClassName={styles.mobilePrimaryCta}
                    secondaryClassName={styles.mobileSecondaryCta}
                    mobile
                  />
                </div>
              ) : null}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
