/**
 * High-Performance Native Audio Engine for Listening Mastery (Kokoro-82M)
 * Supports:
 * - HTML5 Audio playback for studio pre-generated Kokoro-82M MP3 lessons
 * - Domestic Kokoro-82M TTS stream fallback (`/api/speech/synthesize`) for individual sentences
 * - Sentence-level precision jumping and synchronization
 * - "-5s replay" and "replay current sentence"
 * - Variable playback speeds (0.75x, 1x, 1.25x, 1.5x, 2x)
 * - Zero robotic browser SpeechSynthesis
 */

import type { TranscriptSentence } from "@endoora/contracts";
import { playEnglishSpeech, stopEnglishSpeech } from "../speech";

export interface AudioEngineState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  volume: number;
  isMuted: boolean;
  currentSentenceIndex: number;
  isUsingSynthesis: boolean;
  isLoading: boolean;
  error: string | null;
}

export type AudioEngineListener = (state: AudioEngineState) => void;

export class ListeningAudioEngine {
  private audioElement: HTMLAudioElement | null = null;
  private sentences: TranscriptSentence[] = [];
  private listeners: Set<AudioEngineListener> = new Set();

  private isPlaying = false;
  private currentTime = 0;
  private duration = 0;
  private playbackRate = 1.0;
  private volume = 1.0;
  private isMuted = false;
  private currentSentenceIndex = 0;
  private isUsingSynthesis = false;
  private isLoading = false;
  private error: string | null = null;
  private hasAudioFileError = false;
  private segmentEndSeconds: number | null = null;
  private savedPlaybackRateBeforeSegment: number | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioElement = new Audio();
      this.attachAudioElementListeners();
    }
  }

  private attachAudioElementListeners() {
    if (!this.audioElement) return;

    this.audioElement.addEventListener("loadedmetadata", () => {
      this.duration = this.audioElement?.duration || 0;
      this.isLoading = false;
      this.error = null;
      this.notify();
    });

    this.audioElement.addEventListener("timeupdate", () => {
      if (!this.audioElement) return;
      this.currentTime = this.audioElement.currentTime;
      if (this.segmentEndSeconds !== null && this.currentTime >= this.segmentEndSeconds) {
        const endTarget = this.segmentEndSeconds;
        this.segmentEndSeconds = null;
        this.audioElement.pause();
        this.isPlaying = false;
        this.currentTime = endTarget;
        if (this.savedPlaybackRateBeforeSegment !== null) {
          this.audioElement.playbackRate = this.savedPlaybackRateBeforeSegment;
          this.playbackRate = this.savedPlaybackRateBeforeSegment;
          this.savedPlaybackRateBeforeSegment = null;
        }
        this.notify();
        return;
      }
      this.updateActiveSentenceIndex();
      this.notify();
    });

    this.audioElement.addEventListener("ended", () => {
      this.isPlaying = false;
      this.currentTime = 0;
      this.currentSentenceIndex = 0;
      this.notify();
    });

    this.audioElement.addEventListener("error", () => {
      this.hasAudioFileError = true;
      this.isLoading = false;
      this.isPlaying = false;
      this.error = "فایل صوتی این درس بارگذاری نشد. لطفاً دوباره تلاش کنید.";
      this.notify();
    });
  }

  public loadLesson(
    audioUrl: string,
    _fallbackText: string,
    sentences: TranscriptSentence[],
    expectedDuration: number
  ) {
    this.stop();
    this.sentences = sentences;
    this.duration = expectedDuration || 120;
    this.currentTime = 0;
    this.currentSentenceIndex = 0;
    this.hasAudioFileError = false;
    this.isUsingSynthesis = false;
    this.error = null;

    if (this.audioElement) {
      this.isLoading = true;
      this.audioElement.src = audioUrl;
      this.audioElement.playbackRate = this.playbackRate;
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
      this.audioElement.load();
    }

    this.notify();
  }

  public play() {
    this.segmentEndSeconds = null;
    if (this.savedPlaybackRateBeforeSegment !== null) {
      this.playbackRate = this.savedPlaybackRateBeforeSegment;
      if (this.audioElement) {
        this.audioElement.playbackRate = this.playbackRate;
      }
      this.savedPlaybackRateBeforeSegment = null;
    }
    if (!this.audioElement || this.hasAudioFileError) {
      this.error = "فایل صوتی این درس در دسترس نیست. لطفاً صفحه را رفرش کنید.";
      this.isPlaying = false;
      this.notify();
      return;
    }

    this.audioElement
      .play()
      .then(() => {
        this.error = null;
        this.isPlaying = true;
        this.notify();
      })
      .catch(() => {
        this.error = "پخش فایل صوتی با خطا مواجه شد. لطفاً دوباره روی دکمه پخش کلیک کنید.";
        this.isPlaying = false;
        this.notify();
      });
  }

  public pause() {
    this.isPlaying = false;
    this.segmentEndSeconds = null;
    if (this.savedPlaybackRateBeforeSegment !== null) {
      this.playbackRate = this.savedPlaybackRateBeforeSegment;
      if (this.audioElement) {
        this.audioElement.playbackRate = this.playbackRate;
      }
      this.savedPlaybackRateBeforeSegment = null;
    }
    if (this.audioElement) {
      this.audioElement.pause();
    }
    stopEnglishSpeech();
    this.notify();
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  public stop() {
    this.pause();
    this.currentTime = 0;
    this.currentSentenceIndex = 0;
    if (this.audioElement) {
      try {
        this.audioElement.currentTime = 0;
      } catch {}
    }
    stopEnglishSpeech();
    this.notify();
  }

  public seek(seconds: number) {
    const clamped = Math.max(0, Math.min(seconds, this.duration || 1));
    this.currentTime = clamped;

    if (this.audioElement) {
      try {
        this.audioElement.currentTime = clamped;
      } catch {}
    }

    this.updateActiveSentenceIndex();
    this.notify();
  }

  public replaySeconds(deltaSeconds: number = 5) {
    this.seek(this.currentTime - deltaSeconds);
  }

  public replaySentence() {
    if (this.sentences.length === 0) {
      this.seek(0);
      return;
    }
    const current = this.sentences[this.currentSentenceIndex];
    if (current) {
      this.seek(current.startSeconds);
      if (!this.isPlaying) {
        this.play();
      }
    } else {
      this.seek(0);
    }
  }

  public jumpToSentence(index: number) {
    if (index >= 0 && index < this.sentences.length) {
      this.currentSentenceIndex = index;
      const target = this.sentences[index];
      this.seek(target.startSeconds);
      if (!this.isPlaying) {
        this.play();
      }
    }
  }

  public playSentenceSegment(index: number, overrideRate?: number) {
    if (index < 0 || index >= this.sentences.length) return;
    const target = this.sentences[index];
    this.currentSentenceIndex = index;

    if (this.audioElement && !this.hasAudioFileError) {
      if (typeof overrideRate === "number") {
        if (this.savedPlaybackRateBeforeSegment === null) {
          this.savedPlaybackRateBeforeSegment = this.playbackRate;
        }
        this.audioElement.playbackRate = overrideRate;
      }
      this.segmentEndSeconds = target.endSeconds + 0.08;
      try {
        this.audioElement.currentTime = Math.max(0, target.startSeconds);
      } catch {}
      this.currentTime = target.startSeconds;
      this.audioElement
        .play()
        .then(() => {
          this.isPlaying = true;
          this.notify();
        })
        .catch(() => {
          playEnglishSpeech(target.textEn, {
            accent: "en-US",
            rate: overrideRate ?? this.playbackRate,
          });
        });
    } else {
      playEnglishSpeech(target.textEn, {
        accent: "en-US",
        rate: overrideRate ?? this.playbackRate,
      });
    }
  }

  public setPlaybackRate(rate: number) {
    this.playbackRate = rate;
    if (this.audioElement) {
      this.audioElement.playbackRate = rate;
    }
    this.notify();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(vol, 1));
    if (this.audioElement) {
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
    this.notify();
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audioElement) {
      this.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
    this.notify();
  }

  private updateActiveSentenceIndex() {
    if (this.sentences.length === 0) return;
    const idx = this.sentences.findIndex(
      (s) => this.currentTime >= s.startSeconds && this.currentTime <= s.endSeconds
    );
    if (idx !== -1 && idx !== this.currentSentenceIndex) {
      this.currentSentenceIndex = idx;
    }
  }

  public subscribe(listener: AudioEngineListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AudioEngineState {
    return {
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      duration: this.duration,
      playbackRate: this.playbackRate,
      volume: this.volume,
      isMuted: this.isMuted,
      currentSentenceIndex: this.currentSentenceIndex,
      isUsingSynthesis: this.isUsingSynthesis,
      isLoading: this.isLoading,
      error: this.error,
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((listener) => listener(state));
  }

  public destroy() {
    this.stop();
    if (this.audioElement) {
      this.audioElement.src = "";
      this.audioElement = null;
    }
    this.listeners.clear();
  }
}
