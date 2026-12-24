"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_SITE_CONTENT, type SiteContentData } from "../../lib/site-cms-content";

import {
  homeCopy,
  localizedPath,
  type PublicLocale,
} from "../../lib/public-site";
import {
  GOAL_TRACKS,
  GoalJourneyNavigator,
  type GoalKey,
} from "./GoalJourneyNavigator";
import { WaitlistForm } from "./WaitlistForm";
import styles from "./marketing.module.css";

const DEFAULT_HERO_COPY = {
  fa: {
    subtitle:
      "توی چند دقیقه رایگان تعیین سطح شو، بهترین کتاب آموزشی متناسب با خودت رو بگیر و با کلاس‌های آنلاین و تمرین‌های روزانه ۱۰ دقیقه‌ای، راحت انگلیسی صحبت کن.",
    primaryCtaLabel: "شروع تعیین سطح رایگان",
    primaryCtaHref: "/placement",
    secondaryCtaLabel: "انتخاب هدف و مسیر یادگیری",
    secondaryCtaHref: "#how",
  },
  en: {
    subtitle:
      "Endoora turns your level, goals, and learning patterns into one clear path—from placement to daily practice and teacher guidance.",
    primaryCtaLabel: "Start free placement",
    primaryCtaHref: "/placement",
    secondaryCtaLabel: "Find my learning path",
    secondaryCtaHref: "#how",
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
  const [selectedStepIndex, setSelectedStepIndex] = useState<number>(0);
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

  const handleSelectGoal = (goal: GoalKey) => {
    setSelectedGoal(goal);
    setSelectedStepIndex(0);
  };

  const handleQuickJumpGoal = (goal: GoalKey) => {
    setSelectedGoal(goal);
    setSelectedStepIndex(0);
    const target = document.getElementById("how");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
      <section className={styles.heroNext}>
        <div className={styles.heroCopy}>
          <h1>
            {publishedTitle?.[locale] || (isFa ? (
              <>
                <span className={`${styles.heroLine} ${styles.heroLine1}`}>
                  <span className={styles.heroBrandWrap}>
                    <span className={styles.heroHexHalo} aria-hidden="true">
                      <span className={styles.heroHexHaloGlow} />
                      <svg
                        className={styles.heroHexSvg}
                        viewBox="0 0 400 240"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <pattern
                            id="endooraHexBase"
                            width="22.517"
                            height="39"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 11.258 0 L 22.517 6.5 L 22.517 19.5 L 11.258 26 L 11.258 39 M 0 6.5 L 11.258 0 M 0 19.5 L 11.258 26"
                              fill="none"
                              className={styles.heroHexPathBase}
                            />
                          </pattern>
                          <pattern
                            id="endooraHexWave"
                            width="22.517"
                            height="39"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 11.258 0 L 22.517 6.5 L 22.517 19.5 L 11.258 26 L 11.258 39 M 0 6.5 L 11.258 0 M 0 19.5 L 11.258 26"
                              fill="none"
                              className={styles.heroHexPathWave}
                            />
                          </pattern>
                        </defs>
                        <rect
                          width="100%"
                          height="100%"
                          fill="url(#endooraHexBase)"
                          className={styles.heroHexGridBase}
                        />
                        <rect
                          width="100%"
                          height="100%"
                          fill="url(#endooraHexWave)"
                          className={styles.heroHexGridWave}
                        />
                      </svg>
                    </span>
                    <svg className={styles.heroSpark} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M12 2C12 7.523 7.523 12 2 12C7.523 12 12 16.477 12 22C12 16.477 16.477 12 22 12C16.477 12 12 7.523 12 2Z"
                        fill="url(#endooraSparkGrad)"
                      />
                      <circle cx="12" cy="12" r="1.5" fill="#ffffff" opacity="0.9" />
                      <defs>
                        <linearGradient id="endooraSparkGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#06b6d4" />
                          <stop offset="1" stopColor="#0284c7" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className={styles.heroBrandText}>ایندورا،</span>
                  </span>
                </span>
                <span className={`${styles.heroLine} ${styles.heroSubHeading}`}>
                  <span className={`${styles.heroSubText} ${styles.heroLine2}`}>انگلیسی راحت</span>
                  <span className={`${styles.heroAccent} ${styles.heroLine3}`}>و&nbsp;هوشمند</span>
                </span>
              </>
            ) : (
              <>Turn English learning into a personal path toward <span className={styles.heroAccent}>real opportunities.</span></>
            ))}
          </h1>
          <p>{isFa ? (cmsHero?.subtitleFa || DEFAULT_HERO_COPY.fa.subtitle) : (cmsHero?.subtitleEn || DEFAULT_HERO_COPY.en.subtitle)}</p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} href={cmsHero?.primaryCtaHref ? localizedPath(locale, cmsHero.primaryCtaHref) : localizedPath(locale, DEFAULT_HERO_COPY[locale].primaryCtaHref)}>
              <span>{isFa ? (cmsHero?.primaryCtaLabelFa || DEFAULT_HERO_COPY.fa.primaryCtaLabel) : (cmsHero?.primaryCtaLabelEn || DEFAULT_HERO_COPY.en.primaryCtaLabel)}</span><span aria-hidden="true">{isFa ? "←" : "→"}</span>
            </Link>
            <Link className={styles.secondaryButton} href={cmsHero?.secondaryCtaHref || DEFAULT_HERO_COPY[locale].secondaryCtaHref}>
              <span>{isFa ? (cmsHero?.secondaryCtaLabelFa || DEFAULT_HERO_COPY.fa.secondaryCtaLabel) : (cmsHero?.secondaryCtaLabelEn || DEFAULT_HERO_COPY.en.secondaryCtaLabel)}</span><span aria-hidden="true">↓</span>
            </Link>
          </div>

          {/* Quick-Jump Goal Selector directly in Hero */}
          <div className={styles.heroQuickGoals} aria-label={isFa ? "انتخاب سریع هدف یادگیری" : "Quick jump by learning goal"}>
            <span className={styles.heroQuickGoalsLabel}>
              {isFa ? "هدفت چیه؟ مستقیم مسیرت رو ببین:" : "What's your goal? Jump straight to your route:"}
            </span>
            <div className={styles.heroQuickChips}>
              {GOAL_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  className={styles.heroQuickChip}
                  data-active={selectedGoal === track.id ? "true" : undefined}
                  data-chip-theme={track.theme}
                  onClick={() => handleQuickJumpGoal(track.id)}
                >
                  <span aria-hidden="true">{track.icon}</span>
                  <span>{isFa ? track.quickChipFa : track.quickChipEn}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.floatingShowcase} aria-label={isFa ? "پیش‌نمایش تعاملی پلتفرم ایندورا" : "Interactive Endoora platform preview"}>
          {/* Ambient backlight glow */}
          <div className={styles.showcaseAura} aria-hidden="true" />
          
          {/* Floating Badge 1: AI Voice Tutor Waveform */}
          <div className={`${styles.floatingBadge} ${styles.badgeVoice}`}>
            <div className={styles.voiceIconBox}>
              <span className={styles.micPulse}>🎙️</span>
            </div>
            <div className={styles.voiceDetails}>
              <div className={styles.voiceTopRow}>
                <span className={styles.voiceTitle}>{isFa ? "تمرین هوشمند تلفظ" : "AI Voice Lab"}</span>
                <span className={styles.voiceScore}>{isFa ? "تمرین گفتار" : "Speaking practice"}</span>
              </div>
              <div className={styles.waveformAnimation} aria-hidden="true">
                <span style={{ height: "14px", animationDelay: "0ms" }} />
                <span style={{ height: "22px", animationDelay: "150ms" }} />
                <span style={{ height: "12px", animationDelay: "300ms" }} />
                <span style={{ height: "26px", animationDelay: "100ms" }} />
                <span style={{ height: "18px", animationDelay: "250ms" }} />
                <span style={{ height: "10px", animationDelay: "350ms" }} />
                <span style={{ height: "20px", animationDelay: "200ms" }} />
              </div>
            </div>
          </div>

          {/* Floating Badge 2: Live Cohort Class Reminder */}
          <div className={`${styles.floatingBadge} ${styles.badgeClass}`}>
            <div className={styles.classIconBox}>👥</div>
            <div className={styles.classDetails}>
              <div className={styles.classTimeRow}>
                <strong>{isFa ? "نمونهٔ کلاس گروهی" : "Example group class"}</strong>
                <span className={styles.timeTag}>{isFa ? "تا ۴ نفر" : "Up to 4"}</span>
              </div>
              <span className={styles.cohortSub}>
                {isFa ? "زمان کلاس با هماهنگی مدرس" : "Arrange a time with a teacher"}
              </span>
            </div>
          </div>

          {/* Main Glassmorphic Canvas Card */}
          <div className={styles.canvasCard}>
            {/* Window Topbar */}
            <div className={styles.canvasHeader}>
              <div className={styles.canvasDots} aria-hidden="true">
                <span className={styles.dotRed} />
                <span className={styles.dotYellow} />
                <span className={styles.dotGreen} />
              </div>
              <div className={styles.canvasStatus}>
                <span className={styles.livePulse} />
                <span>{isFa ? "پیش‌نمایش مسیر یادگیری" : "Learning path preview"}</span>
              </div>
              <span className={styles.canvasTag}>Learner Twin</span>
            </div>

            {/* Profile & Current Level Bar */}
            <div className={styles.canvasProfile}>
              <div className={styles.avatarWrap}>
                <div className={styles.avatarOrb}>
                  <span>E</span>
                </div>
                <div className={styles.avatarInfo}>
                  <div className={styles.avatarTitleRow}>
                    <strong>{isFa ? "شروع یادگیری" : "Getting started"}</strong>
                    <span className={styles.levelBadge}>A1 – C2</span>
                  </div>
                  <span className={styles.goalText}>
                    {isFa ? "نمونهٔ هدف یادگیری · مکالمهٔ روان" : "Example goal · Speaking fluently"}
                  </span>
                </div>
              </div>
              <div className={styles.streakBadge}>
                <span className={styles.streakIcon}>📅</span>
                <div>
                  <strong>{isFa ? "روزانه" : "Daily"}</strong>
                  <small>{isFa ? "تمرین" : "Practice"}</small>
                </div>
              </div>
            </div>

            {/* Interactive Skills Progress Grid */}
            <div className={styles.canvasSkills} role="group"
              aria-label={isFa ? "پیش‌نمایش شواهد یادگیری" : "Learner Twin evidence preview"}>
              <div className={styles.skillsHeading}>
                <span>{isFa ? "گزارش مهارت‌ها" : "Skills report"}</span>
                <span className={styles.accuracyTag}>{isFa ? "در انتظار ارزیابی" : "Awaiting assessment"}</span>
              </div>
              <div className={styles.skillBars}>
                {[
                  { fa: "گفتار", en: "Speaking", textFa: "وضوح و روانی بیان", textEn: "Clarity and fluency" },
                  { fa: "واژگان", en: "Vocabulary", textFa: "کاربرد واژه در جمله", textEn: "Words in context" },
                  { fa: "شنیدار", en: "Listening", textFa: "درک نکات اصلی", textEn: "Main ideas" },
                ].map((skill) => (
                  <div key={skill.en} className={styles.skillRow}>
                    <div className={styles.skillLabelRow}>
                      <span className={styles.skillName}>{isFa ? skill.fa : skill.en}</span>
                      <span className={styles.skillScore}>{isFa ? skill.textFa : skill.textEn}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Recommended Milestone */}
            <div className={styles.milestoneFooter}>
              <div className={styles.milestoneIcon}>📚</div>
              <div className={styles.milestoneText}>
                <strong>{isFa ? "انتخاب کتاب مناسب" : "Coursebook matching"}</strong>
                <small>{isFa ? "پیشنهاد کتاب پس از تعیین سطح" : "Recommendations follow your assessment"}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how"
        className={`${styles.section} ${styles.loopSection} ${styles.navigatorSection}`}
        data-goal-theme={activeGoalTrack.theme}
        aria-labelledby="goal-navigator-heading"
      >
        <GoalJourneyNavigator
          locale={locale}
          selectedGoal={selectedGoal}
          selectedStepIndex={selectedStepIndex}
          onSelectGoal={handleSelectGoal}
          onSelectStep={setSelectedStepIndex}
        />
      </section>

      <section className={styles.humanBand}>
        <div className={styles.humanCopy}>
          <span className={styles.sectionLabel}>{isFa ? "استاد واقعی + هوش مصنوعی" : "AI + human guidance"}</span>
          <h2>
            {isFa ? (
              <>
                <span className={styles.humanNavyText}>یادگیری هوشمند،</span>{" "}
                <span className={styles.humanTealHighlight}>همراهی واقعی</span>
              </>
            ) : (
              "AI for personalization, with human review where it matters"
            )}
          </h2>
          <p>{isFa ? "هر موقع خواستی با هوش مصنوعی تمرین کن و اشکالاتت رو بگیر؛ سر کلاس آنلاین هم استاد باهات کار می‌کنه و بهت بازخورد میده تا سریع‌تر پیشرفت کنی." : "Endoora’s teacher marketplace is built around verification, least-privilege data access, and clear links to learning evidence. AI supports—not replaces—professional judgment."}</p>
          <Link className={styles.textLink} href={localizedPath(locale, "/teachers")}>{isFa ? "دیدن لیست استادها" : "Explore the teacher pathway"}<span aria-hidden="true">{isFa ? "←" : "→"}</span></Link>
        </div>
        <ol className={styles.humanSteps}>
          <li><span>01</span><strong>{isFa ? "سنجش سطح تو" : "Learning evidence"}</strong><small>{isFa ? "دیدن توانایی‌های واقعی" : "Only relevant data"}</small></li>
          <li><span>02</span><strong>{isFa ? "تمرین هوشمند" : "AI suggestion"}</strong><small>{isFa ? "تمرین ۲۴ ساعته" : "With explicit limits"}</small></li>
          <li><span>03</span><strong>{isFa ? "کلاس با استاد" : "Teacher feedback"}</strong><small>{isFa ? "مکالمه و رفع اشکال" : "Within authorized access"}</small></li>
        </ol>
      </section>

      <section id="waitlist" className={styles.waitlist} aria-labelledby="waitlist-heading">
        <div className={styles.waitlistCopy}>
          <h2 id="waitlist-heading">{homeCopy[locale].waitlistTitle}</h2>
          <p>{homeCopy[locale].waitlistBody}</p>
        </div>
        <WaitlistForm locale={locale} source="home" />
      </section>
    </>
  );
}
