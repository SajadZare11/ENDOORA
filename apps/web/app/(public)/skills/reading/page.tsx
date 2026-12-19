"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import {
  ALL_READING_SESSIONS,
  DAILY_READING_SCHEDULE,
  PRACTICAL_RECOMMENDATION_FA,
  READING_LEVELS,
  READING_PRINCIPLES,
  READING_RESOURCES,
  READING_RUBRIC_CRITERIA,
  READING_SCORE_BANDS,
  READING_STEPS,
  READING_SUB_SKILLS,
  SRS_INTERVAL_LABELS_FA,
  THREE_MISTAKES_TO_AVOID_FA,
  ULTIMATE_READING_GOAL_FA,
  WEEKLY_READING_PLAN,
  buildReadingAssessmentPrompt,
  getReadingLevelMeta,
  getReadingSessionById,
  getReadingSessionsByLevel,
  getSessionWordCount,
  type ReadingCefrLevel,
} from "@/data/reading";
import {
  READING_PROGRESS_EVENT,
  addExtensiveReadingLog,
  createEmptyReadingStore,
  deleteExtensiveReadingLog,
  enrollSessionVocabInSrs,
  exportReadingProgressJson,
  getDueSrsCards,
  getLevelReadiness,
  getLevelReadingStats,
  getOverallReadingStats,
  getReadingSessionProgress,
  importReadingProgressJson,
  loadReadingProgress,
  reviewSrsCard,
  toggleManualLevelUpCheck,
  toggleWeeklyPlanDay,
  type ReadingProgressStore,
} from "@/lib/reading/progress";
import styles from "./reading.module.css";

type HubTab = "sessions" | "srs-weekly" | "assessment-resources";

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ReadingProgramHubPage() {
  const [store, setStore] = useState<ReadingProgressStore>(createEmptyReadingStore);
  const [activeTab, setActiveTab] = useState<HubTab>("sessions");
  const [selectedLevel, setSelectedLevel] = useState<ReadingCefrLevel>("A1");
  const [promptLevel, setPromptLevel] = useState<ReadingCefrLevel>("A1");
  const [resourceLevelFilter, setResourceLevelFilter] = useState<ReadingCefrLevel | "ALL">("ALL");

  // Backup JSON state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  // Tab 2: SRS state
  const [srsFlipped, setSrsFlipped] = useState(false);

  // Tab 2: Extensive reading timer & log form
  const [extTimerSec, setExtTimerSec] = useState(15 * 60);
  const [extTimerRunning, setExtTimerRunning] = useState(false);
  const [extTitle, setExtTitle] = useState("");
  const [extMinutes, setExtMinutes] = useState(15);
  const [extLevel, setExtLevel] = useState<ReadingCefrLevel>("A1");
  const [extTakeaway, setExtTakeaway] = useState("");

  // Tab 3: Prompt copy
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const loaded = loadReadingProgress();
      setStore(loaded);
      if (loaded.lastActiveLevel) {
        setSelectedLevel(loaded.lastActiveLevel);
        setPromptLevel(loaded.lastActiveLevel);
        setExtLevel(loaded.lastActiveLevel);
      }
    });

    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<ReadingProgressStore>;
      setStore(custom.detail ?? loadReadingProgress());
    };
    window.addEventListener(READING_PROGRESS_EVENT, onUpdate);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(READING_PROGRESS_EVENT, onUpdate);
    };
  }, []);

  useEffect(() => {
    if (!extTimerRunning) return;
    const id = setInterval(() => {
      setExtTimerSec((prev) => {
        if (prev <= 1) {
          setExtTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [extTimerRunning]);

  const overall = useMemo(() => getOverallReadingStats(store), [store]);
  const activeLevelMeta = useMemo(() => getReadingLevelMeta(selectedLevel), [selectedLevel]);
  const levelSessions = useMemo(
    () => getReadingSessionsByLevel(selectedLevel),
    [selectedLevel]
  );
  const levelStats = useMemo(
    () => getLevelReadingStats(store, selectedLevel),
    [store, selectedLevel]
  );
  const levelReadiness = useMemo(
    () => getLevelReadiness(store, selectedLevel),
    [store, selectedLevel]
  );
  const dueSrsCards = useMemo(() => getDueSrsCards(store), [store]);
  const currentSrsCard = dueSrsCards[0] ?? null;

  const lastSession = store.lastSessionId
    ? getReadingSessionById(store.lastSessionId)
    : undefined;

  const filteredResources = useMemo(() => {
    if (resourceLevelFilter === "ALL") return READING_RESOURCES;
    return READING_RESOURCES.filter((r) => r.levels.includes(resourceLevelFilter));
  }, [resourceLevelFilter]);

  const recentEvaluations = useMemo(() => {
    const items: {
      sessionId: string;
      level: ReadingCefrLevel;
      titleEn: string;
      titleFa: string;
      total: number;
      evaluatedAt: string;
    }[] = [];
    for (const session of ALL_READING_SESSIONS) {
      const p = store.sessions[session.id];
      if (!p || p.evaluations.length === 0) continue;
      items.push({
        sessionId: session.id,
        level: session.level,
        titleEn: session.titleEn,
        titleFa: session.titleFa,
        total: p.evaluations[0].total,
        evaluatedAt: p.evaluations[0].evaluatedAt,
      });
    }
    return items.sort((a, b) => b.evaluatedAt.localeCompare(a.evaluatedAt)).slice(0, 6);
  }, [store]);

  const hubPromptText = useMemo(
    () => buildReadingAssessmentPrompt({ level: promptLevel }),
    [promptLevel]
  );

  // Handlers
  const handleExportJson = () => {
    const data = exportReadingProgressJson();
    const blob = new Blob([data], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `endoora-reading-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ text: "فایل پشتیبان JSON با موفقیت دانلود شد." });
    setTimeout(() => setBackupNotice(null), 3000);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importReadingProgressJson(text);
    if (res.ok) {
      setBackupNotice({ text: "پشتیبان با موفقیت بازیابی شد و پیشرفت شما به‌روز گردید." });
    } else {
      setBackupNotice({ text: res.errorFa ?? "خطا در بازیابی فایل.", isError: true });
    }
    e.target.value = "";
    setTimeout(() => setBackupNotice(null), 3800);
  };

  const handleEnrollSelectedLevelSrs = () => {
    for (const s of levelSessions) {
      enrollSessionVocabInSrs(s);
    }
  };

  const handleReviewCurrentSrs = (remembered: boolean) => {
    if (!currentSrsCard) return;
    reviewSrsCard(currentSrsCard.cardId, remembered);
    setSrsFlipped(false);
  };

  const handleAddExtensiveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extTitle.trim()) return;
    addExtensiveReadingLog({
      title: extTitle.trim(),
      level: extLevel,
      minutes: Math.max(1, Number(extMinutes) || 15),
      takeaway: extTakeaway.trim(),
    });
    setExtTitle("");
    setExtTakeaway("");
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(hubPromptText);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const weeklyDoneForLevel = store.weeklyDaysDone[selectedLevel] ?? [];

  return (
    <PublicShell locale="fa" currentPath="/skills/reading">
      <div className={styles.container}>
        <Link href="/skills" className={styles.backLink}>
          <span>←</span>
          <span>بازگشت به هاب مهارت‌های زبان ایندورا</span>
        </Link>

        {/* ==================== HERO DASHBOARD ==================== */}
        <section className={styles.heroCard}>
          <div className={styles.heroTopRow}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadge}>
                <span>📖</span>
                <span>۶ سطح CEFR • ۳۰ موضوع کامل • ۱۸۰ مرحله تمرینی • ۱۵۰ عبارت SRS</span>
              </div>
              <h1 className={styles.heroTitle}>
                برنامه جامع تقویت مهارت Reading از A1 تا C2
              </h1>
              <p className={styles.heroSubtitle}>
                برای تقویت واقعی Reading نباید صرفاً متن بخوانی؛ در این برنامه ساختار تمام سطوح یکسان و ۴۰ دقیقه‌ای است، اما دشواری موضوعات، واژگان، ساختارهای گرامری و عمق تحلیل انتقادی از مبتدی (A1) تا تسلط کامل (C2) گام‌به‌گام رشد می‌کند.
              </p>
            </div>

            <div className={styles.heroStatsGrid}>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.completedSessions} / {overall.totalSessions}
                </span>
                <span className={styles.heroStatLabel}>جلسات تکمیل‌شده</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.completedSteps} / {overall.totalSteps}
                </span>
                <span className={styles.heroStatLabel}>مراحل تمرینی</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.averageScore !== null ? `${overall.averageScore}/100` : "—"}
                </span>
                <span className={styles.heroStatLabel}>میانگین ارزیابی</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.averageWpm !== null ? `${overall.averageWpm}` : "—"}
                </span>
                <span className={styles.heroStatLabel}>میانگین سرعت (WPM)</span>
              </div>
            </div>
          </div>

          <div className={styles.heroBottomRow}>
            <div className={styles.heroProgressWrap}>
              <div className={styles.heroProgressLabel}>
                <span>پیشرفت کل برنامه: {overall.percentSteps}%</span>
                <span>
                  واژگان آماده مرور (SRS): {overall.dueSrsCount} • خواندن گسترده:{" "}
                  {overall.totalExtensiveMinutes} دقیقه
                </span>
              </div>
              <div className={styles.progressTrack} aria-label="پیشرفت کل برنامه">
                <div
                  className={styles.progressFill}
                  style={{ width: `${overall.percentSteps}%` }}
                />
              </div>
            </div>

            <div className={styles.heroActions}>
              {lastSession ? (
                <Link href={`/skills/reading/${lastSession.id}`} className={styles.primaryBtn}>
                  <span>ادامه آخرین جلسه ({lastSession.level})</span>
                  <span>←</span>
                </Link>
              ) : (
                <Link
                  href={`/skills/reading/${ALL_READING_SESSIONS[0].id}`}
                  className={styles.primaryBtn}
                >
                  <span>شروع اولین جلسه (A1)</span>
                  <span>←</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleExportJson}
                className={styles.secondaryBtn}
                title="دانلود فایل پشتیبان JSON از کل پیشرفت"
              >
                ⬇ پشتیبان JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={styles.secondaryBtn}
                title="بازیابی پیشرفت از فایل JSON"
              >
                ⬆ بازیابی JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                style={{ display: "none" }}
              />
            </div>
          </div>

          {backupNotice && (
            <div
              className={`${styles.toastNote} ${backupNotice.isError ? styles.toastError : ""}`}
            >
              {backupNotice.text}
            </div>
          )}
        </section>

        {/* ==================== 3 MAIN HUB TABS ==================== */}
        <nav aria-label="بخش‌های برنامه Reading" className={styles.hubTabsNav}>
          <button
            type="button"
            onClick={() => setActiveTab("sessions")}
            className={`${styles.hubTabBtn} ${
              activeTab === "sessions" ? styles.hubTabActive : ""
            }`}
          >
            <span>📚 مسیر ۳۰ جلسه (A1 تا C2)</span>
            <span className={styles.tabBadge}>{overall.completedSessions}/30</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("srs-weekly")}
            className={`${styles.hubTabBtn} ${
              activeTab === "srs-weekly" ? styles.hubTabActive : ""
            }`}
          >
            <span>🗓️ مرور فاصله‌دار (SRS)، برنامه هفتگی و Extensive</span>
            {overall.dueSrsCount > 0 && (
              <span className={styles.tabBadge}>{overall.dueSrsCount} مرور</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("assessment-resources")}
            className={`${styles.hubTabBtn} ${
              activeTab === "assessment-resources" ? styles.hubTabActive : ""
            }`}
          >
            <span>🏆 ارزیابی ۱۰۰ امتیازی، ارتقای سطح و منابع</span>
          </button>
        </nav>

        {/* ==================== TAB 1: 30 SESSIONS (A1–C2) ==================== */}
        {activeTab === "sessions" && (
          <>
            {/* 7 Core Reading Sub-Skills & 4 Scientific Principles */}
            <section className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    ۷ مهارت زیربنایی Reading که در این برنامه توسعه می‌دهی
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    این برنامه بر پایه اصول آموزش راهبردهای خواندن، خواندن گسترده، خواندن متمرکز، بازیابی فعال و مرور فاصله‌دار طراحی شده است.
                  </p>
                </div>
              </div>

              <div className={styles.subSkillsGrid}>
                {READING_SUB_SKILLS.map((sk) => (
                  <div key={sk.key} className={styles.subSkillCard}>
                    <div className={styles.subSkillTop}>
                      <span>{sk.icon}</span>
                      <span>{sk.titleEn}</span>
                    </div>
                    <div className={styles.subSkillFa}>{sk.titleFa}</div>
                    <div className={styles.subSkillDesc}>{sk.descriptionFa}</div>
                  </div>
                ))}
              </div>

              <div className={styles.principlesStrip}>
                {READING_PRINCIPLES.map((p) => (
                  <div key={p.titleEn} className={styles.principleItem}>
                    <strong>
                      {p.titleFa} ({p.titleEn})
                    </strong>
                    {p.descriptionFa}
                  </div>
                ))}
              </div>
            </section>

            {/* Fixed 6-Step 40-Minute Structure */}
            <section aria-label="ساختار ثابت هر جلسه ۴۰ دقیقه‌ای">
              <div className={styles.methodStrip}>
                {READING_STEPS.map((step) => (
                  <div key={step.id} className={styles.methodPill}>
                    <div className={styles.methodPillTop}>
                      <span>
                        {step.icon} مرحله {step.order}
                      </span>
                      <span>{step.durationMinutes} دقیقه</span>
                    </div>
                    <div className={styles.methodPillTitle}>{step.titleEn}</div>
                    <div className={styles.methodPillSub}>{step.activityFa}</div>
                  </div>
                ))}
              </div>
              <div className={styles.methodNote}>
                ℹ️ <strong>نکته اجرایی:</strong> زمان‌های ۴۰ دقیقه‌ای (۵+۵+۱۰+۱۰+۵+۵) تقریبی‌اند. متن هر سطح با طول استاندارد انتخاب شده و نباید برای تمام سطوح به یک سرعت ثابت پایبند باشی.
              </div>
            </section>

            {/* Compact Banner to Reading Interactive Game */}
            <section className={styles.gameBanner} aria-label="بازی تعاملی Reading">
              <div className={styles.gameBannerCopy}>
                <div className={styles.gameBannerIcon} aria-hidden="true">
                  🎮
                </div>
                <div>
                  <h2 className={styles.gameBannerTitle}>
                    بازی تعاملی و ماجراجویی Reading (نردبان CEFR)
                  </h2>
                  <p className={styles.gameBannerDesc}>
                    علاوه بر جلسات تحلیلی، می‌توانی سرعت رمزگشایی و درک مطلب را در قالب بازی‌های داستانی ریدینگ ایندورا تمرین کنی.
                  </p>
                </div>
              </div>
              <Link href="/skills/reading/game" className={styles.primaryBtn}>
                <span>ورود به بازی Reading</span>
                <span>←</span>
              </Link>
            </section>

            {/* CEFR Level Switcher (A1–C2) */}
            <nav aria-label="انتخاب سطح CEFR" className={styles.levelTabs}>
              {READING_LEVELS.map((lvl) => {
                const stats = getLevelReadingStats(store, lvl.level);
                const isActive = lvl.level === selectedLevel;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl.level);
                      setPromptLevel(lvl.level);
                    }}
                    className={`${styles.levelTabBtn} ${
                      isActive ? styles.levelTabActive : ""
                    }`}
                    style={{ "--level-accent": lvl.accentColor } as React.CSSProperties}
                  >
                    <span className={styles.levelTabCode}>{lvl.level}</span>
                    <span className={styles.levelTabName}>{lvl.titleEn}</span>
                    <span className={styles.levelTabCount}>
                      {stats.completedSessions}/{stats.totalSessions} جلسه
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Active Level Goal Card */}
            <section
              className={styles.levelHeaderCard}
              style={{ "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties}
            >
              <div className={styles.levelHeaderTop}>
                <div>
                  <span className={styles.levelPartBadge}>
                    {activeLevelMeta.partLabelFa} • سطح {activeLevelMeta.level}
                  </span>
                  <h2 className={styles.levelTitleHeading}>
                    سطح {activeLevelMeta.level} – {activeLevelMeta.titleEn} ({activeLevelMeta.titleFa})
                  </h2>
                </div>
                <div className={styles.levelMetaBadges}>
                  <span className={styles.levelPillBadge}>
                    📏 طول پیشنهادی متن: {activeLevelMeta.recommendedWordCountFa}
                  </span>
                  <span className={styles.levelPillBadge}>
                    ⏱️ ۴۰ دقیقه / جلسه • پیشرفت سطح: {levelStats.percent}%
                  </span>
                </div>
              </div>

              <div className={styles.levelGoalsGrid}>
                <div className={styles.levelGoalBox}>
                  <span className={styles.levelGoalLabel}>هدف سطح</span>
                  {activeLevelMeta.levelGoalFa}
                </div>
                <div className={styles.levelGoalBox}>
                  <span className={styles.levelGoalLabel}>توانایی مورد انتظار</span>
                  {activeLevelMeta.expectedAbilityFa}
                </div>
              </div>

              {activeLevelMeta.levelNoteFa && (
                <div className={styles.levelNoteBanner}>
                  ✨ <strong>تمرکز ویژه سطح {activeLevelMeta.level}:</strong>{" "}
                  {activeLevelMeta.levelNoteFa}
                </div>
              )}
            </section>

            {/* 5 Topic Cards for Selected Level */}
            <section
              aria-label={`موضوعات سطح ${selectedLevel}`}
              className={styles.topicsGrid}
              style={{ "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties}
            >
              {levelSessions.map((session) => {
                const prog = getReadingSessionProgress(store, session.id);
                const doneCount = prog.completedSteps.length;
                const latestEval = prog.evaluations[0];
                const latestWpm = prog.wpmHistory[0];
                const words = getSessionWordCount(session);

                return (
                  <article key={session.id} className={styles.topicCard}>
                    <div>
                      <div className={styles.topicCardTop}>
                        <span className={styles.topicNumberBadge}>
                          موضوع {session.topicNumber} از ۵ • {words} کلمه
                        </span>
                        <div className={styles.topicMetaRight}>
                          {latestWpm && (
                            <span className={styles.topicWpmBadge}>
                              {latestWpm.wpm} WPM
                            </span>
                          )}
                          {latestEval && (
                            <span className={styles.topicScoreBadge}>
                              نمره: {latestEval.total}/100
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className={styles.topicTitleEn}>{session.titleEn}</h3>
                      <p className={styles.topicTitleFa}>{session.titleFa}</p>

                      <div className={styles.topicGenreLine}>
                        <span>📄 نوع متن: {session.textTypeEn}</span>
                        <span>({session.textTypeFa})</span>
                      </div>

                      <div className={styles.vocabPreviewRow} aria-label="واژگان کلیدی">
                        {session.vocabulary.items.map((v) => (
                          <span key={v.phrase} className={styles.vocabChip}>
                            {v.phrase}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className={styles.stepDotsRow}>
                        <div className={styles.stepDots} aria-hidden="true">
                          {READING_STEPS.map((step) => (
                            <span
                              key={step.id}
                              title={`${step.titleEn} (${step.titleFa})`}
                              className={`${styles.stepDot} ${
                                prog.completedSteps.includes(step.id) ? styles.stepDotDone : ""
                              }`}
                            />
                          ))}
                        </div>
                        <span className={styles.stepDotText}>
                          {doneCount} از ۶ مرحله تکمیل شده
                        </span>
                      </div>

                      <Link href={`/skills/reading/${session.id}`} className={styles.topicCta}>
                        <span>
                          {doneCount === 0
                            ? "شروع جلسه ۶ مرحله‌ای"
                            : doneCount >= 6
                            ? "مرور و تمرین مجدد"
                            : "ادامه جلسه تمرینی"}
                        </span>
                        <span>←</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {/* ==================== TAB 2: SRS, WEEKLY PLAN & EXTENSIVE READING ==================== */}
        {activeTab === "srs-weekly" && (
          <>
            {/* Interactive Spaced Repetition (SRS) Flashcards */}
            <section className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    🧠 مرور فاصله‌دار واژگان کلیدی (Spaced Repetition)
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    بازه‌های دقیق مرور: روز اول ← روز بعد (+۱) ← ۳ روز بعد (+۳) ← ۱ هفته بعد (+۷) ← ۲ هفته بعد (+۱۴). واژگان هر جلسه‌ای که مرحله ۴ را کامل کنی خودکار وارد این صف می‌شوند.
                  </p>
                </div>
                <div className={styles.toolbarGroup}>
                  <select
                    aria-label="انتخاب سطح برای افزودن واژگان به SRS"
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value as ReadingCefrLevel)}
                    className={styles.secondaryBtn}
                  >
                    {READING_LEVELS.map((l) => (
                      <option key={l.level} value={l.level}>
                        سطح {l.level} ({l.titleEn})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleEnrollSelectedLevelSrs}
                    className={styles.primaryBtn}
                  >
                    + افزودن همه ۲۵ عبارت سطح {selectedLevel}
                  </button>
                </div>
              </div>

              {currentSrsCard ? (
                <div className={styles.srsFlashcard}>
                  <span className={styles.topicNumberBadge}>
                    سطح {currentSrsCard.level} • مرحله مرور:{" "}
                    {SRS_INTERVAL_LABELS_FA[currentSrsCard.stage] ?? "مرور دوره‌ای"} • باقی‌مانده:{" "}
                    {dueSrsCards.length} کارت
                  </span>
                  <div className={styles.srsPhrase}>{currentSrsCard.phrase}</div>
                  {srsFlipped ? (
                    <>
                      <div className={styles.srsMeaning}>{currentSrsCard.meaningFa}</div>
                      <div className={styles.srsActions}>
                        <button
                          type="button"
                          onClick={() => handleReviewCurrentSrs(true)}
                          className={styles.srsBtnRemember}
                        >
                          ✓ یادم بود (برو به بازه بعدی)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewCurrentSrs(false)}
                          className={styles.srsBtnAgain}
                        >
                          ↻ فراموش کردم (مرور دوباره فردا)
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSrsFlipped(true)}
                      className={styles.primaryBtn}
                    >
                      👁 نمایش معنی فارسی و ارزیابی یادآوری
                    </button>
                  )}
                </div>
              ) : (
                <div className={styles.finalAdviceBox}>
                  {overall.totalSrsCards === 0
                    ? `هنوز عبارتی به صف مرور فاصله‌دار اضافه نکرده‌ای. می‌توانی با دکمه بالا ۲۵ عبارت سطح ${selectedLevel} را اضافه کنی یا از داخل مرحله ۴ هر جلسه عبارت‌ها را به SRS بفرستی.`
                    : `آفرین! تمام ${overall.totalSrsCards} عبارت فعلی صف مرور فاصله‌دارت تا امروز مرور شده‌اند. فردا دوباره سر بزن تا کارت‌های بازه بعدی فعال شوند.`}
                </div>
              )}
            </section>

            {/* Section 10: Weekly 7-Day Plan & Daily 60-65 Min Schedule */}
            <div className={styles.twoColGrid}>
              <section className={styles.sectionCard} style={{ margin: 0 }}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h2 className={styles.sectionTitle}>
                      🗓️ بخش دهم: برنامه هفتگی سطح {selectedLevel}
                    </h2>
                    <p className={styles.sectionSubtitle}>
                      تکمیل‌شده در این هفته: {weeklyDoneForLevel.length} از ۷ روز
                    </p>
                  </div>
                </div>

                <div className={styles.weeklyList}>
                  {WEEKLY_READING_PLAN.map((item) => {
                    const checked = weeklyDoneForLevel.includes(item.day);
                    return (
                      <div
                        key={item.day}
                        role="button"
                        tabIndex={0}
                        onClick={() => toggleWeeklyPlanDay(selectedLevel, item.day)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleWeeklyPlanDay(selectedLevel, item.day);
                          }
                        }}
                        className={`${styles.weeklyRow} ${checked ? styles.weeklyRowDone : ""}`}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#1c1917" }}>
                            {checked ? "✅ " : "⬜ "}
                            {item.titleFa}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#57534e" }}>
                            {item.activityFa}
                          </div>
                        </div>
                        <span className={styles.topicNumberBadge}>
                          {item.type === "intensive"
                            ? "Intensive"
                            : item.type === "review"
                            ? "مرور و آزمون"
                            : "Extensive"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className={styles.sectionCard} style={{ margin: 0 }}>
                <h2 className={styles.sectionTitle}>⏱️ برنامه زمانی روزانه (۶۰ تا ۶۵ دقیقه)</h2>
                <p className={styles.sectionSubtitle} style={{ marginBottom: "1rem" }}>
                  ترکیب روزانه خواندن متمرکز، خواندن آزاد و مرور فاصله‌دار، دقت و روانی را هم‌زمان می‌سازد.
                </p>

                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>فعالیت روزانه</th>
                        <th>هدف</th>
                        <th>زمان</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DAILY_READING_SCHEDULE.map((row) => (
                        <tr key={row.activityFa}>
                          <td style={{ fontWeight: 700 }}>{row.activityFa}</td>
                          <td>
                            <span className={styles.topicNumberBadge}>{row.badge}</span>
                          </td>
                          <td style={{ fontWeight: 800 }}>{row.durationFa}</td>
                        </tr>
                      ))}
                      <tr className={styles.tableTotalRow}>
                        <td colSpan={2}>مجموع زمان روزانه</td>
                        <td>۶۰–۶۵ دقیقه</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h3 style={{ fontSize: "0.98rem", fontWeight: 850, margin: "1rem 0 0.5rem" }}>
                  بخش هفتم: تفاوت Intensive Reading و Extensive Reading
                </h3>
                <div className={styles.tableWrap} style={{ marginBottom: 0 }}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>روش</th>
                        <th>محور اصلی</th>
                        <th>کاربرد و ویژگی</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 800, color: "#92400e" }}>Intensive Reading</td>
                        <td>دقت (Accuracy)</td>
                        <td>درک عمیق ۶ مرحله‌ای ۳۰ موضوع، تحلیل واژگان، گرامر و استدلال نویسنده.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 800, color: "#15803d" }}>Extensive Reading</td>
                        <td>روانی (Fluency)</td>
                        <td>روزانه ۱۵–۲۰ دقیقه متن نسبتاً آسان، بدون دیکشنری، درک از Context و لذت خواندن.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* Interactive Extensive Reading Timer & Log */}
            <section className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    🌿 تایمر و ثبت خواندن گسترده روزانه (Extensive Reading – ۱۵ تا ۲۰ دقیقه)
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    یک کتاب، خبر یا مقاله نسبتاً آسان بردار، دیکشنری را کنار بگذار و ۱۵ تا ۲۰ دقیقه بدون توقف بخوان؛ سپس گزارش کوتاهش را ثبت کن.
                  </p>
                </div>
                <span className={styles.topicScoreBadge}>
                  مجموع ثبت‌شده: {overall.totalExtensiveMinutes} دقیقه ({store.extensiveLogs.length} نشست)
                </span>
              </div>

              <div className={styles.extensiveTimerBox}>
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 750, color: "#78350f" }}>
                    تایمر خواندن آزاد بدون توقف
                  </div>
                  <div className={styles.timerClock}>{formatClock(extTimerSec)}</div>
                </div>
                <div className={styles.toolbarGroup}>
                  <button
                    type="button"
                    onClick={() => {
                      setExtTimerRunning(false);
                      setExtTimerSec(15 * 60);
                      setExtMinutes(15);
                    }}
                    className={styles.pillToggle}
                  >
                    ۱۵ دقیقه
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExtTimerRunning(false);
                      setExtTimerSec(20 * 60);
                      setExtMinutes(20);
                    }}
                    className={styles.pillToggle}
                  >
                    ۲۰ دقیقه
                  </button>
                  <button
                    type="button"
                    onClick={() => setExtTimerRunning((r) => !r)}
                    className={styles.primaryBtn}
                  >
                    {extTimerRunning ? "توقف تایمر" : "▶ شروع خواندن آزاد"}
                  </button>
                </div>
              </div>

              <form onSubmit={handleAddExtensiveLog}>
                <div className={styles.formGrid}>
                  <input
                    type="text"
                    required
                    placeholder="عنوان کتاب، داستان یا مقاله..."
                    value={extTitle}
                    onChange={(e) => setExtTitle(e.target.value)}
                    className={styles.input}
                  />
                  <select
                    aria-label="سطح متن خواندن گسترده"
                    value={extLevel}
                    onChange={(e) => setExtLevel(e.target.value as ReadingCefrLevel)}
                    className={styles.select}
                  >
                    {READING_LEVELS.map((l) => (
                      <option key={l.level} value={l.level}>
                        سطح {l.level}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={extMinutes}
                    onChange={(e) => setExtMinutes(Number(e.target.value))}
                    className={styles.input}
                    placeholder="مدت (دقیقه)"
                  />
                </div>
                <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="یک برداشت کوتاه یا ایده جالب از متنی که خواندی (اختیاری)..."
                    value={extTakeaway}
                    onChange={(e) => setExtTakeaway(e.target.value)}
                    className={styles.input}
                    style={{ flex: "1 1 280px" }}
                  />
                  <button type="submit" className={styles.primaryBtn}>
                    + ثبت نشست خواندن گسترده
                  </button>
                </div>
              </form>

              {store.extensiveLogs.length > 0 && (
                <div style={{ marginBlockStart: "1rem", display: "grid", gap: "0.55rem" }}>
                  {store.extensiveLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className={styles.readinessRow}>
                      <div>
                        <strong style={{ fontSize: "0.9rem" }}>
                          📖 {log.title} ({log.level} • {log.minutes} دقیقه)
                        </strong>
                        {log.takeaway && (
                          <div style={{ fontSize: "0.8rem", color: "#57534e", marginTop: "0.15rem" }}>
                            {log.takeaway}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteExtensiveReadingLog(log.id)}
                        className={styles.ghostBtn}
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* ==================== TAB 3: ASSESSMENT, LEVEL-UP & RESOURCES ==================== */}
        {activeTab === "assessment-resources" && (
          <>
            {/* Section 8: 7-Dimension Rubric & Score Interpretation */}
            <div className={styles.twoColGrid}>
              <section className={styles.sectionCard} style={{ margin: 0 }}>
                <h2 className={styles.sectionTitle}>
                  بخش هشتم: سیستم ارزیابی ۷ بُعدی Reading (از ۱۰۰ امتیاز)
                </h2>
                <p className={styles.sectionSubtitle} style={{ marginBottom: "0.85rem" }}>
                  پس از هر جلسه عملکردت را در این ۷ معیار بسنج. این امتیازدهی یک ابزار داخلی برای سنجش پیشرفت است و معادل نمره رسمی آزمون‌های زبان نیست.
                </p>

                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>معیار</th>
                        <th>توضیح</th>
                        <th>امتیاز</th>
                      </tr>
                    </thead>
                    <tbody>
                      {READING_RUBRIC_CRITERIA.map((c) => (
                        <tr key={c.key}>
                          <td style={{ fontWeight: 800 }}>
                            {c.titleEn}{" "}
                            <span style={{ color: "#78716c", fontWeight: 500 }}>
                              ({c.titleFa})
                            </span>
                          </td>
                          <td>{c.descriptionFa}</td>
                          <td style={{ fontWeight: 850, color: "#92400e" }}>{c.maxScore}</td>
                        </tr>
                      ))}
                      <tr className={styles.tableTotalRow}>
                        <td colSpan={2}>مجموع کل</td>
                        <td>۱۰۰</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h3 style={{ fontSize: "0.95rem", fontWeight: 850, margin: "1rem 0 0.5rem" }}>
                  تفسیر امتیازات
                </h3>
                <div className={styles.tableWrap} style={{ marginBottom: "0.75rem" }}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>بازه امتیاز</th>
                        <th>تفسیر عملکرد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {READING_SCORE_BANDS.map((band) => (
                        <tr key={band.rangeLabel}>
                          <td style={{ fontWeight: 800, color: "#92400e" }}>{band.rangeLabel}</td>
                          <td>{band.interpretationFa}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className={styles.methodNote} style={{ marginBottom: 0 }}>
                  ⚡ <strong>نکته سرعت خواندن:</strong> اگر درک مطلبت خوب است اما برای خواندن متن بسیار کند هستی، سرعت خواندن (WPM) را جداگانه در بخش First Reading و خواندن گسترده تمرین کن.
                </div>
              </section>

              {/* Section 12: Dynamic Level-Up Readiness Checker */}
              <section className={styles.sectionCard} style={{ margin: 0 }}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h2 className={styles.sectionTitle}>
                      بخش دوازدهم: چه زمانی به سطح بالاتر بروی؟
                    </h2>
                    <p className={styles.sectionSubtitle}>
                      صرفاً تمام کردن ۵ موضوع به معنی تسلط نیست. معیارهای زیر برای تصمیم‌گیری آموزشی هستند (نه تعیین رسمی CEFR).
                    </p>
                  </div>
                  <select
                    aria-label="انتخاب سطح برای سنجش آمادگی ارتقا"
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value as ReadingCefrLevel)}
                    className={styles.secondaryBtn}
                  >
                    {READING_LEVELS.map((l) => (
                      <option key={l.level} value={l.level}>
                        بررسی سطح {l.level}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  className={styles.finalAdviceBox}
                  style={{
                    marginBottom: "0.9rem",
                    background: levelReadiness.isReady ? "#ecfdf5" : undefined,
                    borderColor: levelReadiness.isReady ? "#10b981" : undefined,
                    color: levelReadiness.isReady ? "#065f46" : undefined,
                  }}
                >
                  {levelReadiness.isReady ? (
                    <>
                      🎉 <strong>آماده عبور از سطح {selectedLevel} هستی!</strong> ({levelReadiness.passedCount}/
                      {levelReadiness.totalCount} معیار و {levelReadiness.completedSessionsCount}/۵ جلسه تکمیل شده است.)
                    </>
                  ) : (
                    <>
                      📌 وضعیت فعلی سطح <strong>{selectedLevel}</strong>: {levelReadiness.completedSessionsCount} از ۵ جلسه کامل •{" "}
                      {levelReadiness.passedCount} از {levelReadiness.totalCount} معیار عبور احراز شده (می‌توانی با ثبت نمره جلسات یا تیک دستی معیارها را دنبال کنی).
                    </>
                  )}
                </div>

                <div style={{ display: "grid", gap: "0.55rem" }}>
                  {levelReadiness.criteriaResults.map((row) => (
                    <div
                      key={row.criterion.key}
                      className={`${styles.readinessRow} ${
                        row.passed ? styles.readinessPassed : ""
                      }`}
                    >
                      <div>
                        <strong style={{ fontSize: "0.88rem" }}>
                          {row.passed ? "✅ " : "⏳ "}
                          {row.criterion.skillEn} ({row.criterion.skillFa})
                        </strong>
                        <div style={{ fontSize: "0.78rem", color: "#57534e" }}>
                          {row.criterion.targetFa}
                        </div>
                      </div>
                      <div className={styles.toolbarGroup}>
                        {row.achievedPercent !== null && (
                          <span className={styles.topicWpmBadge}>
                            میانگین: {row.achievedPercent}%
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            toggleManualLevelUpCheck(selectedLevel, row.criterion.key)
                          }
                          className={styles.ghostBtn}
                        >
                          {row.passedManually ? "حذف تیک" : "تأیید دستی"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Section 9: ChatGPT Reading Evaluation Prompt */}
            <section className={styles.sectionCard}>
              <div className={styles.promptToolbar}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    بخش نهم: پرامپت ارزیابی Reading با ChatGPT
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    این پرامپت را پس از هر جلسه همراه با متن اصلی و پاسخ‌هایت ارسال کن (در مرحله ۶ هر جلسه، نسخه پرشده خودکار آماده کپی است).
                  </p>
                </div>
                <div className={styles.toolbarGroup}>
                  <select
                    aria-label="انتخاب سطح برای پرامپت ChatGPT"
                    value={promptLevel}
                    onChange={(e) => setPromptLevel(e.target.value as ReadingCefrLevel)}
                    className={styles.secondaryBtn}
                  >
                    {READING_LEVELS.map((l) => (
                      <option key={l.level} value={l.level}>
                        سطح {l.level} ({l.titleEn})
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={handleCopyPrompt} className={styles.primaryBtn}>
                    {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت ارزیابی"}
                  </button>
                </div>
              </div>

              <pre className={styles.promptBox}>{hubPromptText}</pre>

              {recentEvaluations.length > 0 && (
                <div style={{ marginBlockStart: "1rem" }}>
                  <h3 style={{ fontSize: "0.94rem", fontWeight: 800, marginBottom: "0.55rem" }}>
                    آخرین نمرات ثبت‌شده شما:
                  </h3>
                  <div className={styles.resourcesGrid}>
                    {recentEvaluations.map((ev) => (
                      <Link
                        key={ev.sessionId}
                        href={`/skills/reading/${ev.sessionId}`}
                        className={styles.readinessRow}
                        style={{ textDecoration: "none", color: "inherit" }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>
                            {ev.level} • {ev.titleEn}
                          </div>
                          <div style={{ fontSize: "0.76rem", color: "#78716c" }}>
                            {ev.titleFa}
                          </div>
                        </div>
                        <span className={styles.topicScoreBadge}>{ev.total}/100</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Section 11: Recommended External Resources by CEFR Level */}
            <section className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    بخش یازدهم: منابع پیشنهادی معتبر بر اساس سطح CEFR
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    بهترین وب‌سایت‌ها برای تمرین Extensive Reading و یافتن متن‌های استاندارد برای حالت «متن دلخواه» استودیو.
                  </p>
                </div>
                <div className={styles.toolbarGroup}>
                  <button
                    type="button"
                    onClick={() => setResourceLevelFilter("ALL")}
                    className={`${styles.pillToggle} ${
                      resourceLevelFilter === "ALL" ? styles.pillToggleActive : ""
                    }`}
                  >
                    همه سطوح
                  </button>
                  {READING_LEVELS.map((l) => (
                    <button
                      key={l.level}
                      type="button"
                      onClick={() => setResourceLevelFilter(l.level)}
                      className={`${styles.pillToggle} ${
                        resourceLevelFilter === l.level ? styles.pillToggleActive : ""
                      }`}
                    >
                      {l.level}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.resourcesGrid}>
                {filteredResources.map((res) => (
                  <article key={res.id} className={styles.resourceCard}>
                    <div>
                      <div className={styles.resourceTop}>
                        <div className={styles.resourceName}>
                          <span>{res.icon}</span>
                          <span>{res.name}</span>
                        </div>
                        <span className={styles.topicNumberBadge}>{res.levelBadge}</span>
                      </div>
                      <p
                        style={{
                          fontSize: "0.83rem",
                          color: "#57534e",
                          lineHeight: 1.7,
                          margin: "0.6rem 0 0",
                        }}
                      >
                        {res.descriptionFa}
                      </p>
                    </div>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.secondaryBtn}
                    >
                      <span>{res.ctaLabelFa}</span>
                      <span>↗</span>
                    </a>
                  </article>
                ))}
              </div>
            </section>

            {/* Final Golden Rules & Advice */}
            <section className={styles.sectionCard}>
              <h2 className={styles.sectionTitle}>
                ⚠️ مهم‌ترین نکته در تمام سطوح: سه اشتباهی که نباید مرتکب شوی
              </h2>
              <ul className={styles.mistakesList}>
                {THREE_MISTAKES_TO_AVOID_FA.map((m, idx) => (
                  <li key={idx} className={styles.mistakeItem}>
                    <strong>{idx + 1}.</strong>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>

              <div className={styles.finalAdviceBox}>
                <div style={{ marginBottom: "0.55rem" }}>
                  🎯 <strong>هدف نهایی:</strong> {ULTIMATE_READING_GOAL_FA}
                </div>
                <div>
                  💡 <strong>پیشنهاد اجرایی:</strong> {PRACTICAL_RECOMMENDATION_FA}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </PublicShell>
  );
}
