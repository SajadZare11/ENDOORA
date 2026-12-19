"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ALL_READING_SESSIONS,
  READING_RUBRIC_CRITERIA,
  READING_STEPS,
  buildReadingAssessmentPrompt,
  countPassageWords,
  getReadingLevelMeta,
  getScoreBand,
  type ReadingRubricKey,
  type ReadingSession,
  type ReadingVocabItem,
} from "@/data/reading";
import {
  READING_PROGRESS_EVENT,
  createEmptyReadingStore,
  enrollSessionVocabInSrs,
  enrollSingleVocabInSrs,
  getReadingSessionProgress,
  loadReadingProgress,
  makeSrsCardId,
  recordReadingEvaluation,
  recordReadingWpm,
  toggleReadingStep,
  updateReadingSessionProgress,
  type ReadingProgressStore,
} from "@/lib/reading/progress";
import { playEnglishSpeech, stopEnglishSpeech } from "@/lib/speech";
import styles from "@/app/(public)/skills/reading/reading.module.css";

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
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

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedParagraph(
  text: string,
  vocabItems: ReadingVocabItem[],
  enabled: boolean
): React.ReactNode {
  if (!enabled || vocabItems.length === 0) return text;

  const patterns: string[] = [];
  for (const item of vocabItems) {
    if (item.matchVariants && item.matchVariants.length > 0) {
      patterns.push(...item.matchVariants);
    }
    patterns.push(item.phrase);
  }
  const uniqueSorted = Array.from(new Set(patterns.map((p) => p.trim()).filter(Boolean)))
    .sort((a, b) => b.length - a.length);

  if (uniqueSorted.length === 0) return text;
  const regex = new RegExp(`(${uniqueSorted.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <mark key={idx} className={styles.vocabMark}>
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

type PaperTheme = "sepia" | "white" | "dark";
type FontStyle = "serif" | "sans";
type FontSize = "sm" | "md" | "lg";

export function ReadingPracticeStudio({ session }: { session: ReadingSession }) {
  const levelMeta = useMemo(() => getReadingLevelMeta(session.level), [session.level]);
  const [store, setStore] = useState<ReadingProgressStore>(createEmptyReadingStore);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Per-step countdown timer
  const activeStep = READING_STEPS[activeStepIndex];
  const [secondsLeft, setSecondsLeft] = useState(activeStep.durationMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Reader ergonomic preferences
  const [paperTheme, setPaperTheme] = useState<PaperTheme>("sepia");
  const [fontStyle, setFontStyle] = useState<FontStyle>("serif");
  const [fontSize, setFontSize] = useState<FontSize>("md");
  const [showParagraphNumbers, setShowParagraphNumbers] = useState(true);
  const [highlightVocab, setHighlightVocab] = useState(false);
  const [useCustomPassage, setUseCustomPassage] = useState(false);
  const [showPassageInComp, setShowPassageInComp] = useState(true);
  const [showPassageInCrit, setShowPassageInCrit] = useState(false);
  const [peekPassageInRetell, setPeekPassageInRetell] = useState(false);

  // TTS audio playback
  const [ttsAccent, setTtsAccent] = useState<"en-US" | "en-GB">("en-US");
  const [ttsRate, setTtsRate] = useState<number>(0.95);
  const [isSpeakingPassage, setIsSpeakingPassage] = useState(false);

  // WPM Reading Stopwatch (Step 2)
  const [wpmRunning, setWpmRunning] = useState(false);
  const [wpmSeconds, setWpmSeconds] = useState(0);
  const [lastMeasuredWpm, setLastMeasuredWpm] = useState<number | null>(null);

  // Revealable sample answers (Step 3)
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({});
  const [revealExtraSample, setRevealExtraSample] = useState(false);

  // Step 4 SRS toast
  const [srsToast, setSrsToast] = useState<string | null>(null);

  // Step 6 Speech-to-Text for blind retelling
  const [sttSupported, setSttSupported] = useState(false);
  const [sttActive, setSttActive] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [flippedVocab, setFlippedVocab] = useState<Record<string, boolean>>({});

  // Step 6 ChatGPT Prompt & 7-Dimension Rubric
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [scores, setScores] = useState<Record<ReadingRubricKey, number>>({
    mainIdea: 12,
    details: 12,
    vocabulary: 11,
    inference: 11,
    structure: 11,
    critical: 11,
    fluency: 8,
  });
  const [evalSavedToast, setEvalSavedToast] = useState(false);

  // Load store & subscribe
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setStore(loadReadingProgress());
      setSttSupported(getSpeechRecognitionCtor() !== null);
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

  // Cleanup TTS and STT on unmount
  useEffect(() => {
    return () => {
      stopEnglishSpeech();
      recognitionRef.current?.stop();
    };
  }, []);

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(READING_STEPS.length - 1, nextIdx));
    setActiveStepIndex(clamped);
    setTimerRunning(false);
    setSecondsLeft(READING_STEPS[clamped].durationMinutes * 60);
    if (READING_STEPS[clamped].id === "vocabulary") {
      setHighlightVocab(true);
    }
    if (READING_STEPS[clamped].id === "retelling") {
      setPeekPassageInRetell(false);
    }
  };

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // WPM stopwatch
  useEffect(() => {
    if (!wpmRunning) return;
    const id = setInterval(() => {
      setWpmSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [wpmRunning]);

  const progress = useMemo(
    () => getReadingSessionProgress(store, session.id),
    [store, session.id]
  );

  const activeParagraphs = useMemo(() => {
    if (useCustomPassage && progress.customPassageText.trim().length > 0) {
      return progress.customPassageText
        .split(/\n\s*\n|\n/)
        .map((p) => p.trim())
        .filter(Boolean);
    }
    return session.passage.paragraphs;
  }, [useCustomPassage, progress.customPassageText, session.passage.paragraphs]);

  const activePassageTitle = useMemo(() => {
    if (useCustomPassage && progress.customPassageTitle.trim().length > 0) {
      return progress.customPassageTitle.trim();
    }
    return useCustomPassage ? "Custom Reading Passage" : session.passage.titleEn;
  }, [useCustomPassage, progress.customPassageTitle, session.passage.titleEn]);

  const activeWordCount = useMemo(
    () => countPassageWords(activeParagraphs),
    [activeParagraphs]
  );

  const predictionMatches = useMemo(() => {
    const lowerText = activeParagraphs.join(" ").toLowerCase();
    return progress.predictedWords
      .map((w) => w.trim())
      .filter(Boolean)
      .map((word) => {
        const cleaned = word.toLowerCase();
        const found = cleaned.length >= 2 && lowerText.includes(cleaned);
        return { word, found };
      });
  }, [activeParagraphs, progress.predictedWords]);

  const nextSession = useMemo(() => {
    const idx = ALL_READING_SESSIONS.findIndex((s) => s.id === session.id);
    return idx >= 0 && idx + 1 < ALL_READING_SESSIONS.length
      ? ALL_READING_SESSIONS[idx + 1]
      : null;
  }, [session.id]);

  const prevSession = useMemo(() => {
    const idx = ALL_READING_SESSIONS.findIndex((s) => s.id === session.id);
    return idx > 0 ? ALL_READING_SESSIONS[idx - 1] : null;
  }, [session.id]);

  const totalRubricScore =
    scores.mainIdea +
    scores.details +
    scores.vocabulary +
    scores.inference +
    scores.structure +
    scores.critical +
    scores.fluency;
  const liveScoreBand = useMemo(() => getScoreBand(totalRubricScore), [totalRubricScore]);

  const sessionPrompt = useMemo(
    () =>
      buildReadingAssessmentPrompt({
        level: session.level,
        topicTitleEn: `${session.titleEn} (${activePassageTitle})`,
        passageText: activeParagraphs.join("\n\n"),
        comprehensionPairs: session.comprehension.questions.map((q) => ({
          question: q.questionEn,
          answer: progress.comprehensionAnswers[q.id] ?? "",
        })),
        extraTaskAnswer: progress.extraTaskAnswer,
        criticalPairs: session.criticalReading.questions.map((q, idx) => ({
          question: q.questionEn,
          answer: progress.criticalAnswers[idx] ?? "",
        })),
        retellingText: progress.retellingText,
        wpm: progress.wpmHistory[0]?.wpm ?? lastMeasuredWpm,
      }),
    [session, activePassageTitle, activeParagraphs, progress, lastMeasuredWpm]
  );

  // Handlers
  const handleToggleTts = () => {
    if (isSpeakingPassage) {
      stopEnglishSpeech();
      setIsSpeakingPassage(false);
      return;
    }
    const textToSpeak = activeParagraphs.join(" ");
    if (!textToSpeak) return;
    setIsSpeakingPassage(true);
    playEnglishSpeech(textToSpeak, {
      accent: ttsAccent,
      rate: ttsRate,
      onEnd: () => setIsSpeakingPassage(false),
    });
  };

  const handleFinishWpm = () => {
    setWpmRunning(false);
    const elapsed = Math.max(wpmSeconds, 5);
    const calculated = Math.max(10, Math.round((activeWordCount / elapsed) * 60));
    setLastMeasuredWpm(calculated);
    recordReadingWpm(session.id, session.level, {
      wpm: calculated,
      elapsedSeconds: elapsed,
      wordCount: activeWordCount,
    });
  };

  const handleToggleStepComplete = (stepId = activeStep.id) => {
    toggleReadingStep(session.id, stepId, session.level);
    if (stepId === "vocabulary") {
      enrollSessionVocabInSrs(session);
    }
  };

  const handleEnrollAllVocab = () => {
    enrollSessionVocabInSrs(session);
    setSrsToast("هر ۵ عبارت کلیدی این جلسه به صف مرور فاصله‌دار (SRS) اضافه شدند.");
    setTimeout(() => setSrsToast(null), 2600);
  };

  const handleEnrollSingleVocab = (phrase: string, meaningFa: string) => {
    enrollSingleVocabInSrs(session, phrase, meaningFa);
    setSrsToast(`عبارت «${phrase}» به صف مرور فاصله‌دار اضافه شد.`);
    setTimeout(() => setSrsToast(null), 2200);
  };

  const handleToggleStt = () => {
    if (sttActive) {
      recognitionRef.current?.stop();
      setSttActive(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let added = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          added += event.results[i][0].transcript + " ";
        }
      }
      if (added.trim()) {
        updateReadingSessionProgress(
          session.id,
          (cur) => ({
            ...cur,
            retellingText: cur.retellingText
              ? `${cur.retellingText.trim()} ${added.trim()}`
              : added.trim(),
          }),
          session.level
        );
      }
    };
    rec.onerror = () => setSttActive(false);
    rec.onend = () => setSttActive(false);
    recognitionRef.current = rec;
    setSttActive(true);
    rec.start();
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(sessionPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSaveEvaluation = () => {
    recordReadingEvaluation(session.id, session.level, scores);
    toggleReadingStep(session.id, "retelling", session.level, true);
    setEvalSavedToast(true);
    setTimeout(() => setEvalSavedToast(false), 2600);
  };

  const renderPassageReader = (forceHighlight?: boolean) => {
    const effectiveHighlight =
      forceHighlight !== undefined ? forceHighlight : highlightVocab;
    const paperClass =
      paperTheme === "sepia"
        ? styles.paperSepia
        : paperTheme === "dark"
        ? styles.paperDark
        : styles.paperWhite;
    const fontClass = fontStyle === "serif" ? styles.fontSerif : styles.fontSans;
    const sizeClass =
      fontSize === "sm"
        ? styles.sizeSm
        : fontSize === "lg"
        ? styles.sizeLg
        : styles.sizeMd;

    return (
      <div className={styles.readerShell}>
        <div className={styles.readerToolbar}>
          <div className={styles.toolbarGroup}>
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#78350f" }}>
              🎨 کاغذ:
            </span>
            <button
              type="button"
              onClick={() => setPaperTheme("sepia")}
              className={`${styles.pillToggle} ${paperTheme === "sepia" ? styles.pillToggleActive : ""}`}
            >
              کرم
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme("white")}
              className={`${styles.pillToggle} ${paperTheme === "white" ? styles.pillToggleActive : ""}`}
            >
              سفید
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme("dark")}
              className={`${styles.pillToggle} ${paperTheme === "dark" ? styles.pillToggleActive : ""}`}
            >
              شب
            </button>
          </div>

          <div className={styles.toolbarGroup}>
            <button
              type="button"
              onClick={() => setFontStyle(fontStyle === "serif" ? "sans" : "serif")}
              className={styles.pillToggle}
            >
              {fontStyle === "serif" ? "فونت: Serif" : "فونت: Sans"}
            </button>
            <button
              type="button"
              onClick={() => setFontSize("sm")}
              className={`${styles.pillToggle} ${fontSize === "sm" ? styles.pillToggleActive : ""}`}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontSize("md")}
              className={`${styles.pillToggle} ${fontSize === "md" ? styles.pillToggleActive : ""}`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontSize("lg")}
              className={`${styles.pillToggle} ${fontSize === "lg" ? styles.pillToggleActive : ""}`}
            >
              A+
            </button>
            <button
              type="button"
              onClick={() => setShowParagraphNumbers((v) => !v)}
              className={`${styles.pillToggle} ${showParagraphNumbers ? styles.pillToggleActive : ""}`}
            >
              شماره پاراگراف
            </button>
            {forceHighlight === undefined && !useCustomPassage && (
              <button
                type="button"
                onClick={() => setHighlightVocab((v) => !v)}
                className={`${styles.pillToggle} ${highlightVocab ? styles.pillToggleActive : ""}`}
              >
                ✨ هایلایت ۵ عبارت
              </button>
            )}
          </div>

          <div className={styles.toolbarGroup}>
            <button
              type="button"
              onClick={handleToggleTts}
              className={`${styles.pillToggle} ${isSpeakingPassage ? styles.pillToggleActive : ""}`}
            >
              {isSpeakingPassage ? "⏹ توقف صدا" : "🔊 شنیدن متن (TTS)"}
            </button>
            <select
              aria-label="لهجه پخش صوتی"
              value={ttsAccent}
              onChange={(e) => setTtsAccent(e.target.value as "en-US" | "en-GB")}
              className={styles.pillToggle}
            >
              <option value="en-US">US</option>
              <option value="en-GB">UK</option>
            </select>
            <select
              aria-label="سرعت پخش صوتی"
              value={ttsRate}
              onChange={(e) => setTtsRate(Number(e.target.value))}
              className={styles.pillToggle}
            >
              <option value={0.82}>0.82x</option>
              <option value={0.95}>0.95x</option>
              <option value={1.08}>1.08x</option>
            </select>
          </div>
        </div>

        <article className={`${styles.readerPaper} ${paperClass} ${fontClass} ${sizeClass}`}>
          <h3 className={styles.passageTitle}>{activePassageTitle}</h3>
          <p className={styles.passageSubtitle}>
            {useCustomPassage
              ? `Custom Passage • ${activeWordCount} words`
              : `${session.passage.subtitleEn ?? session.textTypeEn} • ${activeWordCount} words`}
          </p>

          {activeParagraphs.map((para, idx) => (
            <div key={idx} className={styles.passageParagraph}>
              {showParagraphNumbers && (
                <span className={styles.paragraphIndex}>P{idx + 1}</span>
              )}
              <p style={{ margin: 0, flex: 1 }}>
                {renderHighlightedParagraph(
                  para,
                  session.vocabulary.items,
                  effectiveHighlight && !useCustomPassage
                )}
              </p>
            </div>
          ))}
        </article>
      </div>
    );
  };

  const isCurrentStepDone = progress.completedSteps.includes(activeStep.id);

  return (
    <div className={styles.container}>
      <Link href="/skills/reading" className={styles.backLink}>
        <span>←</span>
        <span>بازگشت به برنامه جامع Reading (سطوح A1 تا C2)</span>
      </Link>

      {/* Studio Header */}
      <header className={styles.studioHeader}>
        <div className={styles.studioHeaderTop}>
          <div>
            <span
              className={styles.levelPartBadge}
              style={{ "--level-accent": levelMeta.accentColor } as React.CSSProperties}
            >
              سطح {session.level} ({levelMeta.titleEn}) • موضوع {session.topicNumber} از ۵ •{" "}
              {session.textTypeEn} ({session.textTypeFa})
            </span>
            <h1 className={styles.studioTitleEn}>{session.titleEn}</h1>
            <p className={styles.sectionSubtitle}>
              {session.titleFa} • طول متن: {activeWordCount} کلمه (دامنه هدف: {session.targetWordRangeFa}) •{" "}
              {progress.completedSteps.length} از ۶ مرحله تکمیل‌شده
            </p>
          </div>

          <div className={styles.studioTimerCard}>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 750, color: "#78716c" }}>
                تایمر مرحله {activeStep.order}: {activeStep.titleFa}
              </div>
              <div className={styles.timerClock}>{formatClock(secondsLeft)}</div>
            </div>
            <div className={styles.toolbarGroup}>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={styles.primaryBtn}
                style={{ padding: "0.48rem 0.85rem", fontSize: "0.8rem" }}
              >
                {timerRunning ? "توقف" : "شروع"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(activeStep.durationMinutes * 60);
                }}
                className={styles.ghostBtn}
              >
                ریست
              </button>
            </div>
          </div>
        </div>

        {/* Built-in vs Custom Passage Mode Switch */}
        <div
          style={{
            marginBlockStart: "0.95rem",
            paddingBlockStart: "0.85rem",
            borderBlockStart: "1px solid rgba(180,83,9,0.16)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <div className={styles.toolbarGroup}>
            <button
              type="button"
              onClick={() => setUseCustomPassage(false)}
              className={`${styles.pillToggle} ${!useCustomPassage ? styles.pillToggleActive : ""}`}
            >
              📘 متن رسمی و استاندارد جلسه ({countPassageWords(session.passage.paragraphs)} کلمه)
            </button>
            <button
              type="button"
              onClick={() => setUseCustomPassage(true)}
              className={`${styles.pillToggle} ${useCustomPassage ? styles.pillToggleActive : ""}`}
            >
              ✍️ تمرین مجدد با متن دلخواه خودت
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleToggleStepComplete()}
            className={isCurrentStepDone ? styles.secondaryBtn : styles.primaryBtn}
            style={{ padding: "0.48rem 0.9rem", fontSize: "0.82rem" }}
          >
            {isCurrentStepDone ? "✓ این مرحله تکمیل شده" : "علامت‌گذاری مرحله به‌عنوان تکمیل‌شده"}
          </button>
        </div>

        {useCustomPassage && (
          <div style={{ marginBlockStart: "0.9rem", display: "grid", gap: "0.55rem" }}>
            <input
              type="text"
              placeholder="عنوان متن دلخواه (مثلاً نام مقاله از Aeon یا British Council)..."
              value={progress.customPassageTitle}
              onChange={(e) =>
                updateReadingSessionProgress(
                  session.id,
                  (cur) => ({ ...cur, customPassageTitle: e.target.value }),
                  session.level
                )
              }
              className={`${styles.input} ${styles.ltrInput}`}
            />
            <textarea
              rows={4}
              placeholder="متن انگلیسی خودت را اینجا جای‌گذاری کن (پاراگراف‌ها را با خط خالی جدا کن)..."
              value={progress.customPassageText}
              onChange={(e) =>
                updateReadingSessionProgress(
                  session.id,
                  (cur) => ({ ...cur, customPassageText: e.target.value }),
                  session.level
                )
              }
              className={`${styles.textarea} ${styles.ltrInput}`}
            />
          </div>
        )}
      </header>

      {/* 6-Step Navigation Bar */}
      <nav aria-label="مراحل شش‌گانه جلسه ریدینگ" className={styles.stepNavBar}>
        {READING_STEPS.map((step, idx) => {
          const done = progress.completedSteps.includes(step.id);
          const isActive = idx === activeStepIndex;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => goToStep(idx)}
              className={`${styles.stepNavBtn} ${isActive ? styles.stepNavActive : ""} ${
                done ? styles.stepNavCompleted : ""
              }`}
            >
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontSize: "0.73rem", fontWeight: 800, color: done ? "#15803d" : "#b45309" }}>
                <span>
                  {step.icon} مرحله {step.order}
                </span>
                <span>{done ? "✓" : `${step.durationMinutes}د`}</span>
              </div>
              <span style={{ fontSize: "0.84rem", fontWeight: 800, color: "#1c1917" }}>
                {step.titleEn}
              </span>
              <span style={{ fontSize: "0.73rem", color: "#57534e" }}>{step.titleFa}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== STEP 1: PRE-READING ==================== */}
      {activeStep.id === "pre-reading" && (
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                🧭 مرحله ۱: Pre-reading (پیش‌خوانی – ۵ دقیقه)
              </h2>
              <p className={styles.sectionSubtitle}>{session.preReading.instructionFa}</p>
            </div>
          </div>

          {session.preReading.questions.map((q, idx) => (
            <div key={idx} className={styles.questionCard}>
              <p className={styles.questionTextEn}>
                {idx + 1}. {q}
              </p>
              <textarea
                rows={2}
                placeholder="یادداشت کوتاه یا پیش‌بینی خودت (به انگلیسی یا فارسی)..."
                value={progress.preReadingAnswers[idx] ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  updateReadingSessionProgress(
                    session.id,
                    (cur) => ({
                      ...cur,
                      preReadingAnswers: { ...cur.preReadingAnswers, [idx]: val },
                    }),
                    session.level
                  );
                }}
                className={styles.textarea}
              />
            </div>
          ))}

          <div className={styles.questionCard} style={{ background: "#fffbeb", borderColor: "#fde68a" }}>
            <strong style={{ fontSize: "0.9rem", color: "#78350f", display: "block", marginBottom: "0.35rem" }}>
              🎯 {session.preReading.predictionPromptFa}
            </strong>
            <p style={{ fontSize: "0.8rem", color: "#57534e", margin: 0 }}>
              در مرحله بعدی (First Reading)، سیستم به‌طور خودکار بررسی می‌کند کدام‌یک از این کلمات واقعاً در متن ظاهر شده‌اند!
            </p>
            <div className={styles.predictionGrid}>
              {[0, 1, 2, 3, 4].map((slot) => (
                <input
                  key={slot}
                  type="text"
                  placeholder={`Word / Clue #${slot + 1}`}
                  value={progress.predictedWords[slot] ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateReadingSessionProgress(
                      session.id,
                      (cur) => {
                        const next = [...cur.predictedWords];
                        next[slot] = val;
                        return { ...cur, predictedWords: next };
                      },
                      session.level
                    );
                  }}
                  className={`${styles.input} ${styles.ltrInput}`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== STEP 2: FIRST READING ==================== */}
      {activeStep.id === "first-reading" && (
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                📖 مرحله ۲: First Reading (خواندن اولیه برای درک کلی – ۵ دقیقه)
              </h2>
              <p className={styles.sectionSubtitle}>{session.firstReading.instructionFa}</p>
            </div>
          </div>

          <ul style={{ margin: "0 0 1rem 0", paddingInlineStart: "1.25rem", color: "#44403c", fontSize: "0.88rem", lineHeight: 1.8 }}>
            {session.firstReading.focusPointsFa.map((point, idx) => (
              <li key={idx}>{point}</li>
            ))}
          </ul>

          {/* WPM Speed & Fluency Tracker */}
          <div className={styles.wpmBar}>
            <div>
              <strong style={{ fontSize: "0.92rem", color: "#78350f", display: "block" }}>
                ⏱️ سنجش سرعت و روانی خواندن (WPM)
              </strong>
              <span style={{ fontSize: "0.8rem", color: "#57534e" }}>
                قبل از شروع متن «شروع خواندن» را بزن و پس از اتمام بدون توقف، «پایان و محاسبه WPM» را کلیک کن.
              </span>
            </div>
            <div className={styles.toolbarGroup}>
              <span className={styles.timerClock} style={{ fontSize: "1.35rem" }}>
                {formatClock(wpmSeconds)}
              </span>
              {!wpmRunning ? (
                <button
                  type="button"
                  onClick={() => {
                    setWpmSeconds(0);
                    setWpmRunning(true);
                  }}
                  className={styles.primaryBtn}
                  style={{ padding: "0.52rem 0.95rem", fontSize: "0.82rem" }}
                >
                  ▶ شروع خواندن
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishWpm}
                  className={styles.srsBtnRemember}
                >
                  ✓ پایان و محاسبه WPM
                </button>
              )}
              {(lastMeasuredWpm || progress.wpmHistory[0]) && (
                <span className={styles.topicWpmBadge}>
                  آخرین سرعت: {lastMeasuredWpm ?? progress.wpmHistory[0].wpm} کلمه/دقیقه
                </span>
              )}
            </div>
          </div>

          {/* Pre-reading Prediction Automatic Check */}
          {predictionMatches.length > 0 && (
            <div className={styles.questionCard} style={{ padding: "0.75rem 1rem" }}>
              <strong style={{ fontSize: "0.84rem", color: "#78350f" }}>
                🔍 بررسی خودکار کلمات حدس‌زده‌شده در مرحله Pre-reading:
              </strong>
              <div className={styles.matchBadgesRow}>
                {predictionMatches.map((m, idx) => (
                  <span key={idx} className={m.found ? styles.matchHit : styles.matchMiss}>
                    {m.found ? "✓ " : "• "}
                    {m.word}
                  </span>
                ))}
              </div>
            </div>
          )}

          {renderPassageReader()}
        </section>
      )}

      {/* ==================== STEP 3: COMPREHENSION ==================== */}
      {activeStep.id === "comprehension" && (
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                🔎 مرحله ۳: Comprehension (سؤالات درک مطلب – ۱۰ دقیقه)
              </h2>
              <p className={styles.sectionSubtitle}>{session.comprehension.instructionFa}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPassageInComp((v) => !v)}
              className={styles.secondaryBtn}
            >
              {showPassageInComp ? "پنهان کردن متن" : "📖 نمایش متن برای اسکن جزئیات"}
            </button>
          </div>

          {showPassageInComp && renderPassageReader()}

          {session.comprehension.questions.map((q, idx) => {
            const isRevealed = !!revealedQuestions[q.id];
            return (
              <div key={q.id} className={styles.questionCard}>
                <p className={styles.questionTextEn}>
                  {idx + 1}. {q.questionEn}
                </p>
                <textarea
                  rows={2}
                  placeholder="Write your answer in English based on the passage..."
                  value={progress.comprehensionAnswers[q.id] ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateReadingSessionProgress(
                      session.id,
                      (cur) => ({
                        ...cur,
                        comprehensionAnswers: { ...cur.comprehensionAnswers, [q.id]: val },
                      }),
                      session.level
                    );
                  }}
                  className={`${styles.textarea} ${styles.ltrInput}`}
                />

                {!useCustomPassage && (
                  <div style={{ marginBlockStart: "0.5rem" }}>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedQuestions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className={styles.ghostBtn}
                    >
                      {isRevealed ? "پنهان کردن پاسخ نمونه" : "👁 نمایش پاسخ نمونه و شاهد از متن"}
                    </button>
                    {isRevealed && (
                      <div className={styles.sampleAnswerBox}>
                        <strong>Sample Answer:</strong> {q.sampleAnswerEn}
                        <div className={styles.evidenceQuote}>
                          Text Evidence: &ldquo;{q.evidenceQuoteEn}&rdquo;
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {session.comprehension.extraTaskFa && (
            <div className={styles.questionCard} style={{ background: "#fffbeb", borderColor: "#fde68a" }}>
              <strong style={{ fontSize: "0.92rem", color: "#78350f", display: "block", marginBottom: "0.45rem" }}>
                ⭐ تمرین تکمیلی درک ساختار / ایده اصلی: {session.comprehension.extraTaskFa}
              </strong>
              <textarea
                rows={3}
                placeholder="Write your main idea / paragraph headings / structural summary here..."
                value={progress.extraTaskAnswer}
                onChange={(e) =>
                  updateReadingSessionProgress(
                    session.id,
                    (cur) => ({ ...cur, extraTaskAnswer: e.target.value }),
                    session.level
                  )
                }
                className={`${styles.textarea} ${styles.ltrInput}`}
              />
              {!useCustomPassage && session.comprehension.extraTaskSampleEn && (
                <div style={{ marginBlockStart: "0.55rem" }}>
                  <button
                    type="button"
                    onClick={() => setRevealExtraSample((v) => !v)}
                    className={styles.ghostBtn}
                  >
                    {revealExtraSample ? "پنهان کردن نمونه" : "👁 نمایش نمونه پیشنهادی"}
                  </button>
                  {revealExtraSample && (
                    <div className={styles.sampleAnswerBox}>
                      <strong>Sample Model:</strong> {session.comprehension.extraTaskSampleEn}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ==================== STEP 4: VOCABULARY & LANGUAGE ==================== */}
      {activeStep.id === "vocabulary" && (
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                🧩 مرحله ۴: Vocabulary & Language (واژگان و ساختارهای زبانی – ۱۰ دقیقه)
              </h2>
              <p className={styles.sectionSubtitle}>{session.vocabulary.instructionFa}</p>
            </div>
            <button
              type="button"
              onClick={handleEnrollAllVocab}
              className={styles.primaryBtn}
            >
              📥 افزودن هر ۵ عبارت به مرور فاصله‌دار (SRS)
            </button>
          </div>

          {srsToast && <div className={styles.toastNote} style={{ marginBottom: "1rem" }}>{srsToast}</div>}

          {!useCustomPassage && renderPassageReader(true)}

          <div style={{ display: "grid", gap: "0.85rem", marginBlockEnd: "1.25rem" }}>
            {session.vocabulary.items.map((item) => {
              const cardId = makeSrsCardId(session.id, item.phrase);
              const inSrs = !!store.srsCards[cardId];
              return (
                <div key={item.phrase} className={styles.questionCard} style={{ margin: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                      flexWrap: "wrap",
                      marginBottom: "0.55rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                      <strong
                        style={{
                          fontSize: "1.02rem",
                          color: "#92400e",
                          direction: "ltr",
                          background: "#fffbeb",
                          border: "1px solid #fde68a",
                          padding: "0.2rem 0.65rem",
                          borderRadius: "8px",
                        }}
                      >
                        {item.phrase}
                      </strong>
                      <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#292524" }}>
                        {item.meaningFa}
                      </span>
                    </div>

                    <div className={styles.toolbarGroup}>
                      <button
                        type="button"
                        onClick={() =>
                          playEnglishSpeech(item.phrase, { accent: ttsAccent, rate: 0.92 })
                        }
                        className={styles.ghostBtn}
                      >
                        🔊 تلفظ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEnrollSingleVocab(item.phrase, item.meaningFa)}
                        className={inSrs ? styles.secondaryBtn : styles.ghostBtn}
                        style={{ padding: "0.38rem 0.7rem", fontSize: "0.78rem" }}
                      >
                        {inSrs ? "✓ در صف SRS" : "+ افزودن به SRS"}
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder={`Write your own sentence using "${item.phrase}"...`}
                    value={progress.vocabSentences[item.phrase] ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateReadingSessionProgress(
                        session.id,
                        (cur) => ({
                          ...cur,
                          vocabSentences: { ...cur.vocabSentences, [item.phrase]: val },
                        }),
                        session.level
                      );
                    }}
                    className={`${styles.input} ${styles.ltrInput}`}
                  />
                </div>
              );
            })}
          </div>

          {/* Grammar & Language Focus Guide */}
          <div className={styles.finalAdviceBox}>
            <strong style={{ display: "block", fontSize: "0.96rem", marginBottom: "0.45rem" }}>
              📐 تمرکز گرامری و زبانی جلسه: {session.vocabulary.grammarFocusTitleFa}
            </strong>
            <ul style={{ margin: "0 0 0.6rem 0", paddingInlineStart: "1.25rem", fontSize: "0.86rem", lineHeight: 1.8 }}>
              {session.vocabulary.grammarFocusPointsFa.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
            <div style={{ fontSize: "0.85rem", background: "rgba(255,255,255,0.7)", padding: "0.6rem 0.85rem", borderRadius: "10px" }}>
              💡 <strong>نکته کلیدی:</strong> {session.vocabulary.grammarMiniGuideFa}
            </div>
          </div>
        </section>
      )}

      {/* ==================== STEP 5: CRITICAL READING ==================== */}
      {activeStep.id === "critical-reading" && (
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                ⚖️ مرحله ۵: Critical Reading (تحلیل و خواندن انتقادی – ۵ دقیقه)
              </h2>
              <p className={styles.sectionSubtitle}>{session.criticalReading.instructionFa}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPassageInCrit((v) => !v)}
              className={styles.secondaryBtn}
            >
              {showPassageInCrit ? "پنهان کردن متن" : "📖 باز کردن متن برای بررسی شواهد"}
            </button>
          </div>

          {session.criticalReading.noteFa && (
            <div className={styles.methodNote}>{session.criticalReading.noteFa}</div>
          )}

          {showPassageInCrit && renderPassageReader()}

          {session.criticalReading.questions.map((item, idx) => (
            <div key={idx} className={styles.questionCard}>
              <p className={styles.questionTextEn}>
                {idx + 1}. {item.questionEn}
              </p>
              <p style={{ fontSize: "0.8rem", color: "#92400e", margin: "0 0 0.55rem 0" }}>
                💡 راهنمای تفکر انتقادی: {item.guidanceFa}
              </p>
              <textarea
                rows={3}
                placeholder="Write your critical evaluation (supported by reasoning or text evidence)..."
                value={progress.criticalAnswers[idx] ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  updateReadingSessionProgress(
                    session.id,
                    (cur) => ({
                      ...cur,
                      criticalAnswers: { ...cur.criticalAnswers, [idx]: val },
                    }),
                    session.level
                  );
                }}
                className={`${styles.textarea} ${styles.ltrInput}`}
              />
            </div>
          ))}
        </section>
      )}

      {/* ==================== STEP 6: RETELLING, REVIEW & EVALUATION ==================== */}
      {activeStep.id === "retelling" && (
        <>
          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>
                  🔁 مرحله ۶: Retelling & Review (بازگویی بدون متن و مرور – ۵ دقیقه)
                </h2>
                <p className={styles.sectionSubtitle}>{session.retelling.instructionFa}</p>
              </div>
              <div className={styles.toolbarGroup}>
                <button
                  type="button"
                  onClick={() => setPeekPassageInRetell((v) => !v)}
                  className={styles.secondaryBtn}
                >
                  {peekPassageInRetell ? "🙈 بستن متن (حالت بازیابی)" : "👁 نیم‌نگاه موقت به متن"}
                </button>
                {sttSupported && (
                  <button
                    type="button"
                    onClick={handleToggleStt}
                    className={sttActive ? styles.srsBtnAgain : styles.ghostBtn}
                  >
                    {sttActive ? "⏹ توقف گفتار به متن" : "🎙️ بازگویی صوتی (Speech-to-Text)"}
                  </button>
                )}
              </div>
            </div>

            {peekPassageInRetell && renderPassageReader()}

            {session.retelling.connectors && session.retelling.connectors.length > 0 && (
              <div>
                <span style={{ fontSize: "0.82rem", fontWeight: 750, color: "#78350f" }}>
                  عبارات ربطی پیشنهادی (برای درج در متن کلیک کن):
                </span>
                <div className={styles.connectorChips}>
                  {session.retelling.connectors.map((conn) => (
                    <button
                      key={conn}
                      type="button"
                      className={styles.connectorChip}
                      onClick={() =>
                        updateReadingSessionProgress(
                          session.id,
                          (cur) => ({
                            ...cur,
                            retellingText: cur.retellingText
                              ? `${cur.retellingText.trim()} ${conn}, `
                              : `${conn}, `,
                          }),
                          session.level
                        )
                      }
                    >
                      + {conn}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {session.retelling.structureTemplate && session.retelling.structureTemplate.length > 0 && (
              <div>
                <span style={{ fontSize: "0.82rem", fontWeight: 750, color: "#78350f" }}>
                  الگوی ساختاری بازسازی استدلال (برای درج قالب کلیک کن):
                </span>
                <div className={styles.connectorChips}>
                  {session.retelling.structureTemplate.map((part) => (
                    <button
                      key={part}
                      type="button"
                      className={styles.connectorChip}
                      onClick={() =>
                        updateReadingSessionProgress(
                          session.id,
                          (cur) => ({
                            ...cur,
                            retellingText: cur.retellingText
                              ? `${cur.retellingText.trim()}\n${part}: `
                              : `${part}: `,
                          }),
                          session.level
                        )
                      }
                    >
                      + {part}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <textarea
              rows={6}
              placeholder="Retell the passage in your own words without looking at the text..."
              value={progress.retellingText}
              onChange={(e) =>
                updateReadingSessionProgress(
                  session.id,
                  (cur) => ({ ...cur, retellingText: e.target.value }),
                  session.level
                )
              }
              className={`${styles.textarea} ${styles.ltrInput}`}
            />

            {/* Quick 5-phrase flip review */}
            <div style={{ marginBlockStart: "1rem" }}>
              <strong style={{ fontSize: "0.88rem", color: "#78350f", display: "block", marginBottom: "0.5rem" }}>
                ⚡ مرور سریع ۵ عبارت کلیدی (برای دیدن معنی کلیک کن):
              </strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {session.vocabulary.items.map((v) => {
                  const flipped = !!flippedVocab[v.phrase];
                  return (
                    <button
                      key={v.phrase}
                      type="button"
                      onClick={() =>
                        setFlippedVocab((prev) => ({ ...prev, [v.phrase]: !prev[v.phrase] }))
                      }
                      className={styles.secondaryBtn}
                      style={{ direction: flipped ? "rtl" : "ltr" }}
                    >
                      {flipped ? `${v.meaningFa}` : v.phrase}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Auto-populated ChatGPT Evaluation Prompt */}
          <section className={styles.sectionCard}>
            <div className={styles.promptToolbar}>
              <div>
                <h3 className={styles.sectionTitle}>
                  🤖 پرامپت هوشمند ارزیابی Reading با ChatGPT
                </h3>
                <p className={styles.sectionSubtitle}>
                  سطح CEFR، متن مقاله، سرعت WPM، پاسخ‌های درک مطلب، تحلیل انتقادی و بازگویی شما به‌طور خودکار داخل پرامپت قرار گرفته‌اند.
                </p>
              </div>
              <button type="button" onClick={handleCopyPrompt} className={styles.primaryBtn}>
                {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت کامل جلسه"}
              </button>
            </div>
            <pre className={styles.promptBox}>{sessionPrompt}</pre>
          </section>

          {/* 7-Dimension 100-Point Rubric Logger */}
          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div>
                <h3 className={styles.sectionTitle}>
                  📊 ثبت نمره ۷ بُعدی جلسه (از ۱۰۰ امتیاز)
                </h3>
                <p className={styles.sectionSubtitle}>
                  پس از خودارزیابی یا دریافت بازخورد از ChatGPT، امتیاز هر معیار را ثبت کن تا آمادگی ارتقای سطح تو خودکار محاسبه شود.
                </p>
              </div>
              <div
                style={{
                  background: "#fffbeb",
                  border: "1.5px solid #f59e0b",
                  borderRadius: "14px",
                  padding: "0.6rem 1rem",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "1.35rem", fontWeight: 900, color: "#92400e" }}>
                  {totalRubricScore} / 100
                </div>
                <div style={{ fontSize: "0.76rem", fontWeight: 750, color: "#78350f" }}>
                  {liveScoreBand.interpretationFa}
                </div>
              </div>
            </div>

            <div className={styles.rubricSliderGrid}>
              {READING_RUBRIC_CRITERIA.map((c) => (
                <div key={c.key} className={styles.rubricSliderItem}>
                  <div className={styles.rubricSliderTop}>
                    <span>
                      {c.titleFa} ({c.titleEn})
                    </span>
                    <strong style={{ color: "#92400e" }}>
                      {scores[c.key]} / {c.maxScore}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={c.maxScore}
                    value={scores[c.key]}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [c.key]: Number(e.target.value),
                      }))
                    }
                    style={{ width: "100%", accentColor: "#b45309" }}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <button type="button" onClick={handleSaveEvaluation} className={styles.primaryBtn}>
                💾 ثبت نمره در کارنامه پیشرفت
              </button>
              {evalSavedToast && (
                <span className={styles.toastNote} style={{ margin: 0 }}>
                  ✓ نمره ({totalRubricScore}/100) ذخیره شد و مرحله ۶ تکمیل گردید.
                </span>
              )}
            </div>

            {progress.evaluations.length > 0 && (
              <div style={{ marginBlockStart: "1rem" }}>
                <strong style={{ fontSize: "0.84rem", color: "#57534e" }}>
                  سوابق ارزیابی این جلسه:
                </strong>
                <div className={styles.matchBadgesRow}>
                  {progress.evaluations.map((ev, i) => (
                    <span key={i} className={styles.topicScoreBadge}>
                      نوبت {progress.evaluations.length - i}: {ev.total}/100 (
                      {getScoreBand(ev.total).interpretationFa})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* Bottom Step & Session Navigation */}
      <footer className={styles.studioFooterNav}>
        <div className={styles.toolbarGroup}>
          {activeStepIndex > 0 && (
            <button
              type="button"
              onClick={() => goToStep(activeStepIndex - 1)}
              className={styles.secondaryBtn}
            >
              → مرحله قبلی ({READING_STEPS[activeStepIndex - 1].titleFa})
            </button>
          )}
          {activeStepIndex < READING_STEPS.length - 1 && (
            <button
              type="button"
              onClick={() => {
                toggleReadingStep(session.id, activeStep.id, session.level, true);
                if (activeStep.id === "vocabulary") {
                  enrollSessionVocabInSrs(session);
                }
                goToStep(activeStepIndex + 1);
              }}
              className={styles.primaryBtn}
            >
              تکمیل و رفتن به مرحله بعدی ({READING_STEPS[activeStepIndex + 1].titleFa}) ←
            </button>
          )}
        </div>

        <div className={styles.toolbarGroup}>
          {prevSession && (
            <Link href={`/skills/reading/${prevSession.id}`} className={styles.ghostBtn} style={{ textDecoration: "none" }}>
              → جلسه قبلی ({prevSession.level})
            </Link>
          )}
          {nextSession && (
            <Link href={`/skills/reading/${nextSession.id}`} className={styles.secondaryBtn}>
              جلسه بعدی ({nextSession.level}: {nextSession.titleEn}) ←
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
