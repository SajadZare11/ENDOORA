"use client";

import type { JSX } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  FriendlyCefrLevel,
  FriendlySpeakingTask,
} from "@/data/friendly-grammar/types";
import { transcribeAudioBlob } from "@/lib/speech-recognition";
import {
  playFriendlyGrammarAudio,
  stopFriendlyGrammarAudio,
} from "./friendly-grammar-audio";
import styles from "./friendly-grammar-card.module.css";

export interface FriendlySpeakingPracticeProps {
  topicId: string;
  level?: FriendlyCefrLevel;
  speaking: FriendlySpeakingTask;
  speakingDone: boolean;
  onSpeakingComplete: (topicId: string) => void;
}

type RecorderStatus = "idle" | "recording" | "transcribing";
type MatchOutcome = "none" | "matched" | "partial";

const CONTRACTION_EXPANSIONS: ReadonlyArray<readonly [string, string]> = [
  ["i'm", "i am"],
  ["you're", "you are"],
  ["we're", "we are"],
  ["they're", "they are"],
  ["he's", "he is"],
  ["she's", "she is"],
  ["it's", "it is"],
  ["that's", "that is"],
  ["there's", "there is"],
  ["don't", "do not"],
  ["doesn't", "does not"],
  ["didn't", "did not"],
  ["won't", "will not"],
  ["can't", "cannot"],
  ["isn't", "is not"],
  ["aren't", "are not"],
  ["wasn't", "was not"],
  ["weren't", "were not"],
  ["haven't", "have not"],
  ["hasn't", "has not"],
  ["hadn't", "had not"],
  ["wouldn't", "would not"],
  ["couldn't", "could not"],
  ["shouldn't", "should not"],
  ["i've", "i have"],
  ["you've", "you have"],
  ["we've", "we have"],
  ["they've", "they have"],
  ["i'll", "i will"],
  ["you'll", "you will"],
  ["we'll", "we will"],
  ["they'll", "they will"],
  ["i'd", "i would"],
  ["you'd", "you would"],
];

function normalizeForMatch(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019\u201B\u0060]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expandContractions(normalized: string): string {
  let out = ` ${normalized} `;
  for (const [shortForm, longForm] of CONTRACTION_EXPANSIONS) {
    out = out.replaceAll(` ${shortForm} `, ` ${longForm} `);
  }
  return out.replace(/\s+/g, " ").trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findMatchedKeywords(transcript: string, keywords: string[]): string[] {
  const normTranscript = normalizeForMatch(transcript);
  if (!normTranscript) return [];
  const expandedTranscript = expandContractions(normTranscript);

  const matched: string[] = [];
  for (const rawKw of keywords) {
    const normKw = normalizeForMatch(rawKw);
    if (!normKw) continue;
    const expandedKw = expandContractions(normKw);

    const directPattern = new RegExp(`(?:^|\\s)${escapeRegExp(normKw)}(?:\\s|$)`);
    const expandedPattern = new RegExp(`(?:^|\\s)${escapeRegExp(expandedKw)}(?:\\s|$)`);

    if (
      directPattern.test(normTranscript) ||
      directPattern.test(expandedTranscript) ||
      expandedPattern.test(expandedTranscript)
    ) {
      matched.push(rawKw);
    }
  }
  return matched;
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function SpeakerIcon(): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function FriendlySpeakingPractice({
  topicId,
  level,
  speaking,
  speakingDone,
  onSpeakingComplete,
}: FriendlySpeakingPracticeProps): JSX.Element {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [matchOutcome, setMatchOutcome] = useState<MatchOutcome>("none");
  const [matchedKeywords, setMatchedKeywords] = useState<string[]>([]);
  const [friendlyNotice, setFriendlyNotice] = useState<string | null>(null);
  const [showSample, setShowSample] = useState<boolean>(true);
  const [playingAudioKey, setPlayingAudioKey] = useState<"starter" | "sample" | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const isUnmountedRef = useRef<boolean>(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (maxTimeoutRef.current !== null) {
      clearTimeout(maxTimeoutRef.current);
      maxTimeoutRef.current = null;
    }
  }, []);

  const releaseStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore track cleanup errors
        }
      }
      streamRef.current = null;
    }
  }, []);

  const revokeCurrentAudioUrl = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      clearTimers();
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.ondataavailable = null;
          recorder.onstop = null;
          recorder.stop();
        } catch {
          // ignore
        }
      }
      mediaRecorderRef.current = null;
      releaseStream();
      revokeCurrentAudioUrl();
      stopFriendlyGrammarAudio();
    };
  }, [clearTimers, releaseStream, revokeCurrentAudioUrl]);

  const handlePlayText = useCallback(
    (key: "starter" | "sample", text: string) => {
      setTtsNotice(null);
      if (playingAudioKey === key) {
        stopFriendlyGrammarAudio();
        setPlayingAudioKey(null);
        return;
      }
      playFriendlyGrammarAudio({
        topicId,
        clip: key,
        fallbackText: text,
        level,
        onLoading: () => {
          if (!isUnmountedRef.current) setPlayingAudioKey(key);
        },
        onStart: () => {
          if (!isUnmountedRef.current) setPlayingAudioKey(key);
        },
        onEnd: () => {
          if (!isUnmountedRef.current) {
            setPlayingAudioKey((curr) => (curr === key ? null : curr));
          }
        },
        onError: () => {
          if (!isUnmountedRef.current) {
            setPlayingAudioKey(null);
            setTtsNotice("پخش صوتی نمونه الان در دسترس نیست؛ می‌تونی راحت از روی متن بخونی.");
          }
        },
      });
    },
    [level, playingAudioKey, topicId]
  );

  const stopRecording = useCallback(() => {
    clearTimers();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch {
        releaseStream();
        if (!isUnmountedRef.current) setStatus("idle");
      }
    } else {
      releaseStream();
      if (!isUnmountedRef.current) setStatus("idle");
    }
  }, [clearTimers, releaseStream]);

  const startRecording = useCallback(async () => {
    setFriendlyNotice(null);
    setTranscript("");
    setMatchOutcome("none");
    setMatchedKeywords([]);
    stopFriendlyGrammarAudio();
    setPlayingAudioKey(null);

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setFriendlyNotice(
        "مرورگر این دستگاه ضبط صدا رو پشتیبانی نمی‌کنه — اصلاً اشکالی نداره! جمله رو با صدای بلند بگو و دکمه «بلند گفتمش!» رو بزن."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (isUnmountedRef.current) {
        for (const t of stream.getTracks()) t.stop();
        return;
      }

      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        clearTimers();
        releaseStream();
        mediaRecorderRef.current = null;

        if (isUnmountedRef.current) return;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || "audio/webm",
        });
        chunksRef.current = [];

        if (blob.size < 256) {
          setStatus("idle");
          setFriendlyNotice(
            "صدایی ضبط نشد — یه کم نزدیک‌تر به میکروفون بگو یا دکمه «بلند گفتمش!» رو بزن."
          );
          return;
        }

        revokeCurrentAudioUrl();
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioUrl(url);
        setStatus("transcribing");

        abortControllerRef.current?.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        void transcribeAudioBlob(blob, {
          language: "en",
          prompt: speaking.sampleAnswerEn,
          signal: controller.signal,
        })
          .then((res) => {
            if (isUnmountedRef.current || controller.signal.aborted) return;
            const text = (res.text || "").trim();
            setStatus("idle");

            if (!text) {
              setFriendlyNotice(
                "صدات ضبط شد و می‌تونی پخشش کنی، ولی متن انگلیسی واضح تشخیص داده نشد. دوباره بگو یا «بلند گفتمش!» رو بزن."
              );
              return;
            }

            setTranscript(text);
            const matched = findMatchedKeywords(text, speaking.targetKeywords);
            if (matched.length > 0) {
              setMatchedKeywords(matched);
              setMatchOutcome("matched");
              onSpeakingComplete(topicId);
            } else {
              setMatchedKeywords([]);
              setMatchOutcome("partial");
            }
          })
          .catch(() => {
            if (isUnmountedRef.current || controller.signal.aborted) return;
            setStatus("idle");
            setFriendlyNotice(
              "صدات ضبط شد و می‌تونی همین پایین گوشش بدی 🎧 سرویس تشخیص متن الان در دسترس نیست؛ اگه جمله‌ت رو بلند گفتی، دکمه «بلند گفتمش!» رو بزن."
            );
          });
      };

      recorder.start(250);
      setElapsedSeconds(0);
      setStatus("recording");

      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);

      maxTimeoutRef.current = setTimeout(() => {
        stopRecording();
      }, 60000);
    } catch {
      clearTimers();
      releaseStream();
      setStatus("idle");
      setFriendlyNotice(
        "دسترسی به میکروفون باز نیست — اصلاً مشکلی نیست! جمله رو با صدای بلند تمرین کن و بعد دکمه «بلند گفتمش!» رو بزن."
      );
    }
  }, [
    clearTimers,
    onSpeakingComplete,
    releaseStream,
    revokeCurrentAudioUrl,
    speaking.sampleAnswerEn,
    speaking.targetKeywords,
    stopRecording,
    topicId,
  ]);

  const handleMarkSpoken = useCallback(() => {
    onSpeakingComplete(topicId);
  }, [onSpeakingComplete, topicId]);

  const isRecording = status === "recording";
  const isTranscribing = status === "transcribing";

  return (
    <div className={styles.speakingWrap}>
      <p className={styles.speakingPromptFa}>{speaking.promptFa}</p>

      <div className={styles.starterRow}>
        <span className={styles.starterLabel}>شروع پیشنهادی:</span>
        <button
          type="button"
          className={styles.starterChip}
          onClick={() => handlePlayText("starter", speaking.starterEn)}
          aria-label="پخش شروع پیشنهادی جمله"
          title="کلیک کن تا تلفظش رو بشنوی"
        >
          <SpeakerIcon />
          <bdi dir="ltr" lang="en">
            {speaking.starterEn}
          </bdi>
        </button>
      </div>

      <div className={styles.sampleContainer}>
        <div className={styles.sampleHeader}>
          <button
            type="button"
            className={styles.sampleToggleBtn}
            aria-expanded={showSample}
            onClick={() => setShowSample((prev) => !prev)}
          >
            <span>{showSample ? "مخفی کردن نمونه جواب" : "یه نمونه جواب ببین 💡"}</span>
          </button>

          {showSample && (
            <button
              type="button"
              className={`${styles.listenBtn} ${playingAudioKey === "sample" ? styles.listenBtnActive : ""}`}
              onClick={() => handlePlayText("sample", speaking.sampleAnswerEn)}
              aria-label="پخش نمونه جواب انگلیسی"
            >
              <SpeakerIcon />
              <span>{playingAudioKey === "sample" ? "در حال پخش..." : "بشنو"}</span>
            </button>
          )}
        </div>

        {showSample && (
          <div className={styles.sampleBody}>
            <p className={styles.sampleEn} dir="ltr" lang="en">
              {speaking.sampleAnswerEn}
            </p>
            <p className={styles.sampleFa}>{speaking.sampleAnswerFa}</p>
          </div>
        )}

        {ttsNotice && <p className={styles.audioNote}>{ttsNotice}</p>}
      </div>

      <div className={styles.recorderActions}>
        <button
          type="button"
          className={`${styles.recordBtn} ${isRecording ? styles.recordBtnRecording : ""}`}
          onClick={isRecording ? stopRecording : () => void startRecording()}
          disabled={isTranscribing}
          aria-pressed={isRecording}
        >
          {isRecording
            ? "توقف ⏹️"
            : isTranscribing
              ? "در حال بررسی صدات..."
              : "شروع صحبت 🎙️"}
        </button>

        {isRecording && (
          <span className={styles.recordingIndicator} role="status" aria-live="polite">
            <span className={styles.pulseDot} aria-hidden="true" />
            <span>در حال ضبط</span>
            <span className={styles.timerCode}>{formatSeconds(elapsedSeconds)}</span>
          </span>
        )}

        <button
          type="button"
          className={`${styles.selfCheckBtn} ${speakingDone ? styles.selfCheckBtnDone : ""}`}
          onClick={handleMarkSpoken}
        >
          {speakingDone ? "تمرین صحبت انجام شد ✅" : "بلند گفتمش! ✅"}
        </button>
      </div>

      {audioUrl && (
        <div className={styles.playbackBox}>
          <p className={styles.playbackLabel}>صدای ضبط‌شده خودت:</p>
          <audio className={styles.audioPlayer} controls src={audioUrl}>
            مرورگر شما از پخش صوت پشتیبانی نمی‌کند.
          </audio>
        </div>
      )}

      {transcript && (
        <div className={styles.transcriptBox}>
          <p className={styles.transcriptLabel}>چیزی که شنیدم:</p>
          <p className={styles.transcriptText} dir="ltr" lang="en">
            {transcript}
          </p>
        </div>
      )}

      {matchOutcome === "matched" && (
        <div className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`} role="status">
          <div>
            <div>آفرین! گرامر رو عالی تو حرفات آوردی 🎉</div>
            {matchedKeywords.length > 0 && (
              <div className={styles.keywordPills}>
                {matchedKeywords.map((kw) => (
                  <span key={kw} className={styles.keywordPill}>
                    <bdi dir="ltr" lang="en">
                      {kw}
                    </bdi>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {matchOutcome === "partial" && (
        <div className={`${styles.feedbackBanner} ${styles.feedbackTip}`} role="status">
          <div>
            <div>
              صدات رو شنیدم! یه بار دیگه سعی کن این الگو رو هم تو جمله‌ت بیاری:
            </div>
            {speaking.targetKeywords.length > 0 && (
              <div className={styles.keywordPills}>
                {speaking.targetKeywords.map((kw) => (
                  <span key={kw} className={styles.keywordPill}>
                    <bdi dir="ltr" lang="en">
                      {kw}
                    </bdi>
                  </span>
                ))}
              </div>
            )}
            {!speakingDone && (
              <div className={styles.feedbackActions}>
                <button
                  type="button"
                  className={styles.selfCheckBtn}
                  onClick={handleMarkSpoken}
                >
                  قبوله، ادامه میدم ✅
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {friendlyNotice && (
        <div className={styles.softNote} role="status">
          {friendlyNotice}
        </div>
      )}
    </div>
  );
}
