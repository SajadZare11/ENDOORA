"use client";

import { deferSetup } from "@/lib/defer-setup";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import {
  ALL_WRITING_SESSIONS,
  DAILY_WRITING_SCHEDULE,
  GRAMMARLY_WARNING_FA,
  THURSDAY_REWRITE_TIP_FA,
  WEEKLY_WRITING_SCHEDULE,
  WRITING_BRANCHES,
  WRITING_EXECUTIVE_STEPS_FA,
  WRITING_GOLDEN_PRINCIPLE_FA,
  WRITING_LEVELS,
  WRITING_RESOURCES,
  WRITING_RUBRIC_CRITERIA,
  WRITING_SCORE_TIERS,
  WRITING_STEPS,
  buildWritingEvaluatorPrompt,
  getWritingLevelMeta,
  getWritingSessionById,
  getWritingSessionsByLevel,
  type WritingCefrLevel,
} from "@/data/writing";
import {
  WRITING_PROGRESS_EVENT,
  buildWritingJournalMarkdown,
  createEmptyWritingStore,
  getAggregatedReflections,
  getLevelWritingStats,
  getOverallWritingStats,
  getThursdayRewriteCandidate,
  getWritingSessionProgress,
  importWritingProgressJson,
  loadWritingProgress,
  resetWeeklyDays,
  toggleLevelEditingConfirmed,
  toggleWeeklyDay,
  type WritingProgressStore,
} from "@/lib/writing/progress";
import styles from "./writing.module.css";

type ToolkitTab = "evaluation" | "schedule" | "readiness" | "resources";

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

export default function WritingProgramHubPage() {
  const [store, setStore] = useState<WritingProgressStore>(createEmptyWritingStore);
  const [selectedLevel, setSelectedLevel] = useState<WritingCefrLevel>("A1");
  const [activeTab, setActiveTab] = useState<ToolkitTab>("evaluation");

  // ChatGPT prompt builder controls
  const [promptLevel, setPromptLevel] = useState<WritingCefrLevel>("A1");
  const [promptSessionId, setPromptSessionId] = useState<string>(
    ALL_WRITING_SESSIONS[0].id
  );
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Import/export feedback
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatusFa, setImportStatusFa] = useState<string | null>(null);

  useEffect(() => deferSetup(() => {
    const loaded = loadWritingProgress();
    setStore(loaded);
    if (loaded.lastActiveLevel) {
      setSelectedLevel(loaded.lastActiveLevel);
      setPromptLevel(loaded.lastActiveLevel);
      const firstOfLevel = getWritingSessionsByLevel(loaded.lastActiveLevel)[0];
      if (firstOfLevel) {
        setPromptSessionId(loaded.lastSessionId ?? firstOfLevel.id);
      }
    }

    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<WritingProgressStore>;
      setStore(custom.detail ?? loadWritingProgress());
    };
    window.addEventListener(WRITING_PROGRESS_EVENT, onUpdate);
    return () => window.removeEventListener(WRITING_PROGRESS_EVENT, onUpdate);
  }), []);

  const overall = useMemo(() => getOverallWritingStats(store), [store]);
  const activeLevelMeta = useMemo(
    () => getWritingLevelMeta(selectedLevel),
    [selectedLevel]
  );
  const levelSessions = useMemo(
    () => getWritingSessionsByLevel(selectedLevel),
    [selectedLevel]
  );
  const levelStats = useMemo(
    () => getLevelWritingStats(store, selectedLevel),
    [store, selectedLevel]
  );

  const lastSession = store.lastSessionId
    ? getWritingSessionById(store.lastSessionId)
    : undefined;

  const promptLevelSessions = useMemo(
    () => getWritingSessionsByLevel(promptLevel),
    [promptLevel]
  );

  const selectedPromptSession = useMemo(
    () => getWritingSessionById(promptSessionId) ?? promptLevelSessions[0],
    [promptSessionId, promptLevelSessions]
  );

  const promptSavedText = useMemo(() => {
    if (!selectedPromptSession) return "";
    const prog = getWritingSessionProgress(store, selectedPromptSession.id);
    return (
      prog.finalDraft.trim() ||
      prog.revisedDraft.trim() ||
      prog.firstDraft.trim()
    );
  }, [store, selectedPromptSession]);

  const evaluatorPromptText = useMemo(
    () =>
      buildWritingEvaluatorPrompt({
        level: promptLevel,
        topicTitle: selectedPromptSession?.titleEn,
        taskFa: selectedPromptSession?.taskFa,
        writingText: promptSavedText,
      }),
    [promptLevel, selectedPromptSession, promptSavedText]
  );

  const recentEvaluations = useMemo(() => {
    const items: {
      sessionId: string;
      level: WritingCefrLevel;
      titleEn: string;
      titleFa: string;
      total: number;
      evaluatedAt: string;
    }[] = [];
    for (const session of ALL_WRITING_SESSIONS) {
      const prog = store.sessions[session.id];
      if (!prog || prog.evaluations.length === 0) continue;
      const latest = prog.evaluations[0];
      items.push({
        sessionId: session.id,
        level: session.level,
        titleEn: session.titleEn,
        titleFa: session.titleFa,
        total: latest.total,
        evaluatedAt: latest.evaluatedAt,
      });
    }
    return items
      .sort((a, b) => b.evaluatedAt.localeCompare(a.evaluatedAt))
      .slice(0, 6);
  }, [store]);

  const aggregatedReflections = useMemo(
    () => getAggregatedReflections(store),
    [store]
  );

  const thursdayCandidate = useMemo(
    () => getThursdayRewriteCandidate(store),
    [store]
  );

  const handleSelectLevel = (lvl: WritingCefrLevel) => {
    setSelectedLevel(lvl);
    setPromptLevel(lvl);
    const first = getWritingSessionsByLevel(lvl)[0];
    if (first) setPromptSessionId(first.id);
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

  const handleExportMarkdown = () => {
    const md = buildWritingJournalMarkdown(store);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `endoora-writing-journal-${stamp}.md`,
      md,
      "text/markdown;charset=utf-8"
    );
  };

  const handleExportJson = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `endoora-writing-backup-${stamp}.json`,
      JSON.stringify(store, null, 2),
      "application/json;charset=utf-8"
    );
  };

  const handleImportJsonFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importWritingProgressJson(text);
    if (res.ok && res.store) {
      setStore(res.store);
      setImportStatusFa("✓ فایل پشتیبان با موفقیت بازیابی شد.");
    } else {
      setImportStatusFa(res.errorFa ?? "خطا در بازیابی فایل.");
    }
    e.target.value = "";
    setTimeout(() => setImportStatusFa(null), 4000);
  };

  return (
    <PublicShell locale="fa" currentPath="/skills/writing">
      <div className={styles.container}>
        <Link href="/skills" className={styles.backLink}>
          <span>→</span>
          <span>بازگشت به هاب مهارت‌های زبان ایندورا</span>
        </Link>

        {/* ==================== Hero Dashboard ==================== */}
        <section className={styles.heroCard}>
          <div className={styles.heroTopRow}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadge}>
                <span>✍️</span>
                <span>۶ سطح CEFR (A1–C2) • ۳۰ موضوع جامع • ۱۸۰ مرحله تمرینی</span>
              </div>
              <h1 className={styles.heroTitle}>
                برنامه جامع تقویت مهارت Writing از A1 تا C2
              </h1>
              <p className={styles.heroSubtitle}>
                در Writing هدف فقط نوشتن متن نیست؛ باید بتوانی ایده تولید کنی، آن را سازماندهی کنی، جمله‌های دقیق بسازی، از ساختارهای گرامری و واژگان مناسب استفاده کنی و در نهایت متن را ویرایش و بازنویسی کنی. ساختار تمام سطوح یکسان (۶ مرحله در ۴۵ تا ۵۰ دقیقه) است اما عمق موضوعات و استاندارد زبان متناسب با سطح بالا می‌رود.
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
                <span className={styles.heroStatLabel}>مراحل ۶گانه</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.averageScore !== null ? `${overall.averageScore}/100` : "—"}
                </span>
                <span className={styles.heroStatLabel}>میانگین ارزیابی</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {overall.totalWordsWritten.toLocaleString("fa-IR")}
                </span>
                <span className={styles.heroStatLabel}>کلمه نوشته‌شده</span>
              </div>
            </div>
          </div>

          <div className={styles.heroProgressBarWrap}>
            <div className={styles.heroProgressLabel}>
              پیشرفت کل برنامه: {overall.percentSteps}%
            </div>
            <div className={styles.progressTrackDark} aria-label="پیشرفت کل برنامه رایتینگ">
              <div
                className={styles.progressFillAmber}
                style={{ width: `${overall.percentSteps}%` }}
              />
            </div>
            {lastSession ? (
              <Link
                href={`/skills/writing/${lastSession.id}`}
                className={styles.resumeButton}
              >
                <span>ادامه آخرین جلسه ({lastSession.level})</span>
                <span>←</span>
              </Link>
            ) : (
              <Link
                href={`/skills/writing/${ALL_WRITING_SESSIONS[0].id}`}
                className={styles.resumeButton}
              >
                <span>شروع اولین جلسه (A1)</span>
                <span>←</span>
              </Link>
            )}
          </div>
        </section>

        {/* ==================== 6-Step Fixed Session Structure ==================== */}
        <section
          aria-label="ساختار ثابت ۶ مرحله‌ای هر جلسه Writing (۴۵ تا ۵۰ دقیقه)"
          className={styles.methodStrip}
        >
          {WRITING_STEPS.map((step) => (
            <div key={step.id} className={styles.methodPill}>
              <div className={styles.methodPillTop}>
                <span>
                  {step.icon} مرحله {step.order}
                </span>
                <span>{step.durationMinutes} دقیقه</span>
              </div>
              <div className={styles.methodPillTitle}>{step.titleEn}</div>
              <div className={styles.methodPillSub}>{step.titleFa}</div>
            </div>
          ))}
        </section>

        {/* ==================== CEFR Level Switcher (A1 - C2) ==================== */}
        <nav aria-label="انتخاب سطح CEFR رایتینگ" className={styles.levelTabs}>
          {WRITING_LEVELS.map((lvl) => {
            const stats = getLevelWritingStats(store, lvl.level);
            const isActive = lvl.level === selectedLevel;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => handleSelectLevel(lvl.level)}
                className={`${styles.levelTabBtn} ${
                  isActive ? styles.levelTabActive : ""
                }`}
                style={{ "--level-accent": lvl.accentColor } as React.CSSProperties}
              >
                <span className={styles.levelTabCode}>{lvl.level}</span>
                <span className={styles.levelTabName}>{lvl.titleEn}</span>
                <span className={styles.levelTabCount}>
                  {stats.completedSessions}/{stats.totalSessions} موضوع
                </span>
              </button>
            );
          })}
        </nav>

        {/* ==================== Active Level Goal & Writing Characteristics ==================== */}
        <section
          className={styles.levelHeaderCard}
          style={
            { "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties
          }
        >
          <div className={styles.levelHeaderTop}>
            <div>
              <span className={styles.levelPartBadge}>
                سطح {activeLevelMeta.level} • {activeLevelMeta.titleFa} • طول هدف:{" "}
                {activeLevelMeta.wordRangeFa}
              </span>
              <h2 className={styles.levelTitleHeading}>
                {activeLevelMeta.level} – {activeLevelMeta.titleEn} ({activeLevelMeta.titleFa})
              </h2>
            </div>
            <div className={styles.controlGroup}>
              <span className={styles.levelDurationBadge}>
                ⏱️ هر جلسه ۴۵ تا ۵۰ دقیقه • پیشرفت سطح: {levelStats.percent}%
              </span>
              <span
                className={styles.levelDurationBadge}
                style={
                  levelStats.readyForNextLevel
                    ? { background: "#ecfdf5", borderColor: "#6ee7b7", color: "#065f46" }
                    : undefined
                }
              >
                {levelStats.readyForNextLevel
                  ? "🏆 آماده ارتقا به سطح بعد"
                  : `🎯 معیار ارتقا: ${levelStats.metCount}/${levelStats.totalCriteria}`}
              </span>
            </div>
          </div>

          <div className={styles.levelGoalsGrid}>
            <div className={styles.levelGoalBox}>
              <span className={styles.levelGoalLabel}>هدف سطح {activeLevelMeta.level}</span>
              {activeLevelMeta.levelGoalFa}
            </div>
            <div className={styles.levelGoalBox}>
              <span className={styles.levelGoalLabel}>
                ویژگی‌های نوشتار در سطح {activeLevelMeta.level}
              </span>
              <ul className={styles.levelCharList}>
                {activeLevelMeta.characteristicsFa.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ==================== 5 Topic Cards for Selected Level ==================== */}
        <section
          aria-label={`۵ موضوع سطح ${selectedLevel}`}
          className={styles.topicsGrid}
        >
          {levelSessions.map((session) => {
            const prog = getWritingSessionProgress(store, session.id);
            const doneCount = prog.completedSteps.length;
            const latestEval = prog.evaluations[0];

            return (
              <article key={session.id} className={styles.topicCard}>
                <div>
                  <div className={styles.topicCardTop}>
                    <span className={styles.topicNumberBadge}>
                      موضوع {session.topicNumber} از ۵
                    </span>
                    <span className={styles.topicWordBadge}>
                      {session.minWords}–{session.maxWords} کلمه
                    </span>
                    {latestEval && (
                      <span className={styles.topicScoreBadge}>
                        نمره: {latestEval.total}/100
                      </span>
                    )}
                  </div>

                  <h3 className={styles.topicTitleEn}>{session.titleEn}</h3>
                  <p className={styles.topicTitleFa}>{session.titleFa}</p>
                  <p className={styles.topicTaskPreview}>{session.taskFa}</p>

                  <div className={styles.vocabPreviewRow} aria-label="واژگان کلیدی موضوع">
                    {session.languageDevelopment.vocabItems.slice(0, 4).map((v) => (
                      <span key={v.phrase} className={styles.vocabChip}>
                        {v.phrase}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className={styles.stepDotsRow}>
                    <div className={styles.stepDots} aria-hidden="true">
                      {WRITING_STEPS.map((step) => (
                        <span
                          key={step.id}
                          title={`${step.titleEn} (${step.titleFa})`}
                          className={`${styles.stepDot} ${
                            prog.completedSteps.includes(step.id)
                              ? styles.stepDotDone
                              : ""
                          }`}
                        />
                      ))}
                    </div>
                    <span className={styles.stepDotText}>
                      {doneCount} از ۶ مرحله تکمیل
                    </span>
                  </div>

                  <div style={{ marginTop: "0.85rem" }}>
                    <Link
                      href={`/skills/writing/${session.id}`}
                      className={styles.topicCta}
                    >
                      <span>
                        {doneCount === 0
                          ? "ورود به استودیوی ۶ مرحله‌ای"
                          : doneCount >= 6
                          ? "مرور و بازنویسی مجدد"
                          : "ادامه تمرین نوشتاری"}
                      </span>
                      <span>←</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* ==================== Compact Writing Game Banner ==================== */}
        <section className={styles.gameBannerCard} aria-label="بازی تعاملی Writing">
          <div>
            <h2 className={styles.gameBannerTitle}>
              🕵️ بازی تعاملی Writing Clue Hunter (چالش ۱۰ مرحله‌ای A1 تا C2)
            </h2>
            <p className={styles.gameBannerSub}>
              در کنار برنامه جدی ۶ مرحله‌ای، برای گرم‌کردن ذهن و تمرین سریع جمله‌سازی و تشخیص خطا می‌توانید وارد آرکید اختصاصی Writing شوید.
            </p>
          </div>
          <Link href="/skills/writing/game" className={styles.gameBannerCta}>
            <span>شروع بازی Writing</span>
            <span>←</span>
          </Link>
        </section>

        {/* ==================== Modular 4-Tab Program Toolkit & Journal ==================== */}
        <section className={styles.toolkitShell} aria-label="ابزارها، برنامه و راهنمای جامع Writing">
          <div className={styles.toolkitTabBar} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "evaluation"}
              onClick={() => setActiveTab("evaluation")}
              className={`${styles.toolkitTabBtn} ${
                activeTab === "evaluation" ? styles.toolkitTabActive : ""
              }`}
            >
              <span>📊</span>
              <span>ارزیابی و پرامپت ChatGPT</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "schedule"}
              onClick={() => setActiveTab("schedule")}
              className={`${styles.toolkitTabBtn} ${
                activeTab === "schedule" ? styles.toolkitTabActive : ""
              }`}
            >
              <span>🗓️</span>
              <span>برنامه هفتگی و دفترچه اشتباهات</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "readiness"}
              onClick={() => setActiveTab("readiness")}
              className={`${styles.toolkitTabBtn} ${
                activeTab === "readiness" ? styles.toolkitTabActive : ""
              }`}
            >
              <span>🎯</span>
              <span>ارتقای سطح و ۳ شاخه Writing</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "resources"}
              onClick={() => setActiveTab("resources")}
              className={`${styles.toolkitTabBtn} ${
                activeTab === "resources" ? styles.toolkitTabActive : ""
              }`}
            >
              <span>📚</span>
              <span>منابع پیشنهادی و جمع‌بندی</span>
            </button>
          </div>

          {/* ---------- TAB 1: Rubric (100 pts) & 7-Step ChatGPT Prompt ---------- */}
          {activeTab === "evaluation" && (
            <div className={styles.sectionGrid2}>
              <div className={styles.sectionCard}>
                <h2 className={styles.sectionTitle}>
                  ۴. سیستم ارزیابی Writing (از ۱۰۰ امتیاز)
                </h2>
                <p className={styles.sectionSubtitle}>
                  هر نوشته بر اساس ۶ معیار استاندارد ارزیابی می‌شود و می‌توانید نمره هر جلسه را در مرحله ۶ همان موضوع ثبت کنید.
                </p>

                <div className={styles.tableWrap}>
                  <table className={styles.dataTable}>
                    <thead>
                      <tr>
                        <th>معیار</th>
                        <th>چه چیزی را بررسی می‌کند؟</th>
                        <th>امتیاز</th>
                      </tr>
                    </thead>
                    <tbody>
                      {WRITING_RUBRIC_CRITERIA.map((c) => (
                        <tr key={c.key}>
                          <td style={{ fontWeight: 800 }}>
                            {c.titleEn}{" "}
                            <span style={{ color: "#64748b", fontWeight: 500 }}>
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

                <h3 style={{ fontSize: "0.92rem", fontWeight: 850, margin: "0 0 0.5rem 0" }}>
                  تفسیر امتیاز
                </h3>
                <div className={styles.tierGrid}>
                  {WRITING_SCORE_TIERS.map((tier) => (
                    <div key={tier.labelFa} className={styles.tierRow}>
                      <strong>{tier.labelFa}</strong>
                      <span style={{ color: "#475569" }}>{tier.descriptionFa}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.disclaimerNote}>
                  ℹ️ این نمره یک ابزار ارزیابی شخصی برای پایش رشد واقعی شماست، نه نمره رسمی CEFR یا IELTS.
                </div>

                {recentEvaluations.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: "0.92rem", fontWeight: 850, margin: "0 0 0.55rem 0" }}>
                      آخرین نمرات ثبت‌شده شما:
                    </h3>
                    <div style={{ display: "grid", gap: "0.45rem" }}>
                      {recentEvaluations.map((ev) => (
                        <Link
                          key={ev.sessionId}
                          href={`/skills/writing/${ev.sessionId}`}
                          className={styles.tierRow}
                          style={{ textDecoration: "none", color: "inherit" }}
                        >
                          <span>
                            <strong>
                              {ev.level} • {ev.titleEn}
                            </strong>{" "}
                            <span style={{ color: "#64748b" }}>({ev.titleFa})</span>
                          </span>
                          <span className={styles.topicScoreBadge}>{ev.total}/100</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.sectionCard}>
                <h2 className={styles.sectionTitle}>
                  ۷. پرامپت اختصاصی ChatGPT برای تصحیح Writing
                </h2>
                <p className={styles.sectionSubtitle}>
                  هدف این پرامپت ۷ مرحله‌ای این است که ChatGPT نقش یک ارزیاب دقیق و مدرس سخت‌گیر Writing را داشته باشد، نه اینکه صرفاً متن را برایت بازنویسی کند.
                </p>

                <div className={styles.promptToolbar}>
                  <div className={styles.controlGroup}>
                    <select
                      aria-label="انتخاب سطح CEFR برای پرامپت"
                      value={promptLevel}
                      onChange={(e) => {
                        const lvl = e.target.value as WritingCefrLevel;
                        setPromptLevel(lvl);
                        const first = getWritingSessionsByLevel(lvl)[0];
                        if (first) setPromptSessionId(first.id);
                      }}
                      className={styles.selectInput}
                    >
                      {WRITING_LEVELS.map((l) => (
                        <option key={l.level} value={l.level}>
                          سطح {l.level} ({l.titleEn})
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="انتخاب موضوع برای پرامپت"
                      value={selectedPromptSession?.id ?? ""}
                      onChange={(e) => setPromptSessionId(e.target.value)}
                      className={styles.selectInput}
                    >
                      {promptLevelSessions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.topicNumber}. {s.titleEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className={styles.primaryBtn}
                  >
                    <span>{copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت ۷ مرحله‌ای"}</span>
                  </button>
                </div>

                {promptSavedText && (
                  <div className={styles.calloutAmber} style={{ marginBottom: "0.75rem", padding: "0.55rem 0.8rem", fontSize: "0.8rem" }}>
                    ✓ متن ذخیره‌شده شما برای «{selectedPromptSession?.titleEn}» به‌صورت خودکار در انتهای پرامپت قرار گرفت!
                  </div>
                )}

                <pre className={styles.promptBox}>{evaluatorPromptText}</pre>
              </div>
            </div>
          )}

          {/* ---------- TAB 2: Daily/Weekly Schedule + Aggregated Reflection Journal & Backup ---------- */}
          {activeTab === "schedule" && (
            <div style={{ display: "grid", gap: "1.25rem" }}>
              <div className={styles.sectionGrid2}>
                <div className={styles.sectionCard}>
                  <h2 className={styles.sectionTitle}>
                    ۳. برنامه روزانه پیشنهادی (مجموع ۷۰ دقیقه)
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    برای نتیجه‌گیری واقعی، هر روز یک موضوع را با ۶ مرحله ثابت تمرین کنید و ۲۰ دقیقه تکمیلی را به مطالعه ساختار، مرور اشتباهات و جمله‌سازی اختصاص دهید.
                  </p>

                  <div className={styles.tableWrap}>
                    <table className={styles.dataTable}>
                      <thead>
                        <tr>
                          <th>فعالیت</th>
                          <th>توضیح اجرایی</th>
                          <th>زمان</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DAILY_WRITING_SCHEDULE.map((row) => (
                          <tr key={row.activityFa}>
                            <td style={{ fontWeight: 800 }}>{row.activityFa}</td>
                            <td>{row.noteFa}</td>
                            <td style={{ fontWeight: 850, color: "#92400e", whiteSpace: "nowrap" }}>
                              {row.minutes} دقیقه
                            </td>
                          </tr>
                        ))}
                        <tr className={styles.tableTotalRow}>
                          <td colSpan={2}>مجموع تمرین روزانه</td>
                          <td>۷۰ دقیقه</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className={styles.calloutAmber}>
                    🔁 {THURSDAY_REWRITE_TIP_FA}
                    {thursdayCandidate && (
                      <div style={{ marginTop: "0.65rem" }}>
                        <Link
                          href={`/skills/writing/${thursdayCandidate.sessionId}`}
                          className={styles.secondaryBtn}
                        >
                          <span>
                            پیشنهاد هوشمند بازنویسی پنجشنبه: {thursdayCandidate.level} •{" "}
                            {thursdayCandidate.titleEn}
                            {thursdayCandidate.score !== null
                              ? ` (نمره فعلی: ${thursdayCandidate.score}/100)`
                              : ""}
                          </span>
                          <span>←</span>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                <div className={styles.sectionCard}>
                  <div className={styles.promptToolbar} style={{ marginTop: 0 }}>
                    <div>
                      <h2 className={styles.sectionTitle} style={{ marginBottom: "0.2rem" }}>
                        برنامه هفتگی تعاملی (شنبه تا جمعه)
                      </h2>
                      <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                        هر روز را پس از اتمام تیک بزنید ({store.weeklyCompletedDays.length} از ۷ روز).
                      </p>
                    </div>
                    {store.weeklyCompletedDays.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setStore(resetWeeklyDays())}
                        className={styles.secondaryBtn}
                      >
                        شروع هفته جدید
                      </button>
                    )}
                  </div>

                  <div className={styles.weeklyList}>
                    {WEEKLY_WRITING_SCHEDULE.map((day) => {
                      const done = store.weeklyCompletedDays.includes(day.dayKey);
                      return (
                        <label
                          key={day.dayKey}
                          className={`${styles.weeklyRow} ${
                            day.isSpecial ? styles.weeklyRowSpecial : ""
                          } ${done ? styles.weeklyRowDone : ""}`}
                        >
                          <div style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start" }}>
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => setStore(toggleWeeklyDay(day.dayKey))}
                              style={{ marginTop: "0.25rem" }}
                            />
                            <div>
                              <div style={{ fontWeight: 850, fontSize: "0.86rem" }}>
                                {day.dayFa}: {day.activityFa}
                              </div>
                              <div style={{ fontSize: "0.78rem", color: "#475569", marginTop: "0.15rem" }}>
                                {day.focusFa}
                              </div>
                            </div>
                          </div>
                          {done && (
                            <span className={styles.topicScoreBadge} style={{ whiteSpace: "nowrap" }}>
                              ✓ انجام شد
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Aggregated Reflection & Mistake Review Journal + Backup Export/Import */}
              <div className={styles.sectionCard}>
                <div className={styles.promptToolbar} style={{ marginTop: 0 }}>
                  <div>
                    <h2 className={styles.sectionTitle} style={{ marginBottom: "0.2rem" }}>
                      📓 دفترچه مرور اشتباهات و یادگیری‌ها (تمرین ۵ دقیقه‌ای روزانه)
                    </h2>
                    <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                      تمام یادداشت‌های مرحله ۶ (خطاهای تکرارشونده، ساختارهای جدید و برنامه بهبود) به‌طور خودکار اینجا جمع می‌شوند. همچنین می‌توانید از نوشته‌ها و دفترچه خود خروجی بگیرید.
                    </p>
                  </div>

                  <div className={styles.controlGroup}>
                    <button
                      type="button"
                      onClick={handleExportMarkdown}
                      className={styles.primaryBtn}
                    >
                      📄 دانلود گزارش Markdown
                    </button>
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className={styles.secondaryBtn}
                    >
                      💾 پشتیبان JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={styles.secondaryBtn}
                    >
                      📂 بازیابی JSON
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      onChange={handleImportJsonFile}
                      style={{ display: "none" }}
                    />
                  </div>
                </div>

                {importStatusFa && (
                  <div className={styles.calloutAmber} style={{ marginBottom: "0.85rem" }}>
                    {importStatusFa}
                  </div>
                )}

                {aggregatedReflections.length === 0 ? (
                  <div className={styles.disclaimerNote} style={{ marginBottom: 0 }}>
                    هنوز یادداشت بازتابی ثبت نشده است. پس از تکمیل مرحله ۶ هر موضوع (Final Writing &amp; Reflection)، خطای تکرارشونده و ساختار جدید خود را وارد کنید تا فهرست شخصی مرور اشتباهات شما اینجا ساخته شود.
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "0.75rem" }}>
                    {aggregatedReflections.map((item) => (
                      <div key={item.sessionId} className={styles.journalCard}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                          <Link
                            href={`/skills/writing/${item.sessionId}`}
                            style={{ fontWeight: 850, color: "#0f172a", textDecoration: "none" }}
                          >
                            [{item.level}] {item.titleEn} — {item.titleFa}
                          </Link>
                          <div className={styles.controlGroup}>
                            {item.latestScore !== null && (
                              <span className={styles.topicScoreBadge}>{item.latestScore}/100</span>
                            )}
                            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                              {new Date(item.updatedAt).toLocaleDateString("fa-IR")}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: "grid", gap: "0.35rem", fontSize: "0.84rem", lineHeight: 1.65 }}>
                          {item.recurringMistake && (
                            <div>
                              <strong style={{ color: "#b91c1c" }}>🔴 خطای تکرارشونده:</strong>{" "}
                              {item.recurringMistake}
                            </div>
                          )}
                          {item.newStructureOrVocab && (
                            <div>
                              <strong style={{ color: "#047857" }}>🟢 ساختار/واژه جدید:</strong>{" "}
                              {item.newStructureOrVocab}
                            </div>
                          )}
                          {item.nextTimeImprovement && (
                            <div>
                              <strong style={{ color: "#92400e" }}>🎯 بهبود دفعه بعد:</strong>{" "}
                              {item.nextTimeImprovement}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------- TAB 3: Level-Up Criteria & 3 Writing Branches ---------- */}
          {activeTab === "readiness" && (
            <div style={{ display: "grid", gap: "1.25rem" }}>
              <div className={styles.sectionCard}>
                <div className={styles.promptToolbar} style={{ marginTop: 0 }}>
                  <div>
                    <h2 className={styles.sectionTitle} style={{ marginBottom: "0.2rem" }}>
                      ۵. چه زمانی از سطح {selectedLevel} به سطح بعد بروی؟
                    </h2>
                    <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                      صرفاً تمام کردن ۵ موضوع یک سطح به معنای تسلط بر آن سطح نیست. وضعیت زیر به‌صورت خودکار از میانگین نمرات ثبت‌شده شما در سطح {selectedLevel} محاسبه می‌شود.
                    </p>
                  </div>
                  <span
                    className={styles.levelDurationBadge}
                    style={
                      levelStats.readyForNextLevel
                        ? { background: "#ecfdf5", borderColor: "#6ee7b7", color: "#065f46" }
                        : undefined
                    }
                  >
                    {levelStats.readyForNextLevel
                      ? `✅ شما آماده ورود به سطح بعد از ${selectedLevel} هستید`
                      : `وضعیت فعلی: ${levelStats.metCount} از ${levelStats.totalCriteria} معیار احراز شده`}
                  </span>
                </div>

                <div className={styles.readinessGrid} style={{ marginBottom: "0.9rem" }}>
                  {levelStats.criteriaStatus.map((c) => (
                    <div
                      key={c.id}
                      className={`${styles.readinessItem} ${
                        c.met ? styles.readinessMet : ""
                      }`}
                    >
                      <div>
                        <strong style={{ fontSize: "0.88rem" }}>
                          {c.met ? "✅ " : "⏳ "}
                          {c.titleEn}{" "}
                          <span style={{ color: "#64748b", fontWeight: 600 }}>
                            ({c.titleFa})
                          </span>
                        </strong>
                        <div style={{ fontSize: "0.79rem", color: "#475569", marginTop: "0.15rem" }}>
                          حداقل عملکرد پیشنهادی: <strong>{c.targetFa}</strong>
                        </div>
                      </div>

                      {c.rubricKey ? (
                        <span className={c.met ? styles.wordPillOk : styles.wordPillWarn}>
                          {c.currentLabelFa}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setStore(toggleLevelEditingConfirmed(selectedLevel))
                          }
                          className={c.met ? styles.primaryBtn : styles.secondaryBtn}
                        >
                          {c.met
                            ? "✓ توانایی خودویرایشی تأیید شد"
                            : "تأیید می‌کنم بیشتر خطاهایم را خودم تشخیص می‌دهم"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className={styles.disclaimerNote} style={{ marginBottom: 0 }}>
                  ℹ️ این معیارها برای پیشرفت شخصی طراحی شده‌اند و معادل رسمی سطح‌بندی CEFR نیستند.
                </div>
              </div>

              <div className={styles.sectionCard}>
                <h2 className={styles.sectionTitle}>
                  ۸. مهم‌ترین نکته: سه نوع Writing را جداگانه تمرین کن
                </h2>
                <p className={styles.sectionSubtitle}>
                  برنامه ۳۰ موضوعی بالا بیشتر روی General Writing و Argumentative Writing متمرکز است. برای کامل شدن مهارت نوشتاری، این سه شاخه را نیز پوشش بده:
                </p>

                <div className={styles.branchesGrid}>
                  {WRITING_BRANCHES.map((branch) => (
                    <div key={branch.id} className={styles.branchCard}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.55rem" }}>
                          <span style={{ fontSize: "1.4rem" }} aria-hidden="true">
                            {branch.icon}
                          </span>
                          <div>
                            <div style={{ fontWeight: 850, fontSize: "0.95rem" }}>
                              {branch.order}. {branch.titleEn}
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#b45309", fontWeight: 700 }}>
                              {branch.titleFa}
                            </div>
                          </div>
                        </div>
                        <p style={{ fontSize: "0.84rem", color: "#334155", lineHeight: 1.7, margin: "0 0 0.5rem 0" }}>
                          <strong>قالب‌ها:</strong> {branch.examplesFa}
                        </p>
                        <p style={{ fontSize: "0.83rem", color: "#475569", lineHeight: 1.7, margin: 0 }}>
                          <strong>تمرکز:</strong> {branch.focusFa}
                        </p>
                      </div>
                      {branch.internalHref && branch.internalLabelFa && (
                        <Link href={branch.internalHref} className={styles.secondaryBtn}>
                          <span>{branch.internalLabelFa}</span>
                          <span>←</span>
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------- TAB 4: Recommended Resources & Executive Summary ---------- */}
          {activeTab === "resources" && (
            <div style={{ display: "grid", gap: "1.25rem" }}>
              <div className={styles.sectionCard}>
                <h2 className={styles.sectionTitle}>
                  ۶. منابع پیشنهادی برای تمرین Writing
                </h2>
                <p className={styles.sectionSubtitle}>
                  این ۵ منبع استاندارد جهانی را بر اساس نوع تمرینی که نیاز داری در کنار استودیوی ایندورا استفاده کن:
                </p>

                <div className={styles.resourcesGrid}>
                  {WRITING_RESOURCES.map((res) => (
                    <article key={res.id} className={styles.resourceCard}>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                          <span style={{ fontSize: "1.45rem" }} aria-hidden="true">
                            {res.icon}
                          </span>
                          <span className={styles.topicNumberBadge}>{res.cefrRange}</span>
                        </div>
                        <h3 style={{ fontSize: "0.96rem", fontWeight: 850, margin: "0 0 0.25rem 0", direction: "ltr", textAlign: "right" }}>
                          {res.name}
                        </h3>
                        <div style={{ fontSize: "0.75rem", fontWeight: 750, color: "#b45309", marginBottom: "0.45rem" }}>
                          {res.badgeFa}
                        </div>
                        <p style={{ fontSize: "0.83rem", color: "#475569", lineHeight: 1.65, margin: 0 }}>
                          {res.descriptionFa}
                        </p>
                      </div>

                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.resourceLink}
                      >
                        <span>{res.ctaLabel}</span>
                        <span>↗</span>
                      </a>
                    </article>
                  ))}
                </div>

                <div className={styles.calloutAmber}>⚠️ {GRAMMARLY_WARNING_FA}</div>
              </div>

              <div className={styles.sectionCard}>
                <h2 className={styles.sectionTitle}>
                  جمع‌بندی و نقشه اجرایی پیشرفت واقعی
                </h2>
                <p className={styles.sectionSubtitle}>
                  برای اینکه تمرین نوشتار به پیشرفت ملموس و ماندگار تبدیل شود، این ۵ اصل اجرایی را به ترتیب دنبال کن:
                </p>

                <ol className={styles.execList}>
                  {WRITING_EXECUTIVE_STEPS_FA.map((step, idx) => (
                    <li key={step} className={styles.execItem}>
                      <span className={styles.execNum}>{idx + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <div className={styles.calloutAmber}>
                  💡 <strong>{WRITING_GOLDEN_PRINCIPLE_FA}</strong>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
