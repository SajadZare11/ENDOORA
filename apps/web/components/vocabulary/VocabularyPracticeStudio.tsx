"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  EXTRACTION_CRITERIA_FA,
  PRACTICAL_SUCCESS_TARGETS_FA,
  VOCAB_EVALUATION_CRITERIA,
  buildVocabAssessmentPrompt,
  getVocabLevelMeta,
} from "@/data/vocabulary/metadata";
import {
  VOCAB_DAILY_STEPS,
  type VocabAudioAccent,
  type VocabDossierItem,
  type VocabTopicAudioManifest,
  type VocabTopicSession,
} from "@/data/vocabulary/types";
import {
  LEITNER_SYNC_EVENT,
  addCustomNotebookWordToLeitner,
  addDossierWordToLeitner,
  getLeitnerCardForWord,
  getLeitnerReviewQueueForLevel,
  reviewLeitnerWord,
} from "@/lib/vocabulary/leitner-bridge";
import {
  VOCAB_PROGRESS_EVENT,
  addCustomNotebookWord,
  countEnglishWords,
  createEmptyVocabStore,
  detectUsedTargetWords,
  getTopicProgress,
  loadVocabProgress,
  recordTopicDay7Evaluation,
  savePersonalWordNote,
  toggleTopicStep,
  updateTopicProgress,
  type VocabProgressStore,
} from "@/lib/vocabulary/progress";
import { playEnglishSpeech, stopEnglishSpeech } from "@/lib/speech";
import { useAudioRecorder } from "@/lib/use-audio-recorder";
import styles from "@/app/(public)/skills/vocabulary/vocabulary.module.css";

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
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
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function normalizeAnswer(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, " ").trim();
}

const REGISTER_LABELS_FA: Record<string, string> = {
  neutral: "خنثی (Neutral)",
  informal: "غیررسمی (Informal)",
  formal: "رسمی (Formal)",
  academic: "دانشگاهی (Academic)",
  literary: "ادبی (Literary)",
  colloquial: "محاوره‌ای (Colloquial)",
};

interface Props {
  topic: VocabTopicSession;
  nextTopicId?: string;
  prevTopicId?: string;
  audioManifest?: VocabTopicAudioManifest | null;
}

export function VocabularyPracticeStudio({
  topic,
  nextTopicId,
  prevTopicId,
  audioManifest = null,
}: Props) {
  const levelMeta = useMemo(() => getVocabLevelMeta(topic.level), [topic.level]);
  const [store, setStore] = useState<VocabProgressStore>(createEmptyVocabStore);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [leitnerTick, setLeitnerTick] = useState(0);

  // Audio controls
  const [accent, setAccent] = useState<VocabAudioAccent>("en-US");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [isPlayingDialogue, setIsPlayingDialogue] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const dialogueCancelRef = useRef(false);

  const accentAudio = useMemo(
    () => audioManifest?.accents?.[accent] ?? null,
    [audioManifest, accent]
  );

  // Step 1: Previous Review (Leitner)
  const [reviewDrillMode, setReviewDrillMode] = useState<
    "en-to-meaning" | "meaning-to-en" | "sentence-gap" | "oral-recall"
  >("en-to-meaning");
  const [reviewCardIdx, setReviewCardIdx] = useState(0);
  const [reviewRevealed, setReviewRevealed] = useState(false);
  const [reviewTypedGuess, setReviewTypedGuess] = useState("");
  const [reviewSessionStats, setReviewSessionStats] = useState({ remembered: 0, missed: 0 });

  // Step 2: New Input (Reading & Listening)
  const [readingPass, setReadingPass] = useState<1 | 2>(1);
  const [showTranscript, setShowTranscript] = useState(false);
  const [gistAnswer, setGistAnswer] = useState("");
  const [clickedReadingWord, setClickedReadingWord] = useState<VocabDossierItem | null>(null);
  const [activeShadowIdx, setActiveShadowIdx] = useState<number | null>(null);

  // Step 3: Extraction + Quick Custom Phrase
  const [customPhrase, setCustomPhrase] = useState("");
  const [customMeaning, setCustomMeaning] = useState("");
  const [customColloc, setCustomColloc] = useState("");

  // Step 4: Deep Analysis Dossier
  const [selectedWordId, setSelectedWordId] = useState<string>(topic.words[0]?.id ?? "");
  const [personalDrafts, setPersonalDrafts] = useState<Record<string, string>>({});
  const [savedSentenceFlash, setSavedSentenceFlash] = useState(false);

  // Step 5: Active Recall (5 drills)
  const [recallTab, setRecallTab] = useState<
    "word-recall" | "definition-recall" | "gap-filling" | "sentence-creation" | "listening-recognition"
  >("gap-filling");
  const [gapAnswers, setGapAnswers] = useState<Record<string, string>>({});
  const [gapChecked, setGapChecked] = useState(false);
  const [wordRecallGuesses, setWordRecallGuesses] = useState<Record<string, string>>({});
  const [wordRecallChecked, setWordRecallChecked] = useState(false);
  const [defRevealedIds, setDefRevealedIds] = useState<Record<string, boolean>>({});
  const [listeningRecognizedIds, setListeningRecognizedIds] = useState<Record<string, boolean>>({});
  const [listeningCheckDone, setListeningCheckDone] = useState(false);

  // Step 6: Production (Speaking + Writing)
  const speakingRecorder = useAudioRecorder({ timeLimitSeconds: topic.speaking.maxMinutes * 60 });
  const fluencyRecorder = useAudioRecorder({ timeLimitSeconds: 180 });
  const [activeRecTarget, setActiveRecTarget] = useState<"speaking" | "fluency" | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Step 7: Day-7 Evaluation & AI Prompt
  const [evalScores, setEvalScores] = useState({
    recognition: 4,
    recall: 4,
    pronunciation: 4,
    collocation: 4,
    context: 4,
    production: 4,
    retention: 4,
  });
  const [evalSavedMsg, setEvalSavedMsg] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Load persisted store & sync events
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setStore(loadVocabProgress());
    });
    const onProgress = (e: Event) => {
      const custom = e as CustomEvent<VocabProgressStore>;
      setStore(custom.detail ?? loadVocabProgress());
    };
    const onLeitner = () => setLeitnerTick((t) => t + 1);
    window.addEventListener(VOCAB_PROGRESS_EVENT, onProgress);
    window.addEventListener(LEITNER_SYNC_EVENT, onLeitner);
    return () => {
      active = false;
      window.removeEventListener(VOCAB_PROGRESS_EVENT, onProgress);
      window.removeEventListener(LEITNER_SYNC_EVENT, onLeitner);
      stopEnglishSpeech();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const topicProgress = useMemo(
    () => getTopicProgress(store, topic.id),
    [store, topic.id]
  );

  // Default extracted words if none selected yet -> use all topic words for analysis convenience, but keep extracted list explicit
  const extractedIds = topicProgress.extractedWordIds;
  const activeDossierWord = useMemo(
    () => topic.words.find((w) => w.id === selectedWordId) ?? topic.words[0],
    [topic.words, selectedWordId]
  );

  const personalSentenceDraft = activeDossierWord
    ? personalDrafts[activeDossierWord.id] ??
      store.personalNotes[activeDossierWord.id]?.mySentence ??
      ""
    : "";

  const leitnerQueue = useMemo(() => {
    void leitnerTick;
    return getLeitnerReviewQueueForLevel(topic.level);
  }, [topic.level, leitnerTick]);

  const currentReviewItem = leitnerQueue[reviewCardIdx % Math.max(1, leitnerQueue.length)];

  // Stop all audio helper
  const stopAllAudio = useCallback(() => {
    dialogueCancelRef.current = true;
    stopEnglishSpeech();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    setIsPlayingDialogue(false);
    setActiveLineIdx(null);
    setActiveShadowIdx(null);
  }, []);

  // Play single word / text (uses Kokoro studio track if available, otherwise Web Speech TTS)
  const speakWord = useCallback(
    (wordText: string, wordIndex?: number) => {
      stopAllAudio();
      const wordsTrack = accentAudio?.words;
      if (
        wordsTrack &&
        typeof wordIndex === "number" &&
        wordsTrack.segments[wordIndex]
      ) {
        const seg = wordsTrack.segments[wordIndex];
        const audio = new Audio(wordsTrack.url);
        audio.playbackRate = speechRate;
        audio.currentTime = seg.startSeconds;
        audioElRef.current = audio;
        const onTime = () => {
          if (audio.currentTime >= seg.endSeconds) {
            audio.pause();
            audio.removeEventListener("timeupdate", onTime);
          }
        };
        audio.addEventListener("timeupdate", onTime);
        void audio.play().catch(() => {
          playEnglishSpeech(wordText, { accent, rate: speechRate });
        });
        return;
      }
      playEnglishSpeech(wordText, { accent, rate: speechRate });
    },
    [accent, accentAudio, speechRate, stopAllAudio]
  );

  // Play full dialogue (Kokoro MP3 or sequential Web Speech TTS)
  const playFullDialogue = useCallback(() => {
    if (isPlayingDialogue) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    dialogueCancelRef.current = false;
    setIsPlayingDialogue(true);

    const listeningTrack = accentAudio?.listening;
    if (listeningTrack) {
      const audio = new Audio(listeningTrack.url);
      audio.playbackRate = speechRate;
      audioElRef.current = audio;
      const onTime = () => {
        const t = audio.currentTime;
        const idx = listeningTrack.segments.findIndex(
          (seg) => t >= seg.startSeconds && t <= seg.endSeconds + 0.15
        );
        if (idx >= 0) setActiveLineIdx(idx);
      };
      audio.addEventListener("timeupdate", onTime);
      audio.onended = () => {
        setIsPlayingDialogue(false);
        setActiveLineIdx(null);
      };
      void audio.play().catch(() => {
        // Fallback to sequential TTS
        playSequentialTts(0);
      });
      return;
    }

    const playSequentialTts = (idx: number) => {
      if (dialogueCancelRef.current || idx >= topic.listening.script.length) {
        setIsPlayingDialogue(false);
        setActiveLineIdx(null);
        return;
      }
      setActiveLineIdx(idx);
      const line = topic.listening.script[idx];
      playEnglishSpeech(line.textEn, {
        accent,
        rate: speechRate,
        onEnd: () => {
          if (!dialogueCancelRef.current) {
            setTimeout(() => playSequentialTts(idx + 1), 260);
          }
        },
      });
    };

    playSequentialTts(0);
  }, [accent, accentAudio, isPlayingDialogue, speechRate, stopAllAudio, topic.listening.script]);

  const playShadowSentence = useCallback(
    (sentence: string, idx: number) => {
      stopAllAudio();
      setActiveShadowIdx(idx);
      playEnglishSpeech(sentence, {
        accent,
        rate: Math.max(0.75, speechRate * 0.92),
        onEnd: () => setActiveShadowIdx(null),
      });
    },
    [accent, speechRate, stopAllAudio]
  );

  // Target word coverage analysis for Speaking & Writing
  const speakingCoverage = useMemo(
    () => detectUsedTargetWords(topicProgress.speakingTranscript, topic.words),
    [topicProgress.speakingTranscript, topic.words]
  );
  const writingCoverage = useMemo(
    () => detectUsedTargetWords(topicProgress.writingText, topic.words),
    [topicProgress.writingText, topic.words]
  );
  const writingWordCount = useMemo(
    () => countEnglishWords(topicProgress.writingText),
    [topicProgress.writingText]
  );
  const fluencyCoverage = useMemo(
    () => detectUsedTargetWords(topicProgress.fluencyTranscript, topic.words),
    [topicProgress.fluencyTranscript, topic.words]
  );

  // Live SpeechRecognition helper for Speaking & Fluency recorders
  const startVoiceWithTranscript = async (target: "speaking" | "fluency") => {
    const rec = target === "speaking" ? speakingRecorder : fluencyRecorder;
    setActiveRecTarget(target);
    await rec.startRecording();

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const sr = new Ctor();
      sr.lang = accent;
      sr.continuous = true;
      sr.interimResults = true;
      sr.onresult = (event) => {
        let finalChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalChunk += `${event.results[i][0].transcript} `;
          }
        }
        if (finalChunk.trim()) {
          updateTopicProgress(
            topic.id,
            (curr) =>
              target === "speaking"
                ? {
                    ...curr,
                    speakingTranscript: `${curr.speakingTranscript} ${finalChunk}`.trim(),
                  }
                : {
                    ...curr,
                    fluencyTranscript: `${curr.fluencyTranscript} ${finalChunk}`.trim(),
                  },
            topic.level
          );
        }
      };
      sr.onerror = () => {};
      sr.onend = () => {};
      recognitionRef.current = sr;
      sr.start();
    } catch {
      // SpeechRecognition optional
    }
  };

  const stopVoiceWithTranscript = (target: "speaking" | "fluency") => {
    const rec = target === "speaking" ? speakingRecorder : fluencyRecorder;
    rec.stopRecording();
    setActiveRecTarget(null);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  };

  // Reading Passage highlighter (Pass 2)
  const renderHighlightedParagraph = (paragraph: string) => {
    if (readingPass === 1) return paragraph;

    // Sort longest phrases first to avoid partial matches
    const sortedWords = [...topic.words].sort((a, b) => b.word.length - a.word.length);
    const patternParts = sortedWords.map((w) =>
      w.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    if (patternParts.length === 0) return paragraph;

    const regex = new RegExp(`\\b(${patternParts.join("|")})(?:s|es|ed|ing|d)?\\b`, "gi");
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(paragraph)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(paragraph.slice(lastIndex, match.index));
      }
      const matchedText = match[0];
      const baseMatched = match[1].toLowerCase();
      const foundWord = sortedWords.find(
        (w) => w.word.toLowerCase() === baseMatched
      );
      if (foundWord) {
        const isExtracted = extractedIds.includes(foundWord.id);
        nodes.push(
          <button
            key={`${match.index}-${foundWord.id}`}
            type="button"
            className={`${styles.highlightedWord} ${
              isExtracted ? styles.highlightedWordExtracted : ""
            }`}
            onClick={() => {
              setClickedReadingWord(foundWord);
              speakWord(foundWord.word);
            }}
            title={`${foundWord.meaningFa} — برای مشاهده جزئیات و استخراج کلیک کنید`}
          >
            {matchedText}
          </button>
        );
      } else {
        nodes.push(matchedText);
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < paragraph.length) {
      nodes.push(paragraph.slice(lastIndex));
    }
    return nodes;
  };

  // Toggle extraction of a word
  const toggleExtractWord = (wordId: string) => {
    updateTopicProgress(
      topic.id,
      (curr) => {
        const exists = curr.extractedWordIds.includes(wordId);
        return {
          ...curr,
          extractedWordIds: exists
            ? curr.extractedWordIds.filter((id) => id !== wordId)
            : [...curr.extractedWordIds, wordId],
        };
      },
      topic.level
    );
  };

  const handleAddSingleToLeitner = (item: VocabDossierItem) => {
    addDossierWordToLeitner({
      item,
      level: topic.level,
      topicNumber: topic.topicNumber,
      topicTitleEn: topic.titleEn,
    });
    setLeitnerTick((t) => t + 1);
  };

  const handleAddAllExtractedToLeitner = () => {
    const targetList =
      extractedIds.length > 0
        ? topic.words.filter((w) => extractedIds.includes(w.id))
        : topic.words;
    for (const item of targetList) {
      addDossierWordToLeitner({
        item,
        level: topic.level,
        topicNumber: topic.topicNumber,
        topicTitleEn: topic.titleEn,
      });
    }
    setLeitnerTick((t) => t + 1);
  };

  const handleQuickAddCustomPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPhrase.trim() || !customMeaning.trim()) return;
    const { created } = addCustomNotebookWord({
      word: customPhrase.trim(),
      level: topic.level,
      topicId: topic.id,
      topicTitleFa: topic.titleFa,
      source: `استخراج شخصی — ${topic.titleEn}`,
      meaningFa: customMeaning.trim(),
      englishDefinition: customMeaning.trim(),
      ipa: "",
      partOfSpeech: customPhrase.includes(" ") ? "phrase" : "other",
      partOfSpeechFa: customPhrase.includes(" ") ? "عبارت / هم‌آیی" : "واژه شخصی",
      wordFamily: [],
      collocations: customColloc
        .split(/[,،]+/)
        .map((s) => s.trim())
        .filter(Boolean),
      grammarPattern: "",
      synonyms: [],
      antonyms: [],
      register: "neutral",
      exampleEn: "",
      mySentence: "",
    });
    addCustomNotebookWordToLeitner({
      id: created.id,
      word: created.word,
      level: created.level,
      meaningFa: created.meaningFa,
      englishDefinition: created.englishDefinition,
      ipa: "",
      partOfSpeech: created.partOfSpeech,
      partOfSpeechFa: created.partOfSpeechFa,
      exampleEn: "",
    });
    setLeitnerTick((t) => t + 1);
    setCustomPhrase("");
    setCustomMeaning("");
    setCustomColloc("");
  };

  // Step 5 Gap-Fill & Word-Recall grading
  const handleCheckGapFill = () => {
    setGapChecked(true);
    let correct = 0;
    const missedIds: string[] = [];
    for (const w of topic.words) {
      const expected = normalizeAnswer(w.gapAnswer || w.word);
      const userVal = normalizeAnswer(gapAnswers[w.id] || "");
      if (userVal === expected || userVal === normalizeAnswer(w.word)) {
        correct++;
      } else {
        missedIds.push(w.id);
      }
    }
    const percent = Math.round((correct / Math.max(1, topic.words.length)) * 100);
    updateTopicProgress(
      topic.id,
      (curr) => ({
        ...curr,
        activeRecallBestPercent: Math.max(curr.activeRecallBestPercent, percent),
        weakWordIds: Array.from(new Set([...curr.weakWordIds, ...missedIds])),
      }),
      topic.level
    );
  };

  const handleCheckWordRecall = () => {
    setWordRecallChecked(true);
    let correct = 0;
    for (const w of topic.words) {
      const userVal = normalizeAnswer(wordRecallGuesses[w.id] || "");
      if (userVal === normalizeAnswer(w.word)) {
        correct++;
      }
    }
    const percent = Math.round((correct / Math.max(1, topic.words.length)) * 100);
    updateTopicProgress(
      topic.id,
      (curr) => ({
        ...curr,
        activeRecallBestPercent: Math.max(curr.activeRecallBestPercent, percent),
      }),
      topic.level
    );
  };

  const toggleWeakWord = (wordId: string) => {
    const wordObj = topic.words.find((w) => w.id === wordId);
    const isCurrentlyWeak = topicProgress.weakWordIds.includes(wordId);
    updateTopicProgress(
      topic.id,
      (curr) => ({
        ...curr,
        weakWordIds: isCurrentlyWeak
          ? curr.weakWordIds.filter((id) => id !== wordId)
          : [...curr.weakWordIds, wordId],
      }),
      topic.level
    );
    // If flagged weak, ensure it's in Box 1 of Leitner for sooner review
    if (!isCurrentlyWeak && wordObj) {
      const existingCard = getLeitnerCardForWord(topic.level, wordObj.id);
      if (existingCard) {
        reviewLeitnerWord(topic.level, wordObj.id, false);
      } else {
        addDossierWordToLeitner({
          item: wordObj,
          level: topic.level,
          topicNumber: topic.topicNumber,
          topicTitleEn: topic.titleEn,
        });
      }
      setLeitnerTick((t) => t + 1);
    }
  };

  const activeStep = VOCAB_DAILY_STEPS[activeStepIdx];
  const isStepCompleted = topicProgress.completedSteps.includes(activeStep.id);

  const aiPromptText = useMemo(
    () =>
      buildVocabAssessmentPrompt({
        level: topic.level,
        topicTitleEn: topic.titleEn,
        targetWords: topic.words.map((w) => w.word),
        speakingTranscript:
          topicProgress.fluencyTranscript || topicProgress.speakingTranscript,
        writingText: topicProgress.writingText,
      }),
    [
      topic.level,
      topic.titleEn,
      topic.words,
      topicProgress.fluencyTranscript,
      topicProgress.speakingTranscript,
      topicProgress.writingText,
    ]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(aiPromptText);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleSaveDay7Eval = () => {
    const combinedProduction = Math.max(
      speakingCoverage.coveragePercent,
      writingCoverage.coveragePercent,
      fluencyCoverage.coveragePercent
    );
    recordTopicDay7Evaluation(
      topic.id,
      {
        ...evalScores,
        recallPercent: topicProgress.activeRecallBestPercent,
        productionPercent: combinedProduction,
      },
      topic.level
    );
    toggleTopicStep(topic.id, "fluency-log", true, topic.level);
    setEvalSavedMsg(true);
    setTimeout(() => setEvalSavedMsg(false), 3000);
  };

  return (
    <div
      className={styles.container}
      style={{ "--level-accent": levelMeta.accentColor } as React.CSSProperties}
    >
      {/* Top navigation bar */}
      <div className={styles.topNavRow}>
        <Link href="/skills/vocabulary" className={styles.backLink}>
          <span>←</span>
          <span>بازگشت به هاب برنامه واژگان (A1–C2)</span>
        </Link>
        <div className={styles.quickLinksRow}>
          <Link href="/leitner" className={styles.quickPillLink}>
            🗂️ لایتنر ({leitnerQueue.filter((i) => i.isDue).length} موعد مرور در {topic.level})
          </Link>
          <span className={styles.quickPillLink}>
            🔄 هفته تکرار: {topicProgress.weekCycleNumber}
          </span>
        </div>
      </div>

      {/* Studio Header */}
      <header className={styles.studioHeader}>
        <div className={styles.studioHeaderTop}>
          <div>
            <span className={styles.levelPartBadge}>
              {topic.icon} سطح {topic.level} ({levelMeta.titleEn}) • موضوع {topic.topicNumber} از ۶ • چرخه ۷۰ دقیقه‌ای
            </span>
            <h1 className={styles.studioTitleEn}>{topic.titleEn}</h1>
            <p className={styles.studioTitleFa}>
              {topic.titleFa} — هدف: {topic.expectedOutcomeFa}
            </p>
          </div>

          {/* Global Accent & Speed Controls */}
          <div className={styles.audioControlsBar}>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>
              {accentAudio ? "🎙️ صوت استودیویی Kokoro" : "🔊 تلفظ هوشمند مرورگر"}
            </span>
            <button
              type="button"
              className={`${styles.controlChipBtn} ${accent === "en-US" ? styles.controlChipActive : ""}`}
              onClick={() => setAccent("en-US")}
            >
              🇺🇸 US
            </button>
            <button
              type="button"
              className={`${styles.controlChipBtn} ${accent === "en-GB" ? styles.controlChipActive : ""}`}
              onClick={() => setAccent("en-GB")}
            >
              🇬🇧 UK
            </button>
            {[0.85, 1.0, 1.15].map((r) => (
              <button
                key={r}
                type="button"
                className={`${styles.controlChipBtn} ${speechRate === r ? styles.controlChipActive : ""}`}
                onClick={() => setSpeechRate(r)}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 7-Step Interactive Stepper */}
      <nav aria-label="مراحل هفت‌گانه چرخه روزانه واژگان" className={styles.stepperGrid}>
        {VOCAB_DAILY_STEPS.map((step, idx) => {
          const done = topicProgress.completedSteps.includes(step.id);
          const active = idx === activeStepIdx;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                stopAllAudio();
                setActiveStepIdx(idx);
              }}
              className={`${styles.stepTabBtn} ${active ? styles.stepTabActive : ""} ${
                done ? styles.stepTabDone : ""
              }`}
            >
              <div className={styles.stepTabTop}>
                <span>
                  {done ? "✅" : step.icon} مرحله {step.order}
                </span>
                <span>{step.durationMinutes} د</span>
              </div>
              <span className={styles.stepTabLabel}>{step.titleFa}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== STEP 1: REVIEW PREVIOUS (LEITNER) ==================== */}
      {activeStep.id === "review-previous" && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                🔄 مرحله ۱: مرور واژگان قبلی ({activeStep.durationMinutes} دقیقه) — متصل به لایتنر
              </h2>
              <p className={styles.panelSubtitle}>
                قبل از یادگیری موضوع جدید، ابتدا واژگان قبلی را بدون نگاه کردن به پاسخ از حافظه بازیابی کن. صرفاً خواندن فلش‌کارت مرور مؤثر نیست!
              </p>
            </div>
            <div className={styles.audioControlsBar}>
              {(
                [
                  { id: "en-to-meaning", label: "۱. English → معنی" },
                  { id: "meaning-to-en", label: "۲. معنی → English" },
                  { id: "sentence-gap", label: "۳. تکمیل جمله" },
                  { id: "oral-recall", label: "۴. Oral Recall" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`${styles.controlChipBtn} ${
                    reviewDrillMode === m.id ? styles.controlChipActive : ""
                  }`}
                  onClick={() => {
                    setReviewDrillMode(m.id);
                    setReviewRevealed(false);
                    setReviewTypedGuess("");
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {leitnerQueue.length === 0 ? (
            <div className={styles.flashcardBox}>
              <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.05rem" }}>
                🎉 هنوز کارتی در جعبه لایتنر سطح {topic.level} ندارید!
              </h3>
              <p style={{ margin: "0 0 1rem 0", color: "#475569", fontSize: "0.88rem", lineHeight: 1.7 }}>
                اگر اولین روز مطالعه سطح {topic.level} است، می‌توانید مستقیم به مرحله ۲ (دریافت محتوای جدید) بروید یا همین الان واژگان این موضوع را برای شروع وارد خانه ۱ لایتنر کنید.
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => {
                    toggleTopicStep(topic.id, "review-previous", true, topic.level);
                    setActiveStepIdx(1);
                  }}
                >
                  تکمیل مرحله ۱ و رفتن به مرحله ۲ ←
                </button>
                <Link href="/leitner" className={styles.secondaryBtn}>
                  مشاهده جعبه لایتنر
                </Link>
              </div>
            </div>
          ) : (
            currentReviewItem && (
              <div className={styles.flashcardBox}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "0.78rem",
                    color: "#64748b",
                    marginBottom: "1rem",
                  }}
                >
                  <span>
                    کارت {(reviewCardIdx % leitnerQueue.length) + 1} از {leitnerQueue.length} •{" "}
                    {currentReviewItem.isDue ? "⏰ موعد مرور رسیده" : "🔥 مرور گرم‌کردن"}
                  </span>
                  <span className={styles.topicScoreBadge}>
                    خانه {currentReviewItem.card.boxLevel} از ۵ • موفق: {reviewSessionStats.remembered} | نیازمند تکرار: {reviewSessionStats.missed}
                  </span>
                </div>

                {/* Front of active recall card */}
                {reviewDrillMode === "en-to-meaning" && (
                  <div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 900, direction: "ltr", color: "#0f172a" }}>
                      {currentReviewItem.word.word}
                    </div>
                    <div style={{ color: "#047857", fontSize: "0.9rem", direction: "ltr", marginTop: "0.2rem" }}>
                      {currentReviewItem.word.phonetic}
                    </div>
                    <p style={{ color: "#475569", fontSize: "0.86rem", marginTop: "0.65rem" }}>
                      بدون نگاه به پاسخ، معنی و کاربرد آن را از حافظه توضیح بده.
                    </p>
                  </div>
                )}

                {reviewDrillMode === "meaning-to-en" && (
                  <div>
                    <div style={{ fontSize: "1.35rem", fontWeight: 850, color: "#0f172a" }}>
                      {currentReviewItem.word.meaningFa}
                    </div>
                    <div style={{ fontSize: "0.88rem", color: "#475569", direction: "ltr", marginTop: "0.4rem" }}>
                      {currentReviewItem.word.englishDefinition}
                    </div>
                    <div style={{ maxWidth: "340px", margin: "0.9rem auto 0 auto" }}>
                      <input
                        className={`${styles.textInput} ${styles.ltrInput}`}
                        placeholder="معادل انگلیسی را تایپ کن..."
                        value={reviewTypedGuess}
                        onChange={(e) => setReviewTypedGuess(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {reviewDrillMode === "sentence-gap" && (
                  <div>
                    <div
                      style={{
                        fontSize: "1.12rem",
                        fontWeight: 700,
                        direction: "ltr",
                        color: "#0f172a",
                        lineHeight: 1.7,
                      }}
                    >
                      {currentReviewItem.word.inductiveClues.contextClueEn}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "0.4rem" }}>
                      سرنخ: {currentReviewItem.word.inductiveClues.situationHintFa}
                    </div>
                    <div style={{ maxWidth: "340px", margin: "0.9rem auto 0 auto" }}>
                      <input
                        className={`${styles.textInput} ${styles.ltrInput}`}
                        placeholder="جای خالی را کامل کن..."
                        value={reviewTypedGuess}
                        onChange={(e) => setReviewTypedGuess(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {reviewDrillMode === "oral-recall" && (
                  <div>
                    <div style={{ fontSize: "1.6rem", fontWeight: 900, direction: "ltr", color: "#0f172a" }}>
                      {currentReviewItem.word.word}
                    </div>
                    <p style={{ color: "#334155", fontSize: "0.9rem", marginTop: "0.6rem" }}>
                      🗣️ همین الان با صدای بلند این واژه را در یک جمله واقعی انگلیسی به کار ببر، سپس پاسخ و مثال را بررسی کن.
                    </p>
                  </div>
                )}

                <div style={{ marginTop: "1rem", display: "flex", justifyContent: "center", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => speakWord(currentReviewItem.word.word)}
                  >
                    🔊 شنیدن تلفظ
                  </button>
                  {!reviewRevealed && (
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => setReviewRevealed(true)}
                    >
                      نمایش پاسخ و ارزیابی خود
                    </button>
                  )}
                </div>

                {reviewRevealed && (
                  <div
                    style={{
                      marginTop: "1.2rem",
                      paddingTop: "1rem",
                      borderTop: "1px solid #cbd5e1",
                      textAlign: "right",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                      <strong style={{ fontSize: "1.1rem", direction: "ltr" }}>
                        {currentReviewItem.word.displayTerm} {currentReviewItem.word.phonetic}
                      </strong>
                      <span style={{ fontWeight: 800, color: "#047857" }}>
                        {currentReviewItem.word.meaningFa}
                      </span>
                    </div>
                    <p style={{ direction: "ltr", textAlign: "left", margin: "0.5rem 0 0.25rem 0", fontSize: "0.9rem" }}>
                      <strong>Example:</strong> {currentReviewItem.word.practicalExample.sentenceEn}
                    </p>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "#475569" }}>
                      {currentReviewItem.word.practicalExample.translationFa}
                    </p>

                    <div
                      style={{
                        marginTop: "1rem",
                        display: "flex",
                        justifyContent: "center",
                        gap: "0.65rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() => {
                          reviewLeitnerWord(topic.level, currentReviewItem.word.id, true);
                          setReviewSessionStats((s) => ({ ...s, remembered: s.remembered + 1 }));
                          setReviewRevealed(false);
                          setReviewTypedGuess("");
                          setReviewCardIdx((i) => i + 1);
                          setLeitnerTick((t) => t + 1);
                        }}
                      >
                        ✅ دقیق به یاد آوردم (ارتقا خانه لایتنر)
                      </button>
                      <button
                        type="button"
                        className={styles.dangerBtn}
                        onClick={() => {
                          reviewLeitnerWord(topic.level, currentReviewItem.word.id, false);
                          setReviewSessionStats((s) => ({ ...s, missed: s.missed + 1 }));
                          setReviewRevealed(false);
                          setReviewTypedGuess("");
                          setReviewCardIdx((i) => i + 1);
                          setLeitnerTick((t) => t + 1);
                        }}
                      >
                        🔁 فراموش کردم / شک داشتم (بازگشت به خانه ۱)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </section>
      )}

      {/* ==================== STEP 2: NEW INPUT (READING + LISTENING) ==================== */}
      {activeStep.id === "new-input" && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                📖 مرحله ۲: دریافت محتوای جدید ({activeStep.durationMinutes} دقیقه) — متن + صوت + Shadowing
              </h2>
              <p className={styles.panelSubtitle}>
                متن را بار اول بدون توقف برای درک کلی بخوان؛ بار دوم روی واژگان کلیدی هایلایت‌شده کلیک کن تا برای مرحله استخراج نشانه‌گذاری شوند. فایل صوتی را بار اول بدون متن و بار دوم با متن گوش بده و جملات کوتاه را Shadow کن.
              </p>
            </div>
            <div className={styles.audioControlsBar}>
              <button
                type="button"
                className={`${styles.controlChipBtn} ${readingPass === 1 ? styles.controlChipActive : ""}`}
                onClick={() => setReadingPass(1)}
              >
                خوانش اول (بدون دیکشنری)
              </button>
              <button
                type="button"
                className={`${styles.controlChipBtn} ${readingPass === 2 ? styles.controlChipActive : ""}`}
                onClick={() => setReadingPass(2)}
              >
                خوانش دوم (هایلایت واژگان هدف)
              </button>
            </div>
          </div>

          {/* Reading Section */}
          <div style={{ marginBlockEnd: "1.4rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.6rem" }}>
              <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 850, direction: "ltr" }}>
                📄 {topic.reading.titleEn}
              </h3>
              <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                {topic.reading.sourceNoteFa}
              </span>
            </div>

            <div className={styles.ltrReadingBox}>
              {topic.reading.paragraphsEn.map((p, idx) => (
                <p key={idx} style={{ margin: idx === 0 ? "0 0 0.85rem 0" : "0 0 0.85rem 0" }}>
                  {renderHighlightedParagraph(p)}
                </p>
              ))}
            </div>

            {/* Inline Quick Word Popover when clicked in Pass 2 */}
            {clickedReadingWord && readingPass === 2 && (
              <div
                className={styles.formulaBox}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}
              >
                <div>
                  <strong style={{ direction: "ltr", display: "inline-block" }}>
                    {clickedReadingWord.word} {clickedReadingWord.ipa}
                  </strong>{" "}
                  — {clickedReadingWord.meaningFa} ({clickedReadingWord.partOfSpeechFa})
                  <div style={{ fontSize: "0.8rem", marginTop: "0.2rem", direction: "ltr", textAlign: "left" }}>
                    Collocations: {clickedReadingWord.collocations.join(" · ")}
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => toggleExtractWord(clickedReadingWord.id)}
                >
                  {extractedIds.includes(clickedReadingWord.id)
                    ? "✓ استخراج شد (لغو)"
                    : "+ نشانه‌گذاری برای استخراج"}
                </button>
              </div>
            )}

            {/* Gist check */}
            <div className={styles.infoSubCard} style={{ marginTop: "0.85rem" }}>
              <label className={styles.dossierFieldLabel}>
                سؤال درک موضوع کلی (پس از خوانش اول): {topic.reading.gistQuestionFa}
              </label>
              <input
                className={styles.textInput}
                value={gistAnswer}
                onChange={(e) => setGistAnswer(e.target.value)}
                placeholder="برداشت کلی خود از متن را در یک جمله خلاصه بنویس..."
              />
            </div>
          </div>

          {/* Listening + Shadowing Section */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem", marginBottom: "0.75rem" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 850 }}>
                  🎧 بخش شنیداری: <span style={{ direction: "ltr", display: "inline-block" }}>{topic.listening.titleEn}</span>
                </h3>
                <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.82rem", color: "#475569" }}>
                  {topic.listening.instructionFa}
                </p>
              </div>
              <div className={styles.audioControlsBar}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={playFullDialogue}
                >
                  {isPlayingDialogue ? "⏹ توقف پخش" : "▶ پخش کل فایل صوتی"}
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setShowTranscript((v) => !v)}
                >
                  {showTranscript ? "🙈 مخفی کردن متن (بار اول)" : "👁 نمایش متن صوت (بار دوم)"}
                </button>
              </div>
            </div>

            {showTranscript ? (
              <div className={styles.dialogueList}>
                {topic.listening.script.map((line, idx) => (
                  <div
                    key={idx}
                    className={`${styles.dialogueRow} ${
                      activeLineIdx === idx ? styles.dialogueRowActive : ""
                    }`}
                  >
                    <div>
                      <span className={styles.speakerTag}>{line.speaker}</span>
                      <span>{line.textEn}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.controlChipBtn}
                      onClick={() => {
                        stopAllAudio();
                        setActiveLineIdx(idx);
                        playEnglishSpeech(line.textEn, {
                          accent,
                          rate: speechRate,
                          onEnd: () => setActiveLineIdx(null),
                        });
                      }}
                    >
                      🔊
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.infoSubCard} style={{ textAlign: "center", padding: "1.1rem" }}>
                🎧 حالت شنیدن اول بدون متن فعال است. روی «پخش کل فایل صوتی» بزن، موضوع کلی را تشخیص بده و سپس در دور دوم متن را باز کن.
              </div>
            )}

            {/* Shadowing Sentences */}
            <div style={{ marginTop: "1rem" }}>
              <h4 style={{ margin: "0 0 0.55rem 0", fontSize: "0.9rem", fontWeight: 800 }}>
                🗣️ جملات کوتاه برای تقلید هم‌زمان (Shadowing — روی تلفظ، تکیه و اتصال کلمات تمرکز کن):
              </h4>
              <div className={styles.dialogueList}>
                {topic.listening.shadowingSentences.map((s, idx) => (
                  <div
                    key={idx}
                    className={`${styles.dialogueRow} ${
                      activeShadowIdx === idx ? styles.dialogueRowActive : ""
                    }`}
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      className={styles.controlChipBtn}
                      onClick={() => playShadowSentence(s, idx)}
                    >
                      {activeShadowIdx === idx ? "🔊 در حال پخش..." : "🔁 پخش و تقلید"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== STEP 3: EXTRACTION ==================== */}
      {activeStep.id === "extraction" && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                🧲 مرحله ۳: استخراج واژگان و ترکیب‌های ارزشمند ({activeStep.durationMinutes} دقیقه)
              </h2>
              <p className={styles.panelSubtitle}>
                {topic.extractionTipsFa} — پیشنهاد روزانه سطح {topic.level}: <strong>{levelMeta.dailyTargetUnitsFa}</strong> (یا همه {topic.words.length} واژه موضوع).
              </p>
            </div>
            <div className={styles.audioControlsBar}>
              <span className={styles.topicScoreBadge}>
                انتخاب‌شده: {extractedIds.length} از {topic.words.length}
              </span>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() =>
                  updateTopicProgress(
                    topic.id,
                    (c) => ({ ...c, extractedWordIds: topic.words.map((w) => w.id) }),
                    topic.level
                  )
                }
              >
                انتخاب همه
              </button>
            </div>
          </div>

          {/* 5 Criteria */}
          <div className={styles.infoSubCard} style={{ marginBottom: "1rem" }}>
            <strong style={{ fontSize: "0.86rem", display: "block", marginBottom: "0.45rem" }}>
              ۵ معیار انتخاب واژه و ترکیب (Chunks & Collocations) به جای حفظ کورکورانه:
            </strong>
            <div className={styles.focusTagsRow}>
              {EXTRACTION_CRITERIA_FA.map((c, idx) => (
                <span key={idx} className={styles.focusTag}>
                  ✓ {c}
                </span>
              ))}
            </div>
          </div>

          {/* Selectable Target Words + Chunks Grid */}
          <div className={styles.cardsGrid3}>
            {topic.words.map((item) => {
              const selected = extractedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={styles.infoSubCard}
                  style={{
                    borderColor: selected ? "#059669" : "#e2e8f0",
                    background: selected ? "#f0fdf4" : "#ffffff",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem" }}>
                    <strong style={{ direction: "ltr", fontSize: "0.98rem" }}>{item.word}</strong>
                    <button
                      type="button"
                      className={selected ? styles.primaryBtn : styles.secondaryBtn}
                      style={{ padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
                      onClick={() => toggleExtractWord(item.id)}
                    >
                      {selected ? "✓ انتخاب شد" : "+ استخراج"}
                    </button>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#475569", margin: "0.25rem 0 0.5rem 0" }}>
                    {item.meaningFa} • {item.partOfSpeechFa}
                  </div>
                  <div className={styles.chipListLtr}>
                    {item.collocations.slice(0, 3).map((col) => (
                      <span key={col} className={styles.collocationChip} style={{ fontSize: "0.72rem" }}>
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick-add custom chunk/word (for repeat weeks) */}
          <form
            onSubmit={handleQuickAddCustomPhrase}
            className={styles.infoSubCard}
            style={{ marginTop: "1.15rem", background: "#f8fafc" }}
          >
            <strong style={{ fontSize: "0.88rem", display: "block", marginBottom: "0.6rem" }}>
              + استخراج واژه یا ترکیب اضافی از منابع هفته جدید (مستقیماً در دفتر واژگان و لایتنر ثبت می‌شود):
            </strong>
            <div className={styles.cardsGrid3} style={{ marginBlockStart: 0 }}>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={customPhrase}
                onChange={(e) => setCustomPhrase(e.target.value)}
                placeholder="Word or Chunk (e.g. reach a decision)"
              />
              <input
                className={styles.textInput}
                value={customMeaning}
                onChange={(e) => setCustomMeaning(e.target.value)}
                placeholder="معنی فارسی یا تعریف کوتاه"
              />
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={customColloc}
                onChange={(e) => setCustomColloc(e.target.value)}
                placeholder="هم‌آیی‌ها (اختیاری، با ویرگول)"
              />
            </div>
            <button type="submit" className={styles.secondaryBtn} style={{ marginTop: "0.65rem" }}>
              + افزودن به دفتر و خانه ۱ لایتنر
            </button>
          </form>
        </section>
      )}

      {/* ==================== STEP 4: DEEP ANALYSIS (LEXICAL DOSSIER) ==================== */}
      {activeStep.id === "deep-analysis" && activeDossierWord && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                🔬 مرحله ۴: تحلیل عمیق پرونده واژگانی ({activeStep.durationMinutes} دقیقه)
              </h2>
              <p className={styles.panelSubtitle}>
                <strong>تمرکز تحلیلی این موضوع:</strong> {topic.analysisFocusFa}
              </p>
            </div>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleAddAllExtractedToLeitner}
            >
              🗂️ ارسال همه ({extractedIds.length > 0 ? extractedIds.length : topic.words.length}) به خانه ۱ لایتنر
            </button>
          </div>

          <div className={styles.dossierLayout}>
            {/* Left/Right Word Rail */}
            <div className={styles.wordRail}>
              {topic.words.map((item, idx) => {
                const isActive = item.id === activeDossierWord.id;
                const card = getLeitnerCardForWord(topic.level, item.id);
                const isExtracted = extractedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedWordId(item.id)}
                    className={`${styles.wordRailBtn} ${isActive ? styles.wordRailActive : ""}`}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0f172a" }}>
                        {idx + 1}. {item.word}
                      </div>
                      <div style={{ fontSize: "0.73rem", color: "#64748b", direction: "rtl", textAlign: "right" }}>
                        {item.meaningFa}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
                      {isExtracted && <span title="استخراج‌شده">🧲</span>}
                      {card && (
                        <span className={styles.topicScoreBadge} style={{ fontSize: "0.68rem" }}>
                          L{card.boxLevel}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Full 11-Field Lexical Dossier */}
            <div className={styles.dossierDetailCard}>
              <div className={styles.dossierHeader}>
                <div>
                  <h3 className={styles.dossierHeadword}>{activeDossierWord.word}</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
                    <span className={styles.dossierIpa}>{activeDossierWord.ipa}</span>
                    <span className={styles.focusTag}>{activeDossierWord.partOfSpeechFa}</span>
                    <span className={styles.focusTag}>
                      {REGISTER_LABELS_FA[activeDossierWord.register] ?? activeDossierWord.register}
                    </span>
                  </div>
                </div>

                <div className={styles.audioControlsBar}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      speakWord(
                        activeDossierWord.word,
                        topic.words.findIndex((w) => w.id === activeDossierWord.id)
                      )
                    }
                  >
                    🔊 تلفظ ({accent === "en-US" ? "US" : "UK"})
                  </button>
                  {(() => {
                    const card = getLeitnerCardForWord(topic.level, activeDossierWord.id);
                    return card ? (
                      <span className={styles.topicScoreBadge}>
                        ✅ در خانه {card.boxLevel} لایتنر
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() => handleAddSingleToLeitner(activeDossierWord)}
                      >
                        + افزودن به لایتنر
                      </button>
                    );
                  })()}
                </div>
              </div>

              <div className={styles.dossierGrid}>
                <div className={styles.dossierField}>
                  <span className={styles.dossierFieldLabel}>۱. Meaning — معنی فارسی</span>
                  <div className={styles.dossierFieldValueFa} style={{ fontWeight: 800 }}>
                    {activeDossierWord.meaningFa}
                  </div>
                </div>

                <div className={styles.dossierField}>
                  <span className={styles.dossierFieldLabel}>۲. English Definition — تعریف انگلیسی</span>
                  <div className={styles.dossierFieldValueEn}>
                    {activeDossierWord.englishDefinition}
                  </div>
                </div>

                <div className={styles.dossierField}>
                  <span className={styles.dossierFieldLabel}>۳. Word Family — خانواده واژه</span>
                  <div className={styles.chipListLtr}>
                    {activeDossierWord.wordFamily.length > 0 ? (
                      activeDossierWord.wordFamily.map((wf) => (
                        <span key={wf} className={styles.vocabChip}>
                          {wf}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>—</span>
                    )}
                  </div>
                </div>

                <div className={styles.dossierField}>
                  <span className={styles.dossierFieldLabel}>۴. Collocations — هم‌آیی‌های طبیعی</span>
                  <div className={styles.chipListLtr}>
                    {activeDossierWord.collocations.map((col) => (
                      <span key={col} className={styles.collocationChip}>
                        {col}
                      </span>
                    ))}
                  </div>
                </div>

                <div className={styles.dossierField}>
                  <span className={styles.dossierFieldLabel}>۵. Grammar Pattern — الگوی دستوری</span>
                  <div className={styles.dossierFieldValueEn}>
                    <code>{activeDossierWord.grammarPattern}</code>
                  </div>
                </div>

                <div className={styles.dossierField}>
                  <span className={styles.dossierFieldLabel}>۶. Synonyms & Antonyms — مترادف و متضاد</span>
                  <div className={styles.dossierFieldValueEn} style={{ fontSize: "0.84rem" }}>
                    <div>
                      <strong>Syn:</strong>{" "}
                      {activeDossierWord.synonyms.length > 0
                        ? activeDossierWord.synonyms.join(", ")
                        : "—"}
                    </div>
                    <div>
                      <strong>Ant:</strong>{" "}
                      {activeDossierWord.antonyms.length > 0
                        ? activeDossierWord.antonyms.join(", ")
                        : "—"}
                    </div>
                  </div>
                </div>

                {activeDossierWord.nuanceNoteFa && (
                  <div className={`${styles.dossierField} ${styles.dossierFieldFull}`} style={{ background: "#fffbeb", borderColor: "#fde68a" }}>
                    <span className={styles.dossierFieldLabel} style={{ color: "#b45309" }}>
                      ۷. Nuance & Contrast — نکته ظرافت معنایی و تفاوت مترادف‌ها
                    </span>
                    <div className={styles.dossierFieldValueFa}>
                      {activeDossierWord.nuanceNoteFa}
                    </div>
                  </div>
                )}

                <div className={`${styles.dossierField} ${styles.dossierFieldFull}`}>
                  <span className={styles.dossierFieldLabel}>۸. Real Context — کاربرد در جمله واقعی</span>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", direction: "ltr" }}>
                    <div className={styles.dossierFieldValueEn} style={{ fontWeight: 650 }}>
                      {activeDossierWord.contextExample}
                    </div>
                    <button
                      type="button"
                      className={styles.controlChipBtn}
                      onClick={() => speakWord(activeDossierWord.contextExample)}
                    >
                      🔊
                    </button>
                  </div>
                  <div className={styles.dossierFieldValueFa} style={{ color: "#475569", marginTop: "0.3rem", fontSize: "0.84rem" }}>
                    {activeDossierWord.contextTranslationFa}
                  </div>
                </div>

                <div className={`${styles.dossierField} ${styles.dossierFieldFull}`} style={{ background: "#f0fdf4", borderColor: "#a7f3d0" }}>
                  <label className={styles.dossierFieldLabel} style={{ color: "#065f46" }}>
                    ۹. Personal Example — جمله شخصی تو (در دفتر واژگان ۱۵ فیلدی ذخیره می‌شود)
                  </label>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <input
                      className={`${styles.textInput} ${styles.ltrInput}`}
                      style={{ flex: "1 1 260px" }}
                      value={personalSentenceDraft}
                      onChange={(e) =>
                        setPersonalDrafts((prev) => ({
                          ...prev,
                          [activeDossierWord.id]: e.target.value,
                        }))
                      }
                      placeholder={`Write your own sentence using "${activeDossierWord.word}"...`}
                    />
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => {
                        savePersonalWordNote(activeDossierWord.id, {
                          mySentence: personalSentenceDraft.trim(),
                          source: `موضوع ${topic.topicNumber} سطح ${topic.level} (${topic.titleEn})`,
                        });
                        setSavedSentenceFlash(true);
                        setTimeout(() => setSavedSentenceFlash(false), 1800);
                      }}
                    >
                      {savedSentenceFlash ? "✓ ذخیره شد!" : "ذخیره جمله شخصی"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== STEP 5: ACTIVE RECALL (5 DRILLS) ==================== */}
      {activeStep.id === "active-recall" && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                🧠 مرحله ۵: تمرین بازیابی فعال ({activeStep.durationMinutes} دقیقه) — ۵ نوع آزمون بدون کمک
              </h2>
              <p className={styles.panelSubtitle}>
                به‌جای نگاه مجدد به لیست کلمات، خودت را با ۵ روش بسنج. هدف علمی: بازیابی حداقل <strong>۸۰٪</strong> واژگان بدون کمک.
              </p>
            </div>
            <span className={styles.topicScoreBadge}>
              بهترین دقت بازیابی ثبت‌شده: {topicProgress.activeRecallBestPercent}%
            </span>
          </div>

          <div className={styles.hubViewTabs}>
            {(
              [
                { id: "gap-filling", label: "۱. تکمیل جمله (Gap Fill)" },
                { id: "word-recall", label: "۲. یادآوری واژه (Word Recall)" },
                { id: "definition-recall", label: "۳. تعریف انگلیسی (Definition)" },
                { id: "sentence-creation", label: "۴. ساخت جمله شخصی" },
                { id: "listening-recognition", label: "۵. تشخیص شنیداری" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`${styles.hubViewTabBtn} ${
                  recallTab === t.id ? styles.hubViewTabActive : ""
                }`}
                onClick={() => setRecallTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Drill 1: Gap Filling */}
          {recallTab === "gap-filling" && (
            <div>
              <div className={styles.cardsGrid2} style={{ marginBlockStart: 0 }}>
                {topic.words.map((w, idx) => {
                  const expected = normalizeAnswer(w.gapAnswer || w.word);
                  const userVal = normalizeAnswer(gapAnswers[w.id] || "");
                  const isRight =
                    gapChecked &&
                    (userVal === expected || userVal === normalizeAnswer(w.word));
                  return (
                    <div
                      key={w.id}
                      className={styles.infoSubCard}
                      style={{
                        borderColor: gapChecked
                          ? isRight
                            ? "#10b981"
                            : "#ef4444"
                          : "#e2e8f0",
                      }}
                    >
                      <div style={{ direction: "ltr", textAlign: "left", fontSize: "0.9rem", fontWeight: 650, marginBottom: "0.45rem" }}>
                        {idx + 1}. {w.gapSentenceEn}
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "#64748b", marginBottom: "0.5rem" }}>
                        راهنما: {w.situationHintFa}
                      </div>
                      <input
                        className={`${styles.textInput} ${styles.ltrInput}`}
                        value={gapAnswers[w.id] || ""}
                        onChange={(e) =>
                          setGapAnswers((prev) => ({ ...prev, [w.id]: e.target.value }))
                        }
                        placeholder="پاسخ انگلیسی..."
                      />
                      {gapChecked && (
                        <div
                          style={{
                            marginTop: "0.4rem",
                            fontSize: "0.78rem",
                            fontWeight: 750,
                            color: isRight ? "#047857" : "#b91c1c",
                          }}
                        >
                          {isRight
                            ? "✅ دقیق و درست!"
                            : `❌ پاسخ صحیح: ${w.gapAnswer || w.word} (${w.meaningFa})`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: "1rem", display: "flex", gap: "0.6rem" }}>
                <button type="button" className={styles.primaryBtn} onClick={handleCheckGapFill}>
                  ✓ بررسی پاسخ‌ها و ثبت درصد بازیابی
                </button>
                {gapChecked && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setGapAnswers({});
                      setGapChecked(false);
                    }}
                  >
                    پاک‌سازی و تلاش مجدد
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Drill 2: Word Recall */}
          {recallTab === "word-recall" && (
            <div>
              <div className={styles.cardsGrid2} style={{ marginBlockStart: 0 }}>
                {topic.words.map((w, idx) => {
                  const isRight =
                    wordRecallChecked &&
                    normalizeAnswer(wordRecallGuesses[w.id] || "") ===
                      normalizeAnswer(w.word);
                  return (
                    <div
                      key={w.id}
                      className={styles.infoSubCard}
                      style={{
                        borderColor: wordRecallChecked
                          ? isRight
                            ? "#10b981"
                            : "#ef4444"
                          : "#e2e8f0",
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: "0.9rem" }}>
                        {idx + 1}. {w.meaningFa}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#475569", direction: "ltr", textAlign: "left", margin: "0.2rem 0 0.5rem 0" }}>
                        {w.englishDefinition}
                      </div>
                      <input
                        className={`${styles.textInput} ${styles.ltrInput}`}
                        value={wordRecallGuesses[w.id] || ""}
                        onChange={(e) =>
                          setWordRecallGuesses((prev) => ({
                            ...prev,
                            [w.id]: e.target.value,
                          }))
                        }
                        placeholder="واژه انگلیسی را از حافظه بنویس..."
                      />
                      {wordRecallChecked && (
                        <div
                          style={{
                            marginTop: "0.4rem",
                            fontSize: "0.78rem",
                            fontWeight: 750,
                            color: isRight ? "#047857" : "#b91c1c",
                          }}
                        >
                          {isRight ? "✅ آفرین!" : `❌ پاسخ صحیح: ${w.word}`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: "1rem", display: "flex", gap: "0.6rem" }}>
                <button type="button" className={styles.primaryBtn} onClick={handleCheckWordRecall}>
                  ✓ بررسی پاسخ‌ها
                </button>
                {wordRecallChecked && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setWordRecallGuesses({});
                      setWordRecallChecked(false);
                    }}
                  >
                    تلاش مجدد
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Drill 3: Definition Recall */}
          {recallTab === "definition-recall" && (
            <div className={styles.cardsGrid3} style={{ marginBlockStart: 0 }}>
              {topic.words.map((w) => {
                const shown = !!defRevealedIds[w.id];
                return (
                  <div key={w.id} className={styles.infoSubCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", direction: "ltr" }}>
                      <strong style={{ fontSize: "1rem" }}>{w.word}</strong>
                      <button
                        type="button"
                        className={styles.controlChipBtn}
                        onClick={() => speakWord(w.word)}
                      >
                        🔊
                      </button>
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.4rem 0" }}>
                      ابتدا تعریف انگلیسی آن را با صدای بلند بگو، سپس بررسی کن:
                    </p>
                    {shown ? (
                      <div style={{ fontSize: "0.82rem", borderTop: "1px solid #e2e8f0", paddingTop: "0.5rem" }}>
                        <div style={{ direction: "ltr", textAlign: "left", color: "#0f172a" }}>
                          {w.englishDefinition}
                        </div>
                        <div style={{ color: "#047857", fontWeight: 750, marginTop: "0.25rem" }}>
                          {w.meaningFa}
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        style={{ width: "100%", fontSize: "0.78rem" }}
                        onClick={() =>
                          setDefRevealedIds((prev) => ({ ...prev, [w.id]: true }))
                        }
                      >
                        نمایش تعریف و معنی
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Drill 4: Sentence Creation */}
          {recallTab === "sentence-creation" && (
            <div>
              <div className={styles.formulaBox} style={{ marginBlockStart: 0, marginBlockEnd: "1rem" }}>
                ✍️ راهنمای جمله‌سازی این موضوع: {topic.sentencePracticeFa}
              </div>
              <div className={styles.cardsGrid2} style={{ marginBlockStart: 0 }}>
                {topic.words.slice(0, 6).map((w) => {
                  const saved = store.personalNotes[w.id]?.mySentence || "";
                  return (
                    <div key={w.id} className={styles.infoSubCard}>
                      <div style={{ display: "flex", justifyContent: "space-between", direction: "ltr", marginBottom: "0.35rem" }}>
                        <strong>{w.word}</strong>
                        <span style={{ fontSize: "0.75rem", color: "#047857" }}>{w.collocations[0]}</span>
                      </div>
                      <input
                        className={`${styles.textInput} ${styles.ltrInput}`}
                        defaultValue={saved}
                        onBlur={(e) =>
                          savePersonalWordNote(w.id, {
                            mySentence: e.target.value.trim(),
                            source: `تمرین جمله‌سازی — ${topic.titleEn}`,
                          })
                        }
                        placeholder={`یک جمله شخصی جدید با ${w.word} بساز...`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Drill 5: Listening Recognition */}
          {recallTab === "listening-recognition" && (
            <div>
              <div className={styles.infoSubCard} style={{ marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
                <div>
                  <strong>🎧 تشخیص شنیداری واژگان در فایل صوتی</strong>
                  <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.84rem", color: "#475569" }}>
                    فایل صوتی موضوع را بدون نگاه به متن گوش بده و هر کدام از واژگان زیر را که شنیدی علامت بزن:
                  </p>
                </div>
                <button type="button" className={styles.primaryBtn} onClick={playFullDialogue}>
                  {isPlayingDialogue ? "⏹ توقف صوت" : "▶ پخش صوت موضوع"}
                </button>
              </div>

              <div className={styles.focusTagsRow} style={{ direction: "ltr", gap: "0.5rem" }}>
                {topic.words.map((w) => {
                  const checked = !!listeningRecognizedIds[w.id];
                  const inAudio = topic.listening.script.some((line) =>
                    new RegExp(`\\b${w.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(
                      line.textEn
                    )
                  );
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        setListeningRecognizedIds((prev) => ({
                          ...prev,
                          [w.id]: !prev[w.id],
                        }))
                      }
                      className={styles.controlChipBtn}
                      style={{
                        background: listeningCheckDone
                          ? inAudio
                            ? checked
                              ? "#dcfce7"
                              : "#fef3c7"
                            : checked
                            ? "#fee2e2"
                            : "#ffffff"
                          : checked
                          ? "#047857"
                          : "#ffffff",
                        color:
                          !listeningCheckDone && checked ? "#ffffff" : "#0f172a",
                      }}
                    >
                      {checked ? "✓ " : ""}
                      {w.word}
                      {listeningCheckDone && (inAudio ? " (در صوت بود)" : " (نبود)")}
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: "0.9rem" }}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setListeningCheckDone((v) => !v)}
                >
                  {listeningCheckDone ? "مخفی کردن پاسخنامه" : "بررسی تطابق با متن فایل صوتی"}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ==================== STEP 6: LANGUAGE PRODUCTION (SPEAKING + WRITING) ==================== */}
      {activeStep.id === "production" && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                🎙️ مرحله ۶: تولید زبان واقعی ({activeStep.durationMinutes} دقیقه) — Speaking و Writing
              </h2>
              <p className={styles.panelSubtitle}>
                حداقل از <strong>۷۰٪ واژگان هدف</strong> در گفتار و نوشتار خود استفاده کن. سیستم به‌صورت زنده واژگان به‌کاررفته و تعداد کلمات را شمارش می‌کند.
              </p>
            </div>
          </div>

          <div className={styles.cardsGrid2} style={{ marginBlockStart: 0 }}>
            {/* Part A: Speaking */}
            <div className={styles.infoSubCard} style={{ background: "#ffffff" }}>
              <h3 className={styles.infoSubCardTitle}>
                الف) Speaking — ضبط صدای {topic.speaking.minMinutes} تا {topic.speaking.maxMinutes} دقیقه‌ای
              </h3>
              <p className={styles.infoSubCardText} style={{ marginBottom: "0.65rem" }}>
                {topic.speaking.instructionFa}
              </p>
              <ul style={{ direction: "ltr", textAlign: "left", paddingInlineStart: "1.1rem", fontSize: "0.84rem", color: "#334155", margin: "0 0 0.85rem 0" }}>
                {topic.speaking.guidingQuestionsEn.map((q, idx) => (
                  <li key={idx} style={{ marginBottom: "0.25rem" }}>
                    {q}
                  </li>
                ))}
              </ul>

              {/* Recorder toolbar */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                {!speakingRecorder.isRecording ? (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => void startVoiceWithTranscript("speaking")}
                  >
                    🎙️ شروع ضبط + متن زنده
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() => stopVoiceWithTranscript("speaking")}
                  >
                    ⏹ توقف ضبط ({formatSeconds(speakingRecorder.recordingDuration)})
                  </button>
                )}

                {speakingRecorder.isRecording && (
                  <div className={styles.waveformRow} aria-hidden="true">
                    {speakingRecorder.waveformData.map((v, i) => (
                      <span
                        key={i}
                        className={styles.waveformBar}
                        style={{ height: `${Math.max(4, Math.round(v * 34))}px` }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {speakingRecorder.error && (
                <p style={{ color: "#b91c1c", fontSize: "0.78rem" }}>{speakingRecorder.error}</p>
              )}

              {speakingRecorder.audioUrl && (
                <div style={{ marginBottom: "0.75rem" }}>
                  <audio controls src={speakingRecorder.audioUrl} style={{ width: "100%" }} />
                </div>
              )}

              {/* Coverage Bar for Speaking */}
              <div className={styles.coverageBarCard}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 800, marginBottom: "0.4rem" }}>
                  <span>پوشش واژگان هدف در گفتار:</span>
                  <span style={{ color: speakingCoverage.coveragePercent >= 70 ? "#047857" : "#b45309" }}>
                    {speakingCoverage.usedIds.length}/{topic.words.length} ({speakingCoverage.coveragePercent}% — هدف ≥ ۷۰٪)
                  </span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${speakingCoverage.coveragePercent}%` }}
                  />
                </div>
                <div className={styles.chipListLtr} style={{ marginTop: "0.55rem" }}>
                  {topic.words.map((w) => {
                    const used = speakingCoverage.usedIds.includes(w.id);
                    return (
                      <span
                        key={w.id}
                        className={`${styles.wordStatusChip} ${used ? styles.wordStatusUsed : ""}`}
                      >
                        {used ? "✓ " : ""}
                        {w.word}
                      </span>
                    );
                  })}
                </div>
              </div>

              <label className={styles.dossierFieldLabel}>
                متن گفتار شما (تبدیل زنده گفتار به متن یا ویرایش دستی):
              </label>
              <textarea
                rows={5}
                className={`${styles.textArea} ${styles.ltrInput}`}
                value={topicProgress.speakingTranscript}
                onChange={(e) =>
                  updateTopicProgress(
                    topic.id,
                    (c) => ({ ...c, speakingTranscript: e.target.value }),
                    topic.level
                  )
                }
                placeholder="Start speaking or type/edit your speaking transcript here..."
              />
            </div>

            {/* Part B: Writing */}
            <div className={styles.infoSubCard} style={{ background: "#ffffff" }}>
              <h3 className={styles.infoSubCardTitle}>
                ب) Writing — نگارش متن ({levelMeta.writingTargetFa})
              </h3>
              <p className={styles.infoSubCardText} style={{ marginBottom: "0.5rem" }}>
                {topic.writing.instructionFa}
              </p>
              <div style={{ direction: "ltr", textAlign: "left", fontSize: "0.8rem", color: "#64748b", marginBottom: "0.75rem" }}>
                Starter: <em>{topic.writing.starterHintEn}</em>
              </div>

              {/* Word Count + Target Coverage */}
              <div className={styles.coverageBarCard}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                  <span>تعداد کلمات نوشته:</span>
                  <span
                    style={{
                      color:
                        writingWordCount >= topic.writing.targetWordsMin
                          ? "#047857"
                          : "#475569",
                    }}
                  >
                    {writingWordCount} / {topic.writing.targetWordsMin}–{topic.writing.targetWordsMax} کلمه
                  </span>
                </div>
                <div className={styles.progressTrack} style={{ marginBottom: "0.65rem" }}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((writingWordCount / Math.max(1, topic.writing.targetWordsMin)) * 100)
                      )}%`,
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 800, marginBottom: "0.4rem" }}>
                  <span>پوشش واژگان هدف در نوشتار:</span>
                  <span style={{ color: writingCoverage.coveragePercent >= 70 ? "#047857" : "#b45309" }}>
                    {writingCoverage.usedIds.length}/{topic.words.length} ({writingCoverage.coveragePercent}% — هدف ≥ ۷۰٪)
                  </span>
                </div>
                <div className={styles.chipListLtr}>
                  {topic.words.map((w) => {
                    const used = writingCoverage.usedIds.includes(w.id);
                    return (
                      <span
                        key={w.id}
                        className={`${styles.wordStatusChip} ${used ? styles.wordStatusUsed : ""}`}
                      >
                        {used ? "✓ " : ""}
                        {w.word}
                      </span>
                    );
                  })}
                </div>
              </div>

              <label className={styles.dossierFieldLabel}>متن نوشتاری انگلیسی شما:</label>
              <textarea
                rows={9}
                className={`${styles.textArea} ${styles.ltrInput}`}
                value={topicProgress.writingText}
                onChange={(e) =>
                  updateTopicProgress(
                    topic.id,
                    (c) => ({ ...c, writingText: e.target.value }),
                    topic.level
                  )
                }
                placeholder={`Write at least ${topic.writing.targetWordsMin} words using the target vocabulary...`}
              />
            </div>
          </div>
        </section>
      )}

      {/* ==================== STEP 7: FLUENCY, LOG & DAY-7 ASSESSMENT ==================== */}
      {activeStep.id === "fluency-log" && (
        <section className={styles.studioPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>
                ⚡ مرحله ۷: تمرین روانی، ثبت واژگان ضعیف و ارزیابی روز هفتم ({activeStep.durationMinutes} دقیقه)
              </h2>
              <p className={styles.panelSubtitle}>
                دوباره همان موضوع را سریع‌تر و با مکث کمتر بدون نگاه به یادداشت‌ها توضیح بده، واژگان ضعیف را برای مرور زودتر در لایتنر علامت بزن و ارزیابی ۷ معیاره را ثبت کن.
              </p>
            </div>
          </div>

          <div className={styles.cardsGrid2} style={{ marginBlockStart: 0 }}>
            {/* Fluency 2nd Attempt + Weak Word Flagger */}
            <div className={styles.infoSubCard} style={{ background: "#ffffff" }}>
              <h3 className={styles.infoSubCardTitle}>۱. ارائه سریع دوم (تبدیل Passive به Active)</h3>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginBottom: "0.7rem" }}>
                {!fluencyRecorder.isRecording ? (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => void startVoiceWithTranscript("fluency")}
                  >
                    ⚡ شروع ضبط روانی (دور دوم)
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() => stopVoiceWithTranscript("fluency")}
                  >
                    ⏹ پایان ({formatSeconds(fluencyRecorder.recordingDuration)})
                  </button>
                )}
                {activeRecTarget === "fluency" && (
                  <span style={{ fontSize: "0.78rem", color: "#047857", fontWeight: 750 }}>
                    پوشش زنده: {fluencyCoverage.coveragePercent}%
                  </span>
                )}
              </div>

              {fluencyRecorder.audioUrl && (
                <audio controls src={fluencyRecorder.audioUrl} style={{ width: "100%", marginBottom: "0.65rem" }} />
              )}

              <textarea
                rows={4}
                className={`${styles.textArea} ${styles.ltrInput}`}
                value={topicProgress.fluencyTranscript}
                onChange={(e) =>
                  updateTopicProgress(
                    topic.id,
                    (c) => ({ ...c, fluencyTranscript: e.target.value }),
                    topic.level
                  )
                }
                placeholder="Second faster speaking attempt transcript..."
              />

              <div style={{ marginTop: "0.9rem" }}>
                <label className={styles.dossierFieldLabel}>
                  ۲. علامت‌گذاری واژگان نیازمند مرور زودتر (کلیک = بازگشت خودکار به خانه ۱ لایتنر):
                </label>
                <div className={styles.chipListLtr}>
                  {topic.words.map((w) => {
                    const weak = topicProgress.weakWordIds.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => toggleWeakWord(w.id)}
                        className={styles.controlChipBtn}
                        style={{
                          background: weak ? "#fef2f2" : "#ffffff",
                          borderColor: weak ? "#ef4444" : "#cbd5e1",
                          color: weak ? "#b91c1c" : "#334155",
                        }}
                      >
                        {weak ? "🚩 " : ""}
                        {w.word}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Rotation Guide */}
              <div className={styles.infoSubCard} style={{ marginTop: "0.95rem", background: "#f0fdf4", borderColor: "#a7f3d0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <strong style={{ fontSize: "0.84rem", color: "#065f46" }}>
                    🔄 زاویه‌های تکرار هفتگی این موضوع (موضوع ثابت، محتوای جدید):
                  </strong>
                  <button
                    type="button"
                    className={styles.controlChipBtn}
                    onClick={() =>
                      updateTopicProgress(
                        topic.id,
                        (c) => ({ ...c, weekCycleNumber: c.weekCycleNumber + 1 }),
                        topic.level
                      )
                    }
                  >
                    + ثبت شروع هفته {topicProgress.weekCycleNumber + 1}
                  </button>
                </div>
                <ul style={{ margin: "0.45rem 0 0 0", paddingInlineStart: "1.1rem", fontSize: "0.8rem", color: "#1e293b", lineHeight: 1.7 }}>
                  {topic.weeklyRotationAnglesFa.map((angle, i) => (
                    <li key={i}>{angle}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Day-7 7-Criterion Assessment & AI Coach Prompt */}
            <div className={styles.infoSubCard} style={{ background: "#ffffff" }}>
              <h3 className={styles.infoSubCardTitle}>
                ۳. آزمون و ثبت ارزیابی ۷ معیاره (روز هفتم)
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.85rem" }}>
                {VOCAB_EVALUATION_CRITERIA.map((c) => {
                  const val = evalScores[c.key];
                  return (
                    <div
                      key={c.key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                        padding: "0.45rem 0.65rem",
                        borderRadius: "10px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.82rem", fontWeight: 800 }}>
                          {c.titleFa} <span style={{ color: "#64748b", fontWeight: 600 }}>({c.titleEn})</span>
                        </div>
                        <div style={{ fontSize: "0.73rem", color: "#475569" }}>{c.questionFa}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <input
                          type="range"
                          min={1}
                          max={5}
                          value={val}
                          onChange={(e) =>
                            setEvalScores((prev) => ({
                              ...prev,
                              [c.key]: Number(e.target.value),
                            }))
                          }
                          aria-label={c.titleFa}
                        />
                        <strong style={{ minWidth: "28px", textAlign: "center", color: "#047857" }}>
                          {val}/5
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.9rem" }}>
                <button type="button" className={styles.primaryBtn} onClick={handleSaveDay7Eval}>
                  💾 ثبت نمره ارزیابی ۷ معیاره
                </button>
                {evalSavedMsg && (
                  <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#047857" }}>
                    ✅ ارزیابی ثبت شد!
                  </span>
                )}
              </div>

              {/* Practical Targets Reminder */}
              <div style={{ fontSize: "0.76rem", color: "#475569", marginBottom: "0.85rem" }}>
                <strong>معیار عملی موفقیت:</strong> {PRACTICAL_SUCCESS_TARGETS_FA.slice(0, 2).join(" • ")}
              </div>

              {/* Copyable AI Evaluation Prompt */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                <strong style={{ fontSize: "0.84rem" }}>🤖 پرامپت آماده ارزیابی هوش مصنوعی (با متن گفتار و نوشتار شما):</strong>
                <button type="button" className={styles.secondaryBtn} onClick={handleCopyPrompt} style={{ padding: "0.35rem 0.75rem", fontSize: "0.76rem" }}>
                  {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت"}
                </button>
              </div>
              <pre className={styles.promptBox}>{aiPromptText}</pre>
            </div>
          </div>
        </section>
      )}

      {/* Footer Step Controls */}
      <footer className={styles.studioFooterNav}>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={styles.secondaryBtn}
            disabled={activeStepIdx === 0}
            onClick={() => {
              stopAllAudio();
              setActiveStepIdx((i) => Math.max(0, i - 1));
            }}
          >
            → مرحله قبلی
          </button>
          <button
            type="button"
            className={isStepCompleted ? styles.secondaryBtn : styles.primaryBtn}
            onClick={() =>
              toggleTopicStep(topic.id, activeStep.id, undefined, topic.level)
            }
          >
            {isStepCompleted
              ? `✅ مرحله ${activeStep.order} تکمیل شده (لغو)`
              : `✓ ثبت تکمیل مرحله ${activeStep.order}`}
          </button>
          {activeStepIdx < VOCAB_DAILY_STEPS.length - 1 ? (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => {
                toggleTopicStep(topic.id, activeStep.id, true, topic.level);
                stopAllAudio();
                setActiveStepIdx((i) => Math.min(VOCAB_DAILY_STEPS.length - 1, i + 1));
              }}
            >
              تکمیل و مرحله بعدی ←
            </button>
          ) : (
            nextTopicId && (
              <Link href={`/skills/vocabulary/${nextTopicId}`} className={styles.primaryBtn}>
                موضوع بعدی ←
              </Link>
            )
          )}
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          {prevTopicId && (
            <Link href={`/skills/vocabulary/${prevTopicId}`} className={styles.secondaryBtn}>
              → موضوع قبلی
            </Link>
          )}
          {nextTopicId && (
            <Link href={`/skills/vocabulary/${nextTopicId}`} className={styles.secondaryBtn}>
              موضوع بعدی ←
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
