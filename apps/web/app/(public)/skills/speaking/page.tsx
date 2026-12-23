"use client";

import { deferSetup } from "@/lib/defer-setup";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import {
  ALL_SPEAKING_SESSIONS,
  ASSESSMENT_CRITERIA,
  FINAL_ADVICE_FA,
  PROGRAM_RULES_FA,
  SPEAKING_LEVELS,
  SPEAKING_STEPS,
  buildAssessmentPrompt,
  getSpeakingLevelMeta,
  getSpeakingSessionById,
  getSpeakingSessionsByLevel,
  type SpeakingCefrLevel,
} from "@/data/speaking";
import {
  SPEAKING_PROGRESS_EVENT,
  createEmptyProgressStore,
  getLevelSpeakingStats,
  getOverallSpeakingStats,
  getSessionProgress,
  loadSpeakingProgress,
  type SpeakingProgressStore,
} from "@/lib/speaking/progress";
import styles from "./speaking.module.css";

export default function SpeakingProgramHubPage() {
  const [store, setStore] = useState<SpeakingProgressStore>(createEmptyProgressStore);
  const [selectedLevel, setSelectedLevel] = useState<SpeakingCefrLevel>("A1");
  const [promptLevel, setPromptLevel] = useState<SpeakingCefrLevel>("A1");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => deferSetup(() => {
    const loaded = loadSpeakingProgress();
    setStore(loaded);
    if (loaded.lastActiveLevel) {
      setSelectedLevel(loaded.lastActiveLevel);
      setPromptLevel(loaded.lastActiveLevel);
    }

    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<SpeakingProgressStore>;
      setStore(custom.detail ?? loadSpeakingProgress());
    };
    window.addEventListener(SPEAKING_PROGRESS_EVENT, onUpdate);
    return () => window.removeEventListener(SPEAKING_PROGRESS_EVENT, onUpdate);
  }), []);

  const overall = useMemo(() => getOverallSpeakingStats(store), [store]);
  const activeLevelMeta = useMemo(
    () => getSpeakingLevelMeta(selectedLevel),
    [selectedLevel]
  );
  const levelSessions = useMemo(
    () => getSpeakingSessionsByLevel(selectedLevel),
    [selectedLevel]
  );
  const levelStats = useMemo(
    () => getLevelSpeakingStats(store, selectedLevel),
    [store, selectedLevel]
  );

  const lastSession = store.lastSessionId
    ? getSpeakingSessionById(store.lastSessionId)
    : undefined;

  const recentEvaluations = useMemo(() => {
    const items: {
      sessionId: string;
      level: SpeakingCefrLevel;
      titleEn: string;
      titleFa: string;
      total: number;
      evaluatedAt: string;
    }[] = [];
    for (const session of ALL_SPEAKING_SESSIONS) {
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

  const dailyPromptText = useMemo(
    () => buildAssessmentPrompt({ level: promptLevel }),
    [promptLevel]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(dailyPromptText);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Clipboard fallback not needed if blocked
    }
  };

  return (
    <PublicShell locale="fa" currentPath="/skills/speaking">
      <div className={styles.container}>
        <Link href="/skills" className={styles.backLink}>
          <span>←</span>
          <span>بازگشت به هاب مهارت‌های زبان ایندورا</span>
        </Link>

        {/* Hero Dashboard */}
        <section className={styles.heroCard}>
          <div className={styles.heroTopRow}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadge}>
                <span>🎙️</span>
                <span>۶ سطح CEFR • ۳۰ جلسه موضوعی • ۱۸۰ مرحله تمرینی</span>
              </div>
              <h1 className={styles.heroTitle}>
                برنامه جامع تقویت Speaking از A1 تا C2
              </h1>
              <p className={styles.heroSubtitle}>
                ساختار تمام سطوح یکسان و ۳۰ دقیقه‌ای است، اما دشواری موضوعات، واژگان، ساختارهای گرامری، نوع شنیدار و انتظارات از صحبت‌کردن متناسب با سطح شما از مبتدی (A1) تا تسلط کامل (C2) افزایش پیدا می‌کند.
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
            </div>
          </div>

          <div className={styles.heroProgressBarWrap}>
            <div className={styles.heroProgressLabel}>
              پیشرفت کل برنامه: {overall.percentSteps}%
            </div>
            <div className={styles.progressTrackDark} aria-label="پیشرفت کل برنامه">
              <div
                className={styles.progressFillLight}
                style={{ width: `${overall.percentSteps}%` }}
              />
            </div>
            {lastSession ? (
              <Link
                href={`/skills/speaking/${lastSession.id}`}
                className={styles.resumeButton}
              >
                <span>ادامه آخرین جلسه ({lastSession.level})</span>
                <span>←</span>
              </Link>
            ) : (
              <Link
                href={`/skills/speaking/${ALL_SPEAKING_SESSIONS[0].id}`}
                className={styles.resumeButton}
              >
                <span>شروع اولین جلسه (A1)</span>
                <span>←</span>
              </Link>
            )}
          </div>
        </section>

        {/* 6-Step Formula Overview */}
        <section aria-label="ساختار ۶ مرحله‌ای هر جلسه" className={styles.methodStrip}>
          {SPEAKING_STEPS.map((step) => (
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

        {/* CEFR Level Switcher (A1 - C2) */}
        <nav aria-label="انتخاب سطح CEFR" className={styles.levelTabs}>
          {SPEAKING_LEVELS.map((lvl) => {
            const stats = getLevelSpeakingStats(store, lvl.level);
            const isActive = lvl.level === selectedLevel;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl.level);
                  setPromptLevel(lvl.level);
                }}
                className={`${styles.levelTabBtn} ${isActive ? styles.levelTabActive : ""}`}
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
            <div className={styles.levelDurationBadge}>
              ⏱️ زمان هر جلسه: {activeLevelMeta.sessionDurationFa} • پیشرفت سطح: {levelStats.percent}%
            </div>
          </div>

          <div className={styles.levelGoalsGrid}>
            <div className={styles.levelGoalBox}>
              <span className={styles.levelGoalLabel}>هدف سطح</span>
              {activeLevelMeta.levelGoalFa}
            </div>
            <div className={styles.levelGoalBox}>
              <span className={styles.levelGoalLabel}>هدف نهایی</span>
              {activeLevelMeta.finalGoalFa}
            </div>
          </div>
        </section>

        {/* 5 Topic Cards for Selected Level */}
        <section
          aria-label={`موضوعات سطح ${selectedLevel}`}
          className={styles.topicsGrid}
          style={{ "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties}
        >
          {levelSessions.map((session) => {
            const prog = getSessionProgress(store, session.id);
            const doneCount = prog.completedSteps.length;
            const latestEval = prog.evaluations[0];

            return (
              <article key={session.id} className={styles.topicCard}>
                <div>
                  <div className={styles.topicCardTop}>
                    <span className={styles.topicNumberBadge}>
                      موضوع {session.topicNumber} از ۵ • {session.durationMinutes} دقیقه
                    </span>
                    {latestEval && (
                      <span className={styles.topicScoreBadge}>
                        نمره: {latestEval.total} / 100
                      </span>
                    )}
                  </div>

                  <h3 className={styles.topicTitleEn}>{session.titleEn}</h3>
                  <p className={styles.topicTitleFa}>{session.titleFa}</p>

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
                      {SPEAKING_STEPS.map((step) => (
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

                  <div style={{ marginTop: "0.85rem" }}>
                    <Link
                      href={`/skills/speaking/${session.id}`}
                      className={styles.topicCta}
                    >
                      <span>
                        {doneCount === 0
                          ? "شروع تمرین ۶ مرحله‌ای"
                          : doneCount >= 6
                          ? "مرور و تمرین مجدد"
                          : "ادامه جلسه تمرینی"}
                      </span>
                      <span>←</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Section 7: Progress Assessment System & Section 8: Program Rules */}
        <div className={styles.infoSectionGrid}>
          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>
                  بخش هفتم: سیستم ارزیابی پیشرفت (از ۱۰۰ امتیاز)
                </h2>
                <p className={styles.sectionSubtitle}>
                  صرفاً انجام تمرین کافی نیست؛ باید پیشرفتت را اندازه‌گیری کنی. بعد از هر جلسه از ChatGPT بخواه عملکردت را ارزیابی کند و نمره‌ات را داخل هر جلسه ثبت کن.
                </p>
              </div>
            </div>

            <div className={styles.rubricTableWrap}>
              <table className={styles.rubricTable}>
                <thead>
                  <tr>
                    <th>معیار ارزیابی</th>
                    <th>توضیح</th>
                    <th>امتیاز</th>
                  </tr>
                </thead>
                <tbody>
                  {ASSESSMENT_CRITERIA.map((c) => (
                    <tr key={c.key}>
                      <td style={{ fontWeight: 750 }}>
                        {c.titleEn} <span style={{ color: "var(--color-muted)", fontWeight: 500 }}>({c.titleFa})</span>
                      </td>
                      <td>{c.descriptionFa}</td>
                      <td style={{ fontWeight: 800 }}>{c.maxScore}</td>
                    </tr>
                  ))}
                  <tr className={styles.rubricTotalRow}>
                    <td colSpan={2}>Total (مجموع کل)</td>
                    <td>100</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className={styles.disclaimerNote}>
              ℹ️ این معیارها یک چارچوب تمرینی هستند، نه نمره رسمی CEFR یا IELTS.
            </div>

            <div className={styles.promptToolbar}>
              <div className={styles.controlGroup}>
                <strong style={{ fontSize: "0.95rem" }}>پرامپت ارزیابی روزانه (ChatGPT):</strong>
                <select
                  aria-label="انتخاب سطح برای پرامپت ارزیابی"
                  value={promptLevel}
                  onChange={(e) => setPromptLevel(e.target.value as SpeakingCefrLevel)}
                  className={styles.secondaryBtn}
                >
                  {SPEAKING_LEVELS.map((l) => (
                    <option key={l.level} value={l.level}>
                      سطح {l.level} ({l.titleEn})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className={styles.copyBtn}
              >
                <span>{copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت ارزیابی"}</span>
              </button>
            </div>

            <pre className={styles.promptBox}>{dailyPromptText}</pre>

            {recentEvaluations.length > 0 && (
              <div style={{ marginTop: "1.25rem" }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 800, marginBottom: "0.65rem" }}>
                  آخرین نمرات ثبت‌شده شما:
                </h3>
                <div className={styles.topicsGrid} style={{ marginBottom: 0 }}>
                  {recentEvaluations.map((ev) => (
                    <Link
                      key={ev.sessionId}
                      href={`/skills/speaking/${ev.sessionId}`}
                      className={styles.ruleItem}
                      style={{ textDecoration: "none", justifyContent: "space-between", alignItems: "center" }}
                    >
                      <div>
                        <div style={{ fontWeight: 800 }}>
                          {ev.level} • {ev.titleEn}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                          {ev.titleFa}
                        </div>
                      </div>
                      <span className={styles.topicScoreBadge}>{ev.total} / 100</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>بخش هشتم: قوانین اجرای برنامه</h2>
                <p className={styles.sectionSubtitle}>
                  این قوانین را در تمام سطوح از A1 تا C2 رعایت کن تا بیشترین رشد واقعی را تجربه کنی:
                </p>
              </div>
            </div>

            <ol className={styles.rulesList}>
              {PROGRAM_RULES_FA.map((rule, idx) => (
                <li key={idx} className={styles.ruleItem}>
                  <span className={styles.ruleNum}>{idx + 1}</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>

            <div className={styles.finalAdviceBox}>
              💡 <strong>توصیه نهایی:</strong> {FINAL_ADVICE_FA}
            </div>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
