"use client";

import { deferSetup } from "@/lib/defer-setup";
import { getSpeechRecognitionCtor, type SpeechRecognitionLike } from "@/lib/speech-recognition";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ALL_SPEAKING_SESSIONS,
  ASSESSMENT_CRITERIA,
  SPEAKING_STEPS,
  buildAssessmentPrompt,
  getSpeakingLevelMeta,
  type SpeakingAudioAccent,
  type SpeakingAudioTrackManifest,
  type SpeakingSession,
  type SpeakingSessionAudioManifest,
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

function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function computeSmartShadowingPauseMs(
  segmentDurationSec: number,
  playbackRate: number
): number {
  const effectiveDurationSec = Math.max(1.2, segmentDurationSec) / Math.max(0.5, playbackRate);
  return Math.max(3500, Math.min(12000, Math.round(effectiveDurationSec * 1450)));
}

type ShadowingState = "idle" | "playing" | "repeat-pause" | "paused";

interface ActiveSegmentStopper {
  endSeconds: number;
  onReached: () => void;
}

interface BuiltInSpeakingEvalIssue {
  id: string;
  category: string;
  snippet: string;
  suggestion: string;
  explanation_fa: string;
  explanation_en: string;
  source?: string;
}

interface BuiltInSpeakingEvalResult {
  sufficient: boolean;
  word_count: number;
  wpm: number;
  cefr_level: string;
  bands: {
    fc: number;
    lr: number;
    gra: number;
    pr: number;
    overall: number;
  };
  rubric_100: {
    fluency: number;
    lexical: number;
    grammar: number;
    pronunciation: number;
    content: number;
    total: number;
  };
  issues: BuiltInSpeakingEvalIssue[];
  phonology_flags: string[];
  rewritten_text: string;
  summary_fa: string;
  advice_fa: string[];
  evaluation_engine: {
    engine_tier: "hybrid-llm" | "cpu-neural-fallback";
    layers_used: string[];
    llm_model?: string | null;
    api_cost_usd: number;
  };
}

export function SpeakingPracticeStudio({
  session,
  audioManifest = null,
}: {
  session: SpeakingSession;
  audioManifest?: SpeakingSessionAudioManifest | null;
}) {
  const levelMeta = useMemo(() => getSpeakingLevelMeta(session.level), [session.level]);
  const [store, setStore] = useState<SpeakingProgressStore>(createEmptyProgressStore);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Audio playback controls
  const [accent, setAccent] = useState<SpeakingAudioAccent>("en-US");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [showTranscript, setShowTranscript] = useState<boolean>(true);

  const accentAudio = useMemo(
    () => audioManifest?.accents?.[accent] ?? null,
    [audioManifest, accent]
  );
  const listeningTrack = accentAudio?.listening ?? null;
  const shadowingTrack = accentAudio?.shadowing ?? null;
  const vocabularyTrack = accentAudio?.vocabulary ?? null;
  const questionsTrack = accentAudio?.questions ?? null;
  const hasStudioAudio = accentAudio !== null;

  // Shared Studio MP3 playback state
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [activeVocabIdx, setActiveVocabIdx] = useState<number | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number | null>(null);
  const [usingEmergencyFallback, setUsingEmergencyFallback] = useState(false);

  // Listening studio player state
  const [listeningPlaying, setListeningPlaying] = useState(false);
  const [listeningPaused, setListeningPaused] = useState(false);
  const [listeningCurrentTime, setListeningCurrentTime] = useState(0);
  const [measuredTrack, setMeasuredTrack] = useState<{ url: string; seconds: number } | null>(null);
  const listeningDuration = measuredTrack && measuredTrack.url === listeningTrack?.url
    ? measuredTrack.seconds : listeningTrack?.durationSeconds ?? 0;

  // Shadowing studio state
  const [shadowingState, setShadowingState] = useState<ShadowingState>("idle");
  const [shadowingIdx, setShadowingIdx] = useState<number | null>(null);
  const [shadowingPauseSecLeft, setShadowingPauseSecLeft] = useState<number>(0);

  // Refs for precision playback & cleanup
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedUrlRef = useRef<string | null>(null);
  const modeRef = useRef<
    "idle" | "listening-full" | "listening-single" | "shadowing-auto" | "shadowing-single" | "vocab" | "question"
  >("idle");
  const segmentStopperRef = useRef<ActiveSegmentStopper | null>(null);
  const rafRef = useRef<number | null>(null);
  const sequenceCancelRef = useRef(false);
  const pauseTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pauseRemainingMsRef = useRef<number>(0);
  const pausedDuringRepeatRef = useRef<boolean>(false);
  const shadowingCurrentIdxRef = useRef<number>(0);
  const speechRateRef = useRef<number>(speechRate);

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

  // Built-in free 3-layer AI evaluator state (Step 5 Feedback)
  const [aiEvalLoading, setAiEvalLoading] = useState(false);
  const [aiEvalError, setAiEvalError] = useState<string | null>(null);
  const [aiEvalResult, setAiEvalResult] = useState<BuiltInSpeakingEvalResult | null>(null);
  const [aiAppliedToast, setAiAppliedToast] = useState(false);

  // Evaluation form state (5 x 20 = 100)
  const [scores, setScores] = useState({
    fluency: 14,
    lexical: 14,
    grammar: 14,
    pronunciation: 14,
    content: 14,
  });
  const [evalSavedToast, setEvalSavedToast] = useState(false);

  const clearRafAndTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pauseTimerRef.current !== null) {
      clearInterval(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  const stopAudioPlayback = useCallback(() => {
    sequenceCancelRef.current = true;
    segmentStopperRef.current = null;
    modeRef.current = "idle";
    pausedDuringRepeatRef.current = false;
    pauseRemainingMsRef.current = 0;
    clearRafAndTimers();

    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopEnglishSpeech();

    setListeningPlaying(false);
    setListeningPaused(false);
    setListeningCurrentTime(0);
    setShadowingState("idle");
    setShadowingIdx(null);
    setShadowingPauseSecLeft(0);
    setActiveLineIdx(null);
    setActiveVocabIdx(null);
    setActiveQuestionIdx(null);
  }, [clearRafAndTimers]);

  // Apply playbackRate live when user adjusts speed
  useEffect(() => {
    speechRateRef.current = speechRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = speechRate;
    }
  }, [speechRate]);

  // Load persisted progress
  useEffect(() => deferSetup(() => {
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
  }), []);

  // Cleanup speech, audio & timers on unmount
  useEffect(() => {
    return () => {
      sequenceCancelRef.current = true;
      clearRafAndTimers();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      stopEnglishSpeech();
      recognitionRef.current?.stop();
    };
  }, [clearRafAndTimers]);

  // Reset step timer & audio when changing steps
  useEffect(() => deferSetup(() => {
    setTimerRunning(false);
    setSecondsLeft(SPEAKING_STEPS[activeStepIndex].durationMinutes * 60);
    stopAudioPlayback();
  }), [activeStepIndex, stopAudioPlayback]);

  // Stop audio cleanly when accent switches
  const handleSelectAccent = useCallback(
    (nextAccent: SpeakingAudioAccent) => {
      if (nextAccent === accent) return;
      stopAudioPlayback();
      setUsingEmergencyFallback(false);
      setAccent(nextAccent);
    },
    [accent, stopAudioPlayback]
  );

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

  // Helper: ensure Audio element is loaded with target URL & ready to seek
  const prepareStudioAudio = useCallback(async (url: string): Promise<HTMLAudioElement> => {
    if (typeof window === "undefined") {
      throw new Error("Audio unavailable on server");
    }
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = "auto";
    }
    const audio = audioRef.current;

    if (loadedUrlRef.current !== url) {
      audio.pause();
      audio.src = url;
      loadedUrlRef.current = url;
      audio.load();
    }

    if (audio.readyState < 1) {
      await new Promise<void>((resolve, reject) => {
        const onMeta = () => {
          cleanup();
          resolve();
        };
        const onErr = () => {
          cleanup();
          reject(new Error(`Failed to load ${url}`));
        };
        const cleanup = () => {
          audio.removeEventListener("loadedmetadata", onMeta);
          audio.removeEventListener("error", onErr);
        };
        audio.addEventListener("loadedmetadata", onMeta, { once: true });
        audio.addEventListener("error", onErr, { once: true });
      });
    }

    return audio;
  }, []);

  // Precision RAF ticker for live seek bar, line highlight, and exact segment stop
  const startPlaybackMonitor = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const tick = () => {
      const audio = audioRef.current;
      if (!audio || audio.paused) {
        rafRef.current = null;
        return;
      }

      const now = audio.currentTime;
      const mode = modeRef.current;

      if (mode === "listening-full") {
        setListeningCurrentTime(now);
        if (listeningTrack) {
          const matched = listeningTrack.segments.find(
            (seg) => now >= seg.startSeconds - 0.05 && now <= seg.endSeconds + 0.16
          );
          setActiveLineIdx(matched ? matched.index : null);
        }
      }

      const stopper = segmentStopperRef.current;
      if (stopper && now >= stopper.endSeconds) {
        audio.pause();
        segmentStopperRef.current = null;
        rafRef.current = null;
        stopper.onReached();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [listeningTrack]);

  // Emergency SpeechSynthesis fallback for single line (only if MP3 fails to load)
  const fallbackSingleSpeech = useCallback(
    (text: string, onEnd: () => void) => {
      setUsingEmergencyFallback(true);
      playEnglishSpeech(text, {
        accent,
        rate: speechRateRef.current,
        onEnd,
      });
    },
    [accent]
  );

  // Emergency SpeechSynthesis fallback for Listening sequence
  const fallbackListeningSequence = useCallback(
    (lines: string[]) => {
      setUsingEmergencyFallback(true);
      sequenceCancelRef.current = false;
      setListeningPlaying(true);
      setListeningPaused(false);

      const playNext = (idx: number) => {
        if (sequenceCancelRef.current || idx >= lines.length) {
          setListeningPlaying(false);
          setActiveLineIdx(null);
          return;
        }
        setActiveLineIdx(idx);
        playEnglishSpeech(lines[idx], {
          accent,
          rate: speechRateRef.current,
          onEnd: () => {
            if (sequenceCancelRef.current) return;
            setTimeout(() => playNext(idx + 1), 450);
          },
        });
      };

      playNext(0);
    },
    [accent]
  );

  // ==================== STEP 1: LISTENING PLAYER ====================
  const startListeningFullFrom = useCallback(
    async (startTimeSec: number) => {
      if (!listeningTrack) {
        fallbackListeningSequence(session.listening.script.map((l) => l.textEn));
        return;
      }

      try {
        clearRafAndTimers();
        stopEnglishSpeech();
        sequenceCancelRef.current = false;
        segmentStopperRef.current = null;
        modeRef.current = "listening-full";

        const audio = await prepareStudioAudio(listeningTrack.url);
        if (sequenceCancelRef.current) return;

        const dur = Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : listeningTrack.durationSeconds;
        setMeasuredTrack({ url: listeningTrack.url, seconds: dur });

        const clampedStart = startTimeSec >= dur - 0.15 ? 0 : Math.max(0, startTimeSec);
        audio.currentTime = clampedStart;
        audio.playbackRate = speechRateRef.current;

        audio.onended = () => {
          if (modeRef.current !== "listening-full") return;
          modeRef.current = "idle";
          clearRafAndTimers();
          setListeningPlaying(false);
          setListeningPaused(false);
          setListeningCurrentTime(0);
          setActiveLineIdx(null);
        };

        await audio.play();
        setUsingEmergencyFallback(false);
        setListeningPlaying(true);
        setListeningPaused(false);
        setListeningCurrentTime(clampedStart);
        startPlaybackMonitor();
      } catch {
        fallbackListeningSequence(session.listening.script.map((l) => l.textEn));
      }
    },
    [
      clearRafAndTimers,
      fallbackListeningSequence,
      listeningTrack,
      prepareStudioAudio,
      session.listening.script,
      startPlaybackMonitor,
    ]
  );

  const handleToggleListeningPlay = useCallback(() => {
    if (listeningPlaying) {
      if (audioRef.current && modeRef.current === "listening-full") {
        audioRef.current.pause();
        clearRafAndTimers();
        setListeningPlaying(false);
        setListeningPaused(true);
      } else {
        stopAudioPlayback();
      }
      return;
    }

    if (
      listeningPaused &&
      audioRef.current &&
      listeningTrack &&
      loadedUrlRef.current === listeningTrack.url
    ) {
      modeRef.current = "listening-full";
      audioRef.current.playbackRate = speechRateRef.current;
      void audioRef.current.play().then(() => {
        setListeningPlaying(true);
        setListeningPaused(false);
        startPlaybackMonitor();
      });
      return;
    }

    void startListeningFullFrom(listeningCurrentTime);
  }, [
    clearRafAndTimers,
    listeningCurrentTime,
    listeningPaused,
    listeningPlaying,
    listeningTrack,
    startListeningFullFrom,
    startPlaybackMonitor,
    stopAudioPlayback,
  ]);

  const handleSeekListening = useCallback(
    (nextTime: number) => {
      setListeningCurrentTime(nextTime);
      if (listeningTrack) {
        const matched = listeningTrack.segments.find(
          (seg) => nextTime >= seg.startSeconds - 0.05 && nextTime <= seg.endSeconds + 0.16
        );
        setActiveLineIdx(matched ? matched.index : null);
      }
      if (
        audioRef.current &&
        listeningTrack &&
        loadedUrlRef.current === listeningTrack.url &&
        audioRef.current.readyState >= 1
      ) {
        audioRef.current.currentTime = nextTime;
      }
    },
    [listeningTrack]
  );

  // Generic isolated segment player (Listening line, Shadowing sentence, Vocab phrase, Question)
  const playIsolatedSegment = useCallback(
    async ({
      track,
      index,
      fallbackText,
      mode,
      onStart,
      onDone,
    }: {
      track: SpeakingAudioTrackManifest | null;
      index: number;
      fallbackText: string;
      mode: "listening-single" | "shadowing-single" | "vocab" | "question";
      onStart: () => void;
      onDone: () => void;
    }) => {
      stopAudioPlayback();
      sequenceCancelRef.current = false;
      onStart();

      const seg = track?.segments[index];
      if (!track || !seg) {
        fallbackSingleSpeech(fallbackText, onDone);
        return;
      }

      try {
        modeRef.current = mode;
        const audio = await prepareStudioAudio(track.url);
        if (sequenceCancelRef.current) return;

        const dur = Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : track.durationSeconds;
        const stopAt = Math.min(dur, seg.endSeconds + 0.06);

        audio.currentTime = Math.max(0, seg.startSeconds);
        audio.playbackRate = speechRateRef.current;
        audio.onended = () => {
          if (modeRef.current !== mode) return;
          modeRef.current = "idle";
          segmentStopperRef.current = null;
          clearRafAndTimers();
          onDone();
        };

        segmentStopperRef.current = {
          endSeconds: stopAt,
          onReached: () => {
            modeRef.current = "idle";
            onDone();
          },
        };

        await audio.play();
        setUsingEmergencyFallback(false);
        startPlaybackMonitor();
      } catch {
        fallbackSingleSpeech(fallbackText, onDone);
      }
    },
    [
      clearRafAndTimers,
      fallbackSingleSpeech,
      prepareStudioAudio,
      startPlaybackMonitor,
      stopAudioPlayback,
    ]
  );

  // ==================== STEP 2: SMART SHADOWING ====================
  const beginShadowingRepeatCountdown = useCallback(
    (nextIndex: number, totalCount: number, pauseMs: number, playSentenceFn: (i: number) => void) => {
      if (sequenceCancelRef.current) return;
      if (nextIndex >= totalCount) {
        stopAudioPlayback();
        return;
      }

      clearRafAndTimers();
      pausedDuringRepeatRef.current = false;
      pauseRemainingMsRef.current = pauseMs;
      setShadowingState("repeat-pause");
      setShadowingPauseSecLeft(Math.max(1, Math.ceil(pauseMs / 1000)));

      let lastTick = Date.now();
      pauseTimerRef.current = setInterval(() => {
        if (sequenceCancelRef.current) {
          clearRafAndTimers();
          return;
        }
        const now = Date.now();
        const dt = now - lastTick;
        lastTick = now;
        pauseRemainingMsRef.current = Math.max(0, pauseRemainingMsRef.current - dt);
        setShadowingPauseSecLeft(Math.max(0, Math.ceil(pauseRemainingMsRef.current / 1000)));

        if (pauseRemainingMsRef.current <= 0) {
          clearRafAndTimers();
          playSentenceFn(nextIndex);
        }
      }, 200);
    },
    [clearRafAndTimers, stopAudioPlayback]
  );

  const playAutoShadowingSentence = useCallback(
    async function playAutoShadowingSentence(idx: number) {
      const sentences = session.shadowing.sentences;
      if (sequenceCancelRef.current || idx >= sentences.length) {
        stopAudioPlayback();
        return;
      }

      shadowingCurrentIdxRef.current = idx;
      setShadowingIdx(idx);
      setActiveLineIdx(idx);
      setShadowingState("playing");
      setShadowingPauseSecLeft(0);

      const seg = shadowingTrack?.segments[idx];
      if (!shadowingTrack || !seg) {
        // Emergency fallback via browser SpeechSynthesis
        const approxDur = Math.max(1.8, sentences[idx].split(/\s+/).length * 0.42);
        const pauseMs = computeSmartShadowingPauseMs(approxDur, speechRateRef.current);
        fallbackSingleSpeech(sentences[idx], () => {
          if (sequenceCancelRef.current) return;
          beginShadowingRepeatCountdown(
            idx + 1,
            sentences.length,
            pauseMs,
            (nextI) => void playAutoShadowingSentence(nextI)
          );
        });
        return;
      }

      try {
        modeRef.current = "shadowing-auto";
        const audio = await prepareStudioAudio(shadowingTrack.url);
        if (sequenceCancelRef.current) return;

        const dur = Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : shadowingTrack.durationSeconds;
        const stopAt = Math.min(dur, seg.endSeconds + 0.06);
        const segDur = Math.max(1.2, seg.endSeconds - seg.startSeconds);
        const pauseMs = computeSmartShadowingPauseMs(segDur, speechRateRef.current);

        audio.currentTime = Math.max(0, seg.startSeconds);
        audio.playbackRate = speechRateRef.current;

        const handleSentenceComplete = () => {
          if (sequenceCancelRef.current) return;
          if (idx + 1 >= sentences.length) {
            // Final sentence: still give the learner repeat time, then finish cleanly
            beginShadowingRepeatCountdown(
              sentences.length,
              sentences.length + 1,
              pauseMs,
              () => stopAudioPlayback()
            );
            return;
          }
          beginShadowingRepeatCountdown(
            idx + 1,
            sentences.length,
            pauseMs,
            (nextI) => void playAutoShadowingSentence(nextI)
          );
        };

        audio.onended = () => {
          if (modeRef.current !== "shadowing-auto") return;
          segmentStopperRef.current = null;
          clearRafAndTimers();
          handleSentenceComplete();
        };

        segmentStopperRef.current = {
          endSeconds: stopAt,
          onReached: handleSentenceComplete,
        };

        await audio.play();
        setUsingEmergencyFallback(false);
        startPlaybackMonitor();
      } catch {
        const approxDur = Math.max(1.8, sentences[idx].split(/\s+/).length * 0.42);
        const pauseMs = computeSmartShadowingPauseMs(approxDur, speechRateRef.current);
        fallbackSingleSpeech(sentences[idx], () => {
          if (sequenceCancelRef.current) return;
          beginShadowingRepeatCountdown(
            idx + 1,
            sentences.length,
            pauseMs,
            (nextI) => void playAutoShadowingSentence(nextI)
          );
        });
      }
    },
    [
      beginShadowingRepeatCountdown,
      clearRafAndTimers,
      fallbackSingleSpeech,
      prepareStudioAudio,
      session.shadowing.sentences,
      shadowingTrack,
      startPlaybackMonitor,
      stopAudioPlayback,
    ]
  );

  const handleStartShadowing = useCallback(() => {
    stopAudioPlayback();
    sequenceCancelRef.current = false;
    void playAutoShadowingSentence(0);
  }, [playAutoShadowingSentence, stopAudioPlayback]);

  const handleTogglePauseShadowing = useCallback(() => {
    if (shadowingState === "playing") {
      pausedDuringRepeatRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      clearRafAndTimers();
      setShadowingState("paused");
      return;
    }

    if (shadowingState === "repeat-pause") {
      pausedDuringRepeatRef.current = true;
      clearRafAndTimers();
      setShadowingState("paused");
      return;
    }

    if (shadowingState === "paused") {
      const curIdx = shadowingCurrentIdxRef.current;
      if (pausedDuringRepeatRef.current) {
        const remaining = Math.max(1000, pauseRemainingMsRef.current);
        const total = session.shadowing.sentences.length;
        if (curIdx + 1 >= total) {
          beginShadowingRepeatCountdown(total, total + 1, remaining, () => stopAudioPlayback());
        } else {
          beginShadowingRepeatCountdown(
            curIdx + 1,
            total,
            remaining,
            (nextI) => void playAutoShadowingSentence(nextI)
          );
        }
      } else if (audioRef.current && shadowingTrack && loadedUrlRef.current === shadowingTrack.url) {
        modeRef.current = "shadowing-auto";
        audioRef.current.playbackRate = speechRateRef.current;
        void audioRef.current.play().then(() => {
          setShadowingState("playing");
          startPlaybackMonitor();
        });
      } else {
        void playAutoShadowingSentence(curIdx);
      }
    }
  }, [
    beginShadowingRepeatCountdown,
    clearRafAndTimers,
    playAutoShadowingSentence,
    session.shadowing.sentences.length,
    shadowingState,
    shadowingTrack,
    startPlaybackMonitor,
    stopAudioPlayback,
  ]);

  const handleSkipShadowingPause = useCallback(() => {
    const nextIdx = shadowingCurrentIdxRef.current + 1;
    clearRafAndTimers();
    if (nextIdx >= session.shadowing.sentences.length) {
      stopAudioPlayback();
    } else {
      void playAutoShadowingSentence(nextIdx);
    }
  }, [clearRafAndTimers, playAutoShadowingSentence, session.shadowing.sentences.length, stopAudioPlayback]);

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

  const handleRunBuiltInEvaluation = async () => {
    const transcript = sessionProgress.firstTranscript.trim();
    if (!transcript) {
      setAiEvalError("ابتدا متن صحبت اول خود را در کادر زیر وارد کن یا در مرحله ۴ رونویسی زنده را بزن.");
      return;
    }

    setAiEvalLoading(true);
    setAiEvalError(null);
    setAiAppliedToast(false);
    try {
      const response = await fetch("/api/evaluation/speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          topic_title: `${session.titleEn} — ${session.firstSpeaking.questions.join(" ")}`,
          target_cefr: session.level,
          duration_seconds: firstRecorder.recordingDuration,
          accent,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAiEvalError(data?.error || "خطا در ارزیابی گفتار. لطفاً دوباره تلاش کنید.");
        return;
      }
      setAiEvalResult(data as BuiltInSpeakingEvalResult);
    } catch {
      setAiEvalError("ارتباط با موتور ارزیابی داخلی برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setAiEvalLoading(false);
    }
  };

  const handleApplyBuiltInEvaluationToStep6 = () => {
    if (!aiEvalResult) return;
    if (aiEvalResult.sufficient) {
      setScores({
        fluency: aiEvalResult.rubric_100.fluency,
        lexical: aiEvalResult.rubric_100.lexical,
        grammar: aiEvalResult.rubric_100.grammar,
        pronunciation: aiEvalResult.rubric_100.pronunciation,
        content: aiEvalResult.rubric_100.content,
      });
    }

    const lines: string[] = [];
    lines.push(
      `[ارزیابی هوشمند رایگان اندورا — ${aiEvalResult.rubric_100.total}/100 | سطح ${aiEvalResult.cefr_level} | باند ${aiEvalResult.bands.overall}]`
    );
    if (aiEvalResult.issues.length > 0) {
      lines.push("• اصلاحات پیشنهادی:");
      aiEvalResult.issues.slice(0, 6).forEach((issue) => {
        lines.push(`  - ❌ ${issue.snippet} → ✅ ${issue.suggestion} (${issue.explanation_fa})`);
      });
    }
    if (aiEvalResult.phonology_flags.length > 0) {
      lines.push("• نکات تلفظی ویژه فارسی‌زبانان:");
      aiEvalResult.phonology_flags.slice(0, 3).forEach((flag) => {
        lines.push(`  - ${flag}`);
      });
    }
    if (aiEvalResult.rewritten_text) {
      lines.push(`• نسخه طبیعی‌تر برای تمرین مرحله ۶:\n  ${aiEvalResult.rewritten_text}`);
    }

    const compiledNotes = lines.join("\n");
    updateSessionProgress(
      session.id,
      (cur) => ({ ...cur, feedbackNotes: compiledNotes }),
      session.level
    );
    setAiAppliedToast(true);
    setTimeout(() => setAiAppliedToast(false), 3000);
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

  // Reusable Accent & Speed selector group across all 4 audio-bearing steps
  const renderAccentAndSpeedControls = (showSpeed = true) => (
    <div className={styles.controlGroup}>
      {hasStudioAudio && !usingEmergencyFallback && (
        <span className={styles.audioEngineBadge} title="تولیدشده با موتور استودیویی Kokoro-82M">
          🎙️ صدای طبیعی استودیویی
        </span>
      )}
      <button
        type="button"
        className={`${styles.secondaryBtn} ${accent === "en-US" ? styles.secondaryBtnActive : ""}`}
        onClick={() => handleSelectAccent("en-US")}
      >
        🇺🇸 US
      </button>
      <button
        type="button"
        className={`${styles.secondaryBtn} ${accent === "en-GB" ? styles.secondaryBtnActive : ""}`}
        onClick={() => handleSelectAccent("en-GB")}
      >
        🇬🇧 UK
      </button>
      {showSpeed && (
        <select
          aria-label="سرعت پخش"
          className={styles.secondaryBtn}
          value={speechRate}
          onChange={(e) => setSpeechRate(Number(e.target.value))}
        >
          <option value={0.75}>0.75x آهسته</option>
          <option value={0.85}>0.85x کمی آهسته</option>
          <option value={1.0}>1.0x طبیعی</option>
          <option value={1.15}>1.15x سریع</option>
        </select>
      )}
    </div>
  );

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
              سطح {session.level} ({levelMeta.titleEn}) • موضوع {session.topicNumber} از ۵ •{" "}
              {session.durationMinutes} دقیقه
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
              {activeStep.icon} مرحله {activeStep.order}: {activeStep.titleEn} –{" "}
              {activeStep.durationMinutes} دقیقه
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
            <span>
              {isCurrentStepDone ? "✓ این مرحله تکمیل شد" : "علامت‌گذاری به‌عنوان تکمیل‌شده"}
            </span>
          </button>
        </div>

        {/* ==================== STEP 1: LISTENING ==================== */}
        {activeStep.id === "listening" && (
          <div>
            <div className={styles.studioPlayerWrap}>
              <div className={styles.studioPlayerTopRow}>
                <div className={styles.controlGroup}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={handleToggleListeningPlay}
                  >
                    <span>
                      {listeningPlaying
                        ? "⏸ مکث پخش"
                        : listeningPaused
                        ? "▶ ادامه پخش"
                        : "▶ پخش کامل فایل صوتی"}
                    </span>
                  </button>

                  {(listeningPlaying || listeningPaused || listeningCurrentTime > 0) && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={stopAudioPlayback}
                    >
                      <span>⏹ از ابتدا</span>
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

                {renderAccentAndSpeedControls(true)}
              </div>

              {listeningTrack && listeningDuration > 0 && (
                <div className={styles.scrubberRow}>
                  <span className={styles.scrubberTime}>{formatSeconds(listeningCurrentTime)}</span>
                  <input
                    type="range"
                    aria-label="نوار پیشرفت فایل صوتی"
                    className={styles.scrubberRange}
                    min={0}
                    max={listeningDuration}
                    step={0.1}
                    value={Math.min(listeningCurrentTime, listeningDuration)}
                    onChange={(e) => handleSeekListening(Number(e.target.value))}
                  />
                  <span className={styles.scrubberTime}>{formatSeconds(listeningDuration)}</span>
                </div>
              )}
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
                      onClick={() =>
                        void playIsolatedSegment({
                          track: listeningTrack,
                          index: i,
                          fallbackText: line.textEn,
                          mode: "listening-single",
                          onStart: () => setActiveLineIdx(i),
                          onDone: () => setActiveLineIdx(null),
                        })
                      }
                      title="پخش همین جمله"
                    >
                      🔊
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={styles.disclaimerNote}
                style={{ textAlign: "center", padding: "1.5rem" }}
              >
                🎧 متن مکالمه مخفی است تا تمرکز کامل روی شنیدار داشته باشی. روی «پخش کامل فایل
                صوتی» کلیک کن و پس از شنیدن، در صورت نیاز متن را نمایش بده.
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
                    <ul
                      className={styles.focusList}
                      style={{ direction: "ltr", textAlign: "left" }}
                    >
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
                {shadowingState === "idle" ? (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={handleStartShadowing}
                  >
                    <span>🗣️ پخش خودکار Shadowing (مکث هوشمند متناسب با طول جمله)</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={handleTogglePauseShadowing}
                    >
                      <span>{shadowingState === "paused" ? "▶ ادامه Shadowing" : "⏸ مکث"}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={stopAudioPlayback}
                    >
                      <span>⏹ توقف</span>
                    </button>
                  </>
                )}
              </div>

              {renderAccentAndSpeedControls(true)}
            </div>

            {shadowingState === "repeat-pause" && (
              <div className={styles.shadowingPauseBanner}>
                <span>
                  🎙️ نوبت توست! جمله {(shadowingIdx ?? 0) + 1} را با صدای بلند و با همان آهنگ و مکث
                  تکرار کن... ({shadowingPauseSecLeft} ثانیه)
                </span>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={handleSkipShadowingPause}
                >
                  ⏭ جمله بعدی
                </button>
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
                    onClick={() =>
                      void playIsolatedSegment({
                        track: shadowingTrack,
                        index: idx,
                        fallbackText: sentence,
                        mode: "shadowing-single",
                        onStart: () => setActiveLineIdx(idx),
                        onDone: () => setActiveLineIdx(null),
                      })
                    }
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
          <div>
            <div className={styles.audioControlsBar}>
              <span style={{ fontSize: "0.84rem", fontWeight: 750, color: "var(--color-muted)" }}>
                🔊 برای شنیدن تلفظ طبیعی هر عبارت با لهجه دلخواه، روی دکمه تلفظ کلیک کن:
              </span>
              {renderAccentAndSpeedControls(true)}
            </div>

            <div className={styles.vocabList}>
              {session.vocabulary.items.map((item, idx) => {
                const savedSentence = sessionProgress.vocabSentences[item.phrase] ?? "";
                return (
                  <div
                    key={item.phrase}
                    className={`${styles.vocabRowCard} ${
                      activeVocabIdx === idx ? styles.vocabRowActive : ""
                    }`}
                  >
                    <div className={styles.vocabRowTop}>
                      <div className={styles.controlGroup}>
                        <span className={styles.vocabPhraseEn}>{item.phrase}</span>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={() =>
                            void playIsolatedSegment({
                              track: vocabularyTrack,
                              index: idx,
                              fallbackText: item.phrase,
                              mode: "vocab",
                              onStart: () => setActiveVocabIdx(idx),
                              onDone: () => setActiveVocabIdx(null),
                            })
                          }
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
          </div>
        )}

        {/* ==================== STEP 4: FIRST SPEAKING ==================== */}
        {activeStep.id === "first-speaking" && (
          <div>
            <div className={styles.audioControlsBar}>
              <span style={{ fontSize: "0.84rem", fontWeight: 750, color: "var(--color-muted)" }}>
                🎧 شنیدن سؤال‌های آزمون‌گر با لهجه انتخابی:
              </span>
              {renderAccentAndSpeedControls(false)}
            </div>

            {session.firstSpeaking.minMinutes && (
              <div className={styles.disclaimerNote}>
                🎯 هدف زمانی این مرحله: حداقل{" "}
                <strong>{session.firstSpeaking.minMinutes} دقیقه</strong> پیوسته و بدون توقف برای
                اشتباهات جزئی صحبت کن.
              </div>
            )}

            <div className={styles.questionsList}>
              {session.firstSpeaking.questions.map((q, idx) => (
                <div
                  key={idx}
                  className={`${styles.questionItem} ${
                    activeQuestionIdx === idx ? styles.questionItemActive : ""
                  }`}
                >
                  <span>
                    {idx + 1}. {q}
                  </span>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      void playIsolatedSegment({
                        track: questionsTrack,
                        index: idx,
                        fallbackText: q,
                        mode: "question",
                        onStart: () => setActiveQuestionIdx(idx),
                        onDone: () => setActiveQuestionIdx(null),
                      })
                    }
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
                  <span>
                    {firstRecorder.isRecording ? "⏹ توقف ضبط صحبت اول" : "🎙️ شروع ضبط صحبت اول"}
                  </span>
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
                style={{
                  display: "block",
                  fontSize: "0.88rem",
                  fontWeight: 750,
                  marginBottom: "0.4rem",
                }}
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

            {/* Built-in Free 3-Layer Hybrid Speaking Evaluator */}
            <div className={styles.aiEvalCard}>
              <div className={styles.aiEvalHeader}>
                <div>
                  <h3 className={styles.aiEvalTitle}>
                    ✨ ارزیابی هوشمند رایگان اندورا (درون سایت — بدون نیاز به ChatGPT)
                  </h3>
                  <p className={styles.aiEvalSub}>
                    تحلیل گرامری عصبی، خطاهای تداخل زبان فارسی، تلفظ و نمره‌دهی ۵×۲۰ با موتور بومی رایگان
                  </p>
                </div>
                <span className={styles.audioEngineBadge}>
                  {aiEvalResult?.evaluation_engine.engine_tier === "hybrid-llm"
                    ? "🧠 موتور ترکیبی ۳ لایه + Ollama (رایگان)"
                    : "⚡ موتور عصبی آفلاین + قوانین فارسی (رایگان)"}
                </span>
              </div>

              <label
                htmlFor="step5-transcript-preview"
                style={{
                  display: "block",
                  fontSize: "0.84rem",
                  fontWeight: 750,
                  marginBottom: "0.35rem",
                }}
              >
                متن صحبت اول تو (برای ارزیابی فوری — در صورت نیاز همین‌جا ویرایش کن):
              </label>
              <textarea
                id="step5-transcript-preview"
                className={styles.textArea}
                style={{ direction: "ltr", textAlign: "left", minHeight: "88px" }}
                placeholder="Paste or type your English speaking response here to evaluate immediately..."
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

              <div className={styles.aiEvalActions}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => void handleRunBuiltInEvaluation()}
                  disabled={aiEvalLoading}
                >
                  {aiEvalLoading
                    ? "⏳ در حال تحلیل گفتار با موتور عصبی..."
                    : "✨ ارزیابی فوری و رایگان گفتار"}
                </button>
                {aiEvalResult && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={handleApplyBuiltInEvaluationToStep6}
                  >
                    {aiAppliedToast
                      ? "✓ نمرات و اصلاحات در مرحله ۶ اعمال شد!"
                      : "📥 اعمال خودکار نمرات و اصلاحات در مرحله ۶"}
                  </button>
                )}
              </div>

              {aiEvalError && <p className={styles.aiEvalError}>⚠️ {aiEvalError}</p>}

              {aiEvalResult && (
                <div className={styles.aiEvalResultBox}>
                  <div className={styles.aiScoreSummaryRow}>
                    <div className={styles.aiScorePillPrimary}>
                      <span>نمره کل</span>
                      <strong>{aiEvalResult.rubric_100.total} / 100</strong>
                    </div>
                    <div className={styles.aiScorePill}>
                      <span>سطح تخمینی</span>
                      <strong>{aiEvalResult.cefr_level}</strong>
                    </div>
                    <div className={styles.aiScorePill}>
                      <span>باند آیلتس</span>
                      <strong>{aiEvalResult.bands.overall}</strong>
                    </div>
                    <div className={styles.aiScorePill}>
                      <span>تعداد کلمه</span>
                      <strong>{aiEvalResult.word_count}</strong>
                    </div>
                    {aiEvalResult.wpm > 0 && (
                      <div className={styles.aiScorePill}>
                        <span>سرعت گفتار</span>
                        <strong>{aiEvalResult.wpm} WPM</strong>
                      </div>
                    )}
                  </div>

                  {aiEvalResult.sufficient && (
                    <div className={styles.aiRubricMiniGrid}>
                      <span>Fluency: {aiEvalResult.rubric_100.fluency}/20</span>
                      <span>Lexical: {aiEvalResult.rubric_100.lexical}/20</span>
                      <span>Grammar: {aiEvalResult.rubric_100.grammar}/20</span>
                      <span>Pronunciation: {aiEvalResult.rubric_100.pronunciation}/20</span>
                      <span>Content: {aiEvalResult.rubric_100.content}/20</span>
                    </div>
                  )}

                  <p className={styles.aiSummaryFa}>{aiEvalResult.summary_fa}</p>

                  {aiEvalResult.issues.length > 0 && (
                    <div className={styles.aiSectionBlock}>
                      <div className={styles.aiSectionHeading}>
                        🛠️ اصلاحات گرامری و تداخل زبان فارسی ({aiEvalResult.issues.length} مورد):
                      </div>
                      <ul className={styles.aiIssueList}>
                        {aiEvalResult.issues.map((issue) => (
                          <li key={issue.id} className={styles.aiIssueItem}>
                            <div className={styles.aiIssueDiff} dir="ltr">
                              <span className={styles.aiDiffWrong}>❌ {issue.snippet}</span>
                              <span>→</span>
                              <span className={styles.aiDiffRight}>✅ {issue.suggestion}</span>
                            </div>
                            <div className={styles.aiIssueExplain}>{issue.explanation_fa}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {aiEvalResult.rewritten_text && (
                    <div className={styles.aiSectionBlock}>
                      <div className={styles.aiSectionHeading}>✨ نسخه طبیعی‌تر و اصلاح‌شده:</div>
                      <div className={styles.aiRewriteBox} dir="ltr">
                        {aiEvalResult.rewritten_text}
                      </div>
                    </div>
                  )}

                  {aiEvalResult.phonology_flags.length > 0 && (
                    <div className={styles.aiSectionBlock}>
                      <div className={styles.aiSectionHeading}>🗣️ نکات تلفظی ویژه فارسی‌زبانان:</div>
                      <ul className={styles.focusList}>
                        {aiEvalResult.phonology_flags.map((flag, i) => (
                          <li key={i}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {aiEvalResult.advice_fa.length > 0 && (
                    <div className={styles.aiSectionBlock}>
                      <div className={styles.aiSectionHeading}>🎯 توصیه‌های مربی برای مرحله ۶:</div>
                      <ul className={styles.focusList}>
                        {aiEvalResult.advice_fa.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className={styles.promptToolbar}>
              <strong style={{ fontSize: "0.94rem" }}>
                گزینه اختیاری: پرامپت آماده ChatGPT (تنظیم‌شده برای سطح {session.level} و این موضوع):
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
                style={{
                  display: "block",
                  fontSize: "0.9rem",
                  fontWeight: 800,
                  marginBottom: "0.45rem",
                }}
              >
                یادداشت اصلاحات و نکات مهم (در مرحله ۶ هنگام صحبت دوم جلوی چشمت نمایش داده می‌شود):
              </label>
              <textarea
                id="feedback-notes"
                className={styles.textArea}
                placeholder="اشتباهات گرامری، تلفظ‌ها و عبارت‌های طبیعی پیشنهادی ارزیاب هوشمند یا ChatGPT را اینجا بنویس تا در مرحله Repetition از آن‌ها استفاده کنی..."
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
                    در مرحله ۴ هنوز صدایی ضبط نکرده‌ای. می‌توانی به مرحله ۴ برگردی و صدای اول را ضبط
                    کنی تا اینجا با صدای دوم مقایسه کنی.
                  </p>
                )}
              </div>

              <div className={styles.compareCard}>
                <h3 className={styles.focusCardTitle}>
                  🔁 ضبط دوم (Repetition – نسخه بهبودیافته)
                </h3>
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
                  <div
                    className={styles.waveformBars}
                    style={{ marginTop: "0.65rem" }}
                    aria-hidden="true"
                  >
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
              <h3
                className={styles.sectionTitle}
                style={{ fontSize: "1.08rem", marginBottom: "0.4rem" }}
              >
                📊 ثبت نمره ارزیابی این جلسه (۵ معیار ۲۰ نمره‌ای = ۱۰۰)
              </h3>
              <p className={styles.sectionSubtitle} style={{ marginBottom: "1rem" }}>
                امتیازهایی را که از ارزیابی ChatGPT یا خودارزیابی گرفته‌ای ثبت کن تا روند پیشرفتت در
                صفحه اصلی ذخیره شود.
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
                    <div
                      style={{
                        fontSize: "0.76rem",
                        color: "var(--color-muted)",
                        marginBottom: "0.45rem",
                      }}
                    >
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
                        نوبت {sessionProgress.evaluations.length - i}: {ev.total}/100 (F:
                        {ev.fluency} L:{ev.lexical} G:{ev.grammar} P:{ev.pronunciation} C:
                        {ev.content})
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
              <span>
                تکمیل و رفتن به مرحله بعد ({SPEAKING_STEPS[activeStepIndex + 1].titleEn}) ←
              </span>
            </button>
          ) : nextSession ? (
            <Link
              href={`/skills/speaking/${nextSession.id}`}
              className={styles.primaryBtn}
              style={{ textDecoration: "none" }}
              onClick={() => toggleSessionStep(session.id, "repetition", true, session.level)}
            >
              <span>
                جلسه بعدی: {nextSession.level} – {nextSession.titleEn} ←
              </span>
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
