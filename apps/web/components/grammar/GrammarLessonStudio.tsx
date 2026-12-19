"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  GRAMMAR_GOLDEN_RULE_FA,
  GRAMMAR_SHEET_FIELDS,
  GRAMMAR_STUDY_STEPS,
  TOTAL_GRAMMAR_LESSONS,
  getAdjacentGrammarLessons,
  getGrammarLevelMeta,
  type GrammarLesson,
  type GrammarStepId,
} from "@/data/grammar";
import {
  GRAMMAR_PROGRESS_EVENT,
  buildGrammarSheetMarkdown,
  createEmptyGrammarStore,
  enrollLessonInSrsNow,
  getGrammarLessonProgress,
  loadGrammarProgress,
  setGrammarLessonCompleted,
  toggleGrammarStep,
  updateGrammarLessonProgress,
  type GrammarProgressStore,
} from "@/lib/grammar/progress";
import { playEnglishSpeech, stopEnglishSpeech } from "@/lib/speech";
import styles from "@/app/(public)/skills/grammar/grammar.module.css";

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface GrammarLessonStudioProps {
  lesson: GrammarLesson;
}

export function GrammarLessonStudio({ lesson }: GrammarLessonStudioProps) {
  const [store, setStore] = useState<GrammarProgressStore>(createEmptyGrammarStore);
  const [activeStep, setActiveStep] = useState<GrammarStepId>("pretest");
  const [timerSec, setTimerSec] = useState<number>(GRAMMAR_STUDY_STEPS[0].durationMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Interactive reveals
  const [revealedPractice, setRevealedPractice] = useState<Record<number, boolean>>({});
  const [revealedErrors, setRevealedErrors] = useState<Record<number, boolean>>({});
  const [closedBookMode, setClosedBookMode] = useState(true);
  const [showSheetPanel, setShowSheetPanel] = useState(true);
  const [srsNotice, setSrsNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setStore(loadGrammarProgress());
    });
    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<GrammarProgressStore>;
      setStore(custom.detail ?? loadGrammarProgress());
    };
    window.addEventListener(GRAMMAR_PROGRESS_EVENT, onUpdate);
    return () => {
      active = false;
      window.removeEventListener(GRAMMAR_PROGRESS_EVENT, onUpdate);
      stopEnglishSpeech();
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const levelMeta = useMemo(() => getGrammarLevelMeta(lesson.level), [lesson.level]);
  const { prev: prevLesson, next: nextLesson } = useMemo(
    () => getAdjacentGrammarLessons(lesson.id),
    [lesson.id]
  );

  const prog = useMemo(
    () => getGrammarLessonProgress(store, lesson.id),
    [store, lesson.id]
  );

  const activeStepMeta = useMemo(
    () => GRAMMAR_STUDY_STEPS.find((s) => s.id === activeStep) ?? GRAMMAR_STUDY_STEPS[0],
    [activeStep]
  );

  const handleSelectStep = (stepId: GrammarStepId) => {
    setActiveStep(stepId);
    const meta = GRAMMAR_STUDY_STEPS.find((s) => s.id === stepId);
    if (meta) {
      setTimerRunning(false);
      setTimerSec(meta.durationMinutes * 60);
    }
  };

  const handleSelectPreTest = (optIdx: number) => {
    const isCorrect = optIdx === lesson.preTest.correctIndex;
    updateGrammarLessonProgress(lesson.id, (cur) => ({
      ...cur,
      preTestSelected: optIdx,
      diagnosticScorePercent: cur.diagnosticScorePercent ?? (isCorrect ? 100 : 50),
    }));
  };

  const handlePracticeAnswer = (idx: number, val: string) => {
    updateGrammarLessonProgress(lesson.id, (cur) => ({
      ...cur,
      controlledAnswers: { ...cur.controlledAnswers, [idx]: val },
    }));
  };

  const handleErrorFixAnswer = (idx: number, val: string) => {
    updateGrammarLessonProgress(lesson.id, (cur) => ({
      ...cur,
      errorFixAnswers: { ...cur.errorFixAnswers, [idx]: val },
    }));
  };

  const handlePersonalSentenceChange = (idx: number, val: string) => {
    updateGrammarLessonProgress(lesson.id, (cur) => {
      const nextSentences = [...cur.grammarSheet.personalSentences];
      while (nextSentences.length < 5) nextSentences.push("");
      nextSentences[idx] = val;
      return {
        ...cur,
        grammarSheet: {
          ...cur.grammarSheet,
          personalSentences: nextSentences,
        },
      };
    });
  };

  const handleSheetFieldChange = (
    key: Exclude<(typeof GRAMMAR_SHEET_FIELDS)[number]["key"], "personalSentences">,
    val: string
  ) => {
    updateGrammarLessonProgress(lesson.id, (cur) => ({
      ...cur,
      grammarSheet: {
        ...cur.grammarSheet,
        [key]: val,
      },
    }));
  };

  const handleDownloadSheet = () => {
    const md = buildGrammarSheetMarkdown(lesson, prog);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammar-sheet-${lesson.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEnrollSrsToday = () => {
    enrollLessonInSrsNow(lesson.id);
    setSrsNotice("این درس در صف مرور فعال امروز (چرخهٔ روزهای ۱، ۳، ۷، ۱۴ و ۳۰) ثبت شد.");
    setTimeout(() => setSrsNotice(null), 3500);
  };

  const isCurrentStepDone = prog.completedSteps.includes(activeStep);
  const currentStepIndex = GRAMMAR_STUDY_STEPS.findIndex((s) => s.id === activeStep);
  const filledSentencesCount = prog.grammarSheet.personalSentences.filter((s) =>
    s.trim()
  ).length;

  return (
    <div className={styles.container}>
      <div className={styles.studioTopBar}>
        <Link href="/skills/grammar" className={styles.backLink} style={{ marginBottom: 0 }}>
          <span>←</span>
          <span>بازگشت به برنامهٔ جامع گرامر (۱۱۵ درس)</span>
        </Link>

        <div className={styles.timerPill}>
          <span>⏱️ {formatClock(timerSec)}</span>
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
              setTimerSec(activeStepMeta.durationMinutes * 60);
            }}
          >
            ریست
          </button>
        </div>
      </div>

      {/* ==================== STUDIO HEADER ==================== */}
      <section
        className={styles.studioHeader}
        style={
          {
            "--level-accent": levelMeta.accentHex,
            "--level-bg": levelMeta.badgeBgHex,
          } as React.CSSProperties
        }
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: "1 1 360px" }}>
            <span className={styles.levelBadgePill}>
              سطح {lesson.level} ({levelMeta.titleFa}) • درس {lesson.lessonNumber} از{" "}
              {levelMeta.lessonCount} • درس {lesson.globalNumber} از {TOTAL_GRAMMAR_LESSONS}
            </span>
            {lesson.multiSessionRecommended && (
              <span className={styles.multiSessionTag}>
                ⏳ پیشنهاد مطالعه در ۲ جلسه ({lesson.recommendedMinutes} دقیقه)
              </span>
            )}
            <h1 className={styles.heroTitle} style={{ marginTop: "0.35rem" }}>
              {lesson.lessonNumber}. {lesson.titleFa}
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: "0.92rem",
                fontWeight: 700,
                color: "#475569",
                direction: "ltr",
                textAlign: "right",
              }}
            >
              {lesson.titleEn}
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className={prog.completed ? styles.secondaryBtn : styles.primaryBtn}
              onClick={() => setGrammarLessonCompleted(lesson.id, !prog.completed)}
            >
              {prog.completed ? "✅ درس تکمیل شده (لغو)" : "☑️ ثبت تکمیل این درس"}
            </button>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={handleEnrollSrsToday}
            >
              🔁 افزودن به مرور SRS امروز
            </button>
          </div>
        </div>

        {srsNotice && <div className={styles.toastNote}>{srsNotice}</div>}

        <div style={{ marginTop: "1rem" }}>
          <div className={styles.heroProgressLabel}>
            <span>پیشرفت چرخهٔ ۷ مرحله‌ای این درس</span>
            <span>{prog.completedSteps.length} / 7 مرحله</span>
          </div>
          <div className={styles.progressTrack} style={{ marginTop: "0.35rem" }}>
            <div
              className={styles.progressFill}
              style={{
                width: `${Math.round((prog.completedSteps.length / 7) * 100)}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* ==================== 7-STEP INTERACTIVE STEPPER ==================== */}
      <nav className={styles.studioStepper} aria-label="مراحل ۷ گانه مطالعه درس">
        {GRAMMAR_STUDY_STEPS.map((step) => {
          const isActive = step.id === activeStep;
          const isDone = prog.completedSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              className={`${styles.stepBtn} ${isActive ? styles.stepBtnActive : ""} ${
                isDone ? styles.stepBtnDone : ""
              }`}
              onClick={() => handleSelectStep(step.id)}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  fontSize: "0.72rem",
                  fontWeight: 800,
                }}
              >
                <span>
                  {step.icon} {step.order}
                </span>
                <span>{isDone ? "✓" : step.durationFa}</span>
              </div>
              <span style={{ fontSize: "0.8rem", fontWeight: 800 }}>{step.titleFa}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== ACTIVE STEP WORKSPACE ==================== */}
      <section className={styles.stepPanel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginBottom: "1rem",
            paddingBottom: "0.85rem",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <div>
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#047857" }}>
              مرحله {activeStepMeta.order} از ۷ • زمان پیشنهادی: {activeStepMeta.durationFa}
            </span>
            <h2 className={styles.sectionTitle} style={{ marginTop: "0.2rem" }}>
              <span>{activeStepMeta.icon}</span>
              <span>
                {activeStepMeta.titleFa} ({activeStepMeta.titleEn})
              </span>
            </h2>
            <p className={styles.sectionSub}>{activeStepMeta.activityFa}</p>
          </div>

          <button
            type="button"
            className={isCurrentStepDone ? styles.secondaryBtn : styles.primaryBtn}
            onClick={() => toggleGrammarStep(lesson.id, activeStep)}
          >
            {isCurrentStepDone ? "✅ این مرحله انجام شد" : "تأیید اتمام این مرحله ✓"}
          </button>
        </div>

        {/* STEP 1: PRE-TEST */}
        {activeStep === "pretest" && (
          <div>
            <p style={{ fontSize: "0.88rem", color: "#334155", marginTop: 0, lineHeight: 1.75 }}>
              پیش از خواندن توضیح قاعده، به این سؤال سنجش اولیه پاسخ دهید تا متوجه شوید در این مبحث کجا ایستاده‌اید (الگوی Test-Teach-Test):
            </p>
            <div className={styles.ltrCodeBox} style={{ marginBottom: "1rem" }}>
              {lesson.preTest.promptEn}
            </div>
            <div style={{ display: "grid", gap: "0.55rem" }}>
              {lesson.preTest.options.map((opt, idx) => {
                const selected = prog.preTestSelected;
                const answered = selected !== null;
                const isCorrectOpt = idx === lesson.preTest.correctIndex;
                const isSelected = idx === selected;
                let extraClass = "";
                if (answered && isCorrectOpt) extraClass = styles.optionBtnCorrect;
                else if (answered && isSelected && !isCorrectOpt) extraClass = styles.optionBtnWrong;

                return (
                  <button
                    key={idx}
                    type="button"
                    className={`${styles.optionBtn} ${extraClass}`}
                    onClick={() => handleSelectPreTest(idx)}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                );
              })}
            </div>

            {prog.preTestSelected !== null && (
              <div
                className={`${styles.toastNote} ${
                  prog.preTestSelected === lesson.preTest.correctIndex ? "" : styles.toastError
                }`}
                style={{ marginTop: "1rem" }}
              >
                <strong>
                  {prog.preTestSelected === lesson.preTest.correctIndex
                    ? "✅ پاسخ شما درست بود!"
                    : "❌ پاسخ درست گزینهٔ " +
                      String.fromCharCode(65 + lesson.preTest.correctIndex) +
                      " است."}
                </strong>{" "}
                {lesson.preTest.explanationFa}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: RULE & SUBTOPICS */}
        {activeStep === "rule" && (
          <div>
            <div style={{ marginBottom: "1rem" }}>
              <strong style={{ fontSize: "0.88rem", color: "#065f46" }}>
                📐 فرمول و الگوی ساختاری:
              </strong>
              <div className={styles.ltrCodeBox}>{lesson.formulaEn}</div>
            </div>

            <div className={styles.infoCalloutGrid}>
              <div className={styles.miniNoteBox}>
                <strong>🎯 کاربرد، معنی و محدودیت‌ها:</strong>
                <p style={{ margin: "0.4rem 0 0 0" }}>{lesson.usageAndLimitsFa}</p>
              </div>
              <div className={styles.miniNoteBox}>
                <strong>⚖️ تفاوت با قواعد مشابه و استثناها:</strong>
                <p style={{ margin: "0.4rem 0 0 0" }}>{lesson.contrastAndExceptionsFa}</p>
              </div>
            </div>

            <div className={styles.miniNoteBox}>
              <strong>📋 ریزسرفصل‌های این درس که باید کامل مسلط شوید:</strong>
              <ul className={styles.subtopicList} style={{ marginTop: "0.5rem" }}>
                {lesson.subtopics.map((sub, i) => (
                  <li key={i}>{sub}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* STEP 3: EXAMPLES & COMMON MISTAKE */}
        {activeStep === "examples" && (
          <div>
            <div className={styles.exampleCard}>
              <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#047857", marginBottom: "0.3rem" }}>
                ✅ جملهٔ مثبت / کاربرد اصلی (Affirmative)
              </div>
              <div className={styles.exampleEnglishRow}>
                <span>{lesson.examples.affirmative}</span>
                <button
                  type="button"
                  className={styles.speakBtn}
                  onClick={() => playEnglishSpeech(lesson.examples.affirmative)}
                >
                  🔊 شنیدن
                </button>
              </div>
            </div>

            <div className={styles.exampleCard}>
              <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#4f46e5", marginBottom: "0.3rem" }}>
                ➖ حالت منفی / تقابل (Negative / Contrast)
              </div>
              <div className={styles.exampleEnglishRow}>
                <span>{lesson.examples.negative}</span>
                <button
                  type="button"
                  className={styles.speakBtn}
                  onClick={() => playEnglishSpeech(lesson.examples.negative)}
                >
                  🔊 شنیدن
                </button>
              </div>
            </div>

            <div className={styles.exampleCard}>
              <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#0d9488", marginBottom: "0.3rem" }}>
                ❓ حالت سؤالی / نکتهٔ کاربردی (Question / Usage)
              </div>
              <div className={styles.exampleEnglishRow}>
                <span>{lesson.examples.question}</span>
                <button
                  type="button"
                  className={styles.speakBtn}
                  onClick={() => playEnglishSpeech(lesson.examples.question)}
                >
                  🔊 شنیدن
                </button>
              </div>
              <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.82rem", color: "#475569" }}>
                💡 {lesson.examples.noteFa}
              </p>
            </div>

            <div className={styles.errorCompareBox} style={{ borderColor: "#fecaca", background: "#fffafa" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#991b1b", marginBottom: "0.35rem" }}>
                ⚠️ مقایسه با خطای رایج زبان‌آموزان:
              </div>
              <div className={styles.wrongLine}>✗ {lesson.commonMistake.wrong}</div>
              <div className={styles.correctLine}>✓ {lesson.commonMistake.correct}</div>
              <div className={styles.reasonLine}>
                <strong>علت خطا:</strong> {lesson.commonMistake.reasonFa}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: CONTROLLED PRACTICE */}
        {activeStep === "controlled" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {lesson.controlledPractice.map((ex, idx) => {
              const userVal = prog.controlledAnswers[idx] ?? "";
              const revealed = Boolean(revealedPractice[idx]);
              return (
                <div key={idx} className={styles.exampleCard} style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#047857", marginBottom: "0.25rem" }}>
                    تمرین {idx + 1}: {ex.instructionFa}
                  </div>
                  <div className={styles.ltrCodeBox} style={{ marginBottom: "0.7rem" }}>
                    {ex.promptEn}
                  </div>

                  {ex.options ? (
                    <div style={{ display: "grid", gap: "0.45rem", marginBottom: "0.6rem" }}>
                      {ex.options.map((opt, oIdx) => {
                        const isPicked = userVal === opt;
                        const isRight = opt === ex.answerEn;
                        let extra = "";
                        if (revealed && isRight) extra = styles.optionBtnCorrect;
                        else if (revealed && isPicked && !isRight) extra = styles.optionBtnWrong;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            className={`${styles.optionBtn} ${extra}`}
                            style={{
                              borderColor: !revealed && isPicked ? "#047857" : undefined,
                              background: !revealed && isPicked ? "#ecfdf5" : undefined,
                            }}
                            onClick={() => handlePracticeAnswer(idx, opt)}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <input
                      type="text"
                      className={`${styles.formInput} ${styles.formInputLtr}`}
                      placeholder="پاسخ خود را به انگلیسی اینجا بنویسید..."
                      value={userVal}
                      onChange={(e) => handlePracticeAnswer(idx, e.target.value)}
                    />
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.6rem", marginTop: "0.65rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.79rem", color: "#64748b" }}>
                      💡 راهنما: {ex.hintFa}
                    </span>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() =>
                        setRevealedPractice((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                    >
                      {revealed ? "مخفی کردن پاسخ" : "بررسی پاسخ نمونه"}
                    </button>
                  </div>

                  {revealed && (
                    <div className={styles.toastNote} style={{ marginTop: "0.6rem" }}>
                      <strong style={{ direction: "ltr", display: "inline-block" }}>
                        Model Answer: {ex.answerEn}
                      </strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 5: ERROR DIAGNOSIS & FIX */}
        {activeStep === "errorfix" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <p style={{ margin: 0, fontSize: "0.86rem", color: "#334155", lineHeight: 1.7 }}>
              هر جملهٔ غلط زیر را در کادر بنویسید و اصلاح کنید، سپس علت خطا را با صدای بلند یا در ذهن خود توضیح دهید و با پاسخ مقایسه کنید:
            </p>
            {lesson.errorCorrections.map((item, idx) => {
              const userFix = prog.errorFixAnswers[idx] ?? "";
              const shown = Boolean(revealedErrors[idx]);
              return (
                <div key={idx} className={styles.errorCompareBox}>
                  <div className={styles.wrongLine} style={{ marginBottom: "0.55rem" }}>
                    {idx + 1}. ✗ {item.wrong}
                  </div>
                  <input
                    type="text"
                    className={`${styles.formInput} ${styles.formInputLtr}`}
                    placeholder="نسخهٔ اصلاح‌شدهٔ خود را بنویسید..."
                    value={userFix}
                    onChange={(e) => handleErrorFixAnswer(idx, e.target.value)}
                  />
                  <div style={{ marginTop: "0.55rem" }}>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() =>
                        setRevealedErrors((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                    >
                      {shown ? "مخفی کردن اصلاح" : "نمایش اصلاح و علت خطا"}
                    </button>
                  </div>
                  {shown && (
                    <div style={{ marginTop: "0.6rem" }}>
                      <div className={styles.correctLine}>✓ {item.correct}</div>
                      <div className={styles.reasonLine}>
                        <strong>علت خطا:</strong> {item.reasonFa}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 6: PERSONAL PRODUCTION */}
        {activeStep === "production" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className={styles.goldenRuleCard}>
              <div className={styles.calloutHeading}>✍️ تکلیف تولید شخصی این درس:</div>
              <p className={styles.calloutBody}>{lesson.productionPromptFa}</p>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.86rem",
                  fontWeight: 800,
                  marginBottom: "0.45rem",
                  color: "#0f172a",
                }}
              >
                حداقل ۵ جملهٔ شخصی با ساختار «{lesson.titleFa}» ({filledSentencesCount}/5 ثبت شده — در برگهٔ گرامر شما ذخیره می‌شود):
              </label>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    className={`${styles.formInput} ${styles.formInputLtr}`}
                    placeholder={`Personal sentence #${idx + 1}...`}
                    value={prog.grammarSheet.personalSentences[idx] ?? ""}
                    onChange={(e) => handlePersonalSentenceChange(idx, e.target.value)}
                  />
                ))}
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.86rem",
                  fontWeight: 800,
                  marginBottom: "0.45rem",
                  color: "#0f172a",
                }}
              >
                پاراگراف کوتاه یا مکالمهٔ تمرینی شما (ذخیرهٔ خودکار):
              </label>
              <textarea
                className={`${styles.formTextarea} ${styles.formInputLtr}`}
                style={{ minHeight: "130px" }}
                placeholder="Write your short paragraph or mini-dialogue here using this lesson's grammar naturally..."
                value={prog.productionText}
                onChange={(e) =>
                  updateGrammarLessonProgress(lesson.id, (cur) => ({
                    ...cur,
                    productionText: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        )}

        {/* STEP 7: CLOSED-BOOK FINAL TEST */}
        {activeStep === "finaltest" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className={styles.miniNoteBox}>
              <strong>🏆 چالش آزمون پایانی بدون جزوه:</strong> {lesson.finalRecallPromptFa}
              <div style={{ marginTop: "0.4rem", color: "#92400e", fontWeight: 700 }}>
                {GRAMMAR_GOLDEN_RULE_FA}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.6rem",
              }}
            >
              <span style={{ fontSize: "0.84rem", fontWeight: 800, color: "#0f172a" }}>
                مرجع سریع قاعده (در حالت بدون جزوه تار می‌شود):
              </span>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => setClosedBookMode((v) => !v)}
              >
                {closedBookMode ? "👁️ نمایش موقت مرجع" : "🔒 فعال‌سازی حالت بدون جزوه"}
              </button>
            </div>

            <div className={closedBookMode ? styles.closedBookBlur : ""}>
              <div className={styles.ltrCodeBox}>{lesson.formulaEn}</div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.86rem",
                  fontWeight: 800,
                  marginBottom: "0.45rem",
                }}
              >
                توضیح قاعده به زبان خودتان + مثال‌های جدید بدون نگاه به جزوه:
              </label>
              <textarea
                className={styles.formTextarea}
                style={{ minHeight: "120px" }}
                placeholder="بدون نگاه به جزوه، کاربرد قاعده، تفاوت آن با ساختارهای مشابه و ۲ تا ۵ مثال تازه بنویسید..."
                value={prog.finalExplanationText}
                onChange={(e) =>
                  updateGrammarLessonProgress(lesson.id, (cur) => ({
                    ...cur,
                    finalExplanationText: e.target.value,
                  }))
                }
              />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.85rem",
                flexWrap: "wrap",
                padding: "0.9rem 1rem",
                background: "#f8fafc",
                borderRadius: "14px",
                border: "1px solid #e2e8f0",
              }}
            >
              <label style={{ fontSize: "0.84rem", fontWeight: 750 }}>
                برآورد درصد دقت شما در تمرین‌های این درس (آستانهٔ هدف: ۸۵٪):
              </label>
              <input
                type="number"
                min={0}
                max={100}
                className={styles.formInput}
                style={{ width: "95px" }}
                value={prog.diagnosticScorePercent ?? ""}
                placeholder="85"
                onChange={(e) => {
                  const raw = e.target.value;
                  const num = raw === "" ? null : Math.max(0, Math.min(100, Number(raw)));
                  updateGrammarLessonProgress(lesson.id, (cur) => ({
                    ...cur,
                    diagnosticScorePercent: num,
                  }));
                }}
              />
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  if (!prog.completedSteps.includes("finaltest")) {
                    toggleGrammarStep(lesson.id, "finaltest");
                  }
                  setGrammarLessonCompleted(lesson.id, true);
                }}
              >
                🎉 ثبت اتمام کامل درس و ورود به مرور SRS
              </button>
            </div>
          </div>
        )}

        {/* Step Footer Prev/Next */}
        <div className={styles.navFooter} style={{ marginTop: "1.35rem" }}>
          <button
            type="button"
            className={styles.ghostBtn}
            disabled={currentStepIndex <= 0}
            onClick={() => {
              if (currentStepIndex > 0) {
                handleSelectStep(GRAMMAR_STUDY_STEPS[currentStepIndex - 1].id);
              }
            }}
          >
            → مرحلهٔ قبل
          </button>

          <button
            type="button"
            className={styles.primaryBtn}
            disabled={currentStepIndex >= GRAMMAR_STUDY_STEPS.length - 1}
            onClick={() => {
              if (!isCurrentStepDone) {
                toggleGrammarStep(lesson.id, activeStep);
              }
              if (currentStepIndex < GRAMMAR_STUDY_STEPS.length - 1) {
                handleSelectStep(GRAMMAR_STUDY_STEPS[currentStepIndex + 1].id);
              }
            }}
          >
            ثبت و رفتن به مرحلهٔ بعد ←
          </button>
        </div>
      </section>

      {/* ==================== 8-FIELD PERSONAL GRAMMAR SHEET ==================== */}
      <section className={styles.checklistCard}>
        <div className={styles.methodHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              <span>📄</span>
              <span>برگهٔ گرامر شخصی این درس (۸ مؤلفهٔ استاندارد)</span>
            </h2>
            <p className={styles.sectionSub}>
              همهٔ یادداشت‌های شما به‌صورت خودکار در مرورگر ذخیره می‌شوند و هر زمان می‌توانید نسخهٔ Markdown آن را دانلود کنید.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button type="button" className={styles.secondaryBtn} onClick={handleDownloadSheet}>
              ⬇️ دانلود برگه (Markdown)
            </button>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => setShowSheetPanel((s) => !s)}
            >
              {showSheetPanel ? "جمع کردن ▲" : "باز کردن برگه ▼"}
            </button>
          </div>
        </div>

        {showSheetPanel && (
          <div className={styles.sheetGrid}>
            {GRAMMAR_SHEET_FIELDS.filter((f) => f.key !== "personalSentences").map((field) => {
              const fieldKey = field.key as Exclude<typeof field.key, "personalSentences">;
              return (
                <div key={field.key}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 800,
                      color: "#065f46",
                      marginBottom: "0.35rem",
                    }}
                  >
                    {field.labelFa}
                  </label>
                  <textarea
                    className={styles.formTextarea}
                    style={{ minHeight: "82px" }}
                    placeholder={field.placeholderFa}
                    value={prog.grammarSheet[fieldKey] ?? ""}
                    onChange={(e) => handleSheetFieldChange(fieldKey, e.target.value)}
                  />
                </div>
              );
            })}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  color: "#065f46",
                  marginBottom: "0.35rem",
                }}
              >
                حداقل پنج جملهٔ شخصی ({filledSentencesCount}/5 ثبت شده)
              </label>
              <div style={{ display: "grid", gap: "0.4rem" }}>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    className={`${styles.formInput} ${styles.formInputLtr}`}
                    style={{ padding: "0.48rem 0.7rem", fontSize: "0.82rem" }}
                    placeholder={`Sentence ${idx + 1}...`}
                    value={prog.grammarSheet.personalSentences[idx] ?? ""}
                    onChange={(e) => handlePersonalSentenceChange(idx, e.target.value)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ==================== PREV / NEXT LESSON NAVIGATION ==================== */}
      <nav className={styles.navFooter} aria-label="پیمایش بین درس‌ها">
        {prevLesson ? (
          <Link href={`/skills/grammar/${prevLesson.id}`} className={styles.secondaryBtn}>
            → درس قبلی ({prevLesson.level} #{prevLesson.lessonNumber}: {prevLesson.titleFa})
          </Link>
        ) : (
          <span />
        )}

        {nextLesson ? (
          <Link href={`/skills/grammar/${nextLesson.id}`} className={styles.primaryBtn}>
            درس بعدی ({nextLesson.level} #{nextLesson.lessonNumber}: {nextLesson.titleFa}) ←
          </Link>
        ) : (
          <Link href="/skills/grammar" className={styles.primaryBtn}>
            🎉 بازگشت به چکلیست پایانی ۱۱۵ درس ←
          </Link>
        )}
      </nav>
    </div>
  );
}
