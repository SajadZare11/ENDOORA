/**
 * Endoora Domestic Speech-to-Text Adapter (faster-whisper)
 * ========================================================
 * Drop-in replacement for browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
 * backed by Endoora's self-hosted domestic `faster-whisper` microservice (`/api/speech/transcribe`).
 *
 * Guarantees:
 * - Zero audio sent to Google or any external foreign API (100% Net Melli & privacy compliant)
 * - Works uniformly in Chrome, Edge, Firefox, and Safari via standard MediaRecorder
 * - Complete-utterance transcription on stop (zero sliced words, highest Whisper accuracy)
 * - Automatic silence-detection stop for single-turn prompts (`continuous === false`)
 */

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternativeLike;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionResultEventLike {
  timeStamp: number;
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
  message: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onstart: (() => void) | null;
  onaudioend?: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
  waitForResult?: () => Promise<string>;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export interface TranscribeAudioResponse {
  text: string;
  language: string;
  duration_seconds: number;
  processing_ms?: number;
  model?: string;
  segments?: Array<{ start: number; end: number; text: string }>;
}

export const STT_UNAVAILABLE_ERROR_FA =
  "سرویس رونویسی صوتی در دسترس نیست. لطفاً دوباره تلاش کنید.";

function pickSupportedMimeType(): string {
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

function extensionForMime(mime: string): string {
  const low = mime.toLowerCase();
  if (low.includes("ogg")) return "ogg";
  if (low.includes("mp4") || low.includes("m4a")) return "m4a";
  if (low.includes("wav")) return "wav";
  return "webm";
}

/**
 * Directly transcribes a recorded audio Blob via Endoora's self-hosted faster-whisper route.
 */
export async function transcribeAudioBlob(
  blob: Blob,
  options: { language?: string; prompt?: string; signal?: AbortSignal } = {}
): Promise<TranscribeAudioResponse> {
  if (!blob || blob.size === 0) {
    return { text: "", language: options.language || "en", duration_seconds: 0 };
  }

  const ext = extensionForMime(blob.type || "audio/webm");
  const formData = new FormData();
  formData.append("file", blob, `recording.${ext}`);
  formData.append("language", (options.language || "en").split("-")[0].toLowerCase());
  if (options.prompt?.trim()) {
    formData.append("prompt", options.prompt.trim().slice(0, 200));
  }

  let response: Response;
  try {
    response = await fetch("/api/speech/transcribe", {
      method: "POST",
      body: formData,
      signal: options.signal,
    });
  } catch {
    throw new Error(STT_UNAVAILABLE_ERROR_FA);
  }

  if (!response.ok) {
    let message = STT_UNAVAILABLE_ERROR_FA;
    try {
      const errJson = (await response.json()) as { error?: string };
      if (errJson?.error) message = errJson.error;
    } catch {
      // Keep default Persian message
    }
    throw new Error(message);
  }

  return (await response.json()) as TranscribeAudioResponse;
}

/**
 * Drop-in SpeechRecognition implementation powered by MediaRecorder + faster-whisper.
 * Never contacts Google Web Speech servers.
 */
export class WhisperSpeechRecognition implements SpeechRecognitionLike {
  public lang = "en-US";
  public continuous = false;
  public interimResults = false;
  public maxAlternatives = 1;

  public onresult: ((event: SpeechRecognitionResultEventLike) => void) | null = null;
  public onstart: (() => void) | null = null;
  public onaudioend: (() => void) | null = null;
  public onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null = null;
  public onend: (() => void) | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: Blob[] = [];
  private isAborted = false;
  private isActive = false;
  private audioCtx: AudioContext | null = null;
  private vadInterval: ReturnType<typeof setInterval> | null = null;
  private maxTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingResolve: ((text: string) => void) | null = null;
  private pendingPromise: Promise<string> | null = null;

  private cleanupMonitors(): void {
    if (this.vadInterval !== null) {
      clearInterval(this.vadInterval);
      this.vadInterval = null;
    }
    if (this.maxTimer !== null) {
      clearTimeout(this.maxTimer);
      this.maxTimer = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }

  private releaseStream(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      this.stream = null;
    }
  }

  private setupSilenceAutoStop(stream: MediaStream): void {
    // Only auto-stop on silence for single-turn prompts (`continuous === false`)
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.audioCtx = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const timeDomain = new Float32Array(analyser.fftSize);
      const startedAt = Date.now();
      let heardSpeech = false;
      let lastVoiceAt = startedAt;

      this.vadInterval = setInterval(() => {
        if (!this.isActive) {
          this.cleanupMonitors();
          return;
        }
        analyser.getFloatTimeDomainData(timeDomain);
        let sumSq = 0;
        for (let i = 0; i < timeDomain.length; i++) {
          sumSq += timeDomain[i] * timeDomain[i];
        }
        const rms = Math.sqrt(sumSq / timeDomain.length);
        const now = Date.now();

        if (rms > 0.018) {
          heardSpeech = true;
          lastVoiceAt = now;
        }

        // Stop 1.8s after speech finishes, or after 6s if user never spoke
        if (heardSpeech && now - lastVoiceAt >= 1800) {
          this.stop();
        } else if (!heardSpeech && now - startedAt >= 6500) {
          this.stop();
        }
      }, 150);
    } catch {
      // If Web Audio analyser fails, maxTimer still protects recording
    }
  }

  public start(): void {
    if (this.isActive) return;
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      this.onerror?.({
        error: "not-supported",
        message: "مرورگر شما از ضبط صدا پشتیبانی نمی‌کند.",
      });
      this.onend?.();
      return;
    }

    this.isAborted = false;
    this.mediaRecorder = null;
    this.isActive = true;
    this.chunks = [];
    this.pendingPromise = new Promise<string>((resolve) => {
      this.pendingResolve = resolve;
    });

    void navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((stream) => {
        if (this.isAborted || !this.isActive) {
          for (const t of stream.getTracks()) t.stop();
          return;
        }

        this.stream = stream;
        const mimeType = pickSupportedMimeType();
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        this.mediaRecorder = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            this.chunks.push(ev.data);
          }
        };

        recorder.onstop = () => {
          this.cleanupMonitors();
          this.releaseStream();
          this.isActive = false;

          if (this.isAborted) {
            this.pendingResolve?.("");
            this.pendingResolve = null;
            this.onend?.();
            return;
          }

          const blob = new Blob(this.chunks, {
            type: recorder.mimeType || mimeType || "audio/webm",
          });
          this.chunks = [];

          if (blob.size < 256) {
            this.onerror?.({
              error: "no-speech",
              message: "صدایی ضبط نشد. لطفاً نزدیک‌تر به میکروفون صحبت کنید.",
            });
            this.pendingResolve?.("");
            this.pendingResolve = null;
            this.onend?.();
            return;
          }

          this.onaudioend?.();
          void transcribeAudioBlob(blob, { language: this.lang })
            .then((res) => {
              const text = (res.text || "").trim();
              if (text) {
                const alt: SpeechRecognitionAlternativeLike = {
                  transcript: text,
                  confidence: 0.95,
                };
                const resultItem = Object.assign([alt], {
                  isFinal: true,
                }) as unknown as SpeechRecognitionResultLike;
                this.onresult?.({
                  timeStamp: performance.now(),
                  resultIndex: 0,
                  results: [resultItem],
                });
              } else {
                this.onerror?.({
                  error: "no-speech",
                  message: "متنی تشخیص داده نشد. لطفاً واضح‌تر صحبت کنید.",
                });
              }
              this.pendingResolve?.(text);
              this.pendingResolve = null;
              this.onend?.();
            })
            .catch((err: unknown) => {
              const message = err instanceof Error ? err.message : STT_UNAVAILABLE_ERROR_FA;
              this.onerror?.({ error: "network", message });
              this.pendingResolve?.("");
              this.pendingResolve = null;
              this.onend?.();
            });
        };

        recorder.start(250);
        this.onstart?.();

        if (!this.continuous) {
          this.setupSilenceAutoStop(stream);
          this.maxTimer = setTimeout(() => this.stop(), 15000);
        } else {
          // Stay cleanly inside the 90s server STT limit
          this.maxTimer = setTimeout(() => this.stop(), 85000);
        }
      })
      .catch(() => {
        this.cleanupMonitors();
        this.releaseStream();
        this.isActive = false;
        this.onerror?.({
          error: "not-allowed",
          message: "دسترسی به میکروفون مجاز نیست. لطفاً اجازه میکروفون را در مرورگر فعال کنید.",
        });
        this.pendingResolve?.("");
        this.pendingResolve = null;
        this.onend?.();
      });
  }

  public stop(): void {
    this.cleanupMonitors();
    // A recorder becomes inactive before its queued stop event runs. Only
    // that event should finish the pending transcription, even on a double tap.
    if (!this.isActive || this.mediaRecorder?.state === "inactive") return;
    if (this.mediaRecorder) {
      try {
        this.mediaRecorder.stop();
        return;
      } catch {
        // fall through
      }
    }
    this.releaseStream();
    this.isActive = false;
    if (this.pendingResolve) {
      this.pendingResolve("");
      this.pendingResolve = null;
      this.onend?.();
    }
  }

  public abort(): void {
    this.isAborted = true;
    this.stop();
  }

  public waitForResult(): Promise<string> {
    return this.pendingPromise ?? Promise.resolve("");
  }
}

export function isDomesticSttSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    typeof MediaRecorder !== "undefined" &&
      typeof navigator !== "undefined" &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

/**
 * Returns the self-hosted faster-whisper SpeechRecognition constructor.
 * Never returns browser Google-backed `window.SpeechRecognition`.
 */
export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (!isDomesticSttSupported()) return null;
  return WhisperSpeechRecognition;
}
