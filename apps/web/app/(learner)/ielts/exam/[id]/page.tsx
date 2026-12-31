'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo, useSyncExternalStore, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ListeningSheet } from "@/components/ielts/ListeningSheet";
import { getIeltsExamById } from "@/data/ielts/candidate.ts";
import { type gradeExamModule, mapBandToCEFR } from "@/lib/ielts-grading.ts";
import { useGazeCognitive } from "@/lib/ai/useGazeCognitive.ts";
import { readRoomDraft, saveAttemptToStorage } from "@/lib/ielts-state.ts";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import {
  ensureTwinLearnerScope,
  beginTwinMock,
  finishTwinMock,
  updateTwinVulnerability,
  recordTwinObservation,
  getLearnerTwin,
} from '@/lib/ai/learner-twin-store';
import type { TwinMock } from '@/lib/ai/learner-twin-types';
import { EnDooraLinUCBBandit } from "@/lib/ai/linucb-bandit-engine.ts";
import { getAdaptiveQuestionForIelts } from "@/lib/ai/useAdaptiveQuestion.ts";
import { DktEngine } from "@/lib/dkt-engine/dkt-engine.ts";
import type { AssembledQuestion, EnDooraTriModalTelemetry } from "@/lib/ai/types.ts";
import type {
  IeltsQuestion,
  IeltsSkill,
  ExamAttempt,
} from "@endoora/contracts";
import styles from "./ielts-exam-room.module.css";

interface PageProps {
  params: Promise<{ id: string }>;
}

function subscribeToAccount(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("endoora:auth-user-changed", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("endoora:auth-user-changed", onChange);
  };
}

export default function IELTSExamRoomPage({ params }: PageProps) {
  const { id: examId } = use(params);
  const query = useSearchParams();
  const skillQuery = query.get("skill") as IeltsSkill | null;
  const owner = useSyncExternalStore(subscribeToAccount, getActiveUserId, () => undefined);
  if (owner === undefined) return null;
  return <ExamRoom key={JSON.stringify([examId, query.toString(), owner])}
    examId={examId} skillQuery={skillQuery} owner={owner} />;
}

function ExamRoom({ examId, skillQuery, owner }: {
  examId: string;
  skillQuery: IeltsSkill | null;
  owner: string | null;
}) {
  const router = useRouter();
  const query = useSearchParams();
  const strict = query.get("mode") === "exam";
  const requested = Number(query.get("question"));

  const exam = getIeltsExamById(examId);
  const notFound = !exam || (skillQuery !== null && skillQuery !== "reading" && skillQuery !== "listening");
  const activeModule = exam?.modules.find(module => module.skill === skillQuery)
    ?? exam?.modules.find(module => module.skill === "reading") ?? exam?.modules[0];
  const activeSkill = activeModule?.skill ?? "reading";
  const storageAttemptKey = `ielts_room_${activeSkill === "reading" ? "readingPaper1" : activeSkill === "listening" ? "paper1" : "v2"}_${exam?.id ?? examId}_${activeSkill}${strict ? "_timed" : ""}`;
  const duration = (activeModule?.duration_minutes ?? 60) * 60;
  const [draft] = useState(() => readRoomDraft(storageAttemptKey, owner, duration));
  const startQuestion = !strict && Number.isInteger(requested) && requested >= 1 && requested <= 40 ? requested : draft?.question ?? 1;
  const [deadline] = useState(() => strict ? draft?.deadline ?? Date.now() + duration * 1000 : undefined);
  const playback = useRef<Record<string,number>>(draft?.playback ?? {});
  const [activeSectionIdx, setActiveSectionIdx] = useState(() => Math.max(0,
    activeModule?.sections.findIndex(section =>
      section.questions.some(q => q.question_number === startQuestion)) ?? 0));
  const [activeQuestionNum, setActiveQuestionNum] = useState(startQuestion);
  useEffect(() => {
    if (startQuestion === 1) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("q-item-" + startQuestion)?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [startQuestion]);
  const twinMockRef=useRef<ReturnType<typeof beginTwinMock>>(null);
  const [timing] = useState(() => {
    const latencies: Record<number, number> = {};
    let entered = 0;
    return {
      latencies,
      enter() { entered = performance.now(); },
      answer(number: number) {
        latencies[number] ??= Math.max(0, performance.now() - entered);
      },
    };
  });
  useEffect(() => { timing.enter(); }, [activeQuestionNum, timing]);
  useEffect(()=>{
    // The legacy prediction bank uses different questions for the reviewed papers.
    if (!activeModule || activeModule.reading_source || activeModule.listening_source ||
        !["listening","reading"].includes(activeSkill)) return;
    const controller = new AbortController();
    twinMockRef.current = null;
    void ensureTwinLearnerScope().then(async () => {
      const response = await fetch(`/twin/mocks/${encodeURIComponent(examId)}-${activeSkill}.json`, {
        signal: controller.signal,
      });
      if (!response.ok) return;
      const mock: TwinMock = await response.json();
      const items = activeModule.sections.flatMap(section => section.questions);
      if (!controller.signal.aborted && mock.skill === activeSkill && mock.id === examId &&
          mock.questions.length === items.length && mock.questions.every((q, i) =>
            q.id === items[i].id && q.number === items[i].question_number)) {
        twinMockRef.current = beginTwinMock(mock);
      }
    }).catch(() => { /* Predictions are optional. */ });
    return ()=>controller.abort();
  },[examId,activeSkill,activeModule]);

  // Engine 5: Real-time Edge Proctoring & Cognitive Tracking (10 FPS, Zero Video Upload)
  const {
    telemetry: gazeTelemetry,
    proctoring: gazeProctoring,
  } = useGazeCognitive({
    autoStart: true,
    useMouseFallback: true,
  });

  // Engine 6: LinUCB Contextual Bandit Dynamic Distractor Assembly
  const banditRef = useRef<EnDooraLinUCBBandit | null>(null);
  const assembledQuestionsMapRef = useRef<Record<number, AssembledQuestion>>({});

  useEffect(() => {
    banditRef.current = EnDooraLinUCBBandit.getInstance(0.5);
  }, []);

  const buildExamCognitiveTelemetry = useCallback((
    latencyMs: number,
    gazeLoad: number = 0.5,
    gazeSuspicious: number = 0
  ): EnDooraTriModalTelemetry => {
    const twin = getLearnerTwin();
    const snapshot = twin?.getSnapshot();
    const speakingMean = snapshot?.modalityMastery?.speaking?.mean ?? 0.65;
    const phonemeErrorRate = Math.max(0, Math.min(1, 1.0 - speakingMean));

    const writingMean = snapshot?.modalityMastery?.writing?.mean ?? 0.65;
    const semanticDeficit = Math.max(0, Math.min(1, 1.0 - writingMean));

    let dktDeficit = 0.5;
    try {
      const dkt = DktEngine.getInstance();
      const preds = dkt.getPredictions();
      dktDeficit = Math.max(0, Math.min(1, 1.0 - (preds.overallRetentionIndex / 100)));
    } catch {
      // fallback
    }

    return {
      phonemeErrorRate,
      semanticDeficit,
      dktGrammarDeficit: dktDeficit,
      latencyMs,
      cognitiveLoadIndex: gazeLoad,
      saccadicRegressionRate: gazeSuspicious,
    };
  }, []);

  const getOrAssembleAdaptiveQuestion = useCallback((q: IeltsQuestion): AssembledQuestion | null => {
    if (q.question_type !== "multiple_choice") return null;
    if (assembledQuestionsMapRef.current[q.question_number]) {
      return assembledQuestionsMapRef.current[q.question_number];
    }
    const payload = getAdaptiveQuestionForIelts(activeSkill, q.question_number, "B2");
    if (!payload) return null;
    // Question numbers recur across different passages. Validate the candidate before assembly.
    const expected = q.options?.find(opt => q.accepted_answers.includes(
      typeof opt === "string" ? opt.split(")")[0].trim() : opt.id
    ));
    const correctText = typeof expected === "string" ? expected.replace(/^[A-Z]\)\s*/, "") : expected?.text;
    if (payload.prompt !== q.prompt || payload.correctAnswer !== correctText) return null;

    const latency = timing.latencies[q.question_number] || 1500;
    const telemetry = buildExamCognitiveTelemetry(
      latency,
      gazeTelemetry.cognitiveLoadIndex,
      gazeProctoring.suspiciousScore
    );

    const bandit = banditRef.current || EnDooraLinUCBBandit.getInstance(0.5);
    const assembled = bandit.assembleAdaptiveQuestion(payload, telemetry, { alpha: 0.5 });
    
    assembledQuestionsMapRef.current[q.question_number] = assembled;
    return assembled;
  }, [activeSkill, buildExamCognitiveTelemetry, gazeTelemetry.cognitiveLoadIndex, gazeProctoring.suspiciousScore, timing]);

  const [assembledItems, setAssembledItems] = useState<Record<number, AssembledQuestion>>({});
  useEffect(() => {
    if (!activeModule) return;
    const frame = requestAnimationFrame(() => {
      for (const section of activeModule.sections) {
        for (const question of section.questions) getOrAssembleAdaptiveQuestion(question);
      }
      setAssembledItems(previous => Object.keys(previous).length === Object.keys(assembledQuestionsMapRef.current).length
        ? previous : { ...assembledQuestionsMapRef.current });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeModule, getOrAssembleAdaptiveQuestion]);

  const [answers, setAnswers] = useState<Record<number, string | string[]>>(draft?.answers ?? {});
  const [flagged, setFlagged] = useState<number[]>(draft?.flagged ?? []);
  const [secondsRemaining, setSecondsRemaining] = useState(
    () => deadline ? Math.max(0, Math.ceil((deadline-Date.now())/1000)) : draft?.secondsRemaining ?? duration
  );
  const [isPaused, setIsPaused] = useState(false);
  const [timeAlert, setTimeAlert] = useState<string | null>(null);
  const alerted10m = useRef(false);
  const alerted5m = useRef(false);

  // UI customizations
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg" | "xl">("md");
  const [splitWidth, setSplitWidth] = useState<number>(50); // percentage
  const [isDraggingResizer, setIsDraggingResizer] = useState(false);
  const [highlighterActive, setHighlighterActive] = useState(false);

  // Audio player state for listening
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioVolume, setAudioVolume] = useState(1.0);

  // Submission modal
  const submitDialog = useRef<HTMLDialogElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingResult, setPendingResult] = useState<ExamAttempt | null>(null);
  const [completed, setCompleted] = useState(() => Object.keys(draft?.playback ?? {}).filter(id=>draft?.playback?.[id] === -1));
  const [draftFailed, setDraftFailed] = useState(false);
  const [gradingFailed, setGradingFailed] = useState(false);


  // Timer Tick
  useEffect(() => {
    if (isPaused || submitting || pendingResult || secondsRemaining <= 0) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        const next = Math.max(0, deadline ? Math.ceil((deadline-Date.now())/1000) : prev - 1);

        // 10 minutes warning alert
        if (next === 600 && !alerted10m.current) {
          alerted10m.current = true;
          setTimeAlert("⚠️ هشدار رسمی: ۱۰ دقیقه تا پایان زمان آزمون باقی مانده است.");
          setTimeout(() => setTimeAlert(null), 6000);
        }

        // 5 minutes warning alert
        if (next === 300 && !alerted5m.current) {
          alerted5m.current = true;
          setTimeAlert("🚨 هشدار نهایی: فقط ۵ دقیقه باقی مانده است!");
          setTimeout(() => setTimeAlert(null), 6000);
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, deadline, secondsRemaining, submitting, pendingResult]);

  useEffect(() => {
    if (notFound || submitting || pendingResult || owner !== getActiveUserId()) return;
    try {
      const draftPayload = {
        answers,
        flagged,
        secondsRemaining,
        deadline, playback: strict ? playback.current : undefined,
        question: activeQuestionNum,
      };
      const serialized = JSON.stringify(draftPayload);
      scopedLocalStorage.setItem(storageAttemptKey, serialized, owner);
      const failed = scopedLocalStorage.getItem(storageAttemptKey, owner) !== serialized;
      queueMicrotask(() => setDraftFailed(failed));
    } catch (err) {
      queueMicrotask(() => setDraftFailed(true));
      console.warn("Failed to auto-save exam draft", err);
    }
  }, [answers, flagged, deadline, strict, completed, secondsRemaining, notFound, activeQuestionNum, storageAttemptKey, owner, submitting, pendingResult]);

  // Resizable split-screen drag handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingResizer) return;
      const totalWidth = window.innerWidth;
      const newPct = (e.clientX / totalWidth) * 100;
      if (newPct >= 25 && newPct <= 75) {
        setSplitWidth(newPct);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingResizer(false);
    };

    if (isDraggingResizer) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDraggingResizer]);

  // A failed request must never substitute another paper or part.
  const computedAudioUrl = activeModule?.sections[activeSectionIdx]?.audio_url;
  const audioFailure = "صدای این بخش در دسترس نیست. برای تلاش دوباره پخش را بزنید.";
  const togglePlayAudio = async () => {
    const player = audioRef.current;
    if (!player || !computedAudioUrl) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    setAudioLoading(true);
    setAudioError(null);
    if (player.error) player.load();
    try {
      await player.play();
    } catch {
      if (audioRef.current !== player) return;
      setAudioLoading(false);
      setAudioPlaying(false);
      setAudioError(audioFailure);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setAudioVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  // Flag toggle
  const toggleFlagQuestion = (qNum: number) => {
    setFlagged((prev) =>
      prev.includes(qNum) ? prev.filter((n) => n !== qNum) : [...prev, qNum]
    );
  };

  // Answer change
  const handleAnswerChange = (qNum: number, value: string | string[]) => {
    if (submitting || pendingResult || (deadline && window.Date.now() >= deadline)) return;
    timing.answer(qNum);
    setAnswers((prev) => ({
      ...prev,
      [qNum]: value,
    }));
  };

  // Flattened question list
  const allQuestions = useMemo(() => {
    if (!activeModule) return [];
    const list: IeltsQuestion[] = [];
    activeModule.sections.forEach((sec) => {
      sec.questions.forEach((q) => {
        list.push(q);
      });
    });
    return list.sort((a, b) => a.question_number - b.question_number);
  }, [activeModule]);

  // Count answered
  const answeredCount = useMemo(() => {
    return Object.keys(answers).filter(
      (k) => Boolean(String(answers[Number(k)] ?? "").trim())
    ).length;
  }, [answers]);

  const unansweredCount = (allQuestions.length || 40) - answeredCount;

  // Jump to question
  const jumpToQuestion = (qNum: number) => {
    setActiveQuestionNum(qNum);
    // Determine which section owns this question
    if (activeModule) {
      const secIdx = activeModule.sections.findIndex((sec) =>
        sec.questions.some((q) => q.question_number === qNum)
      );
      if (secIdx !== -1) {
        setActiveSectionIdx(secIdx);
      }
    }
    requestAnimationFrame(() => {
      const target = document.getElementById(`q-item-${qNum}`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "center" });
    });
  };

  // Retry storage without grading twice or duplicating learning observations.
  const storeResult = useCallback((result: ExamAttempt) => {
    if (owner !== getActiveUserId()) return;
    if (!saveAttemptToStorage(result, owner)) {
      submitDialog.current?.close();
      setPendingResult(result);
      setSubmitting(false);
      return;
    }
    scopedLocalStorage.removeItem(storageAttemptKey, owner);
    router.push("/ielts/results/" + result.id);
  }, [owner, router, storageAttemptKey]);

  // Auto-submit when time runs out
  const handleSubmitExam = useCallback(async () => {
    if (!exam || !activeModule || notFound || submitting || pendingResult || owner !== getActiveUserId()) return;
    setSubmitting(true);
    setGradingFailed(false);
    audioRef.current?.pause();

    try {
      const response = await fetch("/ielts/score", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({exam: exam.id, skill: activeSkill, answers}),
      });
      if (!response.ok) throw new Error("Unable to mark this submission");
      const graded: ReturnType<typeof gradeExamModule> = await response.json();
      if (owner !== getActiveUserId()) return;
      finishTwinMock(twinMockRef.current,graded.gradingResults,timing.latencies);
      twinMockRef.current=null;

      // Engine 6: Dispatch LinUCB Bandit Interaction Feedback and Learner Twin Observations
      allQuestions.forEach((q) => {
        const assembled = assembledItems[q.question_number];
        if (!assembled) return;

        const userAns = answers[q.question_number];
        const latency = timing.latencies[q.question_number] || 1500;
        const correctLetter = ["A", "B", "C", "D"][assembled.correctOptionIndex];
        const isCorrect = userAns === correctLetter;

        if (!isCorrect && typeof userAns === "string") {
          const chosenLetter = userAns.toUpperCase();
          const chosenIdx = ["A", "B", "C", "D"].indexOf(chosenLetter);
          const chosenText = chosenIdx >= 0 ? assembled.options[chosenIdx] : null;
          const chosenDistractor = assembled.selectedDistractors.find(
            (d) => d.text === chosenText
          ) || assembled.selectedDistractors[0];

          if (chosenDistractor) {
            banditRef.current?.recordInteractionFeedback({
              category: chosenDistractor.category,
              features: chosenDistractor.features,
              trapTriggered: true,
              latencyMs: latency,
            });
            updateTwinVulnerability(chosenDistractor.features);
            recordTwinObservation({
              skillIds: [0],
              observedScore: 0,
              modality: "mcq_bandit",
              guessingFloor: 0.25,
              latencyMs: latency,
              expectedLatencyMs: 3000,
              gazeDistractionIndex: gazeProctoring.suspiciousScore,
              cognitiveLoadIndex: gazeTelemetry.cognitiveLoadIndex,
              trapVulnerabilityVector: chosenDistractor.features,
              ieltsSkill: activeSkill,
              itemId: assembled.questionId,
            });
          }
        } else if (isCorrect) {
          const topDistractor = assembled.selectedDistractors[0];
          if (topDistractor) {
            banditRef.current?.recordInteractionFeedback({
              category: topDistractor.category,
              features: topDistractor.features,
              trapTriggered: false,
              latencyMs: latency,
            });
            recordTwinObservation({
              skillIds: [0],
              observedScore: 1,
              modality: "mcq_bandit",
              guessingFloor: 0.25,
              latencyMs: latency,
              expectedLatencyMs: 3000,
              gazeDistractionIndex: gazeProctoring.suspiciousScore,
              cognitiveLoadIndex: gazeTelemetry.cognitiveLoadIndex,
              ieltsSkill: activeSkill,
              itemId: assembled.questionId,
            });
          }
        }
      });

      const cefr = mapBandToCEFR(graded.summary.band_score);

      const attemptId = `att_${exam.id}_${activeSkill}_${Date.now()}`;
      const finishedAt = new Date().toISOString();
      const timeSpent = (activeModule.duration_minutes * 60) - secondsRemaining;

      const attemptRecord: ExamAttempt = {
        id: attemptId,
        user_id: owner || "guest",
        exam_id: exam.id,
        exam_title: activeModule.reading_source ?? exam.title,
        category: exam.category,
        skill: activeSkill,
        status: "submitted",
        started_at: new Date(Date.now() - timeSpent * 1000).toISOString(),
        finished_at: finishedAt,
        time_spent_seconds: Math.max(0, timeSpent),
        user_answers: answers,
        flagged_questions: flagged,
        raw_score: graded.summary.raw_score,
        band_score: graded.summary.band_score,
        section_scores: {
          [activeSkill]: graded.summary,
        },
        grading_results: graded.gradingResults,
        diagnostic: {
          accuracy_rate: graded.summary.accuracy_rate,
          question_type_stats: graded.questionTypeStats,
          cefr_level: cefr.level,
          cefr_description_en: cefr.descriptor_en,
          cefr_description_fa: cefr.descriptor_fa,
          recommendations: graded.recommendations,
          cdmCausalDiagnosis: graded.cdmDiagnosis,
          proctoringTelemetry: {
            integrityScore: Math.round((1 - gazeProctoring.suspiciousScore) * 100),
            cheatSuspicionLevel:
              gazeProctoring.suspiciousScore > 0.6
                ? "high"
                : gazeProctoring.suspiciousScore > 0.25
                ? "medium"
                : "low",
            gazeAwayCount: gazeProctoring.anomaliesRecorded.filter((a) => a === "looking_away").length,
            longAbsenceCount: gazeProctoring.anomaliesRecorded.filter((a) => a === "face_absent").length,
            multipleFacesDetected: gazeProctoring.multipleFaces,
            flags: gazeProctoring.anomaliesRecorded,
          },
        },
      };

      storeResult(attemptRecord);
    } catch (err) {
      submitDialog.current?.close();
      setGradingFailed(true);
      console.error("Grading submission failed", err);
      setSubmitting(false);
    }
  }, [
    exam,
    activeModule,
    activeSkill,
    answers,
    flagged,
    secondsRemaining,
    notFound,
    submitting,
    pendingResult,
    storeResult,
    owner,
    allQuestions,
    assembledItems,
    timing,
    gazeProctoring,
    gazeTelemetry.cognitiveLoadIndex,
  ]);

  useEffect(() => {
    if (secondsRemaining !== 0 || submitting || pendingResult || gradingFailed) return;
    const timeout = window.setTimeout(handleSubmitExam, 0);
    return () => window.clearTimeout(timeout);
  }, [secondsRemaining, submitting, pendingResult, gradingFailed, handleSubmitExam]);

  if (pendingResult) {
    return <main className={styles.storageError} dir="rtl">
      <h1>کارنامه هنوز ذخیره نشده است</h1>
      <p role="alert">صفحه را نبندید. فضای ذخیره‌سازی مرورگر را بررسی کنید و دوباره تلاش کنید.</p>
      <p>پاسخ درست {pendingResult.raw_score} از ۴۰ · نمرهٔ تخمینی {pendingResult.band_score}</p>
      <button type="button" className={styles.submitExamBtn} onClick={() => storeResult(pendingResult)}>تلاش دوباره برای ذخیره</button>
    </main>;
  }

  if (notFound) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", direction: "rtl", textAlign: "center", background: "#f8fafc" }}>
        <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>🔍</div>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#881337", marginBottom: "0.5rem" }}>
          آزمون آیلتس مورد نظر یافت نشد
        </h2>
        <p style={{ color: "#64748b", maxWidth: "480px", marginBottom: "1.5rem", lineHeight: 1.6 }}>
          شناسه آزمون &quot;{examId}&quot; در بانک تمرین‌های ایندورا یافت نشد یا ممکن است تغییر یافته باشد.
        </p>
        <Link
          href="/ielts"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1.5rem",
            background: "linear-gradient(135deg, #be123c, #881337)",
            color: "#fff",
            borderRadius: "10px",
            fontWeight: 700,
            textDecoration: "none",
            boxShadow: "0 4px 12px rgba(190, 18, 60, 0.25)"
          }}
        >
          <span>بازگشت به بانک آزمون‌های آیلتس</span>
          <span aria-hidden="true">←</span>
        </Link>
      </div>
    );
  }

  if (!exam || !activeModule) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        Loading IELTS Examination Simulator...
      </div>
    );
  }

  // Format time mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentSection = activeModule.sections[activeSectionIdx] || activeModule.sections[0];

  // Font size multiplier
  const fontSizeClass =
    fontScale === "sm"
      ? "0.9rem"
      : fontScale === "lg"
      ? "1.1rem"
      : fontScale === "xl"
      ? "1.25rem"
      : "1rem";

  return (
    <div className={styles.examContainer}>
      {gradingFailed && <p dir="rtl" role="alert">ارتباط با سرویس تصحیح برقرار نشد. بعد از اتصال، دوباره ثبت آزمون را بزنید.</p>}
      {draftFailed && <p dir="rtl" role="alert">ذخیرهٔ پیش‌نویس ممکن نشد. صفحه را نبندید و فضای مرورگر را بررسی کنید.</p>}
      {/* Time Alert Banner */}
      {timeAlert && (
        <div className={styles.timeAlertBanner} role="alert">
          {timeAlert}
        </div>
      )}

      {/* Top Header */}
      <header className={styles.examHeader}>
        <div className={styles.headerLeft}>
          <span className={styles.ieltsBrandBadge}>IELTS practice</span>
          <span className={styles.examTitleText} title={exam.title}>
            {exam.title}
          </span>
          <span className={styles.sectionBadge}>
            {activeSkill === "listening" ? "🎧 Listening" : "📖 Reading"}
          </span>
        </div>

        {/* Center Live Timer */}
        <div className={styles.headerCenter}>
          <div
            className={`${styles.timerBox} ${
              secondsRemaining <= 300
                ? styles.timerCritical
                : secondsRemaining <= 600
                ? styles.timerWarning
                : ""
            }`}
          >
            <span className={styles.timerLabel}>Time Left:</span>
            <span className={styles.timerDigits}>{formatTime(secondsRemaining)}</span>
          </div>

          {strict ? <button type="button" className={styles.pauseBtn} onClick={()=>{
            if (document.fullscreenElement) void document.exitFullscreen().catch(()=>{});
            else void document.documentElement.requestFullscreen?.().catch(()=>{});
          }}>Timed · ⛶</button> : <button
            type="button"
            className={styles.pauseBtn}
            onClick={() => setIsPaused((prev) => !prev)}
            title="Pause / Resume Timer"
          >
            {isPaused ? "▶ Resume" : "⏸ Pause"}
          </button>}
        </div>

        {/* Right Header: Font & Submit */}
        <div className={styles.headerRight}>
          <div className={styles.fontControls} title="Adjust text size">
            <button
              type="button"
              className={`${styles.fontBtn} ${fontScale === "sm" ? styles.fontBtnActive : ""}`}
              onClick={() => setFontScale("sm")}
            >
              A-
            </button>
            <button
              type="button"
              className={`${styles.fontBtn} ${fontScale === "md" ? styles.fontBtnActive : ""}`}
              onClick={() => setFontScale("md")}
            >
              A
            </button>
            <button
              type="button"
              className={`${styles.fontBtn} ${fontScale === "lg" ? styles.fontBtnActive : ""}`}
              onClick={() => setFontScale("lg")}
            >
              A+
            </button>
            <button
              type="button"
              className={`${styles.fontBtn} ${fontScale === "xl" ? styles.fontBtnActive : ""}`}
              onClick={() => setFontScale("xl")}
            >
              A++
            </button>
          </div>

          {!currentSection.paper_pages && <button
            type="button"
            className={`${styles.highlightToggleBtn} ${
              highlighterActive ? styles.highlightToggleBtnActive : ""
            }`}
            onClick={() => setHighlighterActive((prev) => !prev)}
            title="Toggle text highlighter"
          >
            ✏️ Highlight
          </button>}

          <button
            type="button"
            className={styles.submitExamBtn}
            onClick={() => submitDialog.current?.showModal()}
          >
            Submit Test ➔
          </button>
        </div>
      </header>

      {/* Listening Audio Banner */}
      {activeSkill === "listening" && (
        <section className={styles.audioBanner} aria-label="Audio Controls">
          {(!computedAudioUrl || audioError) && <p role="alert">{computedAudioUrl ? audioError : "فایل صوتی این بخش موجود نیست."}</p>}
          <audio
            ref={audioRef}
            key={currentSection.id}
            onLoadStart={() => {
              setAudioCurrentTime(0);
              setAudioDuration(0);
              setAudioPlaying(false);
              setAudioLoading(false);
              setAudioError(null);
              if (audioRef.current) audioRef.current.volume = audioVolume;
            }}
            src={computedAudioUrl || undefined}
            preload="metadata"
            onTimeUpdate={() => {
              if (audioRef.current) {
                const position = audioRef.current.currentTime;
                if (strict && playback.current[currentSection.id] !== -1)
                  playback.current[currentSection.id] = Math.max(playback.current[currentSection.id] ?? 0, position);
                setAudioCurrentTime(position);
              }
            }}
            onLoadedMetadata={() => {
              if (audioRef.current) {
                setAudioDuration(audioRef.current.duration);
                if (strict && playback.current[currentSection.id] > 0)
                  audioRef.current.currentTime = playback.current[currentSection.id];
              }
              setAudioLoading(false);
            }}
            onWaiting={() => setAudioLoading(true)}
            onPlaying={() => {
              setAudioLoading(false);
              setAudioPlaying(true);
            }}
            onError={() => {
              setAudioLoading(false);
              setAudioPlaying(false);
              setAudioError(audioFailure);
            }}
            onPause={() => { setAudioPlaying(false); setAudioLoading(false); }}
            onEnded={() => {
              if (strict) {
                playback.current[currentSection.id] = -1;
                setCompleted(previous=>[...previous,currentSection.id]);
              }
              setAudioPlaying(false);
            }}
          />

          <div className={styles.audioControlsGroup}>
            <button
              type="button"
              className={styles.audioPlayBtn}
              onClick={togglePlayAudio}
              disabled={!computedAudioUrl || audioLoading || (strict && (audioPlaying || completed.includes(currentSection.id) || !secondsRemaining))}
            >
              {strict && completed.includes(currentSection.id) ? "پایان پخش" : strict && audioPlaying ? "در حال پخش" : audioLoading
                ? "⏳ در حال بارگذاری صوت..."
                : audioPlaying
                ? "⏸ توقف صوت (Pause)"
                : "▶ پخش صوت شنیداری (Play Audio)"}
            </button>

            <span className={styles.audioTimeText}>
              {formatTime(Math.floor(audioCurrentTime))} / {formatTime(Math.floor(audioDuration))}
            </span>

            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem" }}>
              <span>🔊</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audioVolume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className={styles.volumeSlider}
              />
            </label>
          </div>

          <span className={styles.audioNote}>
            {currentSection.passage_title}
          </span>
        </section>
      )}

      {/* Section / Passage Selector Bar */}
      <nav className={styles.sectionTabsBar} aria-label="Passage Selector">
        {activeModule.sections.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            className={`${styles.sectionTabBtn} ${
              activeSectionIdx === idx ? styles.sectionTabBtnActive : ""
            }`}
            onClick={() => {
              setActiveSectionIdx(idx);
              if (sec.questions.length > 0) {
                setActiveQuestionNum(sec.questions[0].question_number);
              }
            }}
          >
            {activeSkill === "reading" && exam.category !== "General"
              ? `Passage ${sec.section_number}`
              : `Section ${sec.section_number}`}
          </button>
        ))}
      </nav>

      {/* Resizable Split-Screen Workspace */}
      <div key={currentSection.id} className={styles.splitScreenArea} style={{ fontSize: fontSizeClass }}>
        {/* Left Pane: Reading Passage or Listening Context */}
        <div
          className={styles.passagePane}
          style={{ width: `${splitWidth}%` }}
          onMouseUp={() => {
            if (highlighterActive) {
              const selection = window.getSelection();
              if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
                const range = selection.getRangeAt(0);
                const passageEl = document.getElementById("ielts-passage-body");
                if (passageEl && passageEl.contains(range.commonAncestorContainer)) {
                  try {
                    const mark = document.createElement("mark");
                    mark.style.backgroundColor = "#fef08a";
                    mark.style.color = "#1e293b";
                    mark.style.padding = "2px 4px";
                    mark.style.borderRadius = "3px";
                    mark.className = "ielts-user-highlight";
                    range.surroundContents(mark);
                    selection.removeAllRanges();
                  } catch {
                    // Cross-node selection fallback
                  }
                }
              }
            }
          }}
        >
          {currentSection.paper_pages ? (
            <ListeningSheet fields={{questions: currentSection.questions, answers, change: handleAnswerChange}} reading={activeSkill === "reading"} pages={currentSection.paper_pages} title={currentSection.passage_title} />
          ) : <>
          <h2 className={styles.passageTitle}>{currentSection.passage_title}</h2>
          <div
            id="ielts-passage-body"
            className={styles.passageBody}
            dangerouslySetInnerHTML={{ __html: currentSection.passage_content }}
          />
          </>}
        </div>

        {/* Resizer Handle */}
        <div
          className={`${styles.resizerBar} ${isDraggingResizer ? styles.resizerBarActive : ""}`}
          onMouseDown={() => setIsDraggingResizer(true)}
          title="Drag to resize panes"
        >
          <div className={styles.resizerIndicator} />
        </div>

        {/* Right Pane: Interactive Questions */}
        <div className={styles.questionsPane}>
          {currentSection.instructions && (
            <div className={styles.instructionsBox}>
              {currentSection.instructions}
            </div>
          )}

          {currentSection.questions.map((q) => {
            const isFlagged = flagged.includes(q.question_number);
            const userAns = answers[q.question_number];
            const choices = q.prompt.startsWith("Roman") ? "i ii iii iv v vi vii viii ix x xi xii xiii xiv".split(" ")
              : q.prompt.startsWith("Letter") || q.answer_group ? [..."ABCDEFGHIJKLMN"] : [];

            return (
              <div
                key={q.id}
                id={`q-item-${q.question_number}`}
                tabIndex={-1}
                className={`${styles.questionCard} ${
                  activeQuestionNum === q.question_number ? styles.questionCardActive : ""
                }`}
                onFocus={() => setActiveQuestionNum(q.question_number)}
                onClick={() => setActiveQuestionNum(q.question_number)}
              >
                <div className={styles.questionHeader}>
                  <span className={styles.questionNumberBadge}>
                    Question {q.question_number}
                  </span>
                  <label className={styles.flagCheckboxLabel}>
                    <input
                      type="checkbox"
                      checked={isFlagged}
                      onChange={() => toggleFlagQuestion(q.question_number)}
                    />
                    <span>{isFlagged ? "🚩 Flagged" : "Review Later"}</span>
                  </label>
                </div>

                {choices.length>0 && activeQuestionNum === q.question_number && <div>
                  <small>Tap or drag · use only options printed on the sheet</small>
                  <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBlock:6}}>
                    {choices.map(choice=><button key={choice} type="button" draggable
                      style={{minWidth:32,padding:4,border:"1px solid #94a3b8",borderRadius:6,cursor:"grab"}}
                      aria-pressed={choice===userAns} onClick={()=>handleAnswerChange(q.question_number,choice)}
                      onDragStart={event=>event.dataTransfer.setData("text/plain",choice)}>{choice}</button>)}
                  </div>
                </div>}
                {/* Question Prompt */}
                <div className={styles.questionPrompt}>
                  {q.question_type === "fill_in_the_blank" ? (
                    // Inline Fill in the blank
                    <div>
                      {q.prompt.split(/(\[blank_\d+\])/g).map((chunk, idx) => {
                        if (/\[blank_\d+\]/.test(chunk)) {
                          return (
                            <input
                              key={idx}
                              type="text"
                              aria-label={`Question ${q.question_number}, blank ${Math.ceil(idx / 2)}`}
                              className={styles.inlineBlankInput}
                              onDragOver={e=>{if(choices.length)e.preventDefault();}}
                              onDrop={e=>{
                                if (!choices.length) return;
                                e.preventDefault();
                                const value = e.dataTransfer.getData("text/plain");
                                if (choices.includes(value)) handleAnswerChange(q.question_number,value);
                              }}
                              maxLength={500} placeholder="Type answer..."
                              value={(userAns as string) || ""}
                              onChange={(e) =>
                                handleAnswerChange(q.question_number, e.target.value)
                              }
                            />
                          );
                        }
                        return <span key={idx}>{chunk}</span>;
                      })}
                    </div>
                  ) : (
                    <span>{q.prompt}</span>
                  )}
                </div>

                {/* Interactive Answer Inputs by Type */}
                {q.question_type === "multiple_choice" && (
                  (() => {
                    const assembled = assembledItems[q.question_number];
                    const renderOptions = assembled
                      ? assembled.options.map((optText, idx) => ({
                          id: ["A", "B", "C", "D"][idx],
                          text: optText,
                        }))
                      : (q.options || []).map((opt) => ({
                          id: typeof opt === "string" ? (opt.includes(")") ? opt.split(")")[0].trim() : opt.slice(0, 1)) : opt.id,
                          text: typeof opt === "string" ? (opt.includes(")") ? opt.split(")").slice(1).join(")").trim() : opt) : opt.text,
                        }));

                    return (
                      <div className={styles.optionsList}>
                        {renderOptions.map((opt) => {
                          const optId = opt.id;
                          const optText = opt.text;
                          const isSelected = userAns === optId;

                          return (
                            <label
                              key={optId}
                              className={`${styles.optionLabel} ${
                                isSelected ? styles.optionLabelSelected : ""
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q_${q.question_number}`}
                                value={optId}
                                checked={isSelected}
                                onChange={() => handleAnswerChange(q.question_number, optId)}
                              />
                              <span>
                                <strong>{optId}.</strong> {optText}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    );
                  })()
                )}

                {q.question_type === "multiple_choice_multiple_answers" && q.options && (
                  <div className={styles.optionsList}>
                    {q.options.map((opt) => {
                      const optId = typeof opt === "string" ? opt : opt.id;
                      const optText = typeof opt === "string" ? opt : opt.text;
                      const arr = Array.isArray(userAns) ? userAns : [];
                      const isSelected = arr.includes(optId);

                      return (
                        <label
                          key={optId}
                          className={`${styles.optionLabel} ${
                            isSelected ? styles.optionLabelSelected : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            value={optId}
                            checked={isSelected}
                            onChange={(e) => {
                              const newArr = e.target.checked
                                ? [...arr, optId]
                                : arr.filter((x) => x !== optId);
                              handleAnswerChange(q.question_number, newArr);
                            }}
                          />
                          <span>
                            <strong>{optId}.</strong> {optText}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {q.question_type === "true_false_not_given" && (
                  <div className={styles.toggleThreeState}>
                    {["True", "False", "Not Given"].map((val) => {
                      const isSelected =
                        typeof userAns === "string" &&
                        userAns.toLowerCase() === val.toLowerCase();

                      return (
                        <button
                          key={val}
                          type="button"
                          className={`${styles.toggleBtn} ${
                            isSelected ? styles.toggleBtnActive : ""
                          }`}
                          aria-pressed={isSelected}
                          onClick={() => handleAnswerChange(q.question_number, isSelected ? "" : val)}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.question_type === "yes_no_not_given" && (
                  <div className={styles.toggleThreeState}>
                    {["Yes", "No", "Not Given"].map((val) => {
                      const isSelected =
                        typeof userAns === "string" &&
                        userAns.toLowerCase() === val.toLowerCase();

                      return (
                        <button
                          key={val}
                          type="button"
                          className={`${styles.toggleBtn} ${
                            isSelected ? styles.toggleBtnActive : ""
                          }`}
                          aria-pressed={isSelected}
                          onClick={() => handleAnswerChange(q.question_number, isSelected ? "" : val)}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                )}

                {(q.question_type === "matching_headings" ||
                  q.question_type === "matching_features") &&
                  q.options && (
                    <select
                      aria-label={`Question ${q.question_number}`}
                      className={styles.selectDropdown}
                      value={(userAns as string) || ""}
                      onChange={(e) =>
                        handleAnswerChange(q.question_number, e.target.value)
                      }
                    >
                      <option value="">-- Choose matching option --</option>
                      {q.options.map((opt) => {
                        const optId = typeof opt === "string" ? opt : opt.id;
                        const optText = typeof opt === "string" ? opt : opt.text;
                        return (
                          <option key={optId} value={optId}>
                            {optId}: {optText}
                          </option>
                        );
                      })}
                    </select>
                  )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Examination Navigation Ribbon */}
      <footer className={styles.examFooter}>
        <div className={styles.footerLeft}>
          <span className={styles.flagSummaryBadge}>
            🚩 {flagged.length} Flagged
          </span>
          <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
            Answered: {answeredCount} / {allQuestions.length}
          </span>
        </div>

        {/* 1..40 Pagination Grid */}
        <div className={styles.footerCenter}>
          {allQuestions.map((q: IeltsQuestion) => {
            const hasAns =
              Boolean(String(answers[q.question_number] ?? "").trim());
            const isFlag = flagged.includes(q.question_number);
            const isActive = activeQuestionNum === q.question_number;

            return (
              <button
                key={q.id}
                type="button"
                className={`${styles.qNumBtn} ${
                  hasAns ? styles.qNumAnswered : ""
                } ${isFlag ? styles.qNumFlagged : ""} ${
                  isActive ? styles.qNumActive : ""
                }`}
                onClick={() => jumpToQuestion(q.question_number)}
                title={`Question ${q.question_number} ${
                  hasAns ? "(Answered)" : "(Unanswered)"
                }`}
              >
                {q.question_number}
              </button>
            );
          })}
        </div>

        {/* Navigation Arrows */}
        <div className={styles.footerRight}>
          <button
            type="button"
            className={styles.navArrowBtn}
            onClick={() => {
              if (activeQuestionNum > 1) {
                jumpToQuestion(activeQuestionNum - 1);
              }
            }}
            disabled={activeQuestionNum <= 1}
          >
            ◀ Back
          </button>
          <button
            type="button"
            className={styles.navArrowBtn}
            onClick={() => {
              if (activeQuestionNum < allQuestions.length) {
                jumpToQuestion(activeQuestionNum + 1);
              }
            }}
            disabled={activeQuestionNum >= allQuestions.length}
          >
            Next ▶
          </button>
        </div>
      </footer>

      {/* Submission Warning Modal */}
        <dialog ref={submitDialog} aria-labelledby="finish-title" style={{ margin: "auto", border: 0, padding: 0 }}>
          <div className={styles.modalBox}>
            <h3 id="finish-title" className={styles.modalTitle}>تأیید پایان و ثبت آزمون</h3>
            <p className={styles.modalMessage}>
              پاسخ‌های این تمرین نهایی شوند؟ پس از ثبت، کارنامه تمرینی و نمره تخمینی نمایش داده می‌شود.
            </p>

            <div className={styles.modalStatsGrid}>
              <div className={styles.modalStatCard}>
                <div className={styles.modalStatNum}>{answeredCount}</div>
                <div className={styles.modalStatLabel}>پاسخ داده شده</div>
              </div>
              <div className={styles.modalStatCard}>
                <div
                  className={styles.modalStatNum}
                  style={{ color: unansweredCount > 0 ? "#dc2626" : "#16a34a" }}
                >
                  {unansweredCount}
                </div>
                <div className={styles.modalStatLabel}>بی‌پاسخ (رها شده)</div>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div
                style={{
                  background: "#fef2f2",
                  color: "#991b1b",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  marginBottom: "20px",
                }}
              >
                ⚠️ شما {unansweredCount} سوال بی‌پاسخ دارید. در آزمون آیلتس نمره منفی وجود ندارد؛ پیشنهاد می‌شود به تمامی سوالات پاسخ دهید.
              </div>
            )}

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalCancelBtn}
                onClick={() => submitDialog.current?.close()}
                disabled={submitting}
              >
                ادامه آزمون
              </button>
              <button
                type="button"
                className={styles.modalConfirmBtn}
                onClick={handleSubmitExam}
                disabled={submitting}
              >
                {submitting ? "در حال تصحیح..." : "ثبت نهایی و دریافت کارنامه ➔"}
              </button>
            </div>
          </div>
        </dialog>
    </div>
  );
}
