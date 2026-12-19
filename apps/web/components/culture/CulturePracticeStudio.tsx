"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useCultureProgress } from "./CultureSession";
import {
  CULTURE_DAILY_STEPS,
  CULTURE_NOTEBOOK_FIELDS,
  CULTURE_PROGRAM_INTRO,
  CULTURE_RUBRIC_CRITERIA,
  REVIEW_INTERVALS,
  buildCultureEvaluatorPrompt,
  getAdjacentCultureLessons,
  getCulturalThemeMeta,
  getCultureLevelMeta,
  type CultureLesson,
  type CultureNotebookFields,
  type CultureRubricKey,
  type CultureStepId,
} from "@/data/culture";
import {
  getLessonProgress,
} from "@/lib/culture/progress";
import { playEnglishSpeech, stopEnglishSpeech } from "@/lib/speech";
import { useAudioRecorder } from "@/lib/use-audio-recorder";
import styles from "@/app/(public)/skills/culture/culture.module.css";

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CulturePracticeStudio({ lesson }: { lesson: CultureLesson }) {
  const {
    store,
    updateLessonProgress,
    toggleLessonStep,
    toggleLessonReviewDay,
    recordLessonEvaluation,
  } = useCultureProgress();
  const [activeStep, setActiveStep] = useState<CultureStepId>("observe");

  // Step 1 audio & subtitle controls
  const [speechRate, setSpeechRate] = useState<number>(0.92);
  const [showTranslations, setShowTranslations] = useState<boolean>(true);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);
  const dialogueAbortRef = useRef(false);

  // Study stopwatch timer (optional)
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Step 5 roleplay state
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [revealedTurns, setRevealedTurns] = useState<Record<string, boolean>>({});

  // Step 6 recorder & optional live SpeechRecognition
  const recorder = useAudioRecorder({ timeLimitSeconds: 600 });
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Step 7 evaluation rubric state
  const [rubricScores, setRubricScores] = useState<Record<CultureRubricKey, number>>({
    fluency: 3,
    naturalness: 3,
    pragmatics: 3,
    listening: 3,
    interaction: 3,
    culturalAwareness: 3,
    repairStrategies: 3,
  });
  const [evalNoteFa, setEvalNoteFa] = useState("");
  const [evalSavedMsg, setEvalSavedMsg] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    return () => {
      dialogueAbortRef.current = true;
      stopEnglishSpeech();
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const levelMeta = useMemo(() => getCultureLevelMeta(lesson.level), [lesson.level]);
  const adjacent = useMemo(() => getAdjacentCultureLessons(lesson.id), [lesson.id]);
  const progress = useMemo(
    () => getLessonProgress(store, lesson.id),
    [store, lesson.id]
  );

  const activeStepMeta = useMemo(
    () => CULTURE_DAILY_STEPS.find((s) => s.id === activeStep) ?? CULTURE_DAILY_STEPS[0],
    [activeStep]
  );

  const activeStepIndex = CULTURE_DAILY_STEPS.findIndex((s) => s.id === activeStep);
  const completedCount = progress.completedSteps.length;
  const percentDone = Math.round((completedCount / CULTURE_DAILY_STEPS.length) * 100);

  const activeRole = lesson.roleplay.roles[selectedRoleIdx] ?? lesson.roleplay.roles[0];

  const handlePlaySingleLine = useCallback(
    (text: string, lineIdx?: number) => {
      dialogueAbortRef.current = true;
      stopEnglishSpeech();
      if (lineIdx !== undefined) setPlayingLineIdx(lineIdx);
      playEnglishSpeech(text, {
        accent: "en-US",
        rate: speechRate,
        onEnd: () => setPlayingLineIdx(null),
      });
    },
    [speechRate]
  );

  const handlePlayFullDialogue = useCallback(() => {
    dialogueAbortRef.current = false;
    stopEnglishSpeech();
    const lines = lesson.situation.dialogue;
    const playAt = (idx: number) => {
      if (dialogueAbortRef.current || idx >= lines.length) {
        setPlayingLineIdx(null);
        return;
      }
      setPlayingLineIdx(idx);
      playEnglishSpeech(lines[idx].textEn, {
        accent: "en-US",
        rate: speechRate,
        onEnd: () => {
          if (!dialogueAbortRef.current) {
            window.setTimeout(() => playAt(idx + 1), 350);
          }
        },
      });
    };
    playAt(0);
  }, [lesson.situation.dialogue, speechRate]);

  const handleStopAudio = useCallback(() => {
    dialogueAbortRef.current = true;
    stopEnglishSpeech();
    setPlayingLineIdx(null);
  }, []);

  const handleStartRecording = useCallback(async () => {
    await recorder.startRecording();
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = "en-US";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let added = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          if (event.results[i].isFinal) {
            added += `${event.results[i][0].transcript.trim()} `;
          }
        }
        if (added.trim()) {
          updateLessonProgress(lesson.id, lesson.level, (prev) => ({
            ...prev,
            independentTranscript: `${prev.independentTranscript} ${added.trim()}`.trim(),
          }));
        }
      };
      rec.onerror = () => setIsTranscribing(false);
      rec.onend = () => setIsTranscribing(false);
      recognitionRef.current = rec;
      rec.start();
      setIsTranscribing(true);
    } catch {
      setIsTranscribing(false);
    }
  }, [lesson.id, lesson.level, recorder, updateLessonProgress]);

  const handleStopRecording = useCallback(() => {
    recorder.stopRecording();
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsTranscribing(false);
  }, [recorder]);

  const handleNotebookChange = (key: keyof CultureNotebookFields, value: string) => {
    updateLessonProgress(lesson.id, lesson.level, (prev) => ({
      ...prev,
      notebook: {
        ...prev.notebook,
        [key]: value,
      },
    }));
  };

  const handlePrefillNotebook = () => {
    updateLessonProgress(lesson.id, lesson.level, (prev) => ({
      ...prev,
      notebook: { ...lesson.notebookTemplate },
    }));
  };

  const handleSaveEvaluation = () => {
    recordLessonEvaluation(lesson.id, lesson.level, rubricScores, evalNoteFa);
    setEvalNoteFa("");
    setEvalSavedMsg(true);
    window.setTimeout(() => setEvalSavedMsg(false), 2500);
  };

  const rubricTotal = useMemo(
    () =>
      CULTURE_RUBRIC_CRITERIA.reduce(
        (sum, c) => sum + (rubricScores[c.key] ?? 0),
        0
      ),
    [rubricScores]
  );

  const evaluatorPrompt = useMemo(
    () =>
      buildCultureEvaluatorPrompt({
        level: lesson.level,
        lessonTitleEn: lesson.titleEn,
        lessonTitleFa: lesson.titleFa,
        situationFa: lesson.situation.summaryFa,
        transcriptOrNotes: progress.independentTranscript || progress.extractedNotes,
      }),
    [lesson, progress.independentTranscript, progress.extractedNotes]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(evaluatorPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // ignore
    }
  };

  const markAndNext = () => {
    if (!progress.completedSteps.includes(activeStep)) {
      toggleLessonStep(lesson.id, lesson.level, activeStep);
    }
    if (activeStepIndex < CULTURE_DAILY_STEPS.length - 1) {
      setActiveStep(CULTURE_DAILY_STEPS[activeStepIndex + 1].id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div
      className={styles.container}
      style={{ "--level-accent": levelMeta.accentColor } as React.CSSProperties}
    >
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
        <Link href="/skills/culture" className={styles.backLink} style={{ margin: 0 }}>
          <span>→</span>
          <span>بازگشت به برنامه جامع فرهنگ آمریکایی</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <span className={styles.levelDurationBadge}>
            ⏱️ زمان تمرین: {formatTimer(elapsedSec)} / 75:00
          </span>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => setTimerRunning((v) => !v)}
          >
            {timerRunning ? "⏸ توقف تایمر" : "▶ شروع تایمر ۷۵ دقیقه‌ای"}
          </button>
        </div>
      </div>

      {/* Lesson Header */}
      <header className={styles.studioHeader}>
        <div className={styles.levelHeaderTop}>
          <div>
            <span className={styles.levelPartBadge}>
              سطح {lesson.level} • درس {lesson.lessonNumber} (شماره {lesson.globalNumber} از ۸۴)
              {lesson.subGroupFa ? ` • ${lesson.subGroupFa}` : ""}
            </span>
            <h1 className={styles.heroTitle} style={{ fontSize: "clamp(1.3rem, 2.5vw, 1.85rem)", marginBottom: "0.3rem" }}>
              {lesson.titleFa}
            </h1>
            <div className={styles.lessonTitleEn} style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
              {lesson.titleEn}
            </div>
            <div className={styles.themeTagRow}>
              {lesson.culturalThemes.map((tId) => {
                const meta = getCulturalThemeMeta(tId);
                return meta ? (
                  <span key={tId} className={styles.themeTag}>
                    {meta.icon} {meta.titleFa}
                  </span>
                ) : null;
              })}
            </div>
          </div>

          <div style={{ minInlineSize: "210px" }}>
            <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "#065f46", marginBottom: "0.35rem" }}>
              پیشرفت درس: {completedCount} از ۷ مرحله ({percentDone}%)
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${percentDone}%` }} />
            </div>
            {progress.evaluations[0] && (
              <div style={{ marginTop: "0.5rem", fontSize: "0.8rem", fontWeight: 750, color: "#047857" }}>
                آخرین امتیاز ثبت‌شده: {progress.evaluations[0].total} از ۳۵
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 7-Step Stepper */}
      <nav aria-label="مراحل ۷ گانه چرخه ۷۵ دقیقه‌ای" className={styles.studioStepper}>
        {CULTURE_DAILY_STEPS.map((step) => {
          const isActive = step.id === activeStep;
          const isDone = progress.completedSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStep(step.id)}
              className={`${styles.stepBtn} ${isActive ? styles.stepBtnActive : ""} ${
                isDone ? styles.stepBtnCompleted : ""
              }`}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  color: isDone ? "#059669" : "#64748b",
                }}
              >
                <span>
                  {step.icon} گام {step.order}
                </span>
                <span>{isDone ? "✓" : `${step.durationMinutes}د`}</span>
              </div>
              <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0f172a", lineHeight: 1.35 }}>
                {step.titleFa}
              </span>
              <span style={{ fontSize: "0.69rem", color: "#047857", fontWeight: 700 }}>
                {step.pillarLabelFa}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Active Step Panel */}
      <section className={styles.studioPanel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "1rem",
            paddingBottom: "0.9rem",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <div>
            <span className={styles.levelPartBadge}>
              {activeStepMeta.icon} مرحله {activeStepMeta.order} از ۷ • رکن درس: {activeStepMeta.pillarLabelFa} • زمان پیشنهادی: {activeStepMeta.durationMinutes} دقیقه
            </span>
            <h2 className={styles.levelTitleHeading} style={{ marginTop: "0.3rem" }}>
              {activeStepMeta.titleFa} ({activeStepMeta.titleEn})
            </h2>
            <p className={styles.sectionCaption}>{activeStepMeta.descriptionFa}</p>
          </div>
          <button
            type="button"
            onClick={() => toggleLessonStep(lesson.id, lesson.level, activeStep)}
            className={
              progress.completedSteps.includes(activeStep)
                ? styles.primaryBtn
                : styles.secondaryBtn
            }
          >
            {progress.completedSteps.includes(activeStep)
              ? "✓ این مرحله تکمیل شد"
              : "ثبت تکمیل این مرحله"}
          </button>
        </div>

        {/* STEP 1: Observe Real Situation */}
        {activeStep === "observe" && (
          <div>
            <div className={styles.threeColGrid} style={{ marginBottom: "1rem" }}>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>📍 مکان و موقعیت</div>
                <div style={{ fontSize: "0.88rem" }}>{lesson.situation.settingFa}</div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>🤝 رابطهٔ افراد</div>
                <div style={{ fontSize: "0.88rem" }}>{lesson.situation.relationshipFa}</div>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>🎯 هدف مکالمه</div>
                <div style={{ fontSize: "0.88rem" }}>{lesson.situation.goalFa}</div>
              </div>
            </div>

            <div className={styles.pragmaticsCallout} style={{ marginBottom: "1rem", maxInlineSize: "100%" }}>
              <strong>خلاصهٔ صحنه:</strong> {lesson.situation.summaryFa}
            </div>

            {/* Audio Controls */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                flexWrap: "wrap",
                marginBottom: "1rem",
              }}
            >
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handlePlayFullDialogue}
              >
                🔊 پخش کامل مکالمه (American English)
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handleStopAudio}
              >
                ⏹ توقف صدا
              </button>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", fontWeight: 700 }}>
                سرعت پخش:
                <select
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className={styles.filterSelect}
                  style={{ padding: "0.35rem 0.6rem" }}
                >
                  <option value={0.75}>0.75x (آهسته)</option>
                  <option value={0.92}>0.92x (آموزشی طبیعی)</option>
                  <option value={1}>1.0x (عادی)</option>
                  <option value={1.12}>1.12x (سریع بومی)</option>
                </select>
              </label>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setShowTranslations((v) => !v)}
              >
                {showTranslations ? "🙈 مخفی کردن ترجمه فارسی" : "👁 نمایش ترجمه فارسی"}
              </button>
            </div>

            {/* Dialogue Script */}
            <div>
              {lesson.situation.dialogue.map((line, idx) => (
                <div
                  key={idx}
                  className={`${styles.dialogueLineCard} ${
                    playingLineIdx === idx ? styles.dialogueLineActive : ""
                  }`}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                      flexWrap: "wrap",
                      marginBottom: "0.35rem",
                    }}
                  >
                    <strong style={{ fontSize: "0.85rem", color: "#065f46" }}>
                      {line.speaker} ({line.roleFa})
                    </strong>
                    <button
                      type="button"
                      className={styles.audioChipBtn}
                      onClick={() => handlePlaySingleLine(line.textEn, idx)}
                    >
                      🔊 شنیدن این خط
                    </button>
                  </div>
                  <div
                    className={styles.ltrText}
                    style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a", marginBottom: "0.35rem" }}
                  >
                    {line.textEn}
                  </div>
                  {showTranslations && (
                    <div style={{ fontSize: "0.86rem", color: "#475569", marginBottom: line.toneNoteFa ? "0.3rem" : 0 }}>
                      {line.translationFa}
                    </div>
                  )}
                  {line.toneNoteFa && (
                    <div style={{ fontSize: "0.78rem", color: "#047857", fontWeight: 700 }}>
                      💡 نکتهٔ لحن: {line.toneNoteFa}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.diversityBanner}>
              <strong>❓ پرسش مشاهده (قبل از رفتن به مرحله بعد):</strong>{" "}
              {lesson.situation.observationQuestionFa}
            </div>
          </div>
        )}

        {/* STEP 2: Extract Natural English */}
        {activeStep === "extract" && (
          <div>
            <div className={styles.twoColGrid} style={{ marginBottom: "1.2rem" }}>
              {lesson.functionalPhrases.map((item, idx) => (
                <div key={idx} className={styles.whiteCard}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "0.5rem",
                      marginBottom: "0.45rem",
                    }}
                  >
                    <span className={styles.themeTag}>{item.toneFa}</span>
                    <button
                      type="button"
                      className={styles.audioChipBtn}
                      onClick={() => handlePlaySingleLine(`${item.phraseEn}. ${item.exampleEn}`)}
                    >
                      🔊 تلفظ آمریکایی
                    </button>
                  </div>
                  <div
                    className={styles.ltrText}
                    style={{ fontSize: "1.05rem", fontWeight: 850, color: "#0f172a", marginBottom: "0.35rem" }}
                  >
                    {item.phraseEn}
                  </div>
                  <div style={{ fontSize: "0.87rem", color: "#334155", marginBottom: "0.45rem" }}>
                    <strong>معنی:</strong> {item.meaningFa}
                  </div>
                  <div style={{ fontSize: "0.83rem", color: "#065f46", background: "#ecfdf5", padding: "0.5rem 0.7rem", borderRadius: "10px", marginBottom: "0.5rem" }}>
                    <strong>معنی ضمنی / کاربرد:</strong> {item.impliedMeaningFa}
                  </div>
                  <div
                    className={styles.ltrText}
                    style={{ fontSize: "0.85rem", color: "#475569", background: "#f8fafc", padding: "0.45rem 0.65rem", borderRadius: "8px" }}
                  >
                    {item.exampleEn}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label htmlFor="extracted-notes" className={styles.fieldLabel}>
                📝 یادداشت استخراج زبان طبیعی شما (ذخیرهٔ خودکار)
              </label>
              <span className={styles.fieldHint}>
                عبارت‌هایی را که می‌خواهید در موقعیت واقعی خودتان استفاده کنید به همراه جملهٔ شخصی‌سازی‌شده بنویسید:
              </span>
              <textarea
                id="extracted-notes"
                rows={4}
                className={styles.textArea}
                value={progress.extractedNotes}
                onChange={(e) =>
                  updateLessonProgress(lesson.id, lesson.level, (prev) => ({
                    ...prev,
                    extractedNotes: e.target.value,
                  }))
                }
                placeholder="مثلاً: عبارت‌هایی که در محیط کار یا دانشگاه خودم به کارم می‌آید..."
              />
            </div>
          </div>
        )}

        {/* STEP 3: Cultural & Pragmatic Analysis + Mini-Quiz */}
        {activeStep === "analyze" && (
          <div>
            <div className={styles.twoColGrid} style={{ marginBottom: "1.1rem" }}>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>🧭 هنجار و الگوی رایج آمریکایی</div>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.8 }}>
                  {lesson.culturalContext.coreNormFa}
                </p>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>🎯 انتظارات طرف مقابل</div>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.8 }}>
                  {lesson.culturalContext.expectationsFa}
                </p>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>👀 رفتار غیرکلامی و زبان بدن</div>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.8 }}>
                  {lesson.culturalContext.nonverbalFa}
                </p>
              </div>
              <div className={styles.infoCard}>
                <div className={styles.levelGoalLabel}>🌉 تفاوت احتمالی با فرهنگ فارسی</div>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.8 }}>
                  {lesson.culturalContext.persianContrastFa}
                </p>
              </div>
            </div>

            <div className={styles.diversityBanner} style={{ marginBottom: "1.25rem" }}>
              <strong>🌎 استثناها و تنوع منطقه‌ای/فردی:</strong>{" "}
              {lesson.culturalContext.exceptionsFa}
            </div>

            <h3 style={{ fontSize: "1rem", fontWeight: 850, marginBottom: "0.75rem" }}>
              🧪 مینی‌آزمون کاربردشناختی این درس (انتخاب طبیعی‌ترین واکنش)
            </h3>

            {lesson.culturalContext.quiz.map((q, qIdx) => {
              const selectedIdx = progress.quizAnswers[q.id];
              const answered = selectedIdx !== undefined;
              return (
                <div key={q.id} className={styles.quizCard}>
                  <div style={{ fontWeight: 800, fontSize: "0.9rem", marginBottom: "0.25rem" }}>
                    {qIdx + 1}. {q.promptFa}
                  </div>
                  <div className={styles.ltrText} style={{ fontSize: "0.88rem", color: "#475569", marginBottom: "0.45rem" }}>
                    {q.promptEn}
                  </div>
                  {q.options.map((opt, oIdx) => {
                    const isPicked = selectedIdx === oIdx;
                    let cls = styles.quizOptionBtn;
                    if (answered && opt.isBest) {
                      cls += ` ${styles.quizOptionCorrect}`;
                    } else if (answered && isPicked && !opt.isBest) {
                      cls += ` ${styles.quizOptionWrong}`;
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        className={cls}
                        onClick={() =>
                          updateLessonProgress(lesson.id, lesson.level, (prev) => ({
                            ...prev,
                            quizAnswers: { ...prev.quizAnswers, [q.id]: oIdx },
                          }))
                        }
                      >
                        {opt.textEn}
                      </button>
                    );
                  })}
                  {answered && q.options[selectedIdx] && (
                    <div
                      className={styles.quizFeedbackBox}
                      style={{
                        background: q.options[selectedIdx].isBest ? "#ecfdf5" : "#fef2f2",
                        color: q.options[selectedIdx].isBest ? "#065f46" : "#991b1b",
                      }}
                    >
                      <strong>
                        {q.options[selectedIdx].isBest ? "✓ انتخاب دقیق کاربردشناختی:" : "✕ نکتهٔ اصلاحی:"}
                      </strong>{" "}
                      {q.options[selectedIdx].feedbackFa}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 4: Pronunciation & Connected Speech */}
        {activeStep === "pronunciation" && (
          <div>
            <div className={styles.pragmaticsCallout} style={{ marginBottom: "1rem", maxInlineSize: "100%" }}>
              <strong>🎧 تمرکز تلفظ و آهنگ گفتار آمریکایی:</strong> {lesson.pronunciation.focusFa}
            </div>

            <h3 style={{ fontSize: "0.96rem", fontWeight: 800, marginBottom: "0.6rem" }}>
              پیوند کلمات و کاهش‌های گفتاری (Connected Speech & Reductions)
            </h3>
            <div className={styles.tableWrap} style={{ marginBottom: "1.2rem" }}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>شکل نوشتاری</th>
                    <th>شنیدار طبیعی آمریکایی</th>
                    <th>نکتهٔ تلفظی</th>
                    <th>پخش</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.pronunciation.reductions.map((red, idx) => (
                    <tr key={idx}>
                      <td className={styles.ltrText} style={{ fontWeight: 750 }}>
                        {red.writtenEn}
                      </td>
                      <td className={styles.ltrText} style={{ color: "#047857", fontWeight: 800 }}>
                        {red.spokenLikeEn}
                      </td>
                      <td>{red.tipFa}</td>
                      <td>
                        <button
                          type="button"
                          className={styles.audioChipBtn}
                          onClick={() => handlePlaySingleLine(red.writtenEn)}
                        >
                          🔊 بشنو
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 style={{ fontSize: "0.96rem", fontWeight: 800, marginBottom: "0.6rem" }}>
              تمرین Shadowing (بشنوید، مکث کنید و با همان آهنگ تکرار کنید)
            </h3>
            {lesson.pronunciation.drillSentences.map((sent, idx) => (
              <div
                key={idx}
                className={styles.dialogueLineCard}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}
              >
                <span className={styles.ltrText} style={{ fontSize: "0.98rem", fontWeight: 700 }}>
                  {sent}
                </span>
                <div style={{ display: "flex", gap: "0.4rem" }}>
                  <button
                    type="button"
                    className={styles.audioChipBtn}
                    onClick={() =>
                      playEnglishSpeech(sent, { accent: "en-US", rate: 0.78 })
                    }
                  >
                    🐢 آهسته
                  </button>
                  <button
                    type="button"
                    className={styles.audioChipBtn}
                    onClick={() =>
                      playEnglishSpeech(sent, { accent: "en-US", rate: 0.98 })
                    }
                  >
                    🔊 طبیعی
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* STEP 5: Multi-Role Roleplay */}
        {activeStep === "roleplay" && (
          <div>
            <p style={{ fontSize: "0.9rem", color: "#334155", marginBottom: "0.9rem" }}>
              {lesson.roleplay.instructionFa}
            </p>

            <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", marginBottom: "1rem" }}>
              {lesson.roleplay.roles.map((role, idx) => {
                const isSelected = idx === selectedRoleIdx;
                const isPracticed = progress.practicedRoleIds.includes(role.id);
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleIdx(idx)}
                    className={isSelected ? styles.primaryBtn : styles.secondaryBtn}
                  >
                    <span>🎭 نقش: {role.labelFa}</span>
                    {isPracticed && <span>✓</span>}
                  </button>
                );
              })}
            </div>

            {activeRole && (
              <div className={styles.whiteCard}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.75rem",
                    flexWrap: "wrap",
                    marginBottom: "0.85rem",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "0.96rem", color: "#0f172a" }}>
                      سناریو با نقش: {activeRole.labelFa}
                    </strong>
                    <div style={{ fontSize: "0.8rem", color: "#047857", fontWeight: 700 }}>
                      لحن مناسب: {activeRole.toneFa}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={
                      progress.practicedRoleIds.includes(activeRole.id)
                        ? styles.primaryBtn
                        : styles.secondaryBtn
                    }
                    onClick={() =>
                      updateLessonProgress(lesson.id, lesson.level, (prev) => {
                        const exists = prev.practicedRoleIds.includes(activeRole.id);
                        return {
                          ...prev,
                          practicedRoleIds: exists
                            ? prev.practicedRoleIds.filter((r) => r !== activeRole.id)
                            : [...prev.practicedRoleIds, activeRole.id],
                        };
                      })
                    }
                  >
                    {progress.practicedRoleIds.includes(activeRole.id)
                      ? "✓ این نقش تمرین شد"
                      : "ثبت انجام این نقش"}
                  </button>
                </div>

                <div className={styles.infoCard} style={{ marginBottom: "0.9rem" }}>
                  {activeRole.scenarioPromptFa}
                </div>

                {activeRole.turns.map((turn, tIdx) => {
                  const revealKey = `${activeRole.id}-${tIdx}`;
                  const isRevealed = Boolean(revealedTurns[revealKey]);
                  return (
                    <div key={revealKey} className={styles.dialogueLineCard}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginBottom: "0.35rem",
                        }}
                      >
                        <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#065f46" }}>
                          نوبت {tIdx + 1} — طرف مقابل می‌گوید:
                        </span>
                        <button
                          type="button"
                          className={styles.audioChipBtn}
                          onClick={() => handlePlaySingleLine(turn.partnerEn)}
                        >
                          🔊 پخش جمله طرف مقابل
                        </button>
                      </div>
                      <div className={styles.ltrText} style={{ fontSize: "0.98rem", fontWeight: 750, marginBottom: "0.45rem" }}>
                        {turn.partnerEn}
                      </div>
                      <div style={{ fontSize: "0.82rem", color: "#475569", marginBottom: "0.5rem" }}>
                        💡 راهنمای پاسخ شما: {turn.hintFa}
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={() =>
                            setRevealedTurns((prev) => ({
                              ...prev,
                              [revealKey]: !prev[revealKey],
                            }))
                          }
                        >
                          {isRevealed ? "مخفی کردن پاسخ نمونه" : "نمایش پاسخ پیشنهادی"}
                        </button>
                        {isRevealed && (
                          <button
                            type="button"
                            className={styles.audioChipBtn}
                            onClick={() => handlePlaySingleLine(turn.sampleReplyEn)}
                          >
                            🔊 شنیدن پاسخ نمونه
                          </button>
                        )}
                      </div>
                      {isRevealed && (
                        <div
                          className={styles.ltrText}
                          style={{
                            marginTop: "0.5rem",
                            padding: "0.55rem 0.75rem",
                            background: "#ecfdf5",
                            borderRadius: "10px",
                            color: "#065f46",
                            fontWeight: 700,
                            fontSize: "0.92rem",
                          }}
                        >
                          {turn.sampleReplyEn}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 6: Independent Performance + Audio Recorder */}
        {activeStep === "independent" && (
          <div>
            <div className={styles.pragmaticsCallout} style={{ marginBottom: "1rem", maxInlineSize: "100%" }}>
              <strong>🎙️ تکلیف تولید مستقل (بدون نگاه به متن — حدود {lesson.independentTask.targetMinutes} دقیقه):</strong>{" "}
              {lesson.independentTask.taskFa}
            </div>

            <div className={styles.infoCard} style={{ marginBottom: "1rem" }}>
              <div className={styles.levelGoalLabel}>چک‌لیست پیش از ضبط صدا:</div>
              <ul style={{ margin: 0, paddingInlineStart: "1.2rem", fontSize: "0.86rem", lineHeight: 1.85 }}>
                {lesson.independentTask.checklistFa.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Recorder Widget */}
            <div className={styles.whiteCard} style={{ marginBottom: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                  marginBottom: "0.75rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                  {!recorder.isRecording ? (
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={handleStartRecording}
                    >
                      🎙️ شروع ضبط مکالمه مستقل
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      style={{ background: "#dc2626" }}
                      onClick={handleStopRecording}
                    >
                      ⏹ پایان ضبط ({formatTimer(recorder.recordingDuration)})
                    </button>
                  )}
                  {recorder.audioUrl && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={recorder.resetRecording}
                    >
                      🗑 ضبط مجدد
                    </button>
                  )}
                </div>

                {isTranscribing && (
                  <span className={styles.scoreBadge}>📝 رونویسی خودکار مرورگر فعال است...</span>
                )}
              </div>

              {recorder.isRecording && (
                <div className={styles.waveformRow} aria-hidden="true">
                  {recorder.waveformData.map((val, idx) => (
                    <span
                      key={idx}
                      className={styles.waveBar}
                      style={{ height: `${Math.max(15, Math.min(100, Math.round(val * 100)))}%` }}
                    />
                  ))}
                </div>
              )}

              {recorder.error && (
                <div style={{ color: "#b91c1c", fontSize: "0.84rem", marginTop: "0.5rem" }}>
                  ⚠️ {recorder.error}
                </div>
              )}

              {recorder.audioUrl && (
                <div style={{ marginTop: "0.75rem" }}>
                  <audio controls src={recorder.audioUrl} style={{ width: "100%" }} />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="independent-transcript" className={styles.fieldLabel}>
                📄 متن مکالمه یا خلاصهٔ اجرای مستقل شما (برای تحلیل و ارزیابی ChatGPT)
              </label>
              <textarea
                id="independent-transcript"
                rows={4}
                className={styles.textArea}
                value={progress.independentTranscript}
                onChange={(e) =>
                  updateLessonProgress(lesson.id, lesson.level, (prev) => ({
                    ...prev,
                    independentTranscript: e.target.value,
                  }))
                }
                placeholder="در صورت پشتیبانی مرورگر، هنگام ضبط به صورت خودکار اینجا ثبت می‌شود یا می‌توانید خودتان بنویسید..."
              />
            </div>

            <div className={styles.diversityBanner} style={{ marginTop: "0.9rem" }}>
              💡 {CULTURE_PROGRAM_INTRO.accentGoalNoteFa}
            </div>
          </div>
        )}

        {/* STEP 7: 9-Field Culture Notebook, 7-Criterion Rubric, ChatGPT Prompt & SRS */}
        {activeStep === "notebook" && (
          <div>
            {/* 9-Field American Culture Notebook */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
                flexWrap: "wrap",
                marginBottom: "0.85rem",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.02rem", fontWeight: 850, margin: 0 }}>
                  📓 دفتر مخصوص فرهنگ آمریکایی (الگوی ۹ بخشی این درس)
                </h3>
                <p className={styles.sectionCaption}>
                  تمام یادداشت‌ها به صورت خودکار ذخیره می‌شوند و از صفحه هاب قابل خروجی گرفتن به Markdown هستند.
                </p>
              </div>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handlePrefillNotebook}
              >
                ✨ پر کردن نمونهٔ پیشنهادی این درس
              </button>
            </div>

            <div className={styles.notebookGrid} style={{ marginBottom: "1.5rem" }}>
              {CULTURE_NOTEBOOK_FIELDS.map((field) => (
                <div key={field.key}>
                  <label htmlFor={`nb-${field.key}`} className={styles.fieldLabel}>
                    {field.labelFa}
                  </label>
                  <span className={styles.fieldHint}>{field.guideFa}</span>
                  <textarea
                    id={`nb-${field.key}`}
                    rows={2}
                    className={styles.textArea}
                    placeholder={field.placeholderFa}
                    value={progress.notebook[field.key]}
                    onChange={(e) => handleNotebookChange(field.key, e.target.value)}
                  />
                </div>
              ))}
            </div>

            {/* 7-Criterion 0-5 Evaluation Rubric */}
            <div className={styles.whiteCard} style={{ marginBottom: "1.3rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  marginBottom: "0.85rem",
                }}
              >
                <h3 style={{ fontSize: "1rem", fontWeight: 850, margin: 0 }}>
                  📊 خودارزیابی ۷ معیار پیشرفت (هر معیار از ۰ تا ۵)
                </h3>
                <span className={styles.scoreBadge} style={{ fontSize: "0.85rem" }}>
                  مجموع فعلی: {rubricTotal} از ۳۵
                </span>
              </div>

              {CULTURE_RUBRIC_CRITERIA.map((criterion) => (
                <div key={criterion.key} className={styles.rubricRow}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.88rem" }}>
                      {criterion.titleEn}{" "}
                      <span style={{ color: "#475569", fontWeight: 600 }}>
                        ({criterion.titleFa})
                      </span>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#475569" }}>
                      {criterion.questionFa}
                    </div>
                  </div>
                  <div className={styles.scorePills}>
                    {[0, 1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() =>
                          setRubricScores((prev) => ({
                            ...prev,
                            [criterion.key]: num,
                          }))
                        }
                        className={`${styles.scorePillBtn} ${
                          rubricScores[criterion.key] === num
                            ? styles.scorePillActive
                            : ""
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                <input
                  type="text"
                  className={styles.textInput}
                  style={{ flex: "1 1 240px" }}
                  value={evalNoteFa}
                  onChange={(e) => setEvalNoteFa(e.target.value)}
                  placeholder="یادداشت کوتاه درباره اشتباه یا نکته اصلاحی این اجرا (اختیاری)..."
                />
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={handleSaveEvaluation}
                >
                  {evalSavedMsg ? "✓ امتیاز ثبت شد!" : "ثبت امتیاز این اجرا"}
                </button>
              </div>
            </div>

            {/* Spaced Repetition 1-2-4-8-15-30 Tracker */}
            <div className={styles.whiteCard} style={{ marginBottom: "1.3rem" }}>
              <h3 style={{ fontSize: "0.98rem", fontWeight: 850, marginBottom: "0.35rem" }}>
                🔁 برنامهٔ مرور فاصله‌دار این موقعیت (روز ۱، ۲، ۴، ۸، ۱۵ و ۳۰)
              </h3>
              <p className={styles.sectionCaption} style={{ marginBottom: "0.75rem" }}>
                هر زمان یکی از مراحل مرور را انجام دادید، روی کارت آن کلیک کنید تا تیک بخورد:
              </p>
              <div className={styles.srsGrid}>
                {REVIEW_INTERVALS.map((interval) => {
                  const isDone = progress.completedReviewDays.includes(interval.day);
                  return (
                    <button
                      key={interval.day}
                      type="button"
                      onClick={() =>
                        toggleLessonReviewDay(lesson.id, lesson.level, interval.day)
                      }
                      className={`${styles.srsChip} ${isDone ? styles.srsChipDone : ""}`}
                    >
                      <div style={{ fontWeight: 850, fontSize: "0.82rem", color: isDone ? "#065f46" : "#0f172a" }}>
                        {isDone ? "✓ " : "○ "}
                        {interval.labelFa}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#475569", marginTop: "0.2rem" }}>
                        {interval.activityFa}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ChatGPT Pragmatic Evaluation Prompt */}
            <div className={styles.whiteCard}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.6rem",
                  marginBottom: "0.65rem",
                }}
              >
                <strong style={{ fontSize: "0.94rem" }}>
                  🤖 پرامپت ارزیابی کاربردشناختی (برای ChatGPT / هوش مصنوعی)
                </strong>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={handleCopyPrompt}
                >
                  {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت ارزیابی"}
                </button>
              </div>
              <pre className={styles.promptBox}>{evaluatorPrompt}</pre>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className={styles.studioFooterNav}>
          <button
            type="button"
            className={styles.secondaryBtn}
            disabled={activeStepIndex <= 0}
            onClick={() => {
              if (activeStepIndex > 0) {
                setActiveStep(CULTURE_DAILY_STEPS[activeStepIndex - 1].id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            → مرحله قبلی
          </button>

          {activeStepIndex < CULTURE_DAILY_STEPS.length - 1 ? (
            <button type="button" className={styles.primaryBtn} onClick={markAndNext}>
              تکمیل و رفتن به مرحله بعد ←
            </button>
          ) : (
            <Link href="/skills/culture" className={styles.primaryBtn}>
              ✓ اتمام درس و بازگشت به هاب
            </Link>
          )}
        </div>
      </section>

      {/* Prev / Next Lesson Links */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem",
          flexWrap: "wrap",
        }}
      >
        {adjacent.prev ? (
          <Link href={`/skills/culture/${adjacent.prev.id}`} className={styles.secondaryBtn}>
            → درس قبلی ({adjacent.prev.level}: {adjacent.prev.titleFa})
          </Link>
        ) : (
          <span />
        )}
        {adjacent.next && (
          <Link href={`/skills/culture/${adjacent.next.id}`} className={styles.secondaryBtn}>
            درس بعدی ({adjacent.next.level}: {adjacent.next.titleFa}) ←
          </Link>
        )}
      </div>
    </div>
  );
}
