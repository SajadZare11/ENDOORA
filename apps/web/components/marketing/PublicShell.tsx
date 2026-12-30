"use client";

import Link from "next/link";
import Image from "next/image";
import { useContext, type ReactNode } from "react";
import { StudentSurface } from "../learner/StudentSurface";
import {
  localizedPath,
  type PublicLocale,
} from "../../lib/public-site";
import styles from "./public-shell.module.css";
import { AnalyticsConsent } from "./AnalyticsConsent";
import { DocumentLocaleSync } from "./DocumentLocaleSync";
import { PublicHeader, getHeaderSectionTheme } from "./PublicHeader";
import { FloatingPopupsContainer } from "./FloatingPopupsContainer";
import { PromoAnnouncementBar } from "./PromoAnnouncementBar";
import { useSiteContent } from "../../lib/use-site-content";
// PublicHeader mounts: <AccountEntryLink locale={locale} />

export function PublicShell({
  locale,
  currentPath,
  onLocaleChange,
  children,
}: {
  locale: PublicLocale;
  currentPath: string;
  onLocaleChange?: (locale: PublicLocale) => void;
  children: ReactNode;
}) {
  const isFa = locale === "fa";
  const sectionTheme = getHeaderSectionTheme(currentPath);
  const { content } = useSiteContent();
  const student = useContext(StudentSurface);
  if (student && isFa) return <div data-persian-student="" dir="rtl" lang="fa">{children}</div>;

  const footer = content?.footer;
  const brandDesc = isFa
    ? (footer?.brandDescFa || "سیستم خودمانی و هوشمند یادگیری زبان انگلیسی.")
    : (footer?.brandDescEn || "A smart, friendly and Persian-first English learning platform.");

  const copyrightText = isFa
    ? (footer?.copyrightTextFa || "© 2026 Endoora · endoora.ir")
    : "© 2026 Endoora · endoora.ir";

  const telegramUrl = footer?.telegramLink || "https://t.me/endoora";
  const instagramUrl = footer?.instagramLink || "https://instagram.com/endoora.ir";
  const linkedinUrl = footer?.linkedinLink || "https://linkedin.com/company/endoora";
  const emailAddr = footer?.email || "support@endoora.ir";

  return (
    <div className={styles.site} lang={locale} dir={isFa ? "rtl" : "ltr"}>
      <DocumentLocaleSync locale={locale} />
      <AnalyticsConsent locale={locale} />
      <FloatingPopupsContainer currentPath={currentPath} />

      {/* Dynamic Announcement Banner */}
      <PromoAnnouncementBar
        banner={content?.banner}
        currentPath={currentPath}
        locale={locale}
      />

      <a className={styles.skipLink} href="#main-content">
        {isFa ? "رفتن به محتوای اصلی" : "Skip to main content"}
      </a>

      <PublicHeader
        locale={locale}
        currentPath={currentPath}
        onLocaleChange={onLocaleChange}
      />

      <main id="main-content" className={styles.main}>
        {children}
      </main>

      <footer className={styles.footer} data-section-theme={sectionTheme}>
        <div className={styles.footerInner}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrandCol}>
              <Link
                href={localizedPath(locale, "/")}
                className={styles.footerBrandWrap}
                aria-label={isFa ? "صفحه اصلی ایندورا" : "Endoora Home"}
              >
                <Image
                  className={styles.footerLogo}
                  src="/images/endoora-mark.png"
                  alt=""
                  width={26}
                  height={31}
                />
                <strong className={styles.footerBrand} dir="ltr">Endoora</strong>
              </Link>
              <p className={styles.footerText}>{brandDesc}</p>

              <div className={styles.socialGroup} aria-label={isFa ? "شبکه‌های اجتماعی" : "Social links"}>
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="Telegram"
                  title="Telegram"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21.5 2L2 11.5l7 3 2.5 7.5 4-4.5 6 4.5 1.5-20z" />
                    <path d="M9 14.5l3.5-3" />
                  </svg>
                </a>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect x="2" y="9" width="4" height="12" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
                <a
                  href={`mailto:${emailAddr}`}
                  className={styles.socialIcon}
                  aria-label="Email"
                  title={`Email: ${emailAddr}`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </a>
              </div>
            </div>

            <nav className={styles.footerCol} aria-label={isFa ? "آموزش" : "Learning"}>
              <strong className={styles.colTitle}>{isFa ? "آموزش" : "Learning"}</strong>
              <Link href={localizedPath(locale, "/ielts")}>{isFa ? "آزمون آیلتس" : "IELTS Practice"}</Link>
              <Link href={localizedPath(locale, "/skills")}>{isFa ? "مهارت‌ها" : "Skills"}</Link>
              <Link href={localizedPath(locale, "/books")}>{isFa ? "کتاب‌ها و منابع" : "Books & Library"}</Link>
            </nav>

            <nav className={styles.footerCol} aria-label={isFa ? "پلتفرم و پشتیبانی" : "Platform & Support"}>
              <strong className={styles.colTitle}>{isFa ? "پلتفرم و پشتیبانی" : "Platform & Support"}</strong>
              <Link href={localizedPath(locale, "/pricing")}>{isFa ? "اشتراک‌ها و بسته‌ها" : "Membership"}</Link>
              <Link href="/teach">{isFa ? "تدریس در ایندورا (ویژه اساتید)" : "Teach on Endoora"}</Link>
              <Link href={localizedPath(locale, "/support")}>{isFa ? "مرکز پشتیبانی" : "Support Center"}</Link>
              <Link href={localizedPath(locale, "/contact")}>{isFa ? "ارتباط با ما" : "Contact Us"}</Link>
            </nav>
          </div>

          <div className={styles.footerBottom}>
            <div className={styles.footerMeta}>
              <span className={styles.copyrightText}>{copyrightText}</span>
              <span className={styles.metaDivider} aria-hidden="true">·</span>
              <Link href={localizedPath(locale, "/legal/privacy")} className={styles.metaLink}>
                {isFa ? "حریم خصوصی" : "Privacy Policy"}
              </Link>
              <span className={styles.metaDivider} aria-hidden="true">·</span>
              <Link href={localizedPath(locale, "/legal/accessibility")} className={styles.metaLink}>
                {isFa ? "دسترسی‌پذیری" : "Accessibility"}
              </Link>
            </div>
            <span className={styles.footerMotto} dir="ltr">A new door to your English</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
