"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import {
  ALL_GRAMMAR_LESSONS,
  GRAMMAR_CEFR_LEVELING_NOTE_FA,
  GRAMMAR_FINAL_ADVICE_FA,
  GRAMMAR_GOLDEN_RULE_FA,
  GRAMMAR_INTRO_FA,
  GRAMMAR_LEVELS,
  GRAMMAR_MASTERY_CRITERIA,
  GRAMMAR_MASTERY_THRESHOLDS,
  GRAMMAR_RESOURCES,
  GRAMMAR_SHEET_FIELDS,
  GRAMMAR_SRS_INTERVAL_DAYS,
  GRAMMAR_SRS_NOTE_FA,
  GRAMMAR_SRS_STAGE_LABELS_FA,
  GRAMMAR_STUDY_STEPS,
  GRAMMAR_THRESHOLDS_DISCLAIMER_FA,
  MULTI_SESSION_TOPICS_FA,
  TOTAL_GRAMMAR_LESSONS,
  WEEKLY_GRAMMAR_PLAN,
  WORKED_EXAMPLE_A2_06,
  buildGrammarAssessmentPrompt,
  getGrammarLessonById,
  getGrammarLessonsByLevel,
  getGrammarLevelMeta,
  type GrammarCefrLevel,
} from "@/data/grammar";
import {
  GRAMMAR_PROGRESS_EVENT,
  createEmptyGrammarStore,
  exportGrammarProgressJson,
  getAllEnrolledSrsCards,
  getDueGrammarSrsCards,
  getGrammarLessonProgress,
  getLevelGrammarStats,
  getOverallGrammarStats,
  importGrammarProgressJson,
  loadGrammarProgress,
  resetGrammarChecklist,
  resetWeeklyGrammarDays,
  reviewGrammarSrsCard,
  toggleGrammarLessonCompleted,
  toggleLevelMasteryCheck,
  toggleLevelThresholdCheck,
  toggleWeeklyGrammarDay,
  updateLevelCapstone,
  type GrammarProgressStore,
} from "@/lib/grammar/progress";
import styles from "./grammar.module.css";

type HubTab = "curriculum" | "checklist-srs" | "weekly-example" | "mastery-resources";
type LessonFilter = "all" | "remaining" | "done" | "multi";

export default function GrammarProgramHubPage() {
  const [store, setStore] = useState<GrammarProgressStore>(createEmptyGrammarStore);
  const [activeTab, setActiveTab] = useState<HubTab>("curriculum");
  const [selectedLevel, setSelectedLevel] = useState<GrammarCefrLevel>("A1");
  const [masteryLevel, setMasteryLevel] = useState<GrammarCefrLevel>("A1");
  const [lessonFilter, setLessonFilter] = useState<LessonFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showMethodDetails, setShowMethodDetails] = useState(true);

  // Checklist & reset confirmation state
  const [confirmReset, setConfirmReset] = useState(false);
  const [focusedChecklistLessonId, setFocusedChecklistLessonId] = useState<string>("a1-01");

  // SRS active recall state
  const [srsRevealAnswer, setSrsRevealAnswer] = useState(false);

  // Worked example interactive error reveals
  const [revealedWorkedErrors, setRevealedWorkedErrors] = useState<Record<number, boolean>>({});

  // AI prompt builder
  const [promptLevel, setPromptLevel] = useState<GrammarCefrLevel>("A1");
  const [promptLessonId, setPromptLessonId] = useState<string>("a1-01");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Backup notice
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const loaded = loadGrammarProgress();
      setStore(loaded);
      if (loaded.lastActiveLevel) {
        setSelectedLevel(loaded.lastActiveLevel);
        setMasteryLevel(loaded.lastActiveLevel);
        setPromptLevel(loaded.lastActiveLevel);
      }
      if (loaded.lastLessonId) {
        setFocusedChecklistLessonId(loaded.lastLessonId);
        setPromptLessonId(loaded.lastLessonId);
      }
    });

    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<GrammarProgressStore>;
      setStore(custom.detail ?? loadGrammarProgress());
    };
    window.addEventListener(GRAMMAR_PROGRESS_EVENT, onUpdate);
    return () => {
      active = false;
      window.removeEventListener(GRAMMAR_PROGRESS_EVENT, onUpdate);
    };
  }, []);

  const overall = useMemo(() => getOverallGrammarStats(store), [store]);
  const activeLevelMeta = useMemo(() => getGrammarLevelMeta(selectedLevel), [selectedLevel]);
  const activeLevelStats = useMemo(
    () => getLevelGrammarStats(store, selectedLevel),
    [store, selectedLevel]
  );
  const activeLevelLessons = useMemo(
    () => getGrammarLessonsByLevel(selectedLevel),
    [selectedLevel]
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeLevelLessons.filter((lesson) => {
      const prog = store.lessons[lesson.id];
      const isDone = Boolean(prog?.completed);
      if (lessonFilter === "done" && !isDone) return false;
      if (lessonFilter === "remaining" && isDone) return false;
      if (lessonFilter === "multi" && !lesson.multiSessionRecommended) return false;
      if (!q) return true;
      return (
        lesson.titleFa.toLowerCase().includes(q) ||
        lesson.titleEn.toLowerCase().includes(q) ||
        lesson.subtopics.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [activeLevelLessons, store.lessons, lessonFilter, searchQuery]);

  const dueSrsCards = useMemo(() => getDueGrammarSrsCards(store), [store]);
  const allSrsCards = useMemo(() => getAllEnrolledSrsCards(store), [store]);
  const currentSrsCard = dueSrsCards[0] ?? null;
  const currentSrsLesson = currentSrsCard
    ? getGrammarLessonById(currentSrsCard.lessonId)
    : undefined;

  const focusedChecklistLesson = useMemo(
    () => getGrammarLessonById(focusedChecklistLessonId) ?? ALL_GRAMMAR_LESSONS[0],
    [focusedChecklistLessonId]
  );

  const resumeLesson = useMemo(() => {
    if (store.lastLessonId) {
      const found = getGrammarLessonById(store.lastLessonId);
      if (found) return found;
    }
    const nextUnfinished = ALL_GRAMMAR_LESSONS.find((l) => !store.lessons[l.id]?.completed);
    return nextUnfinished ?? ALL_GRAMMAR_LESSONS[0];
  }, [store]);

  const masteryLevelMeta = useMemo(() => getGrammarLevelMeta(masteryLevel), [masteryLevel]);
  const masteryLevelStats = useMemo(
    () => getLevelGrammarStats(store, masteryLevel),
    [store, masteryLevel]
  );
  const masteryCapstone = store.levelCapstones[masteryLevel] ?? {
    writingDone: false,
    speakingDone: false,
    writingNote: "",
    speakingNote: "",
  };

  const promptLevelLessons = useMemo(() => getGrammarLessonsByLevel(promptLevel), [promptLevel]);
  const selectedPromptLesson = useMemo(
    () => getGrammarLessonById(promptLessonId) ?? promptLevelLessons[0],
    [promptLessonId, promptLevelLessons]
  );

  const savedProductionForPrompt = useMemo(() => {
    if (!selectedPromptLesson) return "";
    const p = getGrammarLessonProgress(store, selectedPromptLesson.id);
    const sentences = (p.grammarSheet.personalSentences ?? [])
      .filter((s) => s.trim())
      .map((s, i) => `${i + 1}. ${s.trim()}`)
      .join("\n");
    return [sentences, p.productionText.trim()].filter(Boolean).join("\n\n");
  }, [store, selectedPromptLesson]);

  const evaluatorPromptText = useMemo(
    () =>
      buildGrammarAssessmentPrompt({
        level: promptLevel,
        lessonTitleFa: selectedPromptLesson?.titleFa,
        lessonTitleEn: selectedPromptLesson?.titleEn,
        studentProduction: savedProductionForPrompt,
      }),
    [promptLevel, selectedPromptLesson, savedProductionForPrompt]
  );

  const handleExportJson = () => {
    const json = exportGrammarProgressJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `endoora-grammar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ text: "فایل پشتیبان JSON پیشرفت گرامر با موفقیت دانلود شد." });
    setTimeout(() => setBackupNotice(null), 3200);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importGrammarProgressJson(text);
    if (res.ok) {
      setBackupNotice({ text: "فایل پشتیبان با موفقیت بازیابی و چکلیست به‌روزرسانی شد." });
    } else {
      setBackupNotice({ text: res.errorFa ?? "خطا در بازیابی فایل.", isError: true });
    }
    e.target.value = "";
    setTimeout(() => setBackupNotice(null), 3800);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(evaluatorPromptText);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleConfirmResetChecklist = () => {
    resetGrammarChecklist();
    setConfirmReset(false);
    setBackupNotice({ text: "چکلیست ۱۱۵ درس و صف مرور با موفقیت بازنشانی شد." });
    setTimeout(() => setBackupNotice(null), 3200);
  };

  return (
    <PublicShell locale="fa" currentPath="/skills/grammar">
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
                <span>⚡</span>
                <span>۶ سطح CEFR (A1 تا C2) • ۱۱۵ درس پیوسته • چرخهٔ ۷ مرحله‌ای • مرور ۱–۳–۷–۱۴–۳۰</span>
              </div>
              <h1 className={styles.heroTitle}>
                برنامهٔ جامع یادگیری گرامر انگلیسی از A1 تا C2
              </h1>
              <p className={styles.heroSubtitle}>{GRAMMAR_INTRO_FA}</p>
            </div>

            <div className={styles.heroStatsGrid}>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.completedLessons} / {overall.totalLessons}
                </span>
                <span className={styles.heroStatLabel}>درس‌های تکمیل‌شده</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>{overall.percent}٪</span>
                <span className={styles.heroStatLabel}>پیشرفت کل دوره</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>{overall.dueSrsCount}</span>
                <span className={styles.heroStatLabel}>مرور فعال امروز (SRS)</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>{overall.notesSavedCount}</span>
                <span className={styles.heroStatLabel}>برگهٔ گرامر ثبت‌شده</span>
              </div>
            </div>
          </div>

          <div className={styles.heroBottomRow}>
            <div className={styles.heroProgressWrap}>
              <div className={styles.heroProgressLabel}>
                <span>پیشرفت کل دوره: {overall.completedLessons} از {TOTAL_GRAMMAR_LESSONS} درس</span>
                <span>{overall.percent}٪</span>
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${overall.percent}%` }}
                />
              </div>
            </div>

            <div className={styles.heroActions}>
              <Link href={`/skills/grammar/${resumeLesson.id}`} className={styles.primaryBtn}>
                <span>ادامه: {resumeLesson.level} درس {resumeLesson.lessonNumber}</span>
                <span>←</span>
              </Link>
              <button type="button" onClick={handleExportJson} className={styles.secondaryBtn}>
                ⬇️ پشتیبان JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={styles.ghostBtn}
              >
                ⬆️ بازیابی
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

        {/* ==================== COMPACT GAME BANNER ==================== */}
        <section className={styles.gameBanner}>
          <div className={styles.gameBannerCopy}>
            <div className={styles.gameBannerIcon} aria-hidden="true">
              🎮
            </div>
            <div>
              <h2 className={styles.gameBannerTitle}>
                آرکید و بازی تعاملی گرامر (نردبان ۱۰ مرحله‌ای CEFR)
              </h2>
              <p className={styles.gameBannerDesc}>
                در کنار دورهٔ ۱۱۵ درسی، می‌توانید سرعت تشخیص و اصلاح ساختارها را در بازی تعاملی گرامر ایندورا بسنجید.
              </p>
            </div>
          </div>
          <Link href="/skills/grammar/game" className={styles.secondaryBtn}>
            ورود به بازی گرامر ←
          </Link>
        </section>

        {/* ==================== CEFR NOTE & GOLDEN RULE ==================== */}
        <section className={styles.infoCalloutGrid}>
          <div className={styles.cefrNoteCard}>
            <h2 className={styles.calloutHeading}>
              <span>🧭</span>
              <span>نکته دربارهٔ سطح‌بندی CEFR</span>
            </h2>
            <p className={styles.calloutBody}>{GRAMMAR_CEFR_LEVELING_NOTE_FA}</p>
          </div>
          <div className={styles.goldenRuleCard}>
            <h2 className={styles.calloutHeading}>
              <span>⭐</span>
              <span>قاعدهٔ مهم اجرای دوره</span>
            </h2>
            <p className={styles.calloutBody}>
              <strong>{GRAMMAR_GOLDEN_RULE_FA}</strong>{" "}
              ساختار تمام سطوح یکسان است، اما دشواری موضوعات، واژگان، ساختارهای گرامری، نوع شنیدار و انتظارات از صحبت‌کردن متناسب با سطح افزایش پیدا می‌کند.
            </p>
          </div>
        </section>

        {/* ==================== SECTION 1: 7-STEP FIXED STUDY METHOD ==================== */}
        <section className={styles.methodSection}>
          <div className={styles.methodHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                <span>۱.</span>
                <span>روش ثابت مطالعهٔ هر درس (چرخهٔ ۷ مرحله‌ای)</span>
              </h2>
              <p className={styles.sectionSub}>
                برای مباحث ساده‌تر حدود <strong>۶۰ دقیقه</strong> و برای مباحث پیچیده‌تر <strong>۷۵ تا ۹۰ دقیقه</strong> در نظر بگیرید. هر ۱۱۵ درس در استودیو تعاملی دقیقاً همین ۷ مرحله را اجرا می‌کنند.
              </p>
            </div>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => setShowMethodDetails((prev) => !prev)}
            >
              {showMethodDetails ? "بستن جزئیات چرخه ▲" : "نمایش چرخهٔ ۷ مرحله‌ای ▼"}
            </button>
          </div>

          {showMethodDetails && (
            <>
              <div className={styles.methodGrid}>
                {GRAMMAR_STUDY_STEPS.map((step) => (
                  <div key={step.id} className={styles.methodCard}>
                    <div className={styles.methodCardTop}>
                      <span>
                        {step.icon} مرحله {step.order}
                      </span>
                      <span>{step.durationFa}</span>
                    </div>
                    <div className={styles.methodCardTitle}>{step.titleFa}</div>
                    <div className={styles.methodCardDesc}>{step.activityFa}</div>
                  </div>
                ))}
              </div>

              <div className={styles.methodFooterNotes}>
                <div className={styles.miniNoteBox}>
                  <strong>📄 برگهٔ گرامر هر درس (تعاملی در استودیو):</strong>{" "}
                  برای هر درس این ۸ مورد را ثبت کنید:{" "}
                  {GRAMMAR_SHEET_FIELDS.map((f) => f.labelFa).join("، ")}.
                </div>
                <div className={styles.miniNoteBox}>
                  <strong>🔁 مرور فاصله‌دار (روزهای ۱، ۳، ۷، ۱۴ و ۳۰):</strong>{" "}
                  {GRAMMAR_SRS_NOTE_FA}
                </div>
              </div>
            </>
          )}
        </section>

        {/* ==================== HUB NAVIGATION TABS ==================== */}
        <nav className={styles.hubTabsNav} aria-label="بخش‌های برنامه جامع گرامر">
          <button
            type="button"
            className={`${styles.hubTabBtn} ${
              activeTab === "curriculum" ? styles.hubTabActive : ""
            }`}
            onClick={() => setActiveTab("curriculum")}
          >
            <span>📚</span>
            <span>نقشهٔ درس‌ها (A1 تا C2)</span>
            <span className={styles.tabBadge}>۱۱۵ درس</span>
          </button>

          <button
            type="button"
            className={`${styles.hubTabBtn} ${
              activeTab === "checklist-srs" ? styles.hubTabActive : ""
            }`}
            onClick={() => setActiveTab("checklist-srs")}
          >
            <span>✅</span>
            <span>چکلیست پیشرفت و مرور SRS</span>
            <span className={styles.tabBadge}>
              {overall.completedLessons}/{TOTAL_GRAMMAR_LESSONS}
            </span>
          </button>

          <button
            type="button"
            className={`${styles.hubTabBtn} ${
              activeTab === "weekly-example" ? styles.hubTabActive : ""
            }`}
            onClick={() => setActiveTab("weekly-example")}
          >
            <span>🗓️</span>
            <span>برنامهٔ هفتگی و نمونهٔ اجرا</span>
            <span className={styles.tabBadge}>{store.weeklyDaysDone.length}/7</span>
          </button>

          <button
            type="button"
            className={`${styles.hubTabBtn} ${
              activeTab === "mastery-resources" ? styles.hubTabActive : ""
            }`}
            onClick={() => setActiveTab("mastery-resources")}
          >
            <span>🏆</span>
            <span>معیار تسلط، ارزیابی و منابع</span>
          </button>
        </nav>

        {/* ==================== TAB 1: FULL 115-LESSON CURRICULUM ==================== */}
        {activeTab === "curriculum" && (
          <section>
            {/* 6 CEFR Level Switcher */}
            <div className={styles.levelTabs} role="tablist" aria-label="سطوح CEFR">
              {GRAMMAR_LEVELS.map((lvl) => {
                const stats = getLevelGrammarStats(store, lvl.level);
                const isActive = lvl.level === selectedLevel;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.levelTabBtn} ${
                      isActive ? styles.levelTabActive : ""
                    }`}
                    style={
                      {
                        "--level-accent": lvl.accentHex,
                      } as React.CSSProperties
                    }
                    onClick={() => {
                      setSelectedLevel(lvl.level);
                      setLessonFilter("all");
                      setSearchQuery("");
                    }}
                  >
                    <span className={styles.levelTabCode}>{lvl.level}</span>
                    <span className={styles.levelTabName}>{lvl.titleFa}</span>
                    <span className={styles.levelTabCount}>
                      {stats.completedCount} / {lvl.lessonCount} درس
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Level Header Card */}
            <div
              className={styles.levelHeaderCard}
              style={
                {
                  "--level-accent": activeLevelMeta.accentHex,
                  "--level-bg": activeLevelMeta.badgeBgHex,
                } as React.CSSProperties
              }
            >
              <div className={styles.levelHeaderTop}>
                <div>
                  <span className={styles.levelBadgePill}>
                    {activeLevelMeta.sectionNumFa} • سطح {activeLevelMeta.level} •{" "}
                    {activeLevelMeta.lessonCount} درس • {activeLevelMeta.estimatedMinutesRange}
                  </span>
                  <h2 className={styles.levelHeaderTitle}>
                    سطح {activeLevelMeta.level} — {activeLevelMeta.titleFa}
                  </h2>
                  <p className={styles.levelHeaderGoal}>
                    <strong>هدف:</strong> {activeLevelMeta.goalFa}
                  </p>
                </div>

                <div style={{ minWidth: "190px", flex: "0 1 240px" }}>
                  <div className={styles.heroProgressLabel}>
                    <span>تکمیل سطح {activeLevelMeta.level}</span>
                    <span>
                      {activeLevelStats.completedCount} / {activeLevelStats.total} (
                      {activeLevelStats.percent}٪)
                    </span>
                  </div>
                  <div className={styles.progressTrack} style={{ marginTop: "0.4rem" }}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${activeLevelStats.percent}%`,
                        background: activeLevelMeta.accentHex,
                      }}
                    />
                  </div>
                </div>
              </div>

              {activeLevelMeta.focusNoteFa && (
                <div className={styles.levelFocusNote}>{activeLevelMeta.focusNoteFa}</div>
              )}
            </div>

            {/* Search & Filter Bar */}
            <div className={styles.filterBar}>
              <input
                type="search"
                className={styles.searchInput}
                placeholder={`جستجو در ${activeLevelMeta.lessonCount} درس سطح ${selectedLevel} (عنوان فارسی، انگلیسی یا زیرمبحث)...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className={styles.filterPills}>
                {(
                  [
                    { key: "all", label: `همه (${activeLevelLessons.length})` },
                    {
                      key: "remaining",
                      label: `باقی‌مانده (${activeLevelLessons.length - activeLevelStats.completedCount})`,
                    },
                    { key: "done", label: `تکمیل‌شده (${activeLevelStats.completedCount})` },
                    { key: "multi", label: "نیاز به ۲+ جلسه" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`${styles.filterPillBtn} ${
                      lessonFilter === f.key ? styles.filterPillActive : ""
                    }`}
                    onClick={() => setLessonFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lesson Cards Grid */}
            {filteredLessons.length === 0 ? (
              <div className={styles.checklistCard} style={{ textAlign: "center" }}>
                <p style={{ margin: 0, color: "#475569" }}>
                  درسی با این فیلتر یا عبارت جستجو در سطح {selectedLevel} یافت نشد.
                </p>
              </div>
            ) : (
              <div className={styles.lessonsGrid}>
                {filteredLessons.map((lesson) => {
                  const prog = getGrammarLessonProgress(store, lesson.id);
                  const stepsDone = prog.completedSteps.length;
                  return (
                    <article
                      key={lesson.id}
                      className={`${styles.lessonCard} ${
                        prog.completed ? styles.lessonCardDone : ""
                      }`}
                      style={
                        {
                          "--level-accent": activeLevelMeta.accentHex,
                          "--level-bg": activeLevelMeta.badgeBgHex,
                        } as React.CSSProperties
                      }
                    >
                      <div className={styles.lessonCardHead}>
                        <div>
                          <div>
                            <span className={styles.lessonNumBadge}>
                              {lesson.level} • درس {lesson.lessonNumber}
                            </span>
                            {lesson.multiSessionRecommended && (
                              <span className={styles.multiSessionTag}>
                                ⏳ پیشنهاد ۲+ جلسه
                              </span>
                            )}
                          </div>
                          <h3 className={styles.lessonTitleFa}>
                            {lesson.lessonNumber}. {lesson.titleFa}
                          </h3>
                          <p className={styles.lessonTitleEn}>{lesson.titleEn}</p>
                        </div>

                        <button
                          type="button"
                          title={
                            prog.completed
                              ? "علامت‌گذاری به‌عنوان تکمیل‌نشده"
                              : "علامت‌گذاری درس به‌عنوان تکمیل‌شده"
                          }
                          aria-label={`تکمیل درس ${lesson.lessonNumber}: ${lesson.titleFa}`}
                          className={`${styles.checkToggleBtn} ${
                            prog.completed ? styles.checkToggleDone : ""
                          }`}
                          onClick={() => toggleGrammarLessonCompleted(lesson.id)}
                        >
                          {prog.completed ? "✓" : ""}
                        </button>
                      </div>

                      <ul className={styles.subtopicList}>
                        {lesson.subtopics.map((sub, idx) => (
                          <li key={idx}>{sub}</li>
                        ))}
                      </ul>

                      <div className={styles.lessonCardFooter}>
                        <div className={styles.lessonMetaSmall}>
                          <span>⏱️ {lesson.recommendedMinutes} دقیقه</span>
                          <span>•</span>
                          <span>
                            مراحل استودیو: {stepsDone}/7
                          </span>
                        </div>

                        <Link
                          href={`/skills/grammar/${lesson.id}`}
                          className={prog.completed ? styles.secondaryBtn : styles.primaryBtn}
                        >
                          <span>
                            {prog.completed
                              ? "مرور و برگهٔ گرامر"
                              : stepsDone > 0
                                ? "ادامهٔ استودیو"
                                : "شروع درس ۷ مرحله‌ای"}
                          </span>
                          <span>←</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 2: SECTION 11 CHECKLIST & SRS REVIEW ==================== */}
        {activeTab === "checklist-srs" && (
          <section>
            {/* Interactive 115-Lesson Checklist */}
            <div className={styles.checklistCard}>
              <div className={styles.methodHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    <span>۱۱.</span>
                    <span>چکلیست پیشرفت کل دوره (۱۱۵ درس)</span>
                  </h2>
                  <p className={styles.sectionSub}>
                    می‌توانید بعد از اتمام هر درس، شمارهٔ آن را علامت بزنید تا پیشرفتتان پیگیری شود و به‌طور خودکار وارد برنامهٔ مرور فاصله‌دار (روزهای ۱، ۳، ۷، ۱۴ و ۳۰) شود.
                  </p>
                </div>

                <div>
                  {!confirmReset ? (
                    <button
                      type="button"
                      className={styles.dangerBtn}
                      onClick={() => setConfirmReset(true)}
                    >
                      🔄 بازنشانی چکلیست
                    </button>
                  ) : (
                    <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                      <span style={{ fontSize: "0.8rem", color: "#b91c1c", fontWeight: 700 }}>
                        مطمئنید؟
                      </span>
                      <button
                        type="button"
                        className={styles.dangerBtn}
                        onClick={handleConfirmResetChecklist}
                      >
                        بله، صفر شود
                      </button>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        onClick={() => setConfirmReset(false)}
                      >
                        انصراف
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.checklistSummaryBar}>
                <div>
                  <div style={{ fontSize: "0.84rem", fontWeight: 750, color: "#065f46" }}>
                    پیشرفت کل دوره
                  </div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", marginTop: "0.2rem" }}>
                    {overall.completedLessons} از {TOTAL_GRAMMAR_LESSONS} درس تکمیل شده
                  </div>
                </div>
                <div style={{ flex: "1 1 220px", maxWidth: "420px" }}>
                  <div className={styles.progressTrack} style={{ height: "12px" }}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${overall.percent}%` }}
                    />
                  </div>
                </div>
                <div className={styles.checklistBigPercent}>{overall.percent}٪</div>
              </div>

              {GRAMMAR_LEVELS.map((lvl) => {
                const lvlLessons = getGrammarLessonsByLevel(lvl.level);
                const stats = getLevelGrammarStats(store, lvl.level);
                return (
                  <div
                    key={lvl.level}
                    className={styles.checklistLevelRow}
                    style={
                      {
                        "--level-accent": lvl.accentHex,
                        "--level-bg": lvl.badgeBgHex,
                      } as React.CSSProperties
                    }
                  >
                    <div className={styles.checklistLevelHead}>
                      <div className={styles.checklistLevelTitle}>
                        <span>سطح {lvl.level}</span>
                        <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#64748b" }}>
                          ({lvl.titleFa})
                        </span>
                      </div>
                      <span className={styles.checklistLevelCount}>
                        {stats.completedCount} / {lvl.lessonCount}
                      </span>
                    </div>

                    <div className={styles.numberGrid}>
                      {lvlLessons.map((lesson) => {
                        const isDone = Boolean(store.lessons[lesson.id]?.completed);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            title={`${lesson.level} درس ${lesson.lessonNumber}: ${lesson.titleFa} (${isDone ? "تکمیل‌شده" : "تکمیل‌نشده"})`}
                            className={`${styles.numberCell} ${
                              isDone ? styles.numberCellDone : ""
                            }`}
                            onClick={() => {
                              toggleGrammarLessonCompleted(lesson.id);
                              setFocusedChecklistLessonId(lesson.id);
                            }}
                            onMouseEnter={() => setFocusedChecklistLessonId(lesson.id)}
                          >
                            {lesson.lessonNumber}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Quick Inspector Bar for hovered/clicked checklist lesson */}
              <div className={styles.selectedLessonQuickBar}>
                <div>
                  <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#047857" }}>
                    {focusedChecklistLesson.level} • درس {focusedChecklistLesson.lessonNumber} (شماره {focusedChecklistLesson.globalNumber} از ۱۱۵)
                  </span>
                  <div style={{ fontSize: "0.94rem", fontWeight: 800, color: "#0f172a" }}>
                    {focusedChecklistLesson.titleFa}{" "}
                    <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                      — {focusedChecklistLesson.titleEn}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/skills/grammar/${focusedChecklistLesson.id}`}
                  className={styles.primaryBtn}
                >
                  ورود به استودیو این درس ←
                </Link>
              </div>
            </div>

            {/* Spaced Repetition Review Trainer (Days 1, 3, 7, 14, 30) */}
            <div className={styles.srsCard}>
              <h2 className={styles.sectionTitle}>
                <span>🔁</span>
                <span>صف مرور فعال فاصله‌دار (روزهای ۱، ۳، ۷، ۱۴ و ۳۰)</span>
              </h2>
              <p className={styles.sectionSub}>{GRAMMAR_SRS_NOTE_FA}</p>

              <div className={styles.srsIntervalStrip}>
                {GRAMMAR_SRS_INTERVAL_DAYS.map((day, idx) => (
                  <span key={day} className={styles.srsIntervalPill}>
                    مرحله {idx + 1}: روز {day}
                  </span>
                ))}
                <span className={styles.srsIntervalPill}>
                  ثبت‌شده: {overall.enrolledSrsCount} • سررسید امروز: {overall.dueSrsCount} • مسلط‌شده: {overall.masteredSrsCount}
                </span>
              </div>

              {currentSrsCard && currentSrsLesson ? (
                <div className={styles.srsActiveBox}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#3730a3" }}>
                      {currentSrsCard.level} • درس {currentSrsCard.lessonNumber} •{" "}
                      {GRAMMAR_SRS_STAGE_LABELS_FA[currentSrsCard.stage]}
                    </span>
                    <Link
                      href={`/skills/grammar/${currentSrsLesson.id}`}
                      className={styles.ghostBtn}
                    >
                      باز کردن برگهٔ گرامر
                    </Link>
                  </div>

                  <h3 style={{ margin: "0 0 0.45rem 0", fontSize: "1.05rem", fontWeight: 850 }}>
                    {currentSrsLesson.titleFa} ({currentSrsLesson.titleEn})
                  </h3>

                  <p style={{ fontSize: "0.86rem", color: "#334155", lineHeight: 1.75 }}>
                    <strong>تکلیف یادآوری فعال (بدون نگاه به پاسخ):</strong> ابتدا قاعده را از حافظه توضیح دهید، سپس جملهٔ غلط زیر را اصلاح کنید و یک جملهٔ جدید از خودتان بسازید:
                  </p>

                  <div className={styles.errorCompareBox}>
                    <div className={styles.wrongLine}>
                      ✗ {currentSrsLesson.commonMistake.wrong}
                    </div>
                    {srsRevealAnswer && (
                      <>
                        <div className={styles.correctLine}>
                          ✓ {currentSrsLesson.commonMistake.correct}
                        </div>
                        <div className={styles.reasonLine}>
                          <strong>علت:</strong> {currentSrsLesson.commonMistake.reasonFa}
                        </div>
                        <div className={styles.ltrCodeBox} style={{ marginTop: "0.55rem" }}>
                          Formula: {currentSrsLesson.formulaEn}
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "1rem" }}>
                    {!srsRevealAnswer ? (
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() => setSrsRevealAnswer(true)}
                      >
                        نمایش پاسخ و فرمول برای بررسی
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={styles.primaryBtn}
                          onClick={() => {
                            reviewGrammarSrsCard(currentSrsCard.lessonId, true);
                            setSrsRevealAnswer(false);
                          }}
                        >
                          ✅ کامل یادم بود و ساختم (برو به فاصلهٔ بعدی)
                        </button>
                        <button
                          type="button"
                          className={styles.dangerBtn}
                          onClick={() => {
                            reviewGrammarSrsCard(currentSrsCard.lessonId, false);
                            setSrsRevealAnswer(false);
                          }}
                        >
                          🔁 نیاز به مرور مجدد در روز ۱
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className={styles.miniNoteBox}>
                  {allSrsCards.length === 0 ? (
                    <span>
                      هنوز درسی در چکلیست تکمیل نشده است. به محض تکمیل هر درس، آن درس به‌طور خودکار در چرخهٔ مرور روزهای ۱، ۳، ۷، ۱۴ و ۳۰ قرار می‌گیرد.
                    </span>
                  ) : (
                    <span>
                      🎉 آفرین! در حال حاضر هیچ درسِ سررسیدشده‌ای برای مرور باقی نمانده است. ({allSrsCards.length} درس در صف زمان‌بندی‌شده ثبت شده است.)
                    </span>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================== TAB 3: SECTION 8 WEEKLY PLAN & WORKED EXAMPLE ==================== */}
        {activeTab === "weekly-example" && (
          <section>
            {/* Weekly Plan */}
            <div className={styles.checklistCard}>
              <div className={styles.methodHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    <span>۸.</span>
                    <span>برنامهٔ روزانه و هفتگی (الگوی ۵+۱+۱)</span>
                  </h2>
                  <p className={styles.sectionSub}>
                    این نقشه در مجموع <strong>۱۱۵ درس</strong> دارد. بهتر است هر هفته پنج درس جدید را پیش ببرید، یک روز را به تمرین ترکیبی اختصاص دهید و روز هفتم آزمون و مرور انجام دهید یا استراحت کنید.
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.ghostBtn}
                  onClick={() => resetWeeklyGrammarDays()}
                >
                  شروع هفتهٔ جدید
                </button>
              </div>

              <div className={styles.weeklyGrid}>
                {WEEKLY_GRAMMAR_PLAN.map((day) => {
                  const isDone = store.weeklyDaysDone.includes(day.dayIndex);
                  return (
                    <button
                      key={day.dayIndex}
                      type="button"
                      className={`${styles.weeklyDayCard} ${
                        isDone ? styles.weeklyDayDone : ""
                      }`}
                      onClick={() => toggleWeeklyGrammarDay(day.dayIndex)}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          width: "100%",
                        }}
                      >
                        <span style={{ fontSize: "0.76rem", fontWeight: 800, color: "#047857" }}>
                          {day.labelFa} • {day.badgeFa}
                        </span>
                        <span style={{ fontSize: "1rem" }}>{isDone ? "✅" : "⬜"}</span>
                      </div>
                      <strong style={{ fontSize: "0.92rem", color: "#0f172a" }}>
                        {day.titleFa}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "#475569", lineHeight: 1.6 }}>
                        {day.descriptionFa}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.miniNoteBox} style={{ marginTop: "1.15rem" }}>
                <strong>⏳ مباحث نیازمند ۲ یا چند جلسه:</strong>{" "}
                در این موارد، یک روز را به فهم قاعده و روز بعد را به تمرین و تولید اختصاص دهید:
                <ul className={styles.subtopicList} style={{ marginTop: "0.45rem" }}>
                  {MULTI_SESSION_TOPICS_FA.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Worked Example: A2 Lesson 6 */}
            <div className={styles.checklistCard}>
              <div className={styles.methodHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    <span>🔬</span>
                    <span>{WORKED_EXAMPLE_A2_06.titleFa}</span>
                  </h2>
                  <p className={styles.sectionSub}>{WORKED_EXAMPLE_A2_06.subtitleFa}</p>
                </div>
                <Link
                  href={`/skills/grammar/${WORKED_EXAMPLE_A2_06.lessonId}`}
                  className={styles.primaryBtn}
                >
                  اجرای تعاملی این درس در استودیو ←
                </Link>
              </div>

              <div className={styles.workedStageGrid}>
                {WORKED_EXAMPLE_A2_06.stages.map((st, idx) => (
                  <div key={idx} className={styles.workedStageCard}>
                    <div
                      style={{
                        fontSize: "0.76rem",
                        fontWeight: 800,
                        color: "#047857",
                        marginBottom: "0.25rem",
                      }}
                    >
                      {st.stageFa}
                    </div>
                    <h3 style={{ margin: "0 0 0.45rem 0", fontSize: "0.95rem", fontWeight: 850 }}>
                      {st.titleFa}
                    </h3>
                    {st.pointsFa.map((p, i) => (
                      <p
                        key={i}
                        style={{
                          margin: "0 0 0.35rem 0",
                          fontSize: "0.83rem",
                          color: "#334155",
                          lineHeight: 1.7,
                        }}
                      >
                        {p}
                      </p>
                    ))}

                    {st.codeLinesEn && (
                      <div className={styles.ltrCodeBox}>
                        {st.codeLinesEn.map((line, i) => (
                          <div key={i}>{line}</div>
                        ))}
                      </div>
                    )}

                    {st.errorItems && (
                      <div style={{ marginTop: "0.55rem" }}>
                        {st.errorItems.map((err, eIdx) => {
                          const shown = Boolean(revealedWorkedErrors[eIdx]);
                          return (
                            <div key={eIdx} className={styles.errorCompareBox}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                <span className={styles.wrongLine}>✗ {err.wrong}</span>
                                <button
                                  type="button"
                                  className={styles.ghostBtn}
                                  style={{ padding: "0.25rem 0.55rem", fontSize: "0.73rem" }}
                                  onClick={() =>
                                    setRevealedWorkedErrors((prev) => ({
                                      ...prev,
                                      [eIdx]: !prev[eIdx],
                                    }))
                                  }
                                >
                                  {shown ? "مخفی" : "نمایش اصلاح"}
                                </button>
                              </div>
                              {shown && (
                                <>
                                  <div className={styles.correctLine}>✓ {err.correct}</div>
                                  <div className={styles.reasonLine}>{err.reasonFa}</div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== TAB 4: SECTIONS 9 & 10 MASTERY, EVALUATOR & RESOURCES ==================== */}
        {activeTab === "mastery-resources" && (
          <section>
            {/* Section 9: Mastery Criteria & Level-Up Gate */}
            <div className={styles.checklistCard}>
              <div className={styles.methodHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    <span>۹.</span>
                    <span>معیار تسلط و عبور از هر سطح</span>
                  </h2>
                  <p className={styles.sectionSub}>
                    تمام کردن درس‌ها به‌تنهایی به معنی تسلط نیست. برای عبور از هر سطح، پنج توانایی زیر و آستانه‌های عملی آن را ارزیابی کنید.
                  </p>
                </div>

                <div className={styles.filterPills}>
                  {GRAMMAR_LEVELS.map((lvl) => (
                    <button
                      key={lvl.level}
                      type="button"
                      className={`${styles.filterPillBtn} ${
                        masteryLevel === lvl.level ? styles.filterPillActive : ""
                      }`}
                      onClick={() => setMasteryLevel(lvl.level)}
                    >
                      {lvl.level}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.miniNoteBox} style={{ marginBottom: "1rem" }}>
                <strong>وضعیت سطح {masteryLevel} ({masteryLevelMeta.titleFa}):</strong>{" "}
                درس‌های تکمیل‌شده: {masteryLevelStats.completedCount} از {masteryLevelStats.total} ({masteryLevelStats.percent}٪) •
                توانایی‌های تأییدشده: {masteryLevelStats.masteryDone}/{masteryLevelStats.masteryTotal} •
                آستانه‌های عملی: {masteryLevelStats.thresholdsDone}/{masteryLevelStats.thresholdsTotal}
                {masteryLevelStats.averageScore !== null &&
                  ` • میانگین سنجش درس‌ها: ${masteryLevelStats.averageScore}٪`}
              </div>

              <h3 style={{ fontSize: "0.94rem", fontWeight: 800, margin: "0 0 0.35rem 0" }}>
                پنج توانایی کلیدی تسلط برای سطح {masteryLevel} (برای تأیید روی هر مورد کلیک کنید):
              </h3>
              <div className={styles.masteryGrid}>
                {GRAMMAR_MASTERY_CRITERIA.map((crit) => {
                  const checked = (store.masteryChecks[masteryLevel] ?? []).includes(crit.key);
                  return (
                    <button
                      key={crit.key}
                      type="button"
                      className={`${styles.masteryCard} ${
                        checked ? styles.masteryCardChecked : ""
                      }`}
                      onClick={() => toggleLevelMasteryCheck(masteryLevel, crit.key)}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          width: "100%",
                          alignItems: "center",
                        }}
                      >
                        <span style={{ fontSize: "1.2rem" }}>{crit.icon}</span>
                        <span>{checked ? "✅" : "⬜"}</span>
                      </div>
                      <strong style={{ fontSize: "0.92rem", color: "#0f172a" }}>
                        {crit.titleFa}
                      </strong>
                      <span style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.55 }}>
                        {crit.descriptionFa}
                      </span>
                    </button>
                  );
                })}
              </div>

              <h3 style={{ fontSize: "0.94rem", fontWeight: 800, margin: "1.1rem 0 0.4rem 0" }}>
                آستانه‌های عملی عبور از سطح {masteryLevel}:
              </h3>
              <div className={styles.thresholdList}>
                {GRAMMAR_MASTERY_THRESHOLDS.map((item) => {
                  const checked = (store.thresholdChecks[masteryLevel] ?? []).includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`${styles.thresholdItem} ${
                        checked ? styles.thresholdItemDone : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleLevelThresholdCheck(masteryLevel, item.id)}
                      />
                      <span>{item.labelFa}</span>
                    </label>
                  );
                })}
              </div>
              <p style={{ fontSize: "0.79rem", color: "#64748b", margin: "0.35rem 0 1.15rem 0" }}>
                ℹ️ {GRAMMAR_THRESHOLDS_DISCLAIMER_FA}
              </p>

              {/* End-of-Level Active Output Capstone */}
              <div className={styles.infoCalloutGrid} style={{ marginBottom: 0 }}>
                <div className={styles.miniNoteBox}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontWeight: 800,
                      color: "#065f46",
                      cursor: "pointer",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={masteryCapstone.writingDone}
                      onChange={(e) =>
                        updateLevelCapstone(masteryLevel, {
                          writingDone: e.target.checked,
                        })
                      }
                    />
                    <span>✍️ پروژهٔ نوشتاری پایان سطح {masteryLevel}</span>
                  </label>
                  <textarea
                    className={styles.formTextarea}
                    style={{ minHeight: "76px" }}
                    placeholder={`موضوع یا یادداشت متن نوشتاری پایانی سطح ${masteryLevel} را ثبت کنید...`}
                    value={masteryCapstone.writingNote}
                    onChange={(e) =>
                      updateLevelCapstone(masteryLevel, {
                        writingNote: e.target.value,
                      })
                    }
                  />
                </div>

                <div className={styles.miniNoteBox}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontWeight: 800,
                      color: "#065f46",
                      cursor: "pointer",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={masteryCapstone.speakingDone}
                      onChange={(e) =>
                        updateLevelCapstone(masteryLevel, {
                          speakingDone: e.target.checked,
                        })
                      }
                    />
                    <span>🎙️ گفتار ضبط‌شدهٔ پایان سطح {masteryLevel}</span>
                  </label>
                  <textarea
                    className={styles.formTextarea}
                    style={{ minHeight: "76px" }}
                    placeholder={`یادداشت یا نکات اصلاحی فایل صوتی ضبط‌شدهٔ سطح ${masteryLevel}...`}
                    value={masteryCapstone.speakingNote}
                    onChange={(e) =>
                      updateLevelCapstone(masteryLevel, {
                        speakingNote: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* AI Grammar Evaluator Prompt Builder */}
            <div className={styles.checklistCard}>
              <div className={styles.methodHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    <span>🤖</span>
                    <span>پرامپت هوشمند ارزیابی تولید شخصی و دقت ۸۰–۸۵٪</span>
                  </h2>
                  <p className={styles.sectionSub}>
                    سطح و درس مورد نظر را انتخاب کنید؛ جمله‌های شخصی ذخیره‌شدهٔ شما به‌طور خودکار در پرامپت قرار می‌گیرند تا دقت ساختاری و طبیعی بودنشان را بسنجید.
                  </p>
                </div>
                <button type="button" className={styles.primaryBtn} onClick={handleCopyPrompt}>
                  {copiedPrompt ? "✅ کپی شد!" : "📋 کپی پرامپت ارزیابی"}
                </button>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                  marginBottom: "0.85rem",
                }}
              >
                <select
                  className={styles.formInput}
                  style={{ maxWidth: "160px" }}
                  value={promptLevel}
                  onChange={(e) => {
                    const lvl = e.target.value as GrammarCefrLevel;
                    setPromptLevel(lvl);
                    const first = getGrammarLessonsByLevel(lvl)[0];
                    if (first) setPromptLessonId(first.id);
                  }}
                >
                  {GRAMMAR_LEVELS.map((l) => (
                    <option key={l.level} value={l.level}>
                      سطح {l.level}
                    </option>
                  ))}
                </select>

                <select
                  className={styles.formInput}
                  style={{ flex: "1 1 260px" }}
                  value={selectedPromptLesson?.id ?? ""}
                  onChange={(e) => setPromptLessonId(e.target.value)}
                >
                  {promptLevelLessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      درس {l.lessonNumber}: {l.titleFa} ({l.titleEn})
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                readOnly
                className={styles.promptTextarea}
                value={evaluatorPromptText}
              />
            </div>

            {/* Section 10: Curated Resources */}
            <div className={styles.checklistCard}>
              <h2 className={styles.sectionTitle}>
                <span>۱۰.</span>
                <span>منابع پیشنهادی برای اجرای برنامه</span>
              </h2>
              <p className={styles.sectionSub}>
                سه مرجع استاندارد بین‌المللی برای تعمیق توضیح قواعد، بررسی مثال‌های طبیعی و تطبیق ساختارها با سطوح CEFR:
              </p>

              <div className={styles.resourcesGrid}>
                {GRAMMAR_RESOURCES.map((res) => (
                  <article key={res.id} className={styles.resourceCard}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: "1.45rem" }}>{res.icon}</span>
                      <span className={styles.tabBadge}>{res.badgeFa}</span>
                    </div>
                    <h3
                      style={{
                        margin: "0.15rem 0 0 0",
                        fontSize: "0.96rem",
                        fontWeight: 850,
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {res.name}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.82rem",
                        color: "#475569",
                        lineHeight: 1.7,
                        flex: 1,
                      }}
                    >
                      {res.descriptionFa}
                    </p>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.secondaryBtn}
                      style={{ marginTop: "0.4rem" }}
                    >
                      <span>{res.linkLabelFa}</span>
                      <span>↗</span>
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== FINAL PRACTICAL ADVICE ==================== */}
        <section className={styles.finalAdviceCard}>
          <h2 className={styles.finalAdviceTitle}>
            💡 پیشنهاد مهم برای اجرای دوره
          </h2>
          <p className={styles.finalAdviceBody}>{GRAMMAR_FINAL_ADVICE_FA}</p>
        </section>
      </div>
    </PublicShell>
  );
}
