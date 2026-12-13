"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ALL_SPEAKING_SESSIONS,
  ASSESSMENT_CRITERIA,
  SPEAKING_STEPS,
  buildAssessmentPrompt,
  getSpeakingLevelMeta,
  type SpeakingSession,
  type SpeakingStepId,
} from "@/data/speaking";
import {
  SPEAKING_PROGRESS_EVENT,
  createEmptyProgressStore,
  getSessionProgress,
  loadSpeakingProgress,
  recordSessionEvaluation,
  toggleSessionStep,
  updateSessionProgress,
  type SpeakingProgressStore,
} from "@/lib/speaking/progress";
import { playEnglishSpeech, stopEnglishSpeech } from "@/lib/speech";
import { useAudioRecorder } from "@/lib/use-audio-recorder";
import styles from "@/app/(public)/skills/speaking/speaking.module.css";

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

function formatSeconds(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function SpeakingPracticeStudio({ session }: { session: SpeakingSession }) {
  const levelMeta = useMemo(() => getSpeakingLevelMeta(session.level), [session.level]);
  const [store, setStore] = useState<SpeakingProgressStore>(createEmptyProgressStore);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Audio playback controls
  const [accent, setAccent] = useState<"en-US" | "en-GB">("en-US");
  const [speechRate, setSpeechRate] = useState<number>(0.92);
  const [showTranscript, setShowTranscript] = useState<boolean>(true);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const [shadowingPauseActive, setShadowingPauseActive] = useState(false);
  const sequenceCancelRef = useRef(false);
  const pauseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Per-step countdown timer
  const activeStep = SPEAKING_STEPS[activeStepIndex];
  const [secondsLeft, setSecondsLeft] = useState(activeStep.durationMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Audio recorders (Step 4 First Speaking + Step 6 Repetition for side-by-side comparison)
  const firstRecorder = useAudioRecorder();
  const repeatRecorder = useAudioRecorder();

  // Optional browser SpeechRecognition
  const [sttSupported, setSttSupported] = useState(false);
  const [sttActiveTarget, setSttActiveTarget] = useState<"first" | "repeat" | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Feedback prompt copy state
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Evaluation form state (5 x 20 = 100)
  const [scores, setScores] = useState({
    fluency: 14,
    lexical: 14,
    grammar: 14,
    pronunciation: 14,
    content: 14,
  });
  const [evalSavedToast, setEvalSavedToast] = useState(false);

  // Load persisted progress
  useEffect(() => {
    setStore(loadSpeakingProgress());
    setSttSupported(getSpeechRecognitionCtor() !== null);

    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<SpeakingProgressStore>;
      setStore(custom.detail ?? loadSpeakingProgress());
    };
    window.addEventListener(SPEAKING_PROGRESS_EVENT, onUpdate);
    return () => {
      window.removeEventListener(SPEAKING_PROGRESS_EVENT, onUpdate);
    };
  }, []);

  // Cleanup speech & timers on unmount
  useEffect(() => {
    return () => {
      sequenceCancelRef.current = true;
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
      stopEnglishSpeech();
      recognitionRef.current?.stop();
    };
  }, []);

  // Reset step timer when changing steps
  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(SPEAKING_STEPS[activeStepIndex].durationMinutes * 60);
    sequenceCancelRef.current = true;
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    stopEnglishSpeech();
    setIsPlayingSequence(false);
    setShadowingPauseActive(false);
    setActiveLineIdx(null);
  }, [activeStepIndex]);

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

  const sessionProgress = useMemo(
    () => getSessionProgress(store, session.id),
    [store, session.id]
  );

  const nextSession = useMemo(() => {
    const idx = ALL_SPEAKING_SESSIONS.findIndex((s) => s.id === session.id);
    if (idx >= 0 && idx + 1 < ALL_SPEAKING_SESSIONS.length) {
      return ALL_SPEAKING_SESSIONS[idx + 1];
    }
    return null;
  }, [session.id]);

  const stopAudioPlayback = useCallback(() => {
    sequenceCancelRef.current = true;
    if (pauseTimeoutRef.current) {
      clearTimeout(pauseTimeoutRef.current);
      pauseTimeoutRef.current = null;
    }
    stopEnglishSpeech();
    setIsPlayingSequence(false);
    setShadowingPauseActive(false);
    setActiveLineIdx(null);
  }, []);

  const playSingleText = useCallback(
    (text: string, lineIdx?: number) => {
      stopAudioPlayback();
      if (lineIdx !== undefined) setActiveLineIdx(lineIdx);
      playEnglishSpeech(text, {
        accent,
        rate: speechRate,
        onEnd: () => {
          setActiveLineIdx(null);
        },
      });
    },
    [accent, speechRate, stopAudioPlayback]
  );

  const playSequence = useCallback(
    (lines: string[], pauseMsBetweenLines = 450) => {
      stopAudioPlayback();
      if (lines.length === 0) return;

      sequenceCancelRef.current = false;
      setIsPlayingSequence(true);

      const playNext = (index: number) => {
        if (sequenceCancelRef.current || index >= lines.length) {
          setIsPlayingSequence(false);
          setShadowingPauseActive(false);
          setActiveLineIdx(null);
          return;
        }
        setActiveLineIdx(index);
        setShadowingPauseActive(false);
        playEnglishSpeech(lines[index], {
          accent,
          rate: speechRate,
          onEnd: () => {
            if (sequenceCancelRef.current) return;
            if (index + 1 >= lines.length) {
              setIsPlayingSequence(false);
              setShadowingPauseActive(false);
              setActiveLineIdx(null);
              return;
            }
            if (pauseMsBetweenLines >= 1500) {
              setShadowingPauseActive(true);
            }
            pauseTimeoutRef.current = setTimeout(() => {
              playNext(index + 1);
            }, pauseMsBetweenLines);
          },
        });
      };

      playNext(0);
    },
    [accent, speechRate, stopAudioPlayback]
  );

  // Live Speech-to-Text helper
  const toggleLiveTranscript = useCallback(
    (target: "first" | "repeat") => {
      if (sttActiveTarget === target) {
        recognitionRef.current?.stop();
        recognitionRef.current = null;
        setSttActiveTarget(null);
        return;
      }

      recognitionRef.current?.stop();
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;

      const rec = new Ctor();
      rec.lang = accent;
      rec.continuous = true;
      rec.interimResults = false;

      rec.onresult = (event) => {
        let appended = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            appended += event.results[i][0].transcript + " ";
          }
        }
        if (appended.trim()) {
          updateSessionProgress(
            session.id,
            (cur) =>
              target === "first"
                ? {
                    ...cur,
                    firstTranscript: `${cur.firstTranscript}${cur.firstTranscript ? " " : ""}${appended.trim()}`,
                  }
                : {
                    ...cur,
                    repetitionTranscript: `${cur.repetitionTranscript}${cur.repetitionTranscript ? " " : ""}${appended.trim()}`,
                  },
            session.level
          );
        }
      };

      rec.onerror = () => {
        setSttActiveTarget(null);
      };
      rec.onend = () => {
        setSttActiveTarget(null);
      };

      recognitionRef.current = rec;
      setSttActiveTarget(target);
      rec.start();
    },
    [accent, session.id, session.level, sttActiveTarget]
  );

  const handleToggleStepDone = (stepId: SpeakingStepId) => {
    toggleSessionStep(session.id, stepId, undefined, session.level);
  };

  const handleMarkAndNext = () => {
    toggleSessionStep(session.id, activeStep.id, true, session.level);
    if (activeStepIndex < SPEAKING_STEPS.length - 1) {
      setActiveStepIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const feedbackPrompt = useMemo(
    () =>
      buildAssessmentPrompt({
        level: session.level,
        topicTitleEn: session.titleEn,
        focusChecklist: session.feedback.checklistFa,
        transcript: sessionProgress.firstTranscript,
      }),
    [session.level, session.titleEn, session.feedback.checklistFa, sessionProgress.firstTranscript]
  );

  const handleCopyFeedbackPrompt = async () => {
    try {
      await navigator.clipboard.writeText(feedbackPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const totalEvalScore =
    scores.fluency +
    scores.lexical +
    scores.grammar +
    scores.pronunciation +
    scores.content;

  const handleSaveEvaluation = () => {
    recordSessionEvaluation(session.id, scores, session.level);
    setEvalSavedToast(true);
    setTimeout(() => setEvalSavedToast(false), 2500);
  };

  const isCurrentStepDone = sessionProgress.completedSteps.includes(activeStep.id);

  return (
    <div
      className={styles.container}
      style={{ "--level-accent": levelMeta.accentColor } as React.CSSProperties}
    >
      <Link href="/skills/speaking" className={styles.backLink}>
        <span>←</span>
        <span>بازگشت به برنامه جامع Speaking (سطوح A1 تا C2)</span>
      </Link>

      {/* Studio Header */}
      <header className={styles.studioHeader}>
        <div className={styles.studioHeaderRow}>
          <div>
            <span className={styles.levelPartBadge}>
              سطح {session.level} ({levelMeta.titleEn}) • موضوع {session.topicNumber} از ۵ • {session.durationMinutes} دقیقه
            </span>
            <h1 className={styles.studioTitleEn}>{session.titleEn}</h1>
            <p className={styles.studioTitleFa}>{session.titleFa}</p>
          </div>

          {/* Interactive Step Timer */}
          <div className={styles.timerWidget} aria-label="تایمر مرحله فعلی">
            <span>⏱️</span>
            <span className={styles.timerReadout}>{formatSeconds(secondsLeft)}</span>
            <button
              type="button"
              className={styles.timerBtn}
              onClick={() => setTimerRunning((r) => !r)}
            >
              {timerRunning ? "توقف" : "شروع"}
            </button>
            <button
              type="button"
              className={styles.timerBtn}
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(activeStep.durationMinutes * 60);
              }}
            >
              ریست
            </button>
          </div>
        </div>
      </header>

      {/* 6-Step Horizontal Stepper */}
      <nav aria-label="مراحل ۶ گانه جلسه" className={styles.stepperGrid}>
        {SPEAKING_STEPS.map((step, idx) => {
          const done = sessionProgress.completedSteps.includes(step.id);
          const active = idx === activeStepIndex;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStepIndex(idx)}
              className={`${styles.stepBtn} ${active ? styles.stepBtnActive : ""} ${
                done ? styles.stepBtnCompleted : ""
              }`}
            >
              <div className={styles.stepBtnHeader}>
                <span>
                  {step.icon} مرحله {step.order}
                </span>
                <span>{done ? "✓" : `${step.durationMinutes}m`}</span>
              </div>
              <div className={styles.stepBtnTitle}>{step.titleEn}</div>
              <div className={styles.methodPillSub}>{step.titleFa}</div>
            </button>
          );
        })}
      </nav>

      {/* Active Step Workspace */}
      <section className={styles.stepPanel}>
        <div className={styles.stepPanelHeader}>
          <div>
            <h2 className={styles.stepPanelTitle}>
              {activeStep.icon} مرحله {activeStep.order}: {activeStep.titleEn} – {activeStep.durationMinutes} دقیقه
            </h2>
            <p className={styles.stepPanelInstruction}>
              {activeStep.id === "listening" && session.listening.instructionFa}
              {activeStep.id === "shadowing" && session.shadowing.instructionFa}
              {activeStep.id === "vocabulary" && session.vocabulary.instructionFa}
              {activeStep.id === "first-speaking" && session.firstSpeaking.instructionFa}
              {activeStep.id === "feedback" && session.feedback.instructionFa}
              {activeStep.id === "repetition" && session.repetition.instructionFa}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleToggleStepDone(activeStep.id)}
            className={`${styles.completeToggleBtn} ${
              isCurrentStepDone ? styles.completeToggleDone : ""
            }`}
          >
            <span>{isCurrentStepDone ? "✓ این مرحله تکمیل شد" : "علامت‌گذاری به‌عنوان تکمیل‌شده"}</span>
          </button>
        </div>

        {/* ==================== STEP 1: LISTENING ==================== */}
        {activeStep.id === "listening" && (
          <div>
            <div className={styles.audioControlsBar}>
              <div className={styles.controlGroup}>
                {!isPlayingSequence ? (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() =>
                      playSequence(
                        session.listening.script.map((l) => l.textEn),
                        500
                      )
                    }
                  >
                    <span>▶ پخش کامل فایل صوتی</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={stopAudioPlayback}
                  >
                    <span>⏹ توقف پخش</span>
                  </button>
                )}

                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setShowTranscript((v) => !v)}
                >
                  {showTranscript ? "🙈 مخفی کردن متن (گوش‌دادن خالص)" : "👁️ نمایش متن مکالمه"}
                </button>
              </div>

              <div className={styles.controlGroup}>
                <button
                  type="button"
                  className={`${styles.secondaryBtn} ${accent === "en-US" ? styles.secondaryBtnActive : ""}`}
                  onClick={() => setAccent("en-US")}
                >
                  🇺🇸 US
                </button>
                <button
                  type="button"
                  className={`${styles.secondaryBtn} ${accent === "en-GB" ? styles.secondaryBtnActive : ""}`}
                  onClick={() => setAccent("en-GB")}
                >
                  🇬🇧 UK
                </button>
                <select
                  aria-label="سرعت پخش"
                  className={styles.secondaryBtn}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                >
                  <option value={0.75}>0.75x آهسته</option>
                  <option value={0.92}>0.9x طبیعی</option>
                  <option value={1.0}>1.0x عادی</option>
                  <option value={1.15}>1.15x سریع</option>
                </select>
              </div>
            </div>

            {showTranscript ? (
              <div className={styles.scriptContainer}>
                <div style={{ fontSize: "0.82rem", fontWeight: 750, color: "var(--color-muted)" }}>
                  🎧 {session.listening.audioTitleEn}
                </div>
                {session.listening.script.map((line, i) => (
                  <div
                    key={i}
                    className={`${styles.scriptLine} ${
                      activeLineIdx === i ? styles.scriptLineActive : ""
                    }`}
                  >
                    <div>
                      <div className={styles.scriptSpeaker}>{line.speaker}</div>
                      <div className={styles.scriptText}>{line.textEn}</div>
                    </div>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => playSingleText(line.textEn, i)}
                      title="پخش همین جمله"
                    >
                      🔊
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.disclaimerNote} style={{ textAlign: "center", padding: "1.5rem" }}>
                🎧 متن مکالمه مخفی است تا تمرکز کامل روی شنیدار داشته باشی. روی «پخش کامل فایل صوتی» کلیک کن و پس از شنیدن، در صورت نیاز متن را نمایش بده.
              </div>
            )}

            {(session.listening.focusPoints || session.listening.keyPhrases) && (
              <div className={styles.focusGrid}>
                {session.listening.focusPoints && (
                  <div className={styles.focusCard}>
                    <h3 className={styles.focusCardTitle}>🎯 به این موارد توجه کن:</h3>
                    <ul className={styles.focusList}>
                      {session.listening.focusPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {session.listening.keyPhrases && (
                  <div className={styles.focusCard}>
                    <h3 className={styles.focusCardTitle}>💬 عباراتی که باید بشنوی:</h3>
                    <ul className={styles.focusList} style={{ direction: "ltr", textAlign: "left" }}>
                      {session.listening.keyPhrases.map((ph, i) => (
                        <li key={i}>{ph}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== STEP 2: SHADOWING ==================== */}
        {activeStep.id === "shadowing" && (
          <div>
            <div className={styles.audioControlsBar}>
              <div className={styles.controlGroup}>
                {!isPlayingSequence ? (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => playSequence(session.shadowing.sentences, 3500)}
                  >
                    <span>🗣️ پخش خودکار Shadowing (با مکث ۳.۵ ثانیه‌ای برای تکرار)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={stopAudioPlayback}
                  >
                    <span>⏹ توقف Shadowing</span>
                  </button>
                )}
              </div>

              <div className={styles.controlGroup}>
                <button
                  type="button"
                  className={`${styles.secondaryBtn} ${accent === "en-US" ? styles.secondaryBtnActive : ""}`}
                  onClick={() => setAccent("en-US")}
                >
                  🇺🇸 US
                </button>
                <button
                  type="button"
                  className={`${styles.secondaryBtn} ${accent === "en-GB" ? styles.secondaryBtnActive : ""}`}
                  onClick={() => setAccent("en-GB")}
                >
                  🇬🇧 UK
                </button>
                <select
                  aria-label="سرعت Shadowing"
                  className={styles.secondaryBtn}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                >
                  <option value={0.75}>0.75x آهسته</option>
                  <option value={0.92}>0.9x طبیعی</option>
                  <option value={1.0}>1.0x عادی</option>
                </select>
              </div>
            </div>

            {shadowingPauseActive && (
              <div className={styles.finalAdviceBox} style={{ marginBottom: "1rem", textAlign: "center" }}>
                🎙️ نوبت توست! جمله را با صدای بلند و با همان آهنگ و مکث تکرار کن...
              </div>
            )}

            <div className={styles.scriptContainer}>
              {session.shadowing.sentences.map((sentence, idx) => (
                <div
                  key={idx}
                  className={`${styles.scriptLine} ${
                    activeLineIdx === idx ? styles.scriptLineActive : ""
                  }`}
                >
                  <div>
                    <div className={styles.scriptSpeaker}>Sentence {idx + 1}</div>
                    <div className={styles.scriptText}>{sentence}</div>
                  </div>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => playSingleText(sentence, idx)}
                  >
                    🔊 پخش و تکرار
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== STEP 3: VOCABULARY ==================== */}
        {activeStep.id === "vocabulary" && (
          <div className={styles.vocabList}>
            {session.vocabulary.items.map((item) => {
              const savedSentence = sessionProgress.vocabSentences[item.phrase] ?? "";
              return (
                <div key={item.phrase} className={styles.vocabRowCard}>
                  <div className={styles.vocabRowTop}>
                    <div className={styles.controlGroup}>
                      <span className={styles.vocabPhraseEn}>{item.phrase}</span>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() => playSingleText(item.phrase)}
                        title="شنیدن تلفظ"
                      >
                        🔊 تلفظ
                      </button>
                    </div>
                    <span className={styles.vocabMeaningFa}>{item.meaningFa}</span>
                  </div>

                  <input
                    type="text"
                    className={styles.textInput}
                    placeholder={`Write your own English sentence using "${item.phrase}"...`}
                    value={savedSentence}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateSessionProgress(
                        session.id,
                        (cur) => ({
                          ...cur,
                          vocabSentences: {
                            ...cur.vocabSentences,
                            [item.phrase]: val,
                          },
                        }),
                        session.level
                      );
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* ==================== STEP 4: FIRST SPEAKING ==================== */}
        {activeStep.id === "first-speaking" && (
          <div>
            {session.firstSpeaking.minMinutes && (
              <div className={styles.disclaimerNote}>
                🎯 هدف زمانی این مرحله: حداقل <strong>{session.firstSpeaking.minMinutes} دقیقه</strong> پیوسته و بدون توقف برای اشتباهات جزئی صحبت کن.
              </div>
            )}

            <div className={styles.questionsList}>
              {session.firstSpeaking.questions.map((q, idx) => (
                <div key={idx} className={styles.questionItem}>
                  <span>
                    {idx + 1}. {q}
                  </span>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => playSingleText(q)}
                    title="شنیدن سؤال"
                  >
                    🔊
                  </button>
                </div>
              ))}
            </div>

            {/* Built-in Voice Recorder for First Speaking */}
            <div className={styles.recorderCard}>
              <div className={styles.recorderControls}>
                <button
                  type="button"
                  className={`${styles.recordBtn} ${
                    firstRecorder.isRecording ? styles.recordBtnActive : ""
                  }`}
                  onClick={() => {
                    if (firstRecorder.isRecording) {
                      firstRecorder.stopRecording();
                    } else {
                      void firstRecorder.startRecording();
                    }
                  }}
                >
                  <span>{firstRecorder.isRecording ? "⏹ توقف ضبط صحبت اول" : "🎙️ شروع ضبط صحبت اول"}</span>
                  <span>({formatSeconds(firstRecorder.recordingDuration)})</span>
                </button>

                <div className={styles.waveformBars} aria-hidden="true">
                  {firstRecorder.waveformData.map((bar, i) => (
                    <span
                      key={i}
                      className={styles.waveformBar}
                      style={{ height: `${Math.max(15, Math.round(bar * 100))}%` }}
                    />
                  ))}
                </div>

                {sttSupported && (
                  <button
                    type="button"
                    className={`${styles.secondaryBtn} ${
                      sttActiveTarget === "first" ? styles.secondaryBtnActive : ""
                    }`}
                    onClick={() => toggleLiveTranscript("first")}
                  >
                    {sttActiveTarget === "first" ? "⏹ توقف رونویسی زنده" : "📝 رونویسی زنده انگلیسی"}
                  </button>
                )}
              </div>

              {firstRecorder.error && (
                <p style={{ color: "#dc2626", fontSize: "0.84rem", marginTop: "0.6rem" }}>
                  ⚠️ {firstRecorder.error}
                </p>
              )}

              {firstRecorder.audioUrl && (
                <div className={styles.audioPlaybackRow}>
                  <audio controls src={firstRecorder.audioUrl} style={{ flex: "1 1 240px" }} />
                  <a
                    href={firstRecorder.audioUrl}
                    download={`${session.id}-first-speaking.webm`}
                    className={styles.secondaryBtn}
                    style={{ textDecoration: "none" }}
                  >
                    ⬇️ دانلود فایل صوتی اول
                  </a>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="first-transcript"
                style={{ display: "block", fontSize: "0.88rem", fontWeight: 750, marginBottom: "0.4rem" }}
              >
                متن صحبت اول (اختیاری — برای ارسال سریع‌تر به ChatGPT در مرحله بعد):
              </label>
              <textarea
                id="first-transcript"
                className={styles.textArea}
                style={{ direction: "ltr", textAlign: "left" }}
                placeholder="Type or use live transcription to capture your first speaking response..."
                value={sessionProgress.firstTranscript}
                onChange={(e) => {
                  const val = e.target.value;
                  updateSessionProgress(
                    session.id,
                    (cur) => ({ ...cur, firstTranscript: val }),
                    session.level
                  );
                }}
              />
            </div>
          </div>
        )}

        {/* ==================== STEP 5: FEEDBACK ==================== */}
        {activeStep.id === "feedback" && (
          <div>
            <div className={styles.focusCard} style={{ marginBottom: "1.15rem" }}>
              <h3 className={styles.focusCardTitle}>🔍 چک‌لیست بررسی و بازخورد این جلسه:</h3>
              <ul className={styles.focusList}>
                {session.feedback.checklistFa.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className={styles.promptToolbar}>
              <strong style={{ fontSize: "0.94rem" }}>
                پرامپت آماده ChatGPT (تنظیم‌شده برای سطح {session.level} و این موضوع):
              </strong>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopyFeedbackPrompt}
              >
                {copiedPrompt ? "✓ پرامپت کپی شد!" : "📋 کپی پرامپت کامل برای ChatGPT"}
              </button>
            </div>

            <pre className={styles.promptBox}>{feedbackPrompt}</pre>

            <div style={{ marginTop: "1.25rem" }}>
              <label
                htmlFor="feedback-notes"
                style={{ display: "block", fontSize: "0.9rem", fontWeight: 800, marginBottom: "0.45rem" }}
              >
                یادداشت اصلاحات و نکات مهم (در مرحله ۶ هنگام صحبت دوم جلوی چشمت نمایش داده می‌شود):
              </label>
              <textarea
                id="feedback-notes"
                className={styles.textArea}
                placeholder="اشتباهات گرامری، تلفظ‌ها و عبارت‌های طبیعی پیشنهادی ChatGPT را اینجا بنویس تا در مرحله Repetition از آن‌ها استفاده کنی..."
                value={sessionProgress.feedbackNotes}
                onChange={(e) => {
                  const val = e.target.value;
                  updateSessionProgress(
                    session.id,
                    (cur) => ({ ...cur, feedbackNotes: val }),
                    session.level
                  );
                }}
              />
            </div>
          </div>
        )}

        {/* ==================== STEP 6: REPETITION & EVALUATION ==================== */}
        {activeStep.id === "repetition" && (
          <div>
            {sessionProgress.feedbackNotes.trim().length > 0 && (
              <div className={styles.finalAdviceBox} style={{ marginBottom: "1.15rem" }}>
                <strong>📌 یادداشت اصلاحات تو از مرحله ۵:</strong>
                <div style={{ marginTop: "0.4rem", whiteSpace: "pre-wrap", fontWeight: 500 }}>
                  {sessionProgress.feedbackNotes}
                </div>
              </div>
            )}

            {/* Side-by-Side Audio Comparison: Recording 1 vs Recording 2 */}
            <div className={styles.compareGrid}>
              <div className={styles.compareCard}>
                <h3 className={styles.focusCardTitle}>🎙️ ضبط اول (First Speaking)</h3>
                {firstRecorder.audioUrl ? (
                  <div className={styles.audioPlaybackRow} style={{ marginTop: "0.5rem" }}>
                    <audio controls src={firstRecorder.audioUrl} style={{ width: "100%" }} />
                    <a
                      href={firstRecorder.audioUrl}
                      download={`${session.id}-first-speaking.webm`}
                      className={styles.secondaryBtn}
                      style={{ textDecoration: "none" }}
                    >
                      ⬇️ دانلود صدای اول
                    </a>
                  </div>
                ) : (
                  <p style={{ fontSize: "0.84rem", color: "var(--color-muted)", margin: 0 }}>
                    در مرحله ۴ هنوز صدایی ضبط نکرده‌ای. می‌توانی به مرحله ۴ برگردی و صدای اول را ضبط کنی تا اینجا با صدای دوم مقایسه کنی.
                  </p>
                )}
              </div>

              <div className={styles.compareCard}>
                <h3 className={styles.focusCardTitle}>🔁 ضبط دوم (Repetition – نسخه بهبودیافته)</h3>
                <div className={styles.recorderControls}>
                  <button
                    type="button"
                    className={`${styles.recordBtn} ${
                      repeatRecorder.isRecording ? styles.recordBtnActive : ""
                    }`}
                    onClick={() => {
                      if (repeatRecorder.isRecording) {
                        repeatRecorder.stopRecording();
                      } else {
                        void repeatRecorder.startRecording();
                      }
                    }}
                  >
                    <span>
                      {repeatRecorder.isRecording ? "⏹ توقف ضبط دوم" : "🎙️ شروع ضبط دوم"}
                    </span>
                    <span>({formatSeconds(repeatRecorder.recordingDuration)})</span>
                  </button>

                  {sttSupported && (
                    <button
                      type="button"
                      className={`${styles.secondaryBtn} ${
                        sttActiveTarget === "repeat" ? styles.secondaryBtnActive : ""
                      }`}
                      onClick={() => toggleLiveTranscript("repeat")}
                    >
                      {sttActiveTarget === "repeat" ? "⏹ توقف رونویسی" : "📝 رونویسی زنده"}
                    </button>
                  )}
                </div>

                {repeatRecorder.isRecording && (
                  <div className={styles.waveformBars} style={{ marginTop: "0.65rem" }} aria-hidden="true">
                    {repeatRecorder.waveformData.map((bar, i) => (
                      <span
                        key={i}
                        className={styles.waveformBar}
                        style={{ height: `${Math.max(15, Math.round(bar * 100))}%` }}
                      />
                    ))}
                  </div>
                )}

                {repeatRecorder.audioUrl && (
                  <div className={styles.audioPlaybackRow}>
                    <audio controls src={repeatRecorder.audioUrl} style={{ width: "100%" }} />
                    <a
                      href={repeatRecorder.audioUrl}
                      download={`${session.id}-repetition.webm`}
                      className={styles.secondaryBtn}
                      style={{ textDecoration: "none" }}
                    >
                      ⬇️ دانلود صدای دوم
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* 5 x 20 = 100 Evaluation Form */}
            <div style={{ marginTop: "1.5rem" }}>
              <h3 className={styles.sectionTitle} style={{ fontSize: "1.08rem", marginBottom: "0.4rem" }}>
                📊 ثبت نمره ارزیابی این جلسه (۵ معیار ۲۰ نمره‌ای = ۱۰۰)
              </h3>
              <p className={styles.sectionSubtitle} style={{ marginBottom: "1rem" }}>
                امتیازهایی را که از ارزیابی ChatGPT یا خودارزیابی گرفته‌ای ثبت کن تا روند پیشرفتت در صفحه اصلی ذخیره شود.
              </p>

              <div className={styles.evalGrid}>
                {ASSESSMENT_CRITERIA.map((criterion) => (
                  <div key={criterion.key} className={styles.evalField}>
                    <div className={styles.evalFieldHeader}>
                      <span>{criterion.titleEn}</span>
                      <span>
                        {scores[criterion.key]} / {criterion.maxScore}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.76rem", color: "var(--color-muted)", marginBottom: "0.45rem" }}>
                      {criterion.titleFa}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={scores[criterion.key]}
                      onChange={(e) =>
                        setScores((prev) => ({
                          ...prev,
                          [criterion.key]: Number(e.target.value),
                        }))
                      }
                      className={styles.evalRange}
                    />
                  </div>
                ))}
              </div>

              <div className={styles.evalTotalBar}>
                <div>
                  <div style={{ fontSize: "0.82rem", opacity: 0.9 }}>مجموع امتیاز این جلسه</div>
                  <div style={{ fontSize: "1.55rem", fontWeight: 900 }}>{totalEvalScore} / 100</div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveEvaluation}
                  className={styles.resumeButton}
                  style={{ border: "none", cursor: "pointer" }}
                >
                  {evalSavedToast ? "✓ نمره با موفقیت ثبت شد!" : "💾 ثبت نمره و تکمیل جلسه"}
                </button>
              </div>

              {sessionProgress.evaluations.length > 0 && (
                <div style={{ marginTop: "1rem" }}>
                  <div style={{ fontSize: "0.86rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                    تاریخچه نمرات ثبت‌شده برای این موضوع:
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {sessionProgress.evaluations.map((ev, i) => (
                      <span key={i} className={styles.topicScoreBadge}>
                        نوبت {sessionProgress.evaluations.length - i}: {ev.total}/100 (F:{ev.fluency} L:{ev.lexical} G:{ev.grammar} P:{ev.pronunciation} C:{ev.content})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Step Navigation */}
        <div className={styles.stepFooterNav}>
          <button
            type="button"
            className={styles.secondaryBtn}
            disabled={activeStepIndex === 0}
            onClick={() => {
              setActiveStepIndex((prev) => Math.max(0, prev - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            style={{ opacity: activeStepIndex === 0 ? 0.45 : 1 }}
          >
            <span>→ مرحله قبل</span>
          </button>

          {activeStepIndex < SPEAKING_STEPS.length - 1 ? (
            <button type="button" className={styles.primaryBtn} onClick={handleMarkAndNext}>
              <span>تکمیل و رفتن به مرحله بعد ({SPEAKING_STEPS[activeStepIndex + 1].titleEn}) ←</span>
            </button>
          ) : nextSession ? (
            <Link
              href={`/skills/speaking/${nextSession.id}`}
              className={styles.primaryBtn}
              style={{ textDecoration: "none" }}
              onClick={() => toggleSessionStep(session.id, "repetition", true, session.level)}
            >
              <span>جلسه بعدی: {nextSession.level} – {nextSession.titleEn} ←</span>
            </Link>
          ) : (
            <Link
              href="/skills/speaking"
              className={styles.primaryBtn}
              style={{ textDecoration: "none" }}
              onClick={() => toggleSessionStep(session.id, "repetition", true, session.level)}
            >
              <span>بازگشت به هاب برنامه Speaking ←</span>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
