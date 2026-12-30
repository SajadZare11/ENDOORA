"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_SITE_CONTENT, type SiteContentData } from "../../lib/site-cms-content";

import {
  localizedPath,
  type PublicLocale,
} from "../../lib/public-site";
import {
  GOAL_TRACKS,
  GoalJourneyNavigator,
  type GoalKey,
} from "./GoalJourneyNavigator";
import {
  buildRevealStyle,
  scrollRevealClass,
  useScrollReveal,
} from "../ui/ScrollReveal";
import { HomeDoor } from "./HomeDoor";
import hero from "./home-door.module.css";
import styles from "./marketing.module.css";

const DEFAULT_HERO_COPY = {
  fa: {
    subtitle:
      "سطح واقعی مهارت‌هات رو بشناس، منابع مناسب خودت رو پیدا کن و با همراهی مدرس‌های ایندورا، قدم‌به‌قدم پیشرفت کن.",
    primaryCtaLabel: "شروع تعیین سطح رایگان",
    primaryCtaHref: "/placement",
    secondaryCtaLabel: "مشاهدهٔ نمونه کارنامه",
  },
  en: {
    subtitle:
      "Check your level in each skill, find resources that fit and take the next step with an Endoora teacher.",
    primaryCtaLabel: "Start free placement",
    primaryCtaHref: "/placement",
    secondaryCtaLabel: "View sample report",
  },
} as const;

const FALLBACK_CMS_TITLES = new Set([
  DEFAULT_SITE_CONTENT.hero.titleFa,
  DEFAULT_SITE_CONTENT.hero.titleEn,
  "انگلیسی رو راحت، خودمانی و هوشمند یاد بگیر",
  "Master English with Smart, Friendly Guidance",
  "ایندورا، انگلیسی راحت و هوشمند",
]);

export function HomePage({ locale }: { locale: PublicLocale }) {
  const isFa = locale === "fa";
  const [selectedGoal, setSelectedGoal] = useState<GoalKey>("general");
  const [publishedTitle, setPublishedTitle] = useState<{ fa?: string; en?: string } | null>(null);
  const [cmsHero, setCmsHero] = useState<SiteContentData["hero"] | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch("/backend/api/admin-ops/cms/public/")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!ignore && (json?.content || json?.live)) {
          const content: SiteContentData = json.content || json.live;
          if (!content.hero || (content.version ?? 1) <= 1) return;
          setCmsHero(content.hero);
          const customFa =
            content.hero.titleFa && !FALLBACK_CMS_TITLES.has(content.hero.titleFa.trim())
              ? content.hero.titleFa.trim()
              : undefined;
          const customEn =
            content.hero.titleEn && !FALLBACK_CMS_TITLES.has(content.hero.titleEn.trim())
              ? content.hero.titleEn.trim()
              : undefined;
          if (customFa || customEn) {
            setPublishedTitle({ fa: customFa, en: customEn });
          }
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const report = useRef<HTMLDialogElement>(null);
  const trustItem0Ref = useScrollReveal<HTMLAnchorElement>({
    delay: 0,
    mobileDelay: 0,
    distance: 18,
    mobileDistance: 12,
    duration: 460,
    mobileDuration: 360,
    revealOnLoad: true,
  });
  const trustItem1Ref = useScrollReveal<HTMLAnchorElement>({
    delay: 70,
    mobileDelay: 0,
    distance: 18,
    mobileDistance: 12,
    duration: 460,
    mobileDuration: 360,
    revealOnLoad: true,
  });
  const trustItem2Ref = useScrollReveal<HTMLAnchorElement>({
    delay: 140,
    mobileDelay: 0,
    distance: 18,
    mobileDistance: 12,
    duration: 460,
    mobileDuration: 360,
    revealOnLoad: true,
  });
  const subtitle = isFa ? cmsHero?.subtitleFa : cmsHero?.subtitleEn;
  const originalSubtitle = isFa ? DEFAULT_SITE_CONTENT.hero.subtitleFa : DEFAULT_SITE_CONTENT.hero.subtitleEn;
  const openReport = () => report.current?.showModal();
  const secondaryLabel = isFa ? cmsHero?.secondaryCtaLabelFa : cmsHero?.secondaryCtaLabelEn;
  const defaultLabel = isFa ? DEFAULT_SITE_CONTENT.hero.secondaryCtaLabelFa : DEFAULT_SITE_CONTENT.hero.secondaryCtaLabelEn;
  const customLink = cmsHero?.secondaryCtaHref && (
    cmsHero.secondaryCtaHref !== DEFAULT_SITE_CONTENT.hero.secondaryCtaHref ||
    (secondaryLabel && secondaryLabel !== defaultLabel)
  );

  const activeGoalTrack =
    GOAL_TRACKS.find((track) => track.id === selectedGoal) ?? GOAL_TRACKS[0];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Endoora",
    url: locale === "fa" ? "https://endoora.ir/" : "https://endoora.ir/en",
    inLanguage: locale === "fa" ? "fa-IR" : "en",
    description: isFa
      ? "یادگیری خودمانی، راحت و هوشمند زبان انگلیسی در اندورا"
      : "A Persian-first English learning system for Iranian learners",
    about: [
      "General English",
      "High School English",
      "IELTS",
      "Daily Mission",
      "Mistake Genome",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <section className={hero.hero} aria-labelledby="home-title">
        <div className={hero.stage}>
          <div className={hero.copy}>
            <div className={hero.intro}>
              {isFa ? "یادگیری زبان انگلیسی با ایندورا" : "Learn English with Endoora"}
            </div>
            <h1 id="home-title">
              {publishedTitle?.[locale] ||
                (isFa ? (
                  <>
                    انگلیسی را با یک
                    <br />
                    <em>مسیر روشن شروع کن.</em>
                  </>
                ) : (
                  <>
                    A clear path
                    <br />
                    <em>to better English.</em>
                  </>
                ))}
            </h1>
            <p>{subtitle && subtitle !== originalSubtitle ? subtitle : DEFAULT_HERO_COPY[locale].subtitle}</p>
            <div className={hero.actions}>
              <Link
                className={hero.primary}
                href={
                  cmsHero?.primaryCtaHref
                    ? localizedPath(locale, cmsHero.primaryCtaHref)
                    : localizedPath(locale, DEFAULT_HERO_COPY[locale].primaryCtaHref)
                }
              >
                {isFa
                  ? cmsHero?.primaryCtaLabelFa || DEFAULT_HERO_COPY.fa.primaryCtaLabel
                  : cmsHero?.primaryCtaLabelEn || DEFAULT_HERO_COPY.en.primaryCtaLabel}
                <span aria-hidden="true">{isFa ? "←" : "→"}</span>
              </Link>
              {customLink && cmsHero ? (
                <Link className={hero.secondary} href={cmsHero.secondaryCtaHref}>
                  {secondaryLabel || defaultLabel}
                </Link>
              ) : (
                <button className={hero.secondary} type="button" onClick={openReport} aria-haspopup="dialog">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M6 3h8l5 5v13H5V3h1Zm8 0v6m-6 4h8m-8 4h6" />
                  </svg>
                  {DEFAULT_HERO_COPY[locale].secondaryCtaLabel}
                </button>
              )}
            </div>
          </div>
          <HomeDoor locale={locale} />
        </div>
        <div className={hero.trust}>
          <Link
            ref={trustItem0Ref}
            className={scrollRevealClass}
            style={buildRevealStyle({
              delay: 0,
              mobileDelay: 0,
              distance: 18,
              mobileDistance: 12,
              duration: 460,
              mobileDuration: 360,
            })}
            href={localizedPath(locale, "/placement")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="2" width="16" height="20" rx="3" />
              <path d="M8 8h8M8 12h8M8 16h4" />
            </svg>
            <span>
              <strong>{isFa ? "تعیین سطح بر اساس CEFR" : "CEFR placement"}</strong>
              <small>{isFa ? "سطحت رو در شش مهارت بسنج" : "Check your level across six skills"}</small>
            </span>
          </Link>
          <Link
            ref={trustItem1Ref}
            className={scrollRevealClass}
            style={buildRevealStyle({
              delay: 70,
              mobileDelay: 0,
              distance: 18,
              mobileDistance: 12,
              duration: 460,
              mobileDuration: 360,
            })}
            href={localizedPath(locale, "/teachers")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="7" r="4.3" />
              <path d="M3 22v-2a9 7 0 0 1 18 0v2" />
            </svg>
            <span>
              <strong>{isFa ? "آشنایی با مدرس‌ها" : "Meet the teachers"}</strong>
              <small>
                {isFa ? "تخصص و سابقهٔ مدرس‌ها رو ببین" : "Explore experience and specialties"}
              </small>
            </span>
          </Link>
          <Link
            ref={trustItem2Ref}
            className={scrollRevealClass}
            style={buildRevealStyle({
              delay: 140,
              mobileDelay: 0,
              distance: 18,
              mobileDistance: 12,
              duration: 460,
              mobileDuration: 360,
            })}
            href={localizedPath(locale, "/pricing")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="1.5" y="4" width="21" height="16" rx="3" />
              <path d="M2 9h20M5 15h6" />
            </svg>
            <span>
              <strong>{isFa ? "تعرفه‌های شفاف" : "Transparent pricing"}</strong>
              <small>{isFa ? "هزینه و امکانات هر طرح رو ببین" : "Check prices and included features"}</small>
            </span>
          </Link>
        </div>
        <dialog ref={report} className={hero.report} aria-labelledby="example-title">
          <form method="dialog">
            <h2 id="example-title">{isFa ? "نمونهٔ کارنامه" : "Sample report"}</h2>
            <button type="submit" aria-label={isFa ? "بستن" : "Close"}>
              ×
            </button>
          </form>
          <p>
            {isFa
              ? "این مثال فرضی است. برای این زبان‌آموز، تمرین مکالمه و نگارش در اولویت است."
              : "This fictional learner would benefit most from speaking and writing practice."}
          </p>
          <dl>
            {[
              { fa: "واژگان", en: "Vocabulary", level: "B2" },
              { fa: "گرامر", en: "Grammar", level: "B1" },
              { fa: "خواندن", en: "Reading", level: "B2" },
              { fa: "شنیدن", en: "Listening", level: "B1" },
              { fa: "مکالمه", en: "Speaking", level: "A2" },
              { fa: "نگارش", en: "Writing", level: "A2" },
            ].map((skill) => (
              <div key={skill.en}>
                <dt>{isFa ? skill.fa : skill.en}</dt>
                <dd dir="ltr">{skill.level}</dd>
              </div>
            ))}
          </dl>
        </dialog>
      </section>

      <section id="how"
        className={`${styles.section} ${styles.loopSection} ${styles.navigatorSection}`}
        data-goal-theme={activeGoalTrack.theme}
        aria-labelledby="goal-navigator-heading"
      >
        <GoalJourneyNavigator
          locale={locale}
          selectedGoal={selectedGoal}
          onSelectGoal={setSelectedGoal}
        />
      </section>
    </>
  );
}
