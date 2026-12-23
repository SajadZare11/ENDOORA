/**
 * High-Fidelity Native Audio Speech Engine for Endoora (Kokoro-82M Only)
 * =====================================================================
 * Streams studio-mastered Kokoro-82M MP3 audio from Endoora's domestic
 * Speech Microservice (`/api/speech/synthesize`), with persistent server-side
 * SHA-256 disk caching.
 *
 * Browser `window.speechSynthesis` (robotic OS voices) has been completely
 * removed in compliance with docs/AUDIO_STANDARD.md.
 */

let activeAudio: HTMLAudioElement | null = null;

export interface SpeechPlayOptions {
  accent?: "en-US" | "en-GB";
  rate?: number;
  voice?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

/**
 * Plays natural Kokoro-82M English speech via `/api/speech/synthesize`.
 * Supports both options object or numeric rate for full backward compatibility.
 */
export function playEnglishSpeech(
  text: string,
  rateOrOptions?: number | SpeechPlayOptions
): void {
  if (typeof window === "undefined" || !text.trim()) return;

  let accent: "en-US" | "en-GB" = "en-US";
  let rate = 1.0;
  let voice: string | undefined;
  let onStart: (() => void) | undefined;
  let onEnd: (() => void) | undefined;
  let onError: ((reason: string) => void) | undefined;

  if (typeof rateOrOptions === "number") {
    rate = rateOrOptions;
  } else if (rateOrOptions && typeof rateOrOptions === "object") {
    if (rateOrOptions.accent) accent = rateOrOptions.accent;
    if (rateOrOptions.rate) rate = rateOrOptions.rate;
    if (rateOrOptions.voice) voice = rateOrOptions.voice;
    if (rateOrOptions.onStart) onStart = rateOrOptions.onStart;
    if (rateOrOptions.onEnd) onEnd = rateOrOptions.onEnd;
    if (rateOrOptions.onError) onError = rateOrOptions.onError;
  }

  stopEnglishSpeech();

  try {
    const qs = new URLSearchParams({
      text: text.trim().slice(0, 300),
      lang: accent,
    });
    if (voice) qs.set("voice", voice);

    const audioUrl = `/api/speech/synthesize?${qs.toString()}`;
    const audio = new Audio(audioUrl);
    activeAudio = audio;
    audio.playbackRate = Math.max(0.5, Math.min(2.0, rate));

    let settled = false;
    const finishError = (reason: string) => {
      if (settled) return;
      settled = true;
      if (activeAudio === audio) activeAudio = null;
      onError?.(reason);
      onEnd?.();
    };

    audio.onplay = () => {
      onStart?.();
    };

    audio.onended = () => {
      if (settled) return;
      settled = true;
      if (activeAudio === audio) activeAudio = null;
      onEnd?.();
    };

    audio.onerror = () => {
      finishError("Domestic Kokoro TTS service unavailable.");
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        finishError("Audio playback blocked or TTS service unavailable.");
      });
    }
  } catch {
    onError?.("Audio playback failed.");
    onEnd?.();
  }
}

/**
 * Immediately stops any currently playing Kokoro audio stream.
 */
export function stopEnglishSpeech(): void {
  if (typeof window === "undefined") return;

  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio.src = "";
    } catch {
      // ignore
    }
    activeAudio = null;
  }
}
