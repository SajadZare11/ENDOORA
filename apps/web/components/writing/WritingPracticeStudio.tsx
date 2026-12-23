"use client";

import { deferSetup } from "@/lib/defer-setup";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ADVANCED_IDEA_TIP_FA,
  ALL_WRITING_SESSIONS,
  CORE_CRITICAL_REVIEW_QUESTIONS_FA,
  CORE_IDEA_QUESTIONS_EN,
  LANGUAGE_DEV_CHECKPOINTS,
  WRITING_RUBRIC_CRITERIA,
  WRITING_STEPS,
  buildWritingEvaluatorPrompt,
  getWritingLevelMeta,
  getWritingScoreTier,
  type WritingRubricKey,
  type WritingSession,
} from "@/data/writing";
import {
  ERROR_TAXONOMY,
  analyzeWritingDraft,
} from "@/lib/writing/diagnostics";
import {
  WRITING_PROGRESS_EVENT,
  createEmptyWritingStore,
  getWritingSessionProgress,
  loadWritingProgress,
  recordWritingEvaluation,
  toggleWritingSessionStep,
  updateWritingSessionProgress,
  type WritingProgressStore,
} from "@/lib/writing/progress";
import styles from "@/app/(public)/skills/writing/writing.module.css";

function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function WritingPracticeStudio({ session }: { session: WritingSession }) {
  const levelMeta = useMemo(() => getWritingLevelMeta(session.level), [session.level]);
  const [store, setStore] = useState<WritingProgressStore>(createEmptyWritingStore);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Per-step countdown timer
  const activeStep = WRITING_STEPS[activeStepIndex];
  const [secondsLeft, setSecondsLeft] = useState(activeStep.durationMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Step-specific UI toggles
  const [showOutlineInDraft, setShowOutlineInDraft] = useState(true);
  const [blindRewriteMode, setBlindRewriteMode] = useState(
    Boolean(session.finalWriting.recommendBlindRewrite)
  );
  const [showCompareView, setShowCompareView] = useState(false);
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // 6-criterion 100-point rubric form state
  const [rubricScores, setRubricScores] = useState<Record<WritingRubricKey, number>>({
    taskAchievement: 12,
    organization: 12,
    coherenceCohesion: 12,
    grammar: 16,
    vocabulary: 16,
    styleRegister: 12,
  });
  const [evalNoteFa, setEvalNoteFa] = useState("");
  const [evalSavedToast, setEvalSavedToast] = useState(false);

  // Hydrate progress store
  useEffect(() => deferSetup(() => {
    setStore(loadWritingProgress());
    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<WritingProgressStore>;
      setStore(custom.detail ?? loadWritingProgress());
    };
    window.addEventListener(WRITING_PROGRESS_EVENT, onUpdate);
    return () => window.removeEventListener(WRITING_PROGRESS_EVENT, onUpdate);
  }), []);

  // Reset step timer when changing steps
  useEffect(() => deferSetup(() => {
    setTimerRunning(false);
    setSecondsLeft(WRITING_STEPS[activeStepIndex].durationMinutes * 60);
  }), [activeStepIndex]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const progress = useMemo(
    () => getWritingSessionProgress(store, session.id),
    [store, session.id]
  );

  // Auto-seed revisedDraft from firstDraft when entering step 4 or 5 if revisedDraft is empty
  useEffect(() => {
    if (
      (activeStepIndex === 3 || activeStepIndex === 4) &&
      !progress.revisedDraft.trim() &&
      progress.firstDraft.trim()
    ) {
      updateWritingSessionProgress(
        session.id,
        (curr) => ({ ...curr, revisedDraft: curr.firstDraft }),
        session.level
      );
    }
  }, [activeStepIndex, progress.firstDraft, progress.revisedDraft, session.id, session.level]);

  // Previous / Next session navigation
  const { prevSession, nextSession } = useMemo(() => {
    const idx = ALL_WRITING_SESSIONS.findIndex((s) => s.id === session.id);
    return {
      prevSession: idx > 0 ? ALL_WRITING_SESSIONS[idx - 1] : null,
      nextSession:
        idx >= 0 && idx < ALL_WRITING_SESSIONS.length - 1
          ? ALL_WRITING_SESSIONS[idx + 1]
          : null,
    };
  }, [session.id]);

  // Diagnostics for each draft version
  const firstDraftDiag = useMemo(
    () => analyzeWritingDraft(progress.firstDraft, session),
    [progress.firstDraft, session]
  );
  const revisedDraftDiag = useMemo(
    () => analyzeWritingDraft(progress.revisedDraft || progress.firstDraft, session),
    [progress.revisedDraft, progress.firstDraft, session]
  );
  const finalDraftDiag = useMemo(
    () => analyzeWritingDraft(progress.finalDraft, session),
    [progress.finalDraft, session]
  );

  const activeTextForPrompt =
    progress.finalDraft.trim() ||
    progress.revisedDraft.trim() ||
    progress.firstDraft.trim();

  const chatGptPrompt = useMemo(
    () =>
      buildWritingEvaluatorPrompt({
        level: session.level,
        topicTitle: session.titleEn,
        taskFa: session.taskFa,
        writingText: activeTextForPrompt,
      }),
    [session.level, session.titleEn, session.taskFa, activeTextForPrompt]
  );

  const totalRubricScore = useMemo(
    () =>
      rubricScores.taskAchievement +
      rubricScores.organization +
      rubricScores.coherenceCohesion +
      rubricScores.grammar +
      rubricScores.vocabulary +
      rubricScores.styleRegister,
    [rubricScores]
  );

  const liveScoreTier = useMemo(
    () => getWritingScoreTier(totalRubricScore),
    [totalRubricScore]
  );

  const isHigherLevel =
    session.level === "B2" || session.level === "C1" || session.level === "C2";

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(chatGptPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleToggleChip = (chip: string) => {
    updateWritingSessionProgress(
      session.id,
      (curr) => {
        const exists = curr.selectedChips.includes(chip);
        const selectedChips = exists
          ? curr.selectedChips.filter((c) => c !== chip)
          : [...curr.selectedChips, chip];
        const ideaNotes =
          !exists && !curr.ideaNotes.includes(chip)
            ? `${curr.ideaNotes ? `${curr.ideaNotes}\n` : ""}- ${chip}`
            : curr.ideaNotes;
        return { ...curr, selectedChips, ideaNotes };
      },
      session.level
    );
  };

  const handleOutlineChange = (fieldId: string, value: string) => {
    updateWritingSessionProgress(
      session.id,
      (curr) => ({
        ...curr,
        outlineFields: {
          ...curr.outlineFields,
          [fieldId]: value,
        },
      }),
      session.level
    );
  };

  const handleToggleChecklistItem = (key: string, field: "checkedEditingItems" | "checkedLangPoints") => {
    updateWritingSessionProgress(
      session.id,
      (curr) => {
        const list = curr[field];
        const exists = list.includes(key);
        return {
          ...curr,
          [field]: exists ? list.filter((i) => i !== key) : [...list, key],
        };
      },
      session.level
    );
  };

  const handleReflectionChange = (
    field: "recurringMistake" | "newStructureOrVocab" | "nextTimeImprovement",
    value: string
  ) => {
    updateWritingSessionProgress(
      session.id,
      (curr) => ({
        ...curr,
        reflections: {
          ...curr.reflections,
          [field]: value,
        },
      }),
      session.level
    );
  };

  const handleSaveEvaluation = () => {
    recordWritingEvaluation(session.id, rubricScores, session.level, evalNoteFa);
    setEvalNoteFa("");
    setEvalSavedToast(true);
    setTimeout(() => setEvalSavedToast(false), 2600);
  };

  const handleMarkStepCompleteAndNext = () => {
    toggleWritingSessionStep(session.id, activeStep.id, true, session.level);
    if (activeStepIndex < WRITING_STEPS.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderWordMeter = (diag: ReturnType<typeof analyzeWritingDraft>) => {
    const statusLabel =
      diag.wordStatus === "empty"
        ? `هدف: ${session.minWords} تا ${session.maxWords} کلمه`
        : diag.wordStatus === "under"
        ? `هنوز ${session.minWords - diag.wordCount} کلمه تا حداقل هدف مانده`
        : diag.wordStatus === "on-target"
        ? "در بازه استاندارد کلمات ✓"
        : `کمی بالاتر از سقف پیشنهادی (${session.maxWords} کلمه)`;

    return (
      <div className={styles.wordMeterBar}>
        <div className={styles.controlGroup}>
          <strong>{diag.wordCount} کلمه</strong>
          <span>•</span>
          <span>{diag.sentenceCount} جمله</span>
          <span>•</span>
          <span>{diag.paragraphCount} پاراگراف</span>
          {diag.sentenceCount > 0 && (
            <>
              <span>•</span>
              <span>میانگین {diag.avgWordsPerSentence} کلمه/جمله</span>
            </>
          )}
        </div>
        <span
          className={
            diag.wordStatus === "on-target" ? styles.wordPillOk : styles.wordPillWarn
          }
        >
          {statusLabel}
        </span>
      </div>
    );
  };

  const stepDone = progress.completedSteps.includes(activeStep.id);

  return (
    <div className={styles.container}>
      {/* Top Bar */}
      <div className={styles.studioTopBar}>
        <Link href="/skills/writing" className={styles.backLink} style={{ marginBlockEnd: 0 }}>
          <span>→</span>
          <span>بازگشت به هاب برنامه Writing ({session.level})</span>
        </Link>

        <div className={styles.controlGroup}>
          {prevSession && (
            <Link
              href={`/skills/writing/${prevSession.id}`}
              className={styles.secondaryBtn}
            >
              <span>→</span>
              <span>موضوع قبلی ({prevSession.level})</span>
            </Link>
          )}
          {nextSession && (
            <Link
              href={`/skills/writing/${nextSession.id}`}
              className={styles.secondaryBtn}
            >
              <span>موضوع بعدی ({nextSession.level})</span>
              <span>←</span>
            </Link>
          )}
        </div>
      </div>

      {/* Session Header */}
      <section className={styles.studioHeaderCard}>
        <div className={styles.studioMetaRow}>
          <div className={styles.controlGroup}>
            <span className={styles.topicNumberBadge}>
              سطح {session.level} ({levelMeta.titleEn}) • موضوع {session.topicNumber} از ۵
            </span>
            <span className={styles.topicWordBadge}>
              🎯 هدف: {session.minWords} تا {session.maxWords} کلمه
            </span>
            <span className={styles.topicWordBadge}>📄 {session.genreFa}</span>
            <span className={styles.topicWordBadge}>
              ✅ {progress.completedSteps.length} از ۶ مرحله تکمیل
            </span>
          </div>

          {/* Per-Step Countdown Timer */}
          <div className={styles.studioTimerBox} aria-label="تایمر مرحله فعلی">
            <span>⏱️ تایمر مرحله {activeStep.order}:</span>
            <span className={styles.timerDigits}>{formatSeconds(secondsLeft)}</span>
            <button
              type="button"
              className={styles.timerMiniBtn}
              onClick={() => setTimerRunning((r) => !r)}
            >
              {timerRunning ? "توقف" : "شروع"}
            </button>
            <button
              type="button"
              className={styles.timerMiniBtn}
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(activeStep.durationMinutes * 60);
              }}
            >
              ریست
            </button>
          </div>
        </div>

        <h1 className={styles.heroTitle} style={{ fontSize: "clamp(1.35rem, 2.5vw, 1.85rem)", marginBottom: "0.3rem" }}>
          <span dir="ltr">{session.titleEn}</span> — {session.titleFa}
        </h1>
        <p className={styles.heroSubtitle} style={{ marginBottom: "0.45rem" }}>
          <strong>وظیفه نوشتاری:</strong> {session.taskFa}
        </p>
        <p
          style={{
            margin: 0,
            fontSize: "0.86rem",
            color: "#475569",
            direction: "ltr",
            textAlign: "right",
            fontStyle: "italic",
          }}
        >
          {session.taskPromptEn}
        </p>
      </section>

      {/* 6-Step Interactive Stepper */}
      <nav aria-label="مراحل ۶گانه تمرین رایتینگ" className={styles.stepperGrid}>
        {WRITING_STEPS.map((step, idx) => {
          const isCurrent = idx === activeStepIndex;
          const isCompleted = progress.completedSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStepIndex(idx)}
              className={`${styles.stepBtn} ${isCurrent ? styles.stepBtnActive : ""} ${
                isCompleted ? styles.stepBtnDone : ""
              }`}
            >
              <div className={styles.stepBtnHeader}>
                <span>
                  {step.icon} مرحله {step.order}
                </span>
                <span>{isCompleted ? "✓" : `${step.durationMinutes} د`}</span>
              </div>
              <div className={styles.stepBtnTitle}>{step.titleEn}</div>
              <div className={styles.stepBtnSub}>{step.titleFa}</div>
            </button>
          );
        })}
      </nav>

      {/* Active Step Workspace */}
      <section className={styles.studioBodyCard}>
        <div className={styles.stepHeadingRow}>
          <div>
            <span className={styles.levelPartBadge}>
              {activeStep.icon} مرحله {activeStep.order} از ۶ • {activeStep.durationMinutes} دقیقه
            </span>
            <h2 className={styles.sectionTitle} style={{ fontSize: "1.22rem", marginTop: "0.2rem" }}>
              {activeStep.titleEn} — {activeStep.titleFa}
            </h2>
            <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
              {activeStep.goalFa}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              toggleWritingSessionStep(session.id, activeStep.id, undefined, session.level)
            }
            className={stepDone ? styles.primaryBtn : styles.secondaryBtn}
          >
            <span>{stepDone ? "✓ این مرحله تکمیل شد" : "علامت‌گذاری تکمیل مرحله"}</span>
          </button>
        </div>

        {/* ==================== STEP 1: Idea Generation ==================== */}
        {activeStep.id === "idea-generation" && (
          <div style={{ display: "grid", gap: "1.15rem" }}>
            <div className={styles.calloutAmber}>
              <strong>راهنمای ایده‌پردازی این موضوع:</strong> {session.ideaGeneration.instructionFa}
              {isHigherLevel && (
                <div style={{ marginTop: "0.45rem", fontSize: "0.82rem" }}>
                  🧠 <strong>ویژه سطوح پیشرفته:</strong> {ADVANCED_IDEA_TIP_FA}
                </div>
              )}
            </div>

            <div className={styles.sectionGrid2}>
              <div className={styles.sectionCard}>
                <h3 className={styles.sectionTitle} style={{ fontSize: "0.95rem" }}>
                  ۴ پرسش کلیدی قبل از نوشتن
                </h3>
                <ul className={styles.levelCharList} style={{ direction: "ltr", textAlign: "left" }}>
                  {CORE_IDEA_QUESTIONS_EN.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.sectionCard}>
                <h3 className={styles.sectionTitle} style={{ fontSize: "0.95rem" }}>
                  سوالات هدایت‌کننده اختصاصی این موضوع
                </h3>
                <ul className={styles.levelCharList} style={{ direction: "ltr", textAlign: "left" }}>
                  {session.ideaGeneration.guidingQuestionsEn.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div style={{ fontSize: "0.84rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                کلیک کنید تا زاویه‌ها و ایده‌های پیشنهادی به یادداشت شما اضافه شوند:
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                {session.ideaGeneration.starterChips.map((chip) => {
                  const selected = progress.selectedChips.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleToggleChip(chip)}
                      className={`${styles.chipButton} ${
                        selected ? styles.chipButtonSelected : ""
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="idea-notes"
                style={{ display: "block", fontSize: "0.86rem", fontWeight: 800, marginBottom: "0.45rem" }}
              >
                دفترچه ایده‌پردازی شما (کلمات کلیدی، مثال‌ها، پیام اصلی و در سطوح بالا ایده‌های متضاد):
              </label>
              <textarea
                id="idea-notes"
                value={progress.ideaNotes}
                onChange={(e) =>
                  updateWritingSessionProgress(
                    session.id,
                    (curr) => ({ ...curr, ideaNotes: e.target.value }),
                    session.level
                  )
                }
                placeholder="Write your raw ideas, keywords, 3 supporting points, and 1 example here (English or mixed notes)..."
                className={styles.editorTextarea}
                style={{ minHeight: "150px", fontFamily: "inherit" }}
              />
            </div>
          </div>
        )}

        {/* ==================== STEP 2: Planning & Organization ==================== */}
        {activeStep.id === "planning" && (
          <div style={{ display: "grid", gap: "1.15rem" }}>
            <div className={styles.calloutAmber}>
              <strong>راهنمای طراحی ساختار این موضوع:</strong> {session.planning.instructionFa}
              <div style={{ marginTop: "0.4rem", fontSize: "0.82rem" }}>
                📐 {session.planning.structureNoteFa}
              </div>
            </div>

            {progress.ideaNotes.trim() && (
              <div className={styles.sectionCard} style={{ background: "#faf6ee" }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#92400e", marginBottom: "0.35rem" }}>
                  یادداشت ایده‌های مرحله ۱ (مرجع سریع):
                </div>
                <div style={{ whiteSpace: "pre-wrap", fontSize: "0.85rem", direction: "ltr", textAlign: "left" }}>
                  {progress.ideaNotes}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gap: "0.85rem" }}>
              {session.planning.outlineFields.map((field, idx) => (
                <div key={field.id} className={styles.sectionCard}>
                  <label
                    htmlFor={`outline-${field.id}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.5rem",
                      flexWrap: "wrap",
                      marginBottom: "0.45rem",
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0f172a" }}>
                      {idx + 1}. {field.labelFa}
                    </span>
                    <span
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "#b45309",
                        direction: "ltr",
                      }}
                    >
                      {field.labelEn}
                    </span>
                  </label>
                  <input
                    id={`outline-${field.id}`}
                    type="text"
                    value={progress.outlineFields[field.id] ?? ""}
                    onChange={(e) => handleOutlineChange(field.id, e.target.value)}
                    placeholder={field.placeholderEn}
                    className={styles.ltrInput}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== STEP 3: First Draft ==================== */}
        {activeStep.id === "first-draft" && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className={styles.calloutAmber}>
              <strong>دستورالعمل پیش‌نویس اول:</strong> {session.firstDraft.instructionFa}{" "}
              <span>— بدون توقف برای اصلاح هر جمله بنویس. هدف تولید متن کامل است، نه متن بی‌نقص.</span>
              <div style={{ marginTop: "0.35rem", fontSize: "0.82rem" }}>
                💡 {session.firstDraft.draftTipFa}
              </div>
            </div>

            <div className={styles.promptToolbar} style={{ marginBlock: 0 }}>
              <span style={{ fontSize: "0.83rem", fontWeight: 800, color: "#334155" }}>
                نسخه اول شما اینجا محفوظ می‌ماند تا در مرحله ۶ بتوانید رشد متن خود را مقایسه کنید.
              </span>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setShowOutlineInDraft((v) => !v)}
              >
                {showOutlineInDraft ? "مخفی کردن نقشه ساختار" : "نمایش نقشه ساختار مرحله ۲"}
              </button>
            </div>

            {showOutlineInDraft && (
              <div className={styles.sectionCard} style={{ background: "#faf6ee", padding: "0.9rem 1.05rem" }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#92400e", marginBottom: "0.45rem" }}>
                  🗂️ نقشه ساختار شما (مرحله ۲):
                </div>
                <div style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  {session.planning.outlineFields.map((f) => {
                    const val = progress.outlineFields[f.id]?.trim();
                    return (
                      <div key={f.id}>
                        <strong>{f.labelFa}:</strong>{" "}
                        <span dir="ltr" style={{ color: val ? "#0f172a" : "#94a3b8" }}>
                          {val || `(هنوز پر نشده — نمونه: ${f.placeholderEn})`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {renderWordMeter(firstDraftDiag)}

            <textarea
              aria-label="کادر نوشتن پیش‌نویس اول به انگلیسی"
              value={progress.firstDraft}
              onChange={(e) =>
                updateWritingSessionProgress(
                  session.id,
                  (curr) => ({ ...curr, firstDraft: e.target.value }),
                  session.level
                )
              }
              placeholder={`Start writing your ${session.minWords}–${session.maxWords} word first draft here without stopping to edit every sentence...`}
              className={styles.editorTextarea}
            />
          </div>
        )}

        {/* ==================== STEP 4: Language Development ==================== */}
        {activeStep.id === "language-development" && (
          <div style={{ display: "grid", gap: "1.15rem" }}>
            <div className={styles.calloutAmber}>
              <strong>تمرکز ارتقای زبان در این موضوع:</strong>{" "}
              {session.languageDevelopment.instructionFa}
              <div style={{ marginTop: "0.35rem", fontSize: "0.82rem" }}>
                🎭 <strong>لحن مناسب (Register):</strong> {session.languageDevelopment.registerNoteFa}
              </div>
            </div>

            {/* Vocab + Grammar + Cohesive Toolkit */}
            <div className={styles.sectionGrid2}>
              <div className={styles.sectionCard}>
                <h3 className={styles.sectionTitle} style={{ fontSize: "0.96rem" }}>
                  📚 بانک واژگان و کالوکیشن‌های هدف ({revisedDraftDiag.usedVocab.length}/{session.languageDevelopment.vocabItems.length} استفاده‌شده)
                </h3>
                <div style={{ display: "grid", gap: "0.55rem" }}>
                  {session.languageDevelopment.vocabItems.map((v) => {
                    const used = revisedDraftDiag.usedVocab.includes(v.phrase);
                    return (
                      <div
                        key={v.phrase}
                        style={{
                          padding: "0.55rem 0.75rem",
                          borderRadius: "10px",
                          background: used ? "#ecfdf5" : "#fffdf8",
                          border: `1px solid ${used ? "#6ee7b7" : "#efe6d5"}`,
                          fontSize: "0.82rem",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                          <strong dir="ltr" style={{ color: "#0f172a" }}>
                            {used ? "✓ " : ""}{v.phrase}
                          </strong>
                          <span style={{ color: "#92400e", fontWeight: 700 }}>{v.meaningFa}</span>
                        </div>
                        <div dir="ltr" style={{ color: "#475569", fontSize: "0.78rem", marginTop: "0.2rem", textAlign: "left" }}>
                          {v.exampleEn}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "grid", gap: "0.9rem", alignContent: "start" }}>
                <div className={styles.sectionCard}>
                  <h3 className={styles.sectionTitle} style={{ fontSize: "0.96rem" }}>
                    ⚙️ ساختارهای گرامری هدف
                  </h3>
                  <div style={{ display: "grid", gap: "0.55rem" }}>
                    {session.languageDevelopment.grammarFocus.map((g) => (
                      <div
                        key={g.pattern}
                        style={{
                          padding: "0.55rem 0.75rem",
                          borderRadius: "10px",
                          background: "#fffdf8",
                          border: "1px solid #efe6d5",
                          fontSize: "0.82rem",
                        }}
                      >
                        <div dir="ltr" style={{ fontWeight: 800, color: "#0f172a", textAlign: "left" }}>
                          {g.pattern}
                        </div>
                        <div style={{ color: "#475569", marginTop: "0.2rem" }}>{g.noteFa}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.sectionCard}>
                  <h3 className={styles.sectionTitle} style={{ fontSize: "0.94rem" }}>
                    🔗 پیونددهنده‌ها (Cohesive Devices)
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {session.languageDevelopment.cohesiveDevices.map((c) => {
                      const used = revisedDraftDiag.usedCohesive.includes(c);
                      return (
                        <span
                          key={c}
                          className={styles.vocabChip}
                          style={
                            used
                              ? { background: "#d1fae5", borderColor: "#6ee7b7", color: "#065f46" }
                              : undefined
                          }
                        >
                          {used ? "✓ " : ""}{c}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Core Language Development Checkpoints */}
            <div>
              <div style={{ fontSize: "0.84rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                چک‌لیست ۶ محور ارتقای زبان (روی هر مورد پس از بررسی تیک بزنید):
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.5rem" }}>
                {LANGUAGE_DEV_CHECKPOINTS.map((cp) => {
                  const checked = progress.checkedLangPoints.includes(cp.key);
                  return (
                    <label
                      key={cp.key}
                      className={`${styles.checkRow} ${checked ? styles.checkRowChecked : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleChecklistItem(cp.key, "checkedLangPoints")}
                      />
                      <span>
                        <strong dir="ltr">{cp.titleEn}</strong>
                        <br />
                        <span style={{ fontSize: "0.76rem", color: "#475569" }}>{cp.titleFa}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Revised Draft Editor */}
            <div>
              <div className={styles.promptToolbar} style={{ marginBlock: "0 0.55rem" }}>
                <strong style={{ fontSize: "0.9rem" }}>
                  نسخه در حال ارتقا (پیش‌نویس اول شما دست‌نخورده محفوظ است):
                </strong>
                {progress.firstDraft.trim() && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      updateWritingSessionProgress(
                        session.id,
                        (curr) => ({ ...curr, revisedDraft: curr.firstDraft }),
                        session.level
                      )
                    }
                  >
                    بازنشانی از پیش‌نویس اول
                  </button>
                )}
              </div>

              {renderWordMeter(revisedDraftDiag)}

              <textarea
                aria-label="کادر ارتقای واژگان و گرامر متن"
                value={progress.revisedDraft}
                onChange={(e) =>
                  updateWritingSessionProgress(
                    session.id,
                    (curr) => ({ ...curr, revisedDraft: e.target.value }),
                    session.level
                  )
                }
                placeholder="Upgrade your vocabulary, sentence variety, cohesive devices, and grammar on this working copy..."
                className={styles.editorTextarea}
              />
            </div>
          </div>
        )}

        {/* ==================== STEP 5: Editing & Critical Review ==================== */}
        {activeStep.id === "editing" && (
          <div style={{ display: "grid", gap: "1.2rem" }}>
            <div className={styles.calloutAmber}>
              <strong>تمرکز ویرایش این موضوع:</strong> {session.editing.instructionFa}
            </div>

            {/* Live Automated Diagnostic Inspector */}
            <div className={styles.sectionCard}>
              <h3 className={styles.sectionTitle} style={{ fontSize: "0.98rem" }}>
                🔬 اسکن هوشمند خطاها و سبک نگارش (آنی و بدون نیاز به لاگین)
              </h3>
              {renderWordMeter(revisedDraftDiag)}

              {revisedDraftDiag.wordCount === 0 ? (
                <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                  هنوز متنی ننوشته‌اید. ابتدا در مرحله ۳ پیش‌نویس اول یا در کادر زیر متن خود را وارد کنید تا اسکن خودکار فعال شود.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "0.65rem" }}>
                  {revisedDraftDiag.detectedErrors.length === 0 &&
                  revisedDraftDiag.styleInsights.length === 0 ? (
                    <div
                      style={{
                        background: "#ecfdf5",
                        border: "1px solid #6ee7b7",
                        borderRadius: "12px",
                        padding: "0.75rem 0.95rem",
                        fontSize: "0.85rem",
                        color: "#065f46",
                        fontWeight: 700,
                      }}
                    >
                      ✅ در اسکن الگویی اولیه خطای رایج گرامری یا سبکی دیده نشد! حالا با چک‌لیست انتقادی و پرامپت ChatGPT زیر، عمق استدلال و طبیعی‌بودن جملات را بررسی کنید.
                    </div>
                  ) : (
                    <>
                      {revisedDraftDiag.detectedErrors.map((err) => {
                        const meta = ERROR_TAXONOMY[err.code];
                        return (
                          <div key={err.id} className={styles.errorItemCard}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.25rem" }}>
                              <span
                                style={{
                                  background: meta.bgColor,
                                  color: meta.textColor,
                                  fontWeight: 800,
                                  fontSize: "0.73rem",
                                  padding: "0.18rem 0.55rem",
                                  borderRadius: "999px",
                                }}
                              >
                                {meta.titleFa} ({err.code})
                              </span>
                              <span dir="ltr" style={{ fontWeight: 750 }}>
                                ❌ <del>{err.originalText}</del> → ✅ <strong>{err.directCorrection}</strong>
                              </span>
                            </div>
                            <div style={{ color: "#475569", fontSize: "0.81rem" }}>{err.shortHintFa}</div>
                          </div>
                        );
                      })}

                      {revisedDraftDiag.styleInsights.map((ins) => (
                        <div
                          key={ins.id}
                          className={styles.errorItemCard}
                          style={{
                            background: ins.severity === "warn" ? "#fffbeb" : "#f8fafc",
                            borderColor: ins.severity === "warn" ? "#fcd34d" : "#cbd5e1",
                          }}
                        >
                          <div style={{ fontWeight: 800, color: "#0f172a", marginBottom: "0.2rem" }}>
                            {ins.severity === "warn" ? "⚠️ " : "ℹ️ "}
                            {ins.titleFa}
                          </div>
                          <div style={{ color: "#475569", fontSize: "0.81rem" }}>{ins.detailFa}</div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Editable Working Copy right inside Step 5 */}
            <div>
              <label
                htmlFor="editing-draft"
                style={{ display: "block", fontSize: "0.86rem", fontWeight: 800, marginBottom: "0.45rem" }}
              >
                ویرایش مستقیم متن بر اساس نکات بالا:
              </label>
              <textarea
                id="editing-draft"
                value={progress.revisedDraft}
                onChange={(e) =>
                  updateWritingSessionProgress(
                    session.id,
                    (curr) => ({ ...curr, revisedDraft: e.target.value }),
                    session.level
                  )
                }
                placeholder="Refine and polish your draft here..."
                className={styles.editorTextarea}
              />
            </div>

            {/* Checklists: Topic-Specific + 5 Core Critical Review Questions */}
            <div className={styles.sectionGrid2}>
              <div className={styles.sectionCard}>
                <h3 className={styles.sectionTitle} style={{ fontSize: "0.95rem" }}>
                  ✅ چک‌لیست ویرایش اختصاصی موضوع
                </h3>
                <div style={{ display: "grid", gap: "0.45rem" }}>
                  {session.editing.checklistFa.map((item, idx) => {
                    const key = `topic-${idx}`;
                    const checked = progress.checkedEditingItems.includes(key);
                    return (
                      <label
                        key={key}
                        className={`${styles.checkRow} ${checked ? styles.checkRowChecked : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleChecklistItem(key, "checkedEditingItems")}
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className={styles.sectionCard}>
                <h3 className={styles.sectionTitle} style={{ fontSize: "0.95rem" }}>
                  🧭 ۵ سؤال طلایی بازبینی انتقادی
                </h3>
                <div style={{ display: "grid", gap: "0.45rem" }}>
                  {CORE_CRITICAL_REVIEW_QUESTIONS_FA.map((q, idx) => {
                    const key = `core-${idx}`;
                    const checked = progress.checkedEditingItems.includes(key);
                    return (
                      <label
                        key={key}
                        className={`${styles.checkRow} ${checked ? styles.checkRowChecked : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleChecklistItem(key, "checkedEditingItems")}
                        />
                        <span>{q}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Auto-filled 7-Step ChatGPT Evaluator Prompt */}
            <div className={styles.sectionCard}>
              <div className={styles.promptToolbar} style={{ marginTop: 0 }}>
                <div>
                  <h3 className={styles.sectionTitle} style={{ fontSize: "0.98rem", marginBottom: "0.2rem" }}>
                    🤖 پرامپت اختصاصی ۷ مرحله‌ای ارزیابی ChatGPT (پرشده با سطح، موضوع و متن شما)
                  </h3>
                  <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                    این پرامپت را کپی کنید و به ChatGPT بدهید تا گزارش دقیق خطاها، گرامر، واژگان و نمره ۱۰۰ امتیازی دریافت کنید.
                  </p>
                </div>
                <button type="button" onClick={handleCopyPrompt} className={styles.primaryBtn}>
                  <span>{copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت کامل"}</span>
                </button>
              </div>
              <pre className={styles.promptBox}>{chatGptPrompt}</pre>
            </div>
          </div>
        )}

        {/* ==================== STEP 6: Final Writing & Reflection ==================== */}
        {activeStep.id === "final-writing" && (
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <div className={styles.calloutAmber}>
              <strong>بازنویسی نهایی:</strong> {session.finalWriting.instructionFa}
            </div>

            {/* Mode controls: Blind Rewrite vs Start from Revised + Side-by-Side Comparison + Model Answer */}
            <div className={styles.promptToolbar} style={{ marginBlock: 0 }}>
              <div className={styles.controlGroup}>
                <button
                  type="button"
                  onClick={() => setBlindRewriteMode((v) => !v)}
                  className={blindRewriteMode ? styles.primaryBtn : styles.secondaryBtn}
                >
                  {blindRewriteMode
                    ? "🙈 حالت بازنویسی از حفظ فعال است (پیش‌نویس مخفی)"
                    : "🙈 فعال‌سازی بازنویسی بدون دیدن پیش‌نویس"}
                </button>

                {!blindRewriteMode && (progress.revisedDraft.trim() || progress.firstDraft.trim()) && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      updateWritingSessionProgress(
                        session.id,
                        (curr) => ({
                          ...curr,
                          finalDraft: curr.revisedDraft.trim() || curr.firstDraft,
                        }),
                        session.level
                      )
                    }
                  >
                    کپی متن ویرایش‌شده به کادر نهایی
                  </button>
                )}
              </div>

              <div className={styles.controlGroup}>
                {!blindRewriteMode && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => setShowCompareView((v) => !v)}
                  >
                    {showCompareView ? "بستن مقایسه نسخه‌ها" : "⚖️ مقایسه پیش‌نویس اول و نسخه نهایی"}
                  </button>
                )}
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setShowModelAnswer((v) => !v)}
                >
                  {showModelAnswer ? "مخفی کردن نمونه متن استاندارد" : "🌟 مشاهده نمونه متن استاندارد (Model Answer)"}
                </button>
              </div>
            </div>

            {renderWordMeter(finalDraftDiag)}

            <textarea
              aria-label="کادر بازنویسی نهایی متن انگلیسی"
              value={progress.finalDraft}
              onChange={(e) =>
                updateWritingSessionProgress(
                  session.id,
                  (curr) => ({ ...curr, finalDraft: e.target.value }),
                  session.level
                )
              }
              placeholder={
                blindRewriteMode
                  ? "Blind Rewrite Mode: Write your final polished text from memory without looking at earlier drafts..."
                  : "Write or polish your final version here..."
              }
              className={styles.editorTextarea}
            />

            {/* Side-by-Side Comparison */}
            {showCompareView && !blindRewriteMode && (
              <div className={styles.diffGrid}>
                <div className={styles.diffPane}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 800, color: "#64748b" }}>
                    <span>پیش‌نویس اول (مرحله ۳)</span>
                    <span>{firstDraftDiag.wordCount} کلمه • {firstDraftDiag.detectedErrors.length} هشدار</span>
                  </div>
                  <div className={styles.diffText}>
                    {progress.firstDraft.trim() || "(پیش‌نویس اول ثبت نشده است)"}
                  </div>
                </div>
                <div className={styles.diffPane} style={{ borderColor: "#d97706", background: "#fffbeb" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", fontWeight: 800, color: "#92400e" }}>
                    <span>نسخه نهایی (مرحله ۶)</span>
                    <span>{finalDraftDiag.wordCount} کلمه • {finalDraftDiag.detectedErrors.length} هشدار</span>
                  </div>
                  <div className={styles.diffText}>
                    {progress.finalDraft.trim() || "(نسخه نهایی هنوز نوشته نشده است)"}
                  </div>
                </div>
              </div>
            )}

            {/* Collapsible Model Answer for comparison & Friday analysis */}
            {showModelAnswer && (
              <div className={styles.modelAnswerBox}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.55rem" }}>
                  <strong style={{ color: "#78350f", fontSize: "0.95rem" }}>
                    🌟 نمونه متن استاندارد سطح {session.level} (برای مقایسه و تحلیل روز جمعه)
                  </strong>
                  <span className={styles.topicWordBadge}>
                    {session.finalWriting.modelAnswerEn.trim().split(/\s+/).length} کلمه
                  </span>
                </div>
                <div
                  style={{
                    direction: "ltr",
                    textAlign: "left",
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    fontSize: "0.95rem",
                    lineHeight: 1.85,
                    whiteSpace: "pre-wrap",
                    background: "#ffffff",
                    padding: "1rem 1.15rem",
                    borderRadius: "12px",
                    border: "1px solid #fde68a",
                    color: "#0f172a",
                    marginBottom: "0.75rem",
                  }}
                >
                  {session.finalWriting.modelAnswerEn}
                </div>
                <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#92400e", marginBottom: "0.3rem" }}>
                  نکات تحلیلی این نمونه متن:
                </div>
                <ul className={styles.levelCharList}>
                  {session.finalWriting.modelStructuralNotesFa.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3 Structured Reflection Questions */}
            <div className={styles.sectionCard}>
              <h3 className={styles.sectionTitle} style={{ fontSize: "1rem" }}>
                📓 ثبت ۳ نکته بازتاب یادگیری (ذخیره خودکار در دفترچه مرور اشتباهات)
              </h3>
              <p className={styles.sectionSubtitle}>
                این سه مورد در «دفترچه مرور اشتباهات» صفحه اصلی هم تجمیع می‌شوند تا در تمرین ۵ دقیقه‌ای روزانه مرورشان کنید.
              </p>
              <div style={{ display: "grid", gap: "0.85rem" }}>
                <div>
                  <label htmlFor="ref-mistake" style={{ display: "block", fontSize: "0.84rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                    ۱. مهم‌ترین خطای تکرارشونده من چه بود؟
                  </label>
                  <textarea
                    id="ref-mistake"
                    value={progress.reflections.recurringMistake}
                    onChange={(e) => handleReflectionChange("recurringMistake", e.target.value)}
                    placeholder="مثلاً: فراموش کردن s سوم‌شخص مفرد، تکرار بیش از حد I am یا استفاده از مخفف در مقاله رسمی..."
                    className={styles.rtlTextarea}
                  />
                </div>
                <div>
                  <label htmlFor="ref-vocab" style={{ display: "block", fontSize: "0.84rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                    ۲. چه ساختار یا واژه جدیدی یاد گرفتم؟
                  </label>
                  <textarea
                    id="ref-vocab"
                    value={progress.reflections.newStructureOrVocab}
                    onChange={(e) => handleReflectionChange("newStructureOrVocab", e.target.value)}
                    placeholder="مثلاً: عبارت value for money، ساختار Although... یا کالوکیشن ethical governance..."
                    className={styles.rtlTextarea}
                  />
                </div>
                <div>
                  <label htmlFor="ref-next" style={{ display: "block", fontSize: "0.84rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                    ۳. دفعه بعد چه چیزی را بهتر انجام خواهم داد؟
                  </label>
                  <textarea
                    id="ref-next"
                    value={progress.reflections.nextTimeImprovement}
                    onChange={(e) => handleReflectionChange("nextTimeImprovement", e.target.value)}
                    placeholder="مثلاً: قبل از نوشتن، مثال هر پاراگراف را دقیق‌تر در Outline مشخص می‌کنم..."
                    className={styles.rtlTextarea}
                  />
                </div>
              </div>
            </div>

            {/* 6-Criterion 100-Point Rubric Logger */}
            <div className={styles.sectionCard}>
              <div className={styles.promptToolbar} style={{ marginTop: 0 }}>
                <div>
                  <h3 className={styles.sectionTitle} style={{ fontSize: "1rem", marginBottom: "0.2rem" }}>
                    📊 ثبت نمره ارزیابی ۱۰۰ امتیازی (۶ معیار Writing)
                  </h3>
                  <p className={styles.sectionSubtitle} style={{ marginBottom: 0 }}>
                    نمره دریافت‌شده از ChatGPT یا خودارزیابی خود را وارد کنید تا پیشرفت و آمادگی ارتقای سطح شما محاسبه شود.
                  </p>
                </div>
                <div
                  style={{
                    background: "#0f172a",
                    color: "#fbbf24",
                    borderRadius: "14px",
                    padding: "0.55rem 1rem",
                    fontWeight: 900,
                    fontSize: "1.05rem",
                  }}
                >
                  مجموع: {totalRubricScore} / 100
                </div>
              </div>

              <div style={{ display: "grid", gap: "0.55rem", marginBottom: "0.85rem" }}>
                {WRITING_RUBRIC_CRITERIA.map((c) => (
                  <div key={c.key} className={styles.rubricSliderRow}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "0.84rem" }}>
                        {c.titleEn}{" "}
                        <span style={{ color: "#64748b", fontWeight: 600 }}>({c.titleFa})</span>
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{c.descriptionFa}</div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={c.maxScore}
                      value={rubricScores[c.key]}
                      onChange={(e) =>
                        setRubricScores((prev) => ({
                          ...prev,
                          [c.key]: Number(e.target.value),
                        }))
                      }
                      aria-label={`امتیاز ${c.titleFa}`}
                    />
                    <span style={{ fontWeight: 850, fontSize: "0.86rem", color: "#92400e", minWidth: "56px", textAlign: "center" }}>
                      {rubricScores[c.key]} / {c.maxScore}
                    </span>
                  </div>
                ))}
              </div>

              <div className={styles.calloutAmber} style={{ marginBottom: "0.85rem" }}>
                <strong>تفسیر امتیاز:</strong> {liveScoreTier.labelFa} — {liveScoreTier.descriptionFa}
              </div>

              <div className={styles.promptToolbar} style={{ marginBlock: 0 }}>
                <input
                  type="text"
                  value={evalNoteFa}
                  onChange={(e) => setEvalNoteFa(e.target.value)}
                  placeholder="یادداشت کوتاه ارزیابی (اختیاری، مثلاً: بازنویسی پنجشنبه یا ارزیابی اول)..."
                  className={styles.rtlTextarea}
                  style={{ minHeight: "42px", flex: "1 1 240px", padding: "0.5rem 0.8rem" }}
                />
                <button type="button" onClick={handleSaveEvaluation} className={styles.primaryBtn}>
                  {evalSavedToast ? "✓ نمره ذخیره شد!" : "💾 ثبت نمره در تاریخچه"}
                </button>
              </div>

              {progress.evaluations.length > 0 && (
                <div style={{ marginTop: "1rem" }}>
                  <div style={{ fontSize: "0.83rem", fontWeight: 800, marginBottom: "0.45rem" }}>
                    تاریخچه نمرات این موضوع:
                  </div>
                  <div style={{ display: "grid", gap: "0.4rem" }}>
                    {progress.evaluations.slice(0, 5).map((ev) => (
                      <div key={ev.evaluatedAt} className={styles.tierRow}>
                        <span>
                          <strong>{ev.total} / 100</strong>{" "}
                          <span style={{ color: "#64748b" }}>
                            (Task {ev.taskAchievement} • Org {ev.organization} • Coh {ev.coherenceCohesion} • Gram {ev.grammar} • Voc {ev.vocabulary} • Style {ev.styleRegister})
                          </span>
                          {ev.noteFa ? ` — ${ev.noteFa}` : ""}
                        </span>
                        <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                          {new Date(ev.evaluatedAt).toLocaleDateString("fa-IR")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step Footer Navigation */}
        <div className={styles.studioFooterNav} style={{ marginTop: "1.4rem" }}>
          <button
            type="button"
            disabled={activeStepIndex === 0}
            onClick={() => {
              setActiveStepIndex((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={styles.secondaryBtn}
            style={{ opacity: activeStepIndex === 0 ? 0.45 : 1 }}
          >
            <span>→</span>
            <span>مرحله قبلی</span>
          </button>

          {activeStepIndex < WRITING_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleMarkStepCompleteAndNext}
              className={styles.primaryBtn}
            >
              <span>تکمیل مرحله {activeStep.order} و رفتن به مرحله {activeStep.order + 1}</span>
              <span>←</span>
            </button>
          ) : (
            <div className={styles.controlGroup}>
              <button
                type="button"
                onClick={() =>
                  toggleWritingSessionStep(session.id, "final-writing", true, session.level)
                }
                className={styles.primaryBtn}
              >
                <span>✓ ثبت اتمام جلسه</span>
              </button>
              {nextSession && (
                <Link href={`/skills/writing/${nextSession.id}`} className={styles.resumeButton}>
                  <span>موضوع بعدی: {nextSession.titleEn}</span>
                  <span>←</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
