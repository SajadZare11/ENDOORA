/**
 * Studio Audio Player for Friendly Grammar ("گرامر خودمونی")
 * =========================================================
 * Plays pre-generated Kokoro-82M studio-mastered MP3 clips from
 * `/audio/friendly-grammar/{topicId}.{clip}.mp3`, with seamless automatic
 * fallback to Endoora's live domestic Kokoro TTS (`/api/speech/synthesize`).
 *
 * Strictly compliant with docs/AUDIO_STANDARD.md (never uses browser SpeechSynthesis).
 */

import type { FriendlyCefrLevel } from "@/data/friendly-grammar/types";
import { playEnglishSpeech, stopEnglishSpeech } from "@/lib/speech";

export type FriendlyGrammarAudioClip = "example" | "sample" | "starter";

export interface PlayFriendlyGrammarAudioParams {
  topicId: string;
  clip: FriendlyGrammarAudioClip;
  fallbackText: string;
  level?: FriendlyCefrLevel;
  onStart?: () => void;
  onLoading?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

let activeStudioAudio: HTMLAudioElement | null = null;
let activeEndNotifier: (() => void) | null = null;
let playbackSeq = 0;

export function getFriendlyGrammarAudioUrl(
  topicId: string,
  clip: FriendlyGrammarAudioClip
): string {
  return `/audio/friendly-grammar/${encodeURIComponent(topicId)}.${clip}.mp3`;
}

/**
 * Stops any currently playing Friendly Grammar studio clip or live Kokoro stream
 * and cleanly notifies the previous playback session's `onEnd` callback.
 */
export function stopFriendlyGrammarAudio(): void {
  playbackSeq += 1;

  if (typeof window === "undefined") return;

  if (activeStudioAudio) {
    const audio = activeStudioAudio;
    activeStudioAudio = null;
    audio.onplay = null;
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute("src");
      audio.load();
    } catch {
      // ignore cleanup errors
    }
  }

  stopEnglishSpeech();

  const notifyEnd = activeEndNotifier;
  activeEndNotifier = null;
  notifyEnd?.();
}

/**
 * Plays the pre-generated studio MP3 for a Friendly Grammar clip,
 * automatically falling back to Endoora's live Kokoro TTS if the static file fails.
 */
export function playFriendlyGrammarAudio(
  params: PlayFriendlyGrammarAudioParams
): void {
  const { topicId, clip, fallbackText, onStart, onLoading, onEnd, onError } =
    params;

  if (typeof window === "undefined") return;

  stopFriendlyGrammarAudio();
  const currentSeq = playbackSeq;
  const isCurrent = () => currentSeq === playbackSeq;

  let settled = false;
  let fallbackTriggered = false;
  let endFired = false;
  let errorFired = false;

  const fireEndOnce = () => {
    if (endFired) return;
    endFired = true;
    if (activeEndNotifier === fireEndOnce) {
      activeEndNotifier = null;
    }
    onEnd?.();
  };

  const fireErrorOnce = (reason: string) => {
    if (errorFired) return;
    errorFired = true;
    onError?.(reason);
  };

  activeEndNotifier = fireEndOnce;

  const cleanupAudioElement = (audio: HTMLAudioElement) => {
    audio.onplay = null;
    audio.onended = null;
    audio.onerror = null;
    if (activeStudioAudio === audio) {
      activeStudioAudio = null;
    }
  };

  const startLiveFallback = () => {
    const trimmed = fallbackText.trim();
    if (!trimmed) {
      fireErrorOnce("Audio clip unavailable.");
      fireEndOnce();
      return;
    }

    playEnglishSpeech(trimmed, {
      accent: "en-US",
      onStart: () => {
        if (isCurrent()) onStart?.();
      },
      onEnd: () => {
        if (isCurrent()) fireEndOnce();
      },
      onError: (reason) => {
        if (isCurrent()) fireErrorOnce(reason);
      },
    });
  };

  const triggerFallback = (audio: HTMLAudioElement) => {
    if (settled || fallbackTriggered || !isCurrent()) return;
    fallbackTriggered = true;
    settled = true;
    cleanupAudioElement(audio);
    try {
      audio.pause();
    } catch {
      // ignore
    }
    startLiveFallback();
  };

  try {
    onLoading?.();
    const url = getFriendlyGrammarAudioUrl(topicId, clip);
    const audio = new Audio(url);
    audio.preload = "auto";
    activeStudioAudio = audio;

    audio.onplay = () => {
      if (!isCurrent() || settled) return;
      onStart?.();
    };

    audio.onended = () => {
      if (!isCurrent() || settled) return;
      settled = true;
      cleanupAudioElement(audio);
      fireEndOnce();
    };

    audio.onerror = () => {
      triggerFallback(audio);
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        triggerFallback(audio);
      });
    }
  } catch {
    if (!isCurrent() || settled) return;
    settled = true;
    startLiveFallback();
  }
}
