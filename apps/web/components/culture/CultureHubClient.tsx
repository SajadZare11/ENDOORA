"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useCultureProgress } from "./CultureSession";
import {
  ALL_CULTURE_LESSONS,
  CULTURE_LESSON_COUNT_FA,
  CORE_CULTURAL_INSIGHTS,
  CULTURAL_THEMES,
  CULTURE_DAILY_STEPS,
  CULTURE_LESSON_PILLARS,
  CULTURE_LEVELS,
  CULTURE_NOTEBOOK_FIELDS,
  CULTURE_PROGRAM_INTRO,
  CULTURE_RESOURCES,
  CULTURE_RUBRIC_CRITERIA,
  EVERYDAY_AMERICAN_IDIOMS,
  MOVIE_ANALYSIS_STEPS,
  REVIEW_INTERVALS,
  STARTER_SITUATIONAL_QUIZ,
  US_UK_VOCAB_ITEMS,
  WEEKLY_CULTURE_SCHEDULE,
  WEEKLY_PACING_TIP_FA,
  WORKED_MOVIE_SCENE_EXAMPLE,
  buildCultureEvaluatorPrompt,
  getCulturalThemeMeta,
  getCultureCapstoneByLevel,
  getCultureLessonById,
  getCultureLessonsByLevel,
  getCultureLevelMeta,
  type CulturalThemeId,
  type CultureCefrLevel,
  type CultureLesson,
} from "@/data/culture";
import {
  buildCultureNotebookMarkdown,
  getCapstoneProgress,
  getLessonProgress,
  getLevelCultureStats,
  getOverallCultureStats,
  getSpacedRepetitionQueue,
  isNotebookFilled,
} from "@/lib/culture/progress";
import { playEnglishSpeech } from "@/lib/speech";
import styles from "@/app/(public)/skills/culture/culture.module.css";

type ToolkitTab =
  | "quiz"
  | "themes"
  | "us-uk"
  | "movies"
  | "schedule"
  | "notebook"
  | "resources";

function triggerFileDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function CultureHubClient() {
  const {
    store,
    toggleWeeklyDay,
    resetWeeklyDays,
    saveStarterQuizAnswer,
    resetStarterQuiz,
    addMovieSceneLog,
    deleteMovieSceneLog,
    importCultureProgressJson,
  } = useCultureProgress();
  const [selectedLevel, setSelectedLevel] = useState<CultureCefrLevel>(store.lastActiveLevel);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedThemeFilter, setSelectedThemeFilter] = useState<CulturalThemeId | "all">("all");
  const [activeTab, setActiveTab] = useState<ToolkitTab>("quiz");

  // Starter Quiz reveal state
  const [showQuizResults, setShowQuizResults] = useState(false);

  // Movie Analyzer custom log state
  const [movieTitle, setMovieTitle] = useState("");
  const [movieQuote, setMovieQuote] = useState("");
  const [movieSituation, setMovieSituation] = useState("");
  const [movieImplied, setMovieImplied] = useState("");
  const [movieResponses, setMovieResponses] = useState("");
  const [movieTakeaway, setMovieTakeaway] = useState("");

  // Prompt & backup controls
  const [promptLevel, setPromptLevel] = useState<CultureCefrLevel>(store.lastActiveLevel);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatusFa, setImportStatusFa] = useState<string | null>(null);
  const curriculumRef = useRef<HTMLElement | null>(null);

  const overall = useMemo(() => getOverallCultureStats(store), [store]);
  const activeLevelMeta = useMemo(
    () => getCultureLevelMeta(selectedLevel),
    [selectedLevel]
  );
  const levelStats = useMemo(
    () => getLevelCultureStats(store, selectedLevel),
    [store, selectedLevel]
  );
  const activeCapstone = useMemo(
    () => getCultureCapstoneByLevel(selectedLevel),
    [selectedLevel]
  );
  const activeCapstoneProgress = useMemo(
    () => (activeCapstone ? getCapstoneProgress(store, activeCapstone.id) : undefined),
    [store, activeCapstone]
  );

  const srsQueue = useMemo(() => getSpacedRepetitionQueue(store), [store]);
  const dueByLessonId = useMemo(
    () => new Map(srsQueue.map((item) => [item.lessonId, item])),
    [srsQueue]
  );

  const lastLesson = store.lastLessonId
    ? getCultureLessonById(store.lastLessonId)
    : undefined;

  const filteredLessons = useMemo(() => {
    const isFilteringGlobally =
      searchQuery.trim().length > 0 || selectedThemeFilter !== "all";
    const pool = isFilteringGlobally
      ? ALL_CULTURE_LESSONS
      : getCultureLessonsByLevel(selectedLevel);
    const q = searchQuery.trim().toLowerCase();

    return pool.filter((lesson) => {
      if (
        selectedThemeFilter !== "all" &&
        !lesson.culturalThemes.includes(selectedThemeFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        lesson.titleFa.toLowerCase().includes(q) ||
        lesson.titleEn.toLowerCase().includes(q) ||
        lesson.situation.summaryFa.toLowerCase().includes(q) ||
        lesson.functionalPhrases.some((p) => p.phraseEn.toLowerCase().includes(q))
      );
    });
  }, [selectedLevel, searchQuery, selectedThemeFilter]);

  const groupedLessons = useMemo(() => {
    const isFilteringGlobally =
      searchQuery.trim().length > 0 || selectedThemeFilter !== "all";
    if (isFilteringGlobally) {
      return [{ groupTitle: null as string | null, items: filteredLessons }];
    }
    const groups: { groupTitle: string | null; items: CultureLesson[] }[] = [];
    for (const lesson of filteredLessons) {
      const label = lesson.subGroupFa ?? null;
      const last = groups[groups.length - 1];
      if (last && last.groupTitle === label) {
        last.items.push(lesson);
      } else {
        groups.push({ groupTitle: label, items: [lesson] });
      }
    }
    return groups;
  }, [filteredLessons, searchQuery, selectedThemeFilter]);

  const filledNotebookEntries = useMemo(() => {
    return ALL_CULTURE_LESSONS.map((lesson) => ({
      lesson,
      progress: getLessonProgress(store, lesson.id),
    })).filter(({ progress }) => isNotebookFilled(progress.notebook));
  }, [store]);

  const recentEvaluations = useMemo(() => {
    const list: {
      lessonId: string;
      level: CultureCefrLevel;
      titleFa: string;
      total: number;
      evaluatedAt: string;
    }[] = [];
    for (const lesson of ALL_CULTURE_LESSONS) {
      const prog = store.lessons[lesson.id];
      if (!prog || prog.evaluations.length === 0) continue;
      list.push({
        lessonId: lesson.id,
        level: lesson.level,
        titleFa: lesson.titleFa,
        total: prog.evaluations[0].total,
        evaluatedAt: prog.evaluations[0].evaluatedAt,
      });
    }
    return list
      .sort((a, b) => b.evaluatedAt.localeCompare(a.evaluatedAt))
      .slice(0, 8);
  }, [store]);

  const starterScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    for (const q of STARTER_SITUATIONAL_QUIZ) {
      const picked = store.starterQuizAnswers[q.id];
      if (picked !== undefined) {
        answered += 1;
        if (q.options[picked]?.isBest) correct += 1;
      }
    }
    return { correct, answered, total: STARTER_SITUATIONAL_QUIZ.length };
  }, [store.starterQuizAnswers]);

  const promptText = useMemo(
    () => buildCultureEvaluatorPrompt({ level: promptLevel }),
    [promptLevel]
  );

  const handleSaveMovieScene = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movieTitle.trim() || !movieQuote.trim()) return;
    addMovieSceneLog({
      title: movieTitle.trim(),
      quoteEn: movieQuote.trim(),
      situationFa: movieSituation.trim(),
      impliedMeaningFa: movieImplied.trim(),
      naturalResponsesEn: movieResponses.trim(),
      culturalTakeawayFa: movieTakeaway.trim(),
    });
    setMovieTitle("");
    setMovieQuote("");
    setMovieSituation("");
    setMovieImplied("");
    setMovieResponses("");
    setMovieTakeaway("");
  };

  const handleThemeJump = (themeId: CulturalThemeId) => {
    setSelectedThemeFilter(themeId);
    curriculumRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importCultureProgressJson(text);
    setImportStatusFa(res.messageFa);
    e.target.value = "";
  };

  const isGlobalFilterActive =
    searchQuery.trim().length > 0 || selectedThemeFilter !== "all";

  return (
    <div className={styles.container}>
      <Link href="/skills" className={styles.backLink}>
        <span>→</span>
        <span>بازگشت به هاب مهارت‌های زبان ایندورا</span>
      </Link>

      {/* ==================== HERO DASHBOARD ==================== */}
      <section className={styles.heroCard}>
        <div className={styles.heroTopRow}>
          <div className={styles.heroCopy}>
            <div className={styles.heroBadge}>
              <span>🌎</span>
              <span>{CULTURE_PROGRAM_INTRO.badgeFa}</span>
            </div>
            <h1 className={styles.heroTitle}>{CULTURE_PROGRAM_INTRO.titleFa}</h1>
            <p className={styles.heroSubtitle}>{CULTURE_PROGRAM_INTRO.subtitleFa}</p>
            <div className={styles.pragmaticsCallout}>
              <strong>کاربردشناسی (Pragmatics) یعنی چه؟</strong>{" "}
              {CULTURE_PROGRAM_INTRO.pragmaticsNoteFa}
            </div>
          </div>

          <div className={styles.heroStatsGrid}>
            <div className={styles.heroStatBox}>
              <span className={styles.heroStatValue}>
                {overall.completedLessons} / {overall.totalLessons}
              </span>
              <span className={styles.heroStatLabel}>درس‌های تکمیل‌شده</span>
            </div>
            <div className={styles.heroStatBox}>
              <span className={styles.heroStatValue}>
                {overall.completedSteps} / {overall.totalSteps}
              </span>
              <span className={styles.heroStatLabel}>مراحل چرخه ۷۵ دقیقه‌ای</span>
            </div>
            <div className={styles.heroStatBox}>
              <span className={styles.heroStatValue}>
                {overall.notebookEntriesCount}
              </span>
              <span className={styles.heroStatLabel}>صفحه در دفتر فرهنگ</span>
            </div>
            <div className={styles.heroStatBox}>
              <span className={styles.heroStatValue}>
                {overall.averageScore !== null ? `${overall.averageScore}/35` : "—"}
              </span>
              <span className={styles.heroStatLabel}>
                میانگین ارزیابی {overall.dueReviewsCount > 0 ? `• ${overall.dueReviewsCount} مرور امروز` : ""}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.heroProgressBarWrap}>
          <div className={styles.heroProgressLabel}>
            پیشرفت کل دوره: {overall.percentSteps}%
          </div>
          <div className={styles.progressTrack} aria-label="پیشرفت کل برنامه">
            <div
              className={styles.progressFill}
              style={{ width: `${overall.percentSteps}%` }}
            />
          </div>
          {lastLesson ? (
            <Link
              href={`/skills/culture/${lastLesson.id}`}
              className={styles.resumeButton}
            >
              <span>ادامه آخرین درس ({lastLesson.level}: {lastLesson.titleFa})</span>
              <span>←</span>
            </Link>
          ) : (
            <Link
              href={`/skills/culture/${ALL_CULTURE_LESSONS[0].id}`}
              className={styles.resumeButton}
            >
              <span>شروع اولین درس (A1: سلام و احوالپرسی)</span>
              <span>←</span>
            </Link>
          )}
        </div>

        <div className={styles.diversityBanner}>
          <strong>🧭 اصل تنوع فرهنگی:</strong> {CULTURE_PROGRAM_INTRO.diversityNoteFa}
        </div>
      </section>

      {/* ==================== 5 PILLARS & 7-STEP 75-MIN CYCLE ==================== */}
      <section className={styles.sectionBlock} aria-label="اصول طراحی و ساختار مطالعه">
        <div className={styles.sectionHeadingRow}>
          <div>
            <h2 className={styles.sectionHeading}>
              ۱. ساختار ۵ رکن هر درس + چرخهٔ روزانهٔ ۷۵ دقیقه‌ای (۵ تا ۶ روز در هفته)
            </h2>
            <p className={styles.sectionCaption}>
              فرهنگ آمریکایی یک فصل جداگانه و حفظی نیست؛ در همهٔ درس‌ها به صورت عملی و گام‌به‌گام آموزش داده می‌شود.
            </p>
          </div>
        </div>

        <div className={styles.pillarsStrip}>
          {CULTURE_LESSON_PILLARS.map((pillar) => (
            <div key={pillar.id} className={styles.pillarPill}>
              <div className={styles.pillarTop}>
                <span className={styles.pillarTitleFa}>
                  {pillar.icon} {pillar.order}. {pillar.titleFa}
                </span>
                <span className={styles.pillarTitleEn}>{pillar.titleEn}</span>
              </div>
              <p className={styles.pillarDesc}>{pillar.descriptionFa}</p>
            </div>
          ))}
        </div>

        <div className={styles.methodStrip}>
          {CULTURE_DAILY_STEPS.map((step) => (
            <div key={step.id} className={styles.methodPill}>
              <div className={styles.methodPillTop}>
                <span>
                  {step.icon} گام {step.order}
                </span>
                <span>{step.durationMinutes} دقیقه</span>
              </div>
              <div className={styles.methodPillTitle}>{step.titleFa}</div>
              <div className={styles.methodPillSub}>{step.descriptionFa}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== CEFR A1-C2 CURRICULUM ==================== */}
      <section ref={curriculumRef} className={styles.sectionBlock} aria-label="برنامه درسی سطوح A1 تا C2">
        <div className={styles.sectionHeadingRow}>
          <div>
            <h2 className={styles.sectionHeading}>
              ۲. نقشهٔ {CULTURE_LESSON_COUNT_FA} درس موقعیتی و ۶ پروژهٔ عملی از A1 تا C2
            </h2>
            <p className={styles.sectionCaption}>
              دسترسی به تمام سطوح آزاد است؛ سطح فعلی خود را انتخاب کنید یا بر اساس محور فرهنگی جستجو کنید.
            </p>
          </div>
        </div>

        {/* CEFR Level Switcher */}
        <nav aria-label="انتخاب سطح CEFR" className={styles.levelTabs}>
          {CULTURE_LEVELS.map((lvl) => {
            const stats = getLevelCultureStats(store, lvl.level);
            const isActive = lvl.level === selectedLevel && !isGlobalFilterActive;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl.level);
                  setPromptLevel(lvl.level);
                  setSearchQuery("");
                  setSelectedThemeFilter("all");
                }}
                className={`${styles.levelTabBtn} ${isActive ? styles.levelTabActive : ""}`}
                style={{ "--level-accent": lvl.accentColor } as React.CSSProperties}
              >
                <span className={styles.levelTabCode}>{lvl.level}</span>
                <span className={styles.levelTabName}>{lvl.titleFa}</span>
                <span className={styles.levelTabCount}>
                  {stats.completedLessons}/{lvl.lessonCount} درس
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active Level Goal Card */}
        {!isGlobalFilterActive && (
          <div
            className={styles.levelHeaderCard}
            style={{ "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties}
          >
            <div className={styles.levelHeaderTop}>
              <div>
                <span className={styles.levelPartBadge}>
                  {activeLevelMeta.sectionNumberFa} • سطح {activeLevelMeta.level} •{" "}
                  {activeLevelMeta.lessonCount} درس موقعیتی
                </span>
                <h3 className={styles.levelTitleHeading}>
                  سطح {activeLevelMeta.level} — {activeLevelMeta.titleFa}
                </h3>
              </div>
              <div className={styles.levelDurationBadge}>
                پیشرفت سطح: {levelStats.completedLessons} از {levelStats.totalLessons} درس ({levelStats.percent}%)
              </div>
            </div>

            <div className={styles.levelGoalsGrid}>
              <div className={styles.levelGoalBox}>
                <span className={styles.levelGoalLabel}>🎯 هدف سطح {activeLevelMeta.level}</span>
                {activeLevelMeta.goalFa}
              </div>
              <div className={styles.levelGoalBox}>
                <span className={styles.levelGoalLabel}>🏆 {activeLevelMeta.outcomeLabelFa}</span>
                {activeLevelMeta.outcomeFa}
              </div>
            </div>
          </div>
        )}

        {/* Search & 14-Theme Filter */}
        <div className={styles.filterBar}>
          <input
            type="search"
            aria-label="جستجو در درس‌های فرهنگ آمریکایی"
            className={styles.searchInput}
            placeholder="جستجو در تمام درس‌ها (مثلاً: Small Talk، رستوران، بیمه، مصاحبه، کنایه، tipping)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            aria-label="فیلتر بر اساس محور فرهنگی"
            className={styles.filterSelect}
            value={selectedThemeFilter}
            onChange={(e) =>
              setSelectedThemeFilter(e.target.value as CulturalThemeId | "all")
            }
          >
            <option value="all">همهٔ ۱۴ محور فرهنگی</option>
            {CULTURAL_THEMES.map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.icon} {theme.titleFa}
              </option>
            ))}
          </select>
          {isGlobalFilterActive && (
            <button
              type="button"
              className={styles.clearFilterBtn}
              onClick={() => {
                setSearchQuery("");
                setSelectedThemeFilter("all");
              }}
            >
              ✕ پاک کردن فیلتر ({filteredLessons.length} نتیجه)
            </button>
          )}
        </div>

        {/* Lesson Cards */}
        {filteredLessons.length === 0 ? (
          <div className={styles.whiteCard} style={{ textAlign: "center", padding: "2rem" }}>
            درسی با این جستجو پیدا نشد. فیلتر را پاک کنید تا همهٔ درس‌ها نمایش داده شوند.
          </div>
        ) : (
          groupedLessons.map((group, gIdx) => (
            <div
              key={gIdx}
              style={{
                "--level-accent": activeLevelMeta.accentColor,
              } as React.CSSProperties}
            >
              {group.groupTitle && (
                <h4 className={styles.subGroupHeading}>{group.groupTitle}</h4>
              )}
              <div className={styles.lessonsGrid}>
                {group.items.map((lesson) => {
                  const lvlMeta = getCultureLevelMeta(lesson.level);
                  const prog = getLessonProgress(store, lesson.id);
                  const doneSteps = prog.completedSteps.length;
                  const latestEval = prog.evaluations[0];
                  const dueInfo = dueByLessonId.get(lesson.id);

                  return (
                    <article
                      key={lesson.id}
                      className={styles.lessonCard}
                      style={
                        {
                          "--level-accent": lvlMeta.accentColor,
                        } as React.CSSProperties
                      }
                    >
                      <div>
                        <div className={styles.lessonCardTop}>
                          <span className={styles.lessonNumBadge}>
                            {lesson.level} • درس {lesson.lessonNumber}
                          </span>
                          <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                            {dueInfo?.isDueNow && (
                              <span className={styles.reviewDueBadge}>
                                🔁 مرور {dueInfo.nextReviewLabelFa}
                              </span>
                            )}
                            {latestEval && (
                              <span className={styles.scoreBadge}>
                                {latestEval.total}/35
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className={styles.lessonTitleFa}>{lesson.titleFa}</h3>
                        <div className={styles.lessonTitleEn}>{lesson.titleEn}</div>
                        <p className={styles.lessonSituationPreview}>
                          {lesson.situation.settingFa}
                        </p>

                        <div className={styles.phrasePreviewRow}>
                          {lesson.functionalPhrases.slice(0, 3).map((fp) => (
                            <span key={fp.phraseEn} className={styles.phraseChip}>
                              {fp.phraseEn}
                            </span>
                          ))}
                        </div>

                        <div className={styles.themeTagRow}>
                          {lesson.culturalThemes.slice(0, 2).map((tId) => {
                            const tMeta = getCulturalThemeMeta(tId);
                            return tMeta ? (
                              <span key={tId} className={styles.themeTag}>
                                {tMeta.icon} {tMeta.titleFa}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>

                      <div>
                        <div className={styles.stepDotsRow}>
                          <div className={styles.stepDots} aria-hidden="true">
                            {CULTURE_DAILY_STEPS.map((st) => (
                              <span
                                key={st.id}
                                title={st.titleFa}
                                className={`${styles.stepDot} ${
                                  prog.completedSteps.includes(st.id)
                                    ? styles.stepDotDone
                                    : ""
                                }`}
                              />
                            ))}
                          </div>
                          <span className={styles.stepDotText}>
                            {doneSteps} از ۷ گام
                          </span>
                        </div>

                        <Link
                          href={`/skills/culture/${lesson.id}`}
                          className={styles.lessonCta}
                        >
                          <span>
                            {doneSteps === 0
                              ? "ورود به استودیوی ۷ مرحله‌ای"
                              : doneSteps >= CULTURE_DAILY_STEPS.length
                              ? "مرور و تکرار سناریو"
                              : "ادامه تمرین این درس"}
                          </span>
                          <span>←</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* Active Level Capstone Project Card */}
        {!isGlobalFilterActive && activeCapstone && (
          <div className={styles.capstoneCard}>
            <div className={styles.capstoneCopy}>
              <span className={styles.capstoneBadge}>
                🏆 پروژهٔ پایان سطح {activeCapstone.level} •{" "}
                {activeCapstoneProgress?.completedScenarioIds.length ?? 0} از{" "}
                {activeCapstone.scenarios.length} سناریو انجام‌شده
              </span>
              <h3 className={styles.capstoneTitle}>{activeCapstone.titleFa}</h3>
              <p className={styles.capstoneDesc}>{activeCapstone.summaryFa}</p>
            </div>
            <Link
              href={`/skills/culture/${activeCapstone.id}`}
              className={styles.capstoneBtn}
            >
              <span>شروع پروژهٔ عملی {activeCapstone.level}</span>
              <span>←</span>
            </Link>
          </div>
        )}
      </section>

      {/* ==================== 7-TAB COMPANION TOOLKIT ==================== */}
      <section className={styles.toolkitSection} aria-label="جعبه ابزار جامع فرهنگ آمریکایی">
        <div className={styles.sectionHeadingRow}>
          <div>
            <h2 className={styles.sectionHeading}>
              ۳. جعبه ابزار جامع فرهنگ آمریکایی، تمرین و منابع رسمی
            </h2>
            <p className={styles.sectionCaption}>
              تمام ابزارهای مکمل دوره در ۷ تب منظم: آزمون موقعیت‌ها، ۱۴ محور فرهنگی، واژگان US/UK، تحلیل فیلم، مرور فاصله‌دار، دفتر فرهنگ و منابع رسمی.
            </p>
          </div>
        </div>

        <div className={styles.toolkitTabBar} role="tablist">
          {(
            [
              { id: "quiz", label: "🧪 آزمون موقعیت‌های روزمره" },
              { id: "themes", label: "🧭 ۱۴ محور و ۵ اصل کلیدی" },
              { id: "us-uk", label: "🇺🇸 واژگان US/UK و اصطلاحات" },
              { id: "movies", label: "🎬 آزمایشگاه تحلیل فیلم و سریال" },
              {
                id: "schedule",
                label: `📅 برنامه هفتگی و مرور (${srsQueue.filter((i) => i.isDueNow).length})`,
              },
              {
                id: "notebook",
                label: `📓 دفتر فرهنگ و ارزیابی (${filledNotebookEntries.length})`,
              },
              { id: "resources", label: "📚 منابع رسمی آموزشی (۷)" },
            ] as { id: ToolkitTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${styles.toolkitTabBtn} ${
                activeTab === tab.id ? styles.toolkitTabActive : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Interactive Situational Quiz (Section 15 + Bonus) */}
        {activeTab === "quiz" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.75rem",
                marginBottom: "1rem",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 850, margin: 0 }}>
                  اولین تمرین عملی: آزمون موقعیت‌های روزمرهٔ آمریکایی
                </h3>
                <p className={styles.sectionCaption}>
                  قبل از خواندن توضیحات، طبیعی‌ترین پاسخ آمریکایی را برای هر سناریو انتخاب کنید.
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span className={styles.scoreBadge} style={{ fontSize: "0.86rem" }}>
                  امتیاز شما: {starterScore.correct} از {starterScore.total}
                </span>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => {
                    resetStarterQuiz();
                    setShowQuizResults(false);
                  }}
                >
                  ↺ آزمون مجدد
                </button>
              </div>
            </div>

            {STARTER_SITUATIONAL_QUIZ.map((q) => {
              const picked = store.starterQuizAnswers[q.id];
              const reveal = showQuizResults || picked !== undefined;
              return (
                <div key={q.id} className={styles.quizCard}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <strong style={{ fontSize: "0.92rem" }}>{q.promptFa}</strong>
                    <button
                      type="button"
                      className={styles.audioChipBtn}
                      onClick={() => playEnglishSpeech(q.promptEn, { accent: "en-US" })}
                    >
                      🔊 شنیدن موقعیت
                    </button>
                  </div>
                  <div className={styles.ltrText} style={{ fontSize: "0.88rem", color: "#475569", margin: "0.25rem 0 0.4rem 0" }}>
                    {q.promptEn}
                  </div>
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    let cls = styles.quizOptionBtn;
                    if (reveal && opt.isBest) cls += ` ${styles.quizOptionCorrect}`;
                    else if (reveal && isPicked && !opt.isBest)
                      cls += ` ${styles.quizOptionWrong}`;

                    return (
                      <button
                        key={idx}
                        type="button"
                        className={cls}
                        onClick={() => saveStarterQuizAnswer(q.id, idx)}
                      >
                        {opt.textEn}
                      </button>
                    );
                  })}
                  {reveal && picked !== undefined && q.options[picked] && (
                    <div
                      className={styles.quizFeedbackBox}
                      style={{
                        background: q.options[picked].isBest ? "#ecfdf5" : "#fef2f2",
                        color: q.options[picked].isBest ? "#065f46" : "#991b1b",
                      }}
                    >
                      <strong>
                        {q.options[picked].isBest ? "✓ پاسخ طبیعی و دقیق:" : "✕ چرا این گزینه مناسب نیست؟"}
                      </strong>{" "}
                      {q.options[picked].feedbackFa}
                    </div>
                  )}
                </div>
              );
            })}

            <div style={{ display: "flex", gap: "0.65rem", alignItems: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => setShowQuizResults(true)}
              >
                بررسی همهٔ پاسخ‌ها ({starterScore.correct} از {starterScore.total})
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: 14 Cultural Themes + 5 Core Insights */}
        {activeTab === "themes" && (
          <div>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 850, marginBottom: "0.3rem" }}>
              ۱۴ محور فرهنگی پیوسته در تمام سطوح (A1 تا C2)
            </h3>
            <p className={styles.sectionCaption} style={{ marginBottom: "1rem" }}>
              روی هر محور کلیک کنید تا تمام درس‌های مرتبط با آن در کل دوره فیلتر شوند:
            </p>

            <div className={styles.threeColGrid} style={{ marginBottom: "1.6rem" }}>
              {CULTURAL_THEMES.map((theme) => {
                const count = ALL_CULTURE_LESSONS.filter((l) =>
                  l.culturalThemes.includes(theme.id)
                ).length;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    className={styles.clickableThemeCard}
                    onClick={() => handleThemeJump(theme.id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                      <strong style={{ fontSize: "0.94rem", color: "#0f172a" }}>
                        {theme.icon} {theme.titleFa}
                      </strong>
                      <span className={styles.themeTag}>{count} درس</span>
                    </div>
                    <div className={styles.ltrText} style={{ fontSize: "0.75rem", color: "#047857", fontWeight: 700, marginBottom: "0.35rem" }}>
                      {theme.titleEn}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#475569", lineHeight: 1.65 }}>
                      {theme.topicsFa}
                    </div>
                  </button>
                );
              })}
            </div>

            <h3 style={{ fontSize: "1.05rem", fontWeight: 850, marginBottom: "0.75rem" }}>
              ۵ نکتهٔ طلایی که باید در فرهنگ آمریکایی واقعاً بفهمید
            </h3>
            <div className={styles.twoColGrid}>
              {CORE_CULTURAL_INSIGHTS.map((insight) => (
                <div key={insight.number} className={styles.infoCard}>
                  <div style={{ fontWeight: 850, color: "#065f46", marginBottom: "0.35rem", fontSize: "0.94rem" }}>
                    {insight.number}. {insight.titleFa}
                  </div>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "#334155", lineHeight: 1.78 }}>
                    {insight.bodyFa}
                  </p>
                  {insight.sourceNote && (
                    <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.45rem" }}>
                      منبع: {insight.sourceNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: US vs UK Vocabulary + Everyday American Idioms */}
        {activeTab === "us-uk" && (
          <div>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 850, marginBottom: "0.3rem" }}>
              تفاوت‌های مهم واژگانی انگلیسی آمریکایی در برابر بریتانیایی (با پخش صوت و مکالمهٔ واقعی)
            </h3>
            <p className={styles.sectionCaption} style={{ marginBottom: "1rem" }}>
              برای هر واژه تفاوت تلفظ آمریکایی و بریتانیایی را بشنوید و کاربرد آن را در یک مکالمهٔ واقعی ببینید.
            </p>

            <div className={styles.tableWrap} style={{ marginBottom: "1.6rem" }}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>انگلیسی آمریکایی (US)</th>
                    <th>معادل بریتانیایی (UK)</th>
                    <th>معنی و نکتهٔ کاربردی</th>
                    <th>مکالمهٔ واقعی آمریکایی</th>
                  </tr>
                </thead>
                <tbody>
                  {US_UK_VOCAB_ITEMS.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className={styles.ltrText} style={{ fontWeight: 850, color: "#065f46", marginBottom: "0.35rem" }}>
                          {item.usEn}
                        </div>
                        <button
                          type="button"
                          className={styles.audioChipBtn}
                          onClick={() => playEnglishSpeech(item.usEn, { accent: "en-US" })}
                        >
                          🔊 US
                        </button>
                      </td>
                      <td>
                        <div className={styles.ltrText} style={{ fontWeight: 700, color: "#475569", marginBottom: "0.35rem" }}>
                          {item.ukEn}
                        </div>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          style={{ padding: "0.22rem 0.55rem", fontSize: "0.73rem" }}
                          onClick={() => playEnglishSpeech(item.ukEn, { accent: "en-GB" })}
                        >
                          🔊 UK
                        </button>
                      </td>
                      <td>
                        <strong style={{ display: "block", marginBottom: "0.2rem" }}>
                          {item.meaningFa}
                        </strong>
                        <span style={{ fontSize: "0.8rem", color: "#475569" }}>
                          {item.contextNoteFa}
                        </span>
                      </td>
                      <td>
                        <div className={styles.ltrText} style={{ fontSize: "0.82rem", color: "#0f172a" }}>
                          <div>
                            <strong>A:</strong> {item.miniDialogue.speakerA}
                          </div>
                          <div>
                            <strong>B:</strong> {item.miniDialogue.speakerB}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={styles.audioChipBtn}
                          style={{ marginTop: "0.35rem" }}
                          onClick={() =>
                            playEnglishSpeech(
                              `${item.miniDialogue.speakerA} ${item.miniDialogue.speakerB}`,
                              { accent: "en-US" }
                            )
                          }
                        >
                          🔊 پخش مکالمه
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 style={{ fontSize: "1.05rem", fontWeight: 850, marginBottom: "0.75rem" }}>
              اصطلاحات پرتکرار مکالمهٔ آمریکایی (در بافت و لحن واقعی)
            </h3>
            <div className={styles.twoColGrid}>
              {EVERYDAY_AMERICAN_IDIOMS.map((idiom) => (
                <div key={idiom.phraseEn} className={styles.whiteCard}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <span className={styles.themeTag}>{idiom.toneFa}</span>
                    <button
                      type="button"
                      className={styles.audioChipBtn}
                      onClick={() =>
                        playEnglishSpeech(`${idiom.phraseEn}. ${idiom.exampleEn}`, {
                          accent: "en-US",
                        })
                      }
                    >
                      🔊 بشنو
                    </button>
                  </div>
                  <div className={styles.ltrText} style={{ fontSize: "1.05rem", fontWeight: 850, color: "#065f46" }}>
                    {idiom.phraseEn}
                  </div>
                  <div style={{ fontSize: "0.88rem", fontWeight: 700, margin: "0.25rem 0 0.45rem 0" }}>
                    {idiom.meaningFa}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#475569", marginBottom: "0.45rem" }}>
                    <strong>کاربرد:</strong> {idiom.whenToUseFa}
                  </div>
                  <div className={styles.ltrText} style={{ fontSize: "0.83rem", background: "#f8fafc", padding: "0.45rem 0.65rem", borderRadius: "8px", marginBottom: "0.45rem" }}>
                    {idiom.exampleEn}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#92400e", background: "#fffbeb", padding: "0.4rem 0.6rem", borderRadius: "8px" }}>
                    ⚠️ {idiom.cautionFa}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Movie & Series Scene Analyzer */}
        {activeTab === "movies" && (
          <div>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 850, marginBottom: "0.35rem" }}>
              چطور از فیلم و سریال برای یادگیری فرهنگ آمریکایی استفاده کنیم؟ (روش ۶ مرحله‌ای)
            </h3>
            <p className={styles.sectionCaption} style={{ marginBottom: "1rem" }}>
              تماشای صرف فیلم زبان کاربردی نمی‌سازد؛ هر صحنهٔ کوتاه را با این ۶ گام تحلیل کنید:
            </p>

            <div className={styles.threeColGrid} style={{ marginBottom: "1.3rem" }}>
              {MOVIE_ANALYSIS_STEPS.map((st) => (
                <div key={st.order} className={styles.infoCard}>
                  <div style={{ fontWeight: 850, color: "#047857", marginBottom: "0.25rem", fontSize: "0.9rem" }}>
                    گام {st.order}: {st.titleFa}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#334155", lineHeight: 1.7 }}>
                    {st.detailFa}
                  </div>
                </div>
              ))}
            </div>

            {/* Worked Example */}
            <div className={styles.whiteCard} style={{ borderInlineStart: "5px solid #047857", marginBottom: "1.4rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <strong style={{ fontSize: "0.98rem", color: "#065f46" }}>
                  🎯 نمونهٔ تحلیل یک صحنهٔ واقعی
                </strong>
                <button
                  type="button"
                  className={styles.audioChipBtn}
                  onClick={() =>
                    playEnglishSpeech(
                      `${WORKED_MOVIE_SCENE_EXAMPLE.quoteEn} ${WORKED_MOVIE_SCENE_EXAMPLE.continueResponseEn}`,
                      { accent: "en-US" }
                    )
                  }
                >
                  🔊 شنیدن دیالوگ نمونه
                </button>
              </div>
              <p style={{ fontSize: "0.86rem", marginBottom: "0.35rem" }}>
                <strong>موقعیت:</strong> {WORKED_MOVIE_SCENE_EXAMPLE.situationFa}
              </p>
              <div className={styles.ltrText} style={{ fontSize: "1.08rem", fontWeight: 850, color: "#0f172a", marginBottom: "0.6rem" }}>
                “{WORKED_MOVIE_SCENE_EXAMPLE.quoteEn}”
              </div>
              <div className={styles.twoColGrid} style={{ marginBottom: "0.75rem" }}>
                <div className={styles.infoCard}>
                  <div className={styles.levelGoalLabel}>تحلیل زبانی</div>
                  <div style={{ fontSize: "0.84rem" }}>{WORKED_MOVIE_SCENE_EXAMPLE.linguisticAnalysisFa}</div>
                </div>
                <div className={styles.infoCard}>
                  <div className={styles.levelGoalLabel}>تحلیل فرهنگی و ضمنی</div>
                  <div style={{ fontSize: "0.84rem" }}>{WORKED_MOVIE_SCENE_EXAMPLE.culturalAnalysisFa}</div>
                </div>
                <div className={styles.infoCard}>
                  <div className={styles.levelGoalLabel}>{WORKED_MOVIE_SCENE_EXAMPLE.continueResponseFa}</div>
                  <div className={styles.ltrText} style={{ fontWeight: 750, fontSize: "0.88rem" }}>
                    “{WORKED_MOVIE_SCENE_EXAMPLE.continueResponseEn}”
                  </div>
                </div>
                <div className={styles.infoCard}>
                  <div className={styles.levelGoalLabel}>{WORKED_MOVIE_SCENE_EXAMPLE.concreteResponseFa}</div>
                  <div className={styles.ltrText} style={{ fontWeight: 750, fontSize: "0.88rem" }}>
                    “{WORKED_MOVIE_SCENE_EXAMPLE.concreteResponseEn}”
                  </div>
                </div>
              </div>
              <div className={styles.diversityBanner} style={{ margin: 0 }}>
                {WORKED_MOVIE_SCENE_EXAMPLE.cautionFa}
              </div>
            </div>

            {/* Interactive Movie Scene Logger */}
            <form onSubmit={handleSaveMovieScene} className={styles.whiteCard} style={{ marginBottom: "1.2rem" }}>
              <h4 style={{ fontSize: "0.98rem", fontWeight: 850, marginBottom: "0.75rem" }}>
                ✍️ ثبت تحلیل صحنهٔ جدید از فیلم، سریال یا مصاحبه
              </h4>
              <div className={styles.twoColGrid} style={{ marginBottom: "0.75rem" }}>
                <div>
                  <label className={styles.fieldLabel}>نام فیلم / سریال / مصاحبه *</label>
                  <input
                    className={styles.textInput}
                    value={movieTitle}
                    onChange={(e) => setMovieTitle(e.target.value)}
                    placeholder="مثلاً: The Office — فصل ۲، قسمت ۴"
                    required
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel}>جملهٔ کلیدی انگلیسی *</label>
                  <input
                    className={styles.textInput}
                    style={{ direction: "ltr", textAlign: "left" }}
                    value={movieQuote}
                    onChange={(e) => setMovieQuote(e.target.value)}
                    placeholder="e.g., Let's play it by ear."
                    required
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel}>موقعیت و رابطهٔ افراد</label>
                  <input
                    className={styles.textInput}
                    value={movieSituation}
                    onChange={(e) => setMovieSituation(e.target.value)}
                    placeholder="دو همکار در حال هماهنگی برنامه آخر هفته"
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel}>معنی ضمنی واقعی</label>
                  <input
                    className={styles.textInput}
                    value={movieImplied}
                    onChange={(e) => setMovieImplied(e.target.value)}
                    placeholder="ببینیم شرایط چطور پیش می‌رود و بعد تصمیم بگیریم"
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel}>پاسخ طبیعی شما (رسمی / دوستانه)</label>
                  <input
                    className={styles.textInput}
                    style={{ direction: "ltr", textAlign: "left" }}
                    value={movieResponses}
                    onChange={(e) => setMovieResponses(e.target.value)}
                    placeholder="Sounds good, just text me on Friday."
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel}>نکتهٔ فرهنگی</label>
                  <input
                    className={styles.textInput}
                    value={movieTakeaway}
                    onChange={(e) => setMovieTakeaway(e.target.value)}
                    placeholder="انعطاف‌پذیری در قرارهای غیررسمی بدون تعهد سفت‌وسخت"
                  />
                </div>
              </div>
              <button type="submit" className={styles.primaryBtn}>
                + ذخیرهٔ این تحلیل در دفتر فیلم
              </button>
            </form>

            {store.movieLogs.length > 0 && (
              <div className={styles.twoColGrid}>
                {store.movieLogs.map((log) => (
                  <div key={log.id} className={styles.infoCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                      <strong>🎬 {log.title}</strong>
                      <button
                        type="button"
                        className={styles.clearFilterBtn}
                        onClick={() => deleteMovieSceneLog(log.id)}
                      >
                        حذف
                      </button>
                    </div>
                    <div className={styles.ltrText} style={{ fontWeight: 800, color: "#065f46", marginBottom: "0.35rem" }}>
                      “{log.quoteEn}”
                    </div>
                    {log.impliedMeaningFa && (
                      <div style={{ fontSize: "0.82rem", marginBottom: "0.25rem" }}>
                        <strong>معنی ضمنی:</strong> {log.impliedMeaningFa}
                      </div>
                    )}
                    {log.naturalResponsesEn && (
                      <div className={styles.ltrText} style={{ fontSize: "0.82rem", color: "#334155", marginBottom: "0.25rem" }}>
                        ↳ {log.naturalResponsesEn}
                      </div>
                    )}
                    {log.culturalTakeawayFa && (
                      <div style={{ fontSize: "0.8rem", color: "#475569" }}>
                        💡 {log.culturalTakeawayFa}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Weekly Plan + Spaced Repetition 1-2-4-8-15-30 */}
        {activeTab === "schedule" && (
          <div className={styles.twoColGrid}>
            <div className={styles.whiteCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 850, margin: 0 }}>
                  📅 برنامهٔ هفتگی پیشنهادی (شنبه تا جمعه)
                </h3>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={resetWeeklyDays}
                >
                  ↺ شروع هفتهٔ جدید
                </button>
              </div>
              <p className={styles.sectionCaption} style={{ marginBottom: "0.85rem" }}>
                پنج روز درس جدید، یک روز فرهنگ و رسانه، و یک روز مرور و ارزیابی:
              </p>

              {WEEKLY_CULTURE_SCHEDULE.map((item) => {
                const checked = store.weeklyCompletedDays.includes(item.id);
                return (
                  <label
                    key={item.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                      padding: "0.68rem 0.85rem",
                      borderRadius: "12px",
                      border: `1.5px solid ${checked ? "#059669" : "#e2e8f0"}`,
                      background: checked ? "#ecfdf5" : "#f8fafc",
                      marginBottom: "0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontSize: "0.86rem" }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleWeeklyDay(item.id)}
                      />
                      <strong>{item.dayFa}:</strong> {item.activityFa}
                    </span>
                    <span className={styles.themeTag}>{item.focusTagFa}</span>
                  </label>
                );
              })}

              <div className={styles.diversityBanner} style={{ marginTop: "0.75rem" }}>
                💡 {WEEKLY_PACING_TIP_FA}
              </div>
            </div>

            <div className={styles.whiteCard}>
              <h3 style={{ fontSize: "1rem", fontWeight: 850, marginBottom: "0.4rem" }}>
                🔁 روش مرور فاصله‌دار (روز ۱، ۲، ۴، ۸، ۱۵ و ۳۰)
              </h3>
              <p className={styles.sectionCaption} style={{ marginBottom: "0.85rem" }}>
                با تکمیل هر درس، سیستم به صورت خودکار موعد مرورهای بعدی آن را محاسبه می‌کند:
              </p>

              <div className={styles.srsGrid} style={{ marginBottom: "1.1rem" }}>
                {REVIEW_INTERVALS.map((r) => (
                  <div key={r.day} className={styles.infoCard} style={{ padding: "0.65rem 0.75rem" }}>
                    <strong style={{ fontSize: "0.82rem", color: "#065f46" }}>{r.labelFa}</strong>
                    <div style={{ fontSize: "0.76rem", color: "#475569", marginTop: "0.2rem" }}>
                      {r.activityFa}
                    </div>
                  </div>
                ))}
              </div>

              <h4 style={{ fontSize: "0.92rem", fontWeight: 800, marginBottom: "0.55rem" }}>
                صف مرورهای فعال شما ({srsQueue.length} درس در چرخهٔ مرور)
              </h4>
              {srsQueue.length === 0 ? (
                <div className={styles.infoCard} style={{ fontSize: "0.84rem", color: "#475569" }}>
                  پس از تکمیل اولین درس (یا تیک زدن «روز اول» در مرحله ۷ درس)، یادآورهای مرور روز ۲، ۴، ۸، ۱۵ و ۳۰ به طور خودکار اینجا نمایش داده می‌شوند.
                </div>
              ) : (
                srsQueue.slice(0, 8).map((item) => (
                  <Link
                    key={item.lessonId}
                    href={`/skills/culture/${item.lessonId}`}
                    className={styles.dialogueLineCard}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      textDecoration: "none",
                      color: "inherit",
                      gap: "0.6rem",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>
                        {item.level} • {item.titleFa}
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "#475569" }}>
                        مرحلهٔ بعدی: {item.nextReviewLabelFa} ({item.nextReviewActivityFa})
                      </div>
                    </div>
                    <span
                      className={
                        item.isDueNow ? styles.reviewDueBadge : styles.themeTag
                      }
                    >
                      {item.isDueNow
                        ? "موعد مرور امروز"
                        : `${item.daysUntilDue} روز دیگر`}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 6: Culture Notebook, 7-Criterion Rubric & Backup */}
        {activeTab === "notebook" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.65rem",
                marginBottom: "1rem",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 850, margin: 0 }}>
                  📓 دفتر فرهنگ آمریکایی (الگوی ۹ بخشی) و ارزیابی پیشرفت
                </h3>
                <p className={styles.sectionCaption}>
                  از کل دفتر فرهنگ خود خروجی Markdown بگیرید یا از کل پیشرفتتان پشتیبان JSON ذخیره/بازیابی کنید.
                </p>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() =>
                    triggerFileDownload(
                      "endoora-american-culture-notebook.md",
                      buildCultureNotebookMarkdown(store),
                      "text/markdown;charset=utf-8"
                    )
                  }
                >
                  ⬇️ خروجی Markdown دفتر فرهنگ
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    triggerFileDownload(
                      "endoora-culture-backup.json",
                      JSON.stringify(store, null, 2),
                      "application/json"
                    )
                  }
                >
                  💾 ذخیره پشتیبان JSON
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => fileInputRef.current?.click()}
                >
                  📂 بازیابی پشتیبان JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  style={{ display: "none" }}
                  onChange={handleImportFile}
                />
              </div>
            </div>

            {importStatusFa && (
              <div className={styles.pragmaticsCallout} style={{ marginBottom: "1rem" }}>
                {importStatusFa}
              </div>
            )}

            <div className={styles.twoColGrid} style={{ marginBottom: "1.4rem" }}>
              {/* 9-Field Template Reference */}
              <div className={styles.whiteCard}>
                <h4 style={{ fontSize: "0.96rem", fontWeight: 850, marginBottom: "0.65rem" }}>
                  ساختار ۹ بخشی دفتر مخصوص فرهنگ آمریکایی
                </h4>
                <div className={styles.tableWrap}>
                  <table className={styles.dataTable}>
                    <thead>
                      <tr>
                        <th>بخش</th>
                        <th>چه چیزی ثبت شود؟</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CULTURE_NOTEBOOK_FIELDS.map((f) => (
                        <tr key={f.key}>
                          <td style={{ fontWeight: 800, color: "#065f46" }}>{f.labelFa}</td>
                          <td>{f.placeholderFa}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 7-Criterion Rubric Table */}
              <div className={styles.whiteCard}>
                <h4 style={{ fontSize: "0.96rem", fontWeight: 850, marginBottom: "0.65rem" }}>
                  معیارهای ۷ گانه ارزیابی پیشرفت (هر معیار ۰ تا ۵ = مجموع ۳۵)
                </h4>
                <div className={styles.tableWrap}>
                  <table className={styles.dataTable}>
                    <thead>
                      <tr>
                        <th>معیار</th>
                        <th>سؤال ارزیابی</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CULTURE_RUBRIC_CRITERIA.map((c) => (
                        <tr key={c.key}>
                          <td style={{ fontWeight: 800 }}>
                            {c.titleEn}{" "}
                            <span style={{ color: "#64748b", fontWeight: 600 }}>
                              ({c.titleFa})
                            </span>
                          </td>
                          <td>{c.questionFa}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={styles.diversityBanner} style={{ marginTop: "0.75rem" }}>
                  💡 {CULTURE_PROGRAM_INTRO.accentGoalNoteFa}
                </div>
              </div>
            </div>

            {/* Saved Notebook Entries */}
            <div className={styles.whiteCard} style={{ marginBottom: "1.25rem" }}>
              <h4 style={{ fontSize: "0.96rem", fontWeight: 850, marginBottom: "0.65rem" }}>
                صفحات ثبت‌شده در دفتر فرهنگ شما ({filledNotebookEntries.length} درس)
              </h4>
              {filledNotebookEntries.length === 0 ? (
                <p style={{ fontSize: "0.86rem", color: "#475569", margin: 0 }}>
                  هنوز صفحه‌ای در دفتر فرهنگ ثبت نکرده‌اید. وارد هر درس شوید و در «گام ۷: دفتر فرهنگ» یادداشتتان را ذخیره کنید.
                </p>
              ) : (
                <div className={styles.twoColGrid}>
                  {filledNotebookEntries.map(({ lesson, progress }) => (
                    <div key={lesson.id} className={styles.infoCard}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                        <strong>
                          {lesson.level} • {lesson.titleFa}
                        </strong>
                        <Link
                          href={`/skills/culture/${lesson.id}`}
                          className={styles.audioChipBtn}
                          style={{ textDecoration: "none" }}
                        >
                          ویرایش ←
                        </Link>
                      </div>
                      {progress.notebook.naturalPhrase && (
                        <div style={{ fontSize: "0.82rem", marginBottom: "0.25rem" }}>
                          <strong>عبارت طبیعی:</strong> {progress.notebook.naturalPhrase}
                        </div>
                      )}
                      {progress.notebook.impliedMeaning && (
                        <div style={{ fontSize: "0.82rem", marginBottom: "0.25rem" }}>
                          <strong>معنی ضمنی:</strong> {progress.notebook.impliedMeaning}
                        </div>
                      )}
                      {progress.notebook.culturalDifference && (
                        <div style={{ fontSize: "0.8rem", color: "#475569" }}>
                          <strong>تفاوت فرهنگی:</strong> {progress.notebook.culturalDifference}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Scores + Prompt Builder */}
            <div className={styles.whiteCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem", marginBottom: "0.75rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                  <strong>🤖 پرامپت ارزیابی کاربردشناختی (ChatGPT):</strong>
                  <select
                    aria-label="انتخاب سطح پرامپت ارزیابی"
                    className={styles.filterSelect}
                    value={promptLevel}
                    onChange={(e) => setPromptLevel(e.target.value as CultureCefrLevel)}
                  >
                    {CULTURE_LEVELS.map((l) => (
                      <option key={l.level} value={l.level}>
                        سطح {l.level} ({l.titleEn})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(promptText);
                      setCopiedPrompt(true);
                      window.setTimeout(() => setCopiedPrompt(false), 2200);
                    } catch {
                      // ignore
                    }
                  }}
                >
                  {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت ارزیابی"}
                </button>
              </div>
              <pre className={styles.promptBox}>{promptText}</pre>

              {recentEvaluations.length > 0 && (
                <div style={{ marginTop: "1rem" }}>
                  <h4 style={{ fontSize: "0.92rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                    آخرین امتیازهای ثبت‌شده:
                  </h4>
                  <div className={styles.threeColGrid}>
                    {recentEvaluations.map((ev) => (
                      <Link
                        key={ev.lessonId}
                        href={`/skills/culture/${ev.lessonId}`}
                        className={styles.infoCard}
                        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", textDecoration: "none", color: "inherit" }}
                      >
                        <span style={{ fontWeight: 750, fontSize: "0.84rem" }}>
                          {ev.level} • {ev.titleFa}
                        </span>
                        <span className={styles.scoreBadge}>{ev.total}/35</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: 7 Official Resources + Roadmap Summary */}
        {activeTab === "resources" && (
          <div>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 850, marginBottom: "0.3rem" }}>
              منابع آموزشی رسمی و معتبر برای هر مرحله از دوره
            </h3>
            <p className={styles.sectionCaption} style={{ marginBottom: "1rem" }}>
              منابع منتخب با تمرکز ویژه بر مکالمه در بافت اجتماعی و فرهنگی آمریکا (وزارت امور خارجه آمریکا، کتابخانه کنگره، USAHello و دانشگاه تگزاس تک):
            </p>

            <div className={styles.twoColGrid} style={{ marginBottom: "1.4rem" }}>
              {CULTURE_RESOURCES.map((res) => (
                <article key={res.id} className={styles.whiteCard} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.45rem" }}>
                      <span className={styles.themeTag}>
                        {res.icon} {res.publisherFa}
                      </span>
                      <span className={styles.lessonNumBadge}>{res.levelRange}</span>
                    </div>
                    <h4 className={styles.ltrText} style={{ fontSize: "0.98rem", fontWeight: 850, margin: "0 0 0.2rem 0", color: "#0f172a" }}>
                      {res.order}. {res.titleEn}
                    </h4>
                    <div className={styles.ltrText} style={{ fontSize: "0.74rem", color: "#64748b", marginBottom: "0.5rem" }}>
                      {res.publisherEn}
                    </div>
                    <p style={{ fontSize: "0.84rem", color: "#334155", lineHeight: 1.72, margin: 0 }}>
                      {res.descriptionFa}
                    </p>
                    {res.usageNoteFa && (
                      <div style={{ marginTop: "0.55rem", fontSize: "0.78rem", color: "#92400e", background: "#fffbeb", padding: "0.45rem 0.65rem", borderRadius: "8px" }}>
                        💡 {res.usageNoteFa}
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {res.links.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.secondaryBtn}
                      >
                        <span>{lnk.labelFa}</span>
                        <span>↗</span>
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className={styles.infoCard}>
              <h4 style={{ fontSize: "0.98rem", fontWeight: 850, color: "#065f46", marginBottom: "0.5rem" }}>
                🗺️ جمع‌بندی و ترتیب اجرای پیشنهادی دوره ({CULTURE_LESSON_COUNT_FA} درس)
              </h4>
              <ul style={{ margin: "0 0 0.6rem 0", paddingInlineStart: "1.25rem", fontSize: "0.86rem", lineHeight: 1.85 }}>
                {CULTURE_PROGRAM_INTRO.roadmapOrderFa.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "#334155", lineHeight: 1.75 }}>
                بهترین روش این است که از همان سطح A1، فرهنگ را همراه با زبان یاد بگیرید؛ تا وقتی وارد یک مکالمهٔ واقعی آمریکایی می‌شوید، علاوه بر معنی کلمات، منظور، لحن، انتظارات و رفتار مناسب آن موقعیت را هم درک کنید.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
