'use client';

import { Feedback, VoiceReview } from "@/components/ielts/Feedback";
import { ListeningSheet } from "@/components/ielts/ListeningSheet";
import { Interview } from "@/components/ielts/Interview";
import { Button } from "@endoora/ui";

import { usePracticeDraftSave } from "@/lib/use-practice-draft-save";
import { EndooraApiError, endooraApi } from "@/lib/endoora-api";
import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./ielts-speaking.module.css";
import {
  fetchSpeakingPrompts,
  saveSpeakingDraft,
  fetchSpeakingDraft,
  IELTSSpeakingPrompt,
  DEFAULT_SPEAKING_FALLBACK_PROMPT,
  MANDATORY_IELTS_DISCLAIMER_TEXT,
} from "../../../../lib/ielts-speaking";
import { PublicShell } from "../../../../components/marketing/PublicShell";
import { IeltsAuthGate } from "@/components/ielts/IeltsAuthGate";
import { SpectrogramPronunciationLab } from "@/components/phonetics/SpectrogramPronunciationLab";
import { getSpeechRecognitionCtor } from "@/lib/speech-recognition";

const NUM_METER_BARS = 24;

function IELTSSpeakingRoom() {
  const searchParams = useSearchParams();
  return <IELTSSpeakingRoomContent key={searchParams.toString()} searchParams={searchParams} />;
}

function IELTSSpeakingRoomContent({ searchParams }: { searchParams: URLSearchParams }) {
  const [practiceSet, setPracticeSet] = useState<string>();
  const draftIdParam = searchParams.get("draftId");
  const examIdParam = searchParams.get("examId") || searchParams.get("testId");
  const queryString = searchParams.toString();
  const returnPath = queryString ? `/ielts/speaking?${queryString}` : "/ielts/speaking";

  const [prompts, setPrompts] = useState<IELTSSpeakingPrompt[]>([DEFAULT_SPEAKING_FALLBACK_PROMPT]);
  const [activePart, setActivePart] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(true);
  const [initialKey, setInitialKey] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);

  // Consent & hardware state
  const [showConsentModal, setShowConsentModal] = useState(true);
  const [useTextFallback, setUseTextFallback] = useState(false);
  const [recordingError, setRecordingError] = useState(false);
  const [transcribe, setTranscribe] = useState(false);
  const consentDialog = useRef<HTMLDialogElement>(null);
  const transcriptInput = useRef<HTMLTextAreaElement>(null);
  const [phoneticsLabSentence, setPhoneticsLabSentence] = useState<string | null>(null);

  // Draft telemetry & content
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [recorded, setRecorded] = useState<number[]>([]);
  const [savingClip, setSavingClip] = useState(false);
  const [clipError, setClipError] = useState("");
  const [clips, setClips] = useState<Record<number, Blob>>({});
  const hasLocalClip = Object.keys(clips).length > 0;

  useEffect(() => {
    if (!hasLocalClip) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasLocalClip]);

  // Part 1
  const [part1Transcript, setPart1Transcript] = useState("");
  const [part1Duration, setPart1Duration] = useState(0);
  const [part1AudioUrl, setPart1AudioUrl] = useState<string | null>(null);

  // Part 2 Cue Card
  const [part2PrepNotes, setPart2PrepNotes] = useState("");
  const [part2PrepSeconds, setPart2PrepSeconds] = useState(60);
  const [prepTimerActive, setPrepTimerActive] = useState(false);
  const [part2Transcript, setPart2Transcript] = useState("");
  const [part2Duration, setPart2Duration] = useState(0);
  const [part2AudioUrl, setPart2AudioUrl] = useState<string | null>(null);

  // Part 3
  const [part3Transcript, setPart3Transcript] = useState("");
  const [part3Duration, setPart3Duration] = useState(0);
  const [part3AudioUrl, setPart3AudioUrl] = useState<string | null>(null);

  // Recording hardware state
  const [recordingState, setRecordingState] = useState<"idle" | "starting" | "recording" | "recorded">("idle");
  const [meterLevels, setMeterLevels] = useState<number[]>(Array(NUM_METER_BARS).fill(4));
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const requestId = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const speechRecRef = useRef<any>(null);

  // Exam clock (14 minutes total standard duration)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(14 * 60);

  // Accessibility
  const [fontScale, setFontScale] = useState<"standard" | "large" | "xl">("standard");
  const [contrastTheme, setContrastTheme] = useState<"standard" | "dark">("standard");

  // Current prompt
  const currentPrompt = prompts[0] || DEFAULT_SPEAKING_FALLBACK_PROMPT;

  function releaseMicrophone() {
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    const context = audioContextRef.current;
    if (context && context.state !== "closed") void context.close().catch(() => {});
    audioContextRef.current = null;
    const recognizer = speechRecRef.current;
    if (recognizer) {
      recognizer.onresult = null;
      try { recognizer.abort(); } catch { /* already stopped */ }
      speechRecRef.current = null;
    }
  }

  useEffect(() => () => {
    requestId.current++;
    const recorder = mediaRecorderRef.current;
    if (recorder) {
      recorder.onstop = null;
      if (recorder.state !== "inactive") recorder.stop();
    }
    releaseMicrophone();
  }, []);

  useEffect(() => () => { if (part1AudioUrl) URL.revokeObjectURL(part1AudioUrl); }, [part1AudioUrl]);
  useEffect(() => () => { if (part2AudioUrl) URL.revokeObjectURL(part2AudioUrl); }, [part2AudioUrl]);
  useEffect(() => () => { if (part3AudioUrl) URL.revokeObjectURL(part3AudioUrl); }, [part3AudioUrl]);

  useEffect(() => {
    if (loading || loadError) return;
    if (showConsentModal) consentDialog.current?.showModal();
    else transcriptInput.current?.focus({ preventScroll: true });
  }, [loading, loadError, showConsentModal]);

  useEffect(() => {
    async function init() {
      try {
        let [prompt] = await fetchSpeakingPrompts(examIdParam || undefined);
        if (!prompt) throw new Error("Missing speaking prompt");
        setPrompts([prompt]);
        const setId = examIdParam ? prompt.test_id ?? undefined : undefined;
        setPracticeSet(setId);
        const draft = await fetchSpeakingDraft(draftIdParam || undefined, setId).catch((err) => {
          if (err instanceof EndooraApiError) {
            if (!draftIdParam && err.status === 404) return null;
            if (err.status === 401 || err.status === 403) {
              setAuthRequired(true);
            }
          }
          throw err;
        });
        if (draftIdParam && draft?.status !== "draft") throw new Error("Draft unavailable");
        if (!examIdParam && draft?.practice_set) {
          [prompt] = await fetchSpeakingPrompts(draft.practice_set);
        }
        const matches = draft && (!setId || draft.practice_set === setId) && draft.part2_cue_card_prompt.trim() === prompt.part2.cue_card_prompt.trim()
          && JSON.stringify(draft.part1_questions) === JSON.stringify(prompt.part1.questions)
          && JSON.stringify(draft.part2_bullet_points) === JSON.stringify(prompt.part2.bullet_points)
          && JSON.stringify(draft.part3_questions) === JSON.stringify(prompt.part3.questions);
        if (draftIdParam && examIdParam && !matches) throw new Error("Different exam");
        if (draft && (!examIdParam || matches)) {
          setPracticeSet(draft.practice_set);
          setPrompts([{
            ...prompt, sheets: matches ? prompt.sheets : undefined,
            part1: { ...prompt.part1, title: draft.part1_prompt_title || prompt.part1.title,
              questions: draft.part1_questions.length ? draft.part1_questions : prompt.part1.questions },
            part2: { ...prompt.part2, title: draft.part2_cue_card_title || prompt.part2.title,
              cue_card_prompt: draft.part2_cue_card_prompt || prompt.part2.cue_card_prompt,
              bullet_points: draft.part2_bullet_points.length ? draft.part2_bullet_points : prompt.part2.bullet_points },
            part3: { ...prompt.part3, title: draft.part3_prompt_title || prompt.part3.title,
              questions: draft.part3_questions.length ? draft.part3_questions : prompt.part3.questions },
          }]);
          setInitialKey(JSON.stringify([draft.part1_transcript, draft.part2_transcript, draft.part3_transcript, draft.part2_prep_notes]));
          setSubmissionId(draft.id);
          setRecorded(draft.recorded_parts ?? []);
          setPart1Transcript(draft.part1_transcript || "");
          setPart1Duration(draft.part1_duration_seconds || 0);
          setPart2PrepNotes(draft.part2_prep_notes || "");
          setPart2Transcript(draft.part2_transcript || "");
          setPart2Duration(draft.part2_duration_seconds || 0);
          setPart3Transcript(draft.part3_transcript || "");
          setPart3Duration(draft.part3_duration_seconds || 0);
          const elapsed = draft.part1_duration_seconds + draft.part2_duration_seconds + draft.part3_duration_seconds;
          setSecondsRemaining(Math.max(0, 14 * 60 - elapsed));
        } else {
          setInitialKey(JSON.stringify(["", "", "", ""]));
        }
      } catch {
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [draftIdParam, examIdParam]);

  // Overall Exam Clock Countdown
  useEffect(() => {
    if (loading || showConsentModal || secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [loading, showConsentModal, secondsRemaining]);

  // Part 2 Prep Countdown
  useEffect(() => {
    if (!prepTimerActive || part2PrepSeconds <= 0) return;
    const timer = setInterval(() => {
      setPart2PrepSeconds((s) => {
        if (s <= 1) {
          setPrepTimerActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [prepTimerActive, part2PrepSeconds]);

  const draftSave = usePracticeDraftSave({
    initialKey,
    contentKey: JSON.stringify([part1Transcript, part2Transcript, part3Transcript, part2PrepNotes]),
    payload: {
      submission_id: submissionId,
      practice_set: practiceSet,
      part1_prompt_title: currentPrompt.part1.title, part1_questions: currentPrompt.part1.questions,
      part1_transcript: part1Transcript, part1_duration_seconds: part1Duration,
      part2_cue_card_title: currentPrompt.part2.title, part2_cue_card_prompt: currentPrompt.part2.cue_card_prompt,
      part2_bullet_points: currentPrompt.part2.bullet_points, part2_prep_notes: part2PrepNotes,
      part2_transcript: part2Transcript, part2_duration_seconds: part2Duration,
      part3_prompt_title: currentPrompt.part3.title, part3_questions: currentPrompt.part3.questions,
      part3_transcript: part3Transcript, part3_duration_seconds: part3Duration,
    },
    save: saveSpeakingDraft,
    onSaved: (result) => { setSubmissionId(result.submission_id); },
  });
  async function storeAudio(remove = false) {
    const part = activePart;
    if (savingClip) return;
    setSavingClip(true);
    setClipError("");
    try {
      const id = submissionId ?? (await draftSave.ensureSaved())?.submission_id;
      if (!id) throw new Error("Missing draft");
      const path = `/ielts/speaking/draft/${id}/audio/${part}/`;
      if (remove) {
        await endooraApi(path, { method: "DELETE" });
        setRecorded(previous => previous.filter(value => value !== part));
      } else {
        const form = new FormData();
        form.append("audio", clips[part], "recording");
        await endooraApi(path, { method: "POST", body: form });
        setRecorded(previous => [...new Set([...previous, part])]);
      }
      setClips(previous => {
        const remaining = { ...previous };
        delete remaining[part];
        return remaining;
      });
      if (part === 1) setPart1AudioUrl(null);
      else if (part === 2) setPart2AudioUrl(null);
      else setPart3AudioUrl(null);
    } catch {
      setClipError("تغییر فایل صوتی تأیید نشد. دوباره تلاش کنید.");
    } finally {
      setSavingClip(false);
    }
  }

  const handleDeclineConsent = () => {
    setShowConsentModal(false);
    setUseTextFallback(true);
  };

  const startRecording = async () => {
    const id = ++requestId.current;
    setRecordingState("starting");
    setRecordingError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (requestId.current !== id) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      // Setup Web Audio Analyser
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          analyser.getByteFrequencyData(dataArray);
          const barCount = NUM_METER_BARS;
          const step = Math.floor(dataArray.length / barCount);
          const newLevels: number[] = [];
          for (let i = 0; i < barCount; i++) {
            const val = dataArray[i * step] || 0;
            const height = Math.max(4, Math.min(48, Math.round((val / 255) * 48)));
            newLevels.push(height);
          }
          setMeterLevels(newLevels);
          animationFrameRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      }

      // Setup MediaRecorder
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };

      mediaRecorder.onerror = () => {
        mediaRecorder.onstop = null;
        if (mediaRecorderRef.current !== mediaRecorder) return;
        releaseMicrophone();
        setRecordingState("idle");
        setRecordingError(true);
      };
      mediaRecorder.onstop = () => {
        if (mediaRecorderRef.current === mediaRecorder) releaseMicrophone();
        if (!chunks.length) {
          if (id !== requestId.current) return;
          setRecordingState("idle");
          setRecordingError(true);
          return;
        }
        if (id === requestId.current) setRecordingState("recorded");
        const blob = new Blob(chunks, { type: mediaRecorder.mimeType || chunks[0].type });
        setClips(previous => ({ ...previous, [activePart]: blob }));
        const url = URL.createObjectURL(blob);
        if (activePart === 1) {
          setPart1AudioUrl(url);
        } else if (activePart === 2) {
          setPart2AudioUrl(url);
        } else {
          setPart3AudioUrl(url);
        }
      };

      mediaRecorder.start(250);
      setRecordingState("recording");
      if (activePart === 1) setPart1Duration(0);
      else if (activePart === 2) setPart2Duration(0);
      else setPart3Duration(0);

      // Setup domestic faster-whisper Speech Recognition
      if (transcribe && !activeTranscript.trim()) {
        const SpeechRec = getSpeechRecognitionCtor();
        if (SpeechRec) {
          try {
            const recognizer = new SpeechRec();
            recognizer.lang = "en-US";
            recognizer.continuous = true;
            recognizer.interimResults = true;
            recognizer.onresult = (e) => {
              let text = "";
              for (let i = 0; i < e.results.length; i++) {
                text += e.results[i][0].transcript + " ";
              }
              const clean = text.trim();
              if (clean) {
                if (activePart === 1) setPart1Transcript(clean);
                else if (activePart === 2) setPart2Transcript(clean);
                else setPart3Transcript(clean);
              }
            };
            recognizer.start();
            speechRecRef.current = recognizer;
          } catch {
            // SpeechRec fallback
          }
        }
      }

      const started = window.performance.now();
      recordingTimerRef.current = setInterval(() => {
        if (activePart === 1) setPart1Duration((d) => d + 1);
        else if (activePart === 2) {
          const seconds = Math.round((window.performance.now() - started)/1000);
          setPart2Duration(Math.min(120, seconds));
          if (seconds >= 120 && mediaRecorderRef.current === mediaRecorder) stopRecording();
        }
        else setPart3Duration((d) => d + 1);
      }, 1000);
    } catch {
      if (id !== requestId.current) return;
      releaseMicrophone();
      setRecordingState("idle");
      setRecordingError(true);
    }
  };

  // Stop Audio Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    releaseMicrophone();
    setMeterLevels(Array(NUM_METER_BARS).fill(4));
    setRecordingState("idle");
  };

  // Switch between Part 1, 2, 3
  const handleSelectPart = (part: 1 | 2 | 3) => {
    requestId.current++;
    if (recordingState === "recording") {
      stopRecording();
    }
    setActivePart(part);
    setRecordingState("idle");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const preview = activePart === 1 ? part1AudioUrl : activePart === 2 ? part2AudioUrl : part3AudioUrl;
  const activeAudioUrl = preview || (recorded.includes(activePart)
    ? `/backend/api/ielts/speaking/draft/${submissionId}/audio/${activePart}/` : null);
  const activeDuration = activePart === 1 ? part1Duration : activePart === 2 ? part2Duration : part3Duration;
  const activeTranscript = activePart === 1 ? part1Transcript : activePart === 2 ? part2Transcript : part3Transcript;
  const setActiveTranscript = (val: string) => {
    if (speechRecRef.current) {
      speechRecRef.current.onresult = null;
      speechRecRef.current.abort();
      speechRecRef.current = null;
    }
    if (activePart === 1) setPart1Transcript(val);
    else if (activePart === 2) setPart2Transcript(val);
    else setPart3Transcript(val);
  };

  const containerClass = `${styles.container} ${contrastTheme === "dark" ? styles.containerDark : ""} ${
    fontScale === "large" ? styles.fontLarge : fontScale === "xl" ? styles.fontXl : ""
  }`;

  if (loadError || loading) {
    return (
      <PublicShell locale="fa" currentPath="/ielts/speaking">
        {loadError ? (
          <IeltsAuthGate
            mode={authRequired ? "auth" : "error"}
            title={
              authRequired
                ? "برای ورود به اتاق شبیه‌ساز مکالمه وارد حساب شوید"
                : "بارگذاری تمرین مکالمه ممکن نشد"
            }
            description={
              authRequired
                ? "برای شروع شبیه‌ساز مکالمه آیلتس و ذخیره صدا و متن پاسخ‌ها در حساب کاربری، وارد شوید یا حساب رایگان بسازید."
                : "بارگذاری پیش‌نویس ممکن نشد. اتصال به سرور یا نشانی صفحه را بررسی کرده و دوباره تلاش کنید."
            }
            returnPath={returnPath}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <p role="status" style={{ padding: "3rem", textAlign: "center" }}>در حال بارگذاری تمرین…</p>
        )}
      </PublicShell>
    );
  }

  return (
    <PublicShell locale="fa" currentPath="/ielts/speaking">
      <p role="note" lang="fa" dir="rtl">متن به‌صورت خودکار ذخیره می‌شود. برای نگهداری صدا در حساب، پس از ضبط «ذخیره صدا» را بزنید.</p>
      <Feedback skill="speaking" texts={[part1Transcript,part2Transcript,part3Transcript]}
        urls={[part1AudioUrl,part2AudioUrl,part3AudioUrl].map((local,i)=>local ||
          (submissionId && recorded.includes(i+1) ? "/backend/api/ielts/speaking/draft/"+submissionId+"/audio/"+(i+1)+"/" : ""))}
        prompts={[currentPrompt.part1.questions.join(" "),
          [currentPrompt.part2.cue_card_prompt,...currentPrompt.part2.bullet_points].join(" "),
          currentPrompt.part3.questions.join(" ")]}
        durations={[part1Duration,part2Duration,part3Duration]} />
      {activeAudioUrl && <VoiceReview key={activeAudioUrl} url={activeAudioUrl} />}
      <div className={containerClass}>
        {/* Exam Header */}
        <div className={styles.examHeader} role="region" aria-label="شبیه‌ساز مکالمه آیلتس">
        <div className={styles.examHeaderInner}>
          <div className={styles.candidateInfo}>
            <h1 className={styles.examTitle}>اتاق شبیه‌ساز مکالمه کامپیوتری آیلتس (CD-IELTS Speaking)</h1>
            <span className={styles.candidateSubtitle}>
              آزمون ۳ قسمتی استاندارد شامل مصاحبه آشنایی، ارائه کارت موضوع (Cue Card) و بحث تحلیلی انتزاعی
            </span>
          </div>

          {/* Global Interview Countdown Timer */}
          <div
            className={`${styles.timerBox} ${
              secondsRemaining < 180 ? styles.timerDanger : secondsRemaining < 300 ? styles.timerWarning : ""
            }`}
            aria-label="زمان باقی‌مانده آزمون"
          >
            <span>⏱️</span>
            <span>{secondsRemaining ? formatTime(secondsRemaining) : "پایان زمان پیشنهادی"}</span>
          </div>

          {/* Header Accessibility & Actions */}
          <div className={styles.headerActions}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={styles.iconBtn}
              onClick={() => setContrastTheme(contrastTheme === "dark" ? "standard" : "dark")}
              title="تغییر کنتراست پوسته"
            >
              {contrastTheme === "dark" ? "☀️ روز" : "🌙 شب"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={styles.iconBtn}
              onClick={() => {
                if (fontScale === "standard") setFontScale("large");
                else if (fontScale === "large") setFontScale("xl");
                else setFontScale("standard");
              }}
              title="تغییر اندازه قلم"
            >
              اندازه متن ({fontScale})
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className={styles.submitBtn}
              onClick={draftSave.retry}
              loading={draftSave.state === "saving"}
              disabled={!draftSave.canSave}
            >
              ذخیره متن پاسخ
            </Button>
          </div>
        </div>
      </div>

      {/* 78rem Aligned Exam Body */}
      <div className={styles.examBody}>
        {/* Mandatory IELTS Trademark Disclaimer */}
        <aside className={styles.disclaimerBar} role="note">
          <span className={styles.disclaimerBadge}>سلب مسئولیت قانونی</span>
          <span>{MANDATORY_IELTS_DISCLAIMER_TEXT}</span>
        </aside>

        {/* Part Selection Tabs */}
        <nav className={styles.tabsBar} aria-label="Speaking Parts Navigation">
          <Button
            type="button"
            variant={activePart === 1 ? "primary" : "secondary"}
            className={`${styles.tabBtn} ${activePart === 1 ? styles.tabBtnActive : ""}`}
            onClick={() => handleSelectPart(1)}
          >
            <span>پارت ۱: احوال‌پرسی و سوالات عمومی</span>
            <span className={styles.tabPill}>۴-۵ دقیقه</span>
          </Button>

          <Button
            type="button"
            variant={activePart === 2 ? "primary" : "secondary"}
            className={`${styles.tabBtn} ${activePart === 2 ? styles.tabBtnActive : ""}`}
            onClick={() => handleSelectPart(2)}
          >
            <span>پارت ۲: صحبت ۲ دقیقه‌ای (Cue Card)</span>
            <span className={styles.tabPill}>۱ دقیقه تفکر + ۲ دقیقه صحبت</span>
          </Button>

          <Button
            type="button"
            variant={activePart === 3 ? "primary" : "secondary"}
            className={`${styles.tabBtn} ${activePart === 3 ? styles.tabBtnActive : ""}`}
            onClick={() => handleSelectPart(3)}
          >
            <span>پارت ۳: بحث عمیق و تحلیلی</span>
            <span className={styles.tabPill}>۴-۵ دقیقه</span>
          </Button>
        </nav>

        {/* Main Simulation Workspace */}
        <main className={styles.workspace}>
          {/* Left Pane: Prompt & Guidelines */}
          <section className={styles.promptPane} aria-label="Speaking Prompt Pane">
            <Interview key={activePart} part={activePart} recording={recordingState !== "idle" && recordingState !== "recorded"}
              prompts={activePart === 1 ? currentPrompt.part1.questions : activePart === 3 ? currentPrompt.part3.questions :
                [currentPrompt.part2.cue_card_prompt, ...currentPrompt.part2.bullet_points]} />
            {currentPrompt.sheets?.[activePart-1] && <details>
              <summary>مشاهدهٔ صفحهٔ کتاب</summary>
              <ListeningSheet task key={activePart} title={currentPrompt.title} pages={[currentPrompt.sheets[activePart-1]]} />
            </details>}
            {activePart === 1 && (
              <div className={styles.promptCard}>
                <div className={styles.promptHeaderLtr} lang="en" dir="ltr">
                  <h2 className={styles.promptTitle}>{currentPrompt.part1.title}</h2>
                  <p className={styles.promptInstructions}>{currentPrompt.part1.instructions}</p>
                </div>
                <div className={styles.questionsList}>
                  {currentPrompt.part1.questions.map((q, idx) => (
                    <div key={idx} className={styles.questionItem} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                      <span className={styles.questionBadge}>سوال {idx + 1}:</span>
                      <span className={styles.questionText} lang="en" dir="ltr">{q}</span>
                      <button
                        type="button"
                        onClick={() => setPhoneticsLabSentence(q)}
                        title="سنجش تلفظ با طیف‌نگاره صوتی (Neural GOP)"
                        style={{
                          padding: "0.2rem 0.6rem",
                          fontSize: "0.75rem",
                          borderRadius: "6px",
                          background: "rgba(99, 102, 241, 0.12)",
                          color: "#4f46e5",
                          border: "1px solid rgba(99, 102, 241, 0.3)",
                          cursor: "pointer",
                          fontWeight: 700
                        }}
                      >
                        ⚡ سنجش تلفظ با طیف‌نگاره
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePart === 2 && (
              <div className={styles.cueCard}>
                <div className={styles.cueCardHeader}>
                  <span className={styles.cueCardKicker}>Candidate Task Card (Cue Card)</span>
                  <span className={styles.cueCardTimeHint}>
                    زمان آماده‌سازی: ۱ دقیقه | صحبت: ۱ تا ۲ دقیقه
                  </span>
                </div>
                <div className={styles.cueCardContent} lang="en" dir="ltr">
                  <h2 className={styles.promptTitle}>{currentPrompt.part2.title}</h2>
                  <p className={styles.cueCardPrompt}>
                    {currentPrompt.part2.cue_card_prompt}
                  </p>
                  <ul className={styles.bulletList}>
                    {currentPrompt.part2.bullet_points.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                  <div style={{ marginTop: "0.75rem" }}>
                    <button
                      type="button"
                      onClick={() => setPhoneticsLabSentence(currentPrompt.part2.cue_card_prompt)}
                      title="سنجش تلفظ با طیف‌نگاره صوتی (Neural GOP)"
                      style={{
                        padding: "0.3rem 0.75rem",
                        fontSize: "0.8rem",
                        borderRadius: "6px",
                        background: "rgba(99, 102, 241, 0.12)",
                        color: "#4f46e5",
                        border: "1px solid rgba(99, 102, 241, 0.3)",
                        cursor: "pointer",
                        fontWeight: 700
                      }}
                    >
                      ⚡ تمرین و سنجش تلفظ تاپیک Cue Card
                    </button>
                  </div>
                </div>

                {/* 1-Minute Prep Countdown Widget */}
                <div className={`${styles.prepWidget} ${prepTimerActive ? styles.prepWidgetActive : ""}`}>
                  <div>
                    <strong style={{ fontSize: "var(--font-size-sm)" }}>زمان آماده‌سازی و نت‌برداری (۱ دقیقه):</strong>
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-muted)" }}>
                      برای تمام بولت‌ها کلیدواژه یادداشت کنید.
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <span className={styles.prepTimerDigits}>{formatTime(part2PrepSeconds)}</span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className={styles.iconBtn}
                      onClick={() => setPrepTimerActive(!prepTimerActive)}
                    >
                      {prepTimerActive ? "توقف" : "شروع ۱ دقیقه"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className={styles.iconBtn}
                      onClick={() => {
                        setPrepTimerActive(false);
                        setPart2PrepSeconds(60);
                      }}
                    >
                      بازنشانی
                    </Button>
                  </div>
                </div>

                {/* Scratchpad Notes */}
                <textarea
                  className={styles.prepNotesBox}
                  placeholder="یادداشت‌های ۱ دقیقه‌ای شما (کلمات کلیدی برای بولت‌ها)..."
                  value={part2PrepNotes}
                  onChange={(e) => setPart2PrepNotes(e.target.value)}
                  aria-label="یادداشت‌های آماده‌سازی پارت ۲"
                />
              </div>
            )}

            {activePart === 3 && (
              <div className={styles.promptCard}>
                <div className={styles.promptHeaderLtr} lang="en" dir="ltr">
                  <h2 className={styles.promptTitle}>{currentPrompt.part3.title}</h2>
                  <p className={styles.promptInstructions}>{currentPrompt.part3.instructions}</p>
                </div>
                <div className={styles.questionsList}>
                  {currentPrompt.part3.questions.map((q, idx) => (
                    <div key={idx} className={styles.questionItem} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                      <span className={styles.questionBadge}>سوال تحلیلی {idx + 1}:</span>
                      <span className={styles.questionText} lang="en" dir="ltr">{q}</span>
                      <button
                        type="button"
                        onClick={() => setPhoneticsLabSentence(q)}
                        title="سنجش تلفظ با طیف‌نگاره صوتی (Neural GOP)"
                        style={{
                          padding: "0.2rem 0.6rem",
                          fontSize: "0.75rem",
                          borderRadius: "6px",
                          background: "rgba(99, 102, 241, 0.12)",
                          color: "#4f46e5",
                          border: "1px solid rgba(99, 102, 241, 0.3)",
                          cursor: "pointer",
                          fontWeight: 700
                        }}
                      >
                        ⚡ سنجش تلفظ با طیف‌نگاره
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

        {/* Right Pane: Audio Recording & Transcript Review Console */}
        <section className={styles.consolePane} aria-label="Audio Recording Console">
          {!useTextFallback && <div className={styles.recorderCard}>
            <div className={styles.recorderHeader}>
              <strong style={{ fontSize: "var(--font-size-sm)" }}>
                🎙️ کنسول ضبط صدای پاسخ داوطلب (پارت {activePart})
                {recordingState === "recording" && (
                  <span style={{ fontSize: "var(--font-size-meta)", color: "var(--color-success-text)", marginInlineStart: "var(--space-2)" }}>
                    ● میکروفون مجاز
                  </span>
                )}
              </strong>
              <span
                className={`${styles.recordingStateBadge} ${
                  recordingState === "recording"
                    ? styles.badgeRecording
                    : recordingState === "recorded"
                    ? styles.badgeRecorded
                    : styles.badgeIdle
                }`}
              >
                {recordingState === "recording"
                  ? "🔴 در حال ضبط صدا..."
                  : recordingState === "recorded"
                  ? "✓ صدا با موفقیت ضبط شد"
                  : recordingState === "starting" ? "در انتظار مجوز میکروفون…" : "در انتظار شروع"}
              </span>
            </div>

            {/* 24 Frequency Meter Bars */}
            <div className={styles.meterContainer} aria-label="نشانگر زنده فرکانس و وضوح میکروفون">
              {meterLevels.map((lvl, i) => (
                <div
                  key={i}
                  className={styles.meterBar}
                  style={{
                    blockSize: `${lvl}px`,
                    opacity: recordingState === "recording" ? 1 : 0.4,
                  }}
                />
              ))}
            </div>

            {/* Recording Controls */}
            <div className={styles.controlsRow}>
              {recordingState !== "recording" ? (
                <Button
                  type="button"
                  variant="primary"
                  className={`${styles.micBtn} ${styles.micBtnStart}`}
                  disabled={recordingState === "starting" || savingClip}
                  onClick={startRecording}
                >
                  <span>🎤</span>
                  <span>شروع ضبط صدای پارت {activePart}</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  className={`${styles.micBtn} ${styles.micBtnStop}`}
                  onClick={stopRecording}
                >
                  <span>⏹️</span>
                  <span>توقف ضبط ({formatTime(activeDuration)})</span>
                </Button>
              )}

              <span style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                مدت پاسخ: {formatTime(activeDuration)}
              </span>
            </div>

            {/* Audio Playback Player */}
            {activeAudioUrl && (
              <div>
                <span style={{ fontSize: "var(--font-size-xs)", fontWeight: 700 }}>
                  بازشنوایی و کنترل کیفیت ضبط صدای پارت {activePart}:
                </span>
                <audio controls aria-label={`Recording part ${activePart}`} src={activeAudioUrl} className={styles.audioPlayer}>
                  مرورگر شما از پخش مستقیم فایل صوتی پشتیبانی نمی‌کند.
                </audio>
                {preview ? (
                  <Button type="button" disabled={savingClip || recordingState === "recording" || draftSave.busy}
                    onClick={() => storeAudio()}>
                    {recorded.includes(activePart) ? "جایگزینی صدای ذخیره‌شده" : "ذخیره صدا"} · Save audio
                  </Button>
                ) : (
                  <>
                    <p role="status">صدا در حساب ذخیره شده است.</p>
                    <Button type="button" disabled={savingClip} onClick={() => {
                      if (window.confirm("فایل صوتی این بخش حذف شود؟")) void storeAudio(true);
                    }}>حذف صدای ذخیره‌شده</Button>
                  </>
                )}
              </div>
            )}
            {clipError && <p role="alert">{clipError}</p>}
            {recordingError && (
              <p role="alert">ضبط صدا ممکن نشد. مجوز میکروفون را بررسی کنید یا پاسخ را تایپ کنید.</p>
            )}
          </div>}

          {/* Real-time Editable Transcript Review Box */}
          <div className={styles.transcriptCard}>
            <div className={styles.transcriptTitleRow}>
              <div>
                <strong style={{ fontSize: "var(--font-size-sm)" }}>
                  📝 متن پاسخ (Transcript)
                </strong>
                <p style={{ margin: 0, fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                  متن پاسخ خود را تایپ یا ویرایش کنید. ذخیره صدا اختیاری است.
                </p>
              </div>
            </div>

            <textarea
              className={styles.transcriptTextarea}
              ref={transcriptInput}
              lang="en"
              dir="ltr"
              placeholder="متن پاسخ خود را اینجا بنویسید…"
              value={activeTranscript}
              onChange={(e) => setActiveTranscript(e.target.value)}
              aria-label={`متن پاسخ پارت ${activePart} · Speaking transcript part ${activePart}`}
            />
          </div>
        </section>
      </main>
      </div>

      {/* Footer Info & Autosave Indicator */}
      <div className={styles.footerBar} role="region" aria-label="نوار وضعیت و ذخیره‌سازی آزمون مکالمه">
        <div className={styles.footerBarInner}>
          <div className={styles.autosaveIndicator}>
            <span>💾</span>
            <span role="status" lang="fa">
              {draftSave.state === "pending" && "تغییرات هنوز ذخیره نشده‌اند."}
              {draftSave.state === "saving" && "در حال ذخیره…"}
              {draftSave.state === "saved" && "متن پاسخ در حساب شما ذخیره شد."}
              {draftSave.state === "error" && "ذخیره تأیید نشد. صفحه را نبندید."}
              {draftSave.state === "idle" && (submissionId ? "پیش‌نویس بازیابی شد." : "در انتظار پاسخ…")}
            </span>
            {draftSave.state === "error" && <Button type="button" onClick={draftSave.retry}>تلاش دوباره برای ذخیره</Button>}
          </div>
          <div>
            <span>پارت ۱: {part1Transcript.split(/\s+/).filter(Boolean).length} کلمه | </span>
            <span>پارت ۲: {part2Transcript.split(/\s+/).filter(Boolean).length} کلمه | </span>
            <span>پارت ۳: {part3Transcript.split(/\s+/).filter(Boolean).length} کلمه</span>
          </div>
        </div>
      </div>

      {/* Recording Consent & Hardware Modal */}
      {showConsentModal && (
        <dialog ref={consentDialog} aria-labelledby="consent-title" onCancel={handleDeclineConsent}
          style={{ margin: "auto", padding: 0, border: 0, background: "transparent" }}>
          <div className={styles.modalContent}>
            <h2 id="consent-title" className={styles.modalTitle}>
              تمرین مکالمه با صدا یا متن
            </h2>
            <div className={styles.modalBody}>
              برای ضبط، دسترسی به میکروفون لازم است. ذخیره فایل صوتی در حساب با انتخاب شما انجام می‌شود و می‌توانید آن را حذف کنید.
              <label className={styles.privacyAlert}>
                <input type="checkbox" checked={transcribe} onChange={(event) => setTranscribe(event.target.checked)} />
                تبدیل اختیاری گفتار به متن در مرورگر برای پاسخ خالی. ممکن است مرورگر صدا را برای پردازش به سرویس خود بفرستد.
              </label>
            </div>
            <div className={styles.modalActions}>
              <Button
                type="button"
                variant="secondary"
                className={styles.cancelBtn}
                onClick={handleDeclineConsent}
              >
                ادامه در حالت متنی (بدون میکروفون)
              </Button>
              <Button
                type="button"
                variant="primary"
                className={styles.confirmBtn}
                onClick={() => setShowConsentModal(false)}
              >
                ادامه با امکان ضبط صدا
              </Button>
            </div>
          </div>
        </dialog>
      )}


      {/* Spectrogram Neural GOP Diagnostic Modal */}
      {phoneticsLabSentence && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(3, 7, 18, 0.88)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.25rem"
          }}
          onClick={() => setPhoneticsLabSentence(null)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "880px",
              maxHeight: "92vh",
              overflowY: "auto",
              position: "relative"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "0.5rem" }}>
              <button
                type="button"
                onClick={() => setPhoneticsLabSentence(null)}
                style={{
                  background: "#1e293b",
                  color: "#f1f5f9",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  borderRadius: "9999px",
                  padding: "0.35rem 0.85rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                ✕ بستن آزمایشگاه
              </button>
            </div>
            <SpectrogramPronunciationLab
              sentenceText={phoneticsLabSentence}
              cefrLevel="B2"
              moduleSource="IELTS_Speaking"
            />
          </div>
        </div>
      )}
      </div>
    </PublicShell>
  );
}

export default function IELTSSpeakingRoomPage() {
  return (
    <React.Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>در حال بارگذاری آزمون اسپیکینگ...</div>}>
      <IELTSSpeakingRoom />
    </React.Suspense>
  );
}
