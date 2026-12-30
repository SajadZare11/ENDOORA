"use client";

import { useGameAttempt } from "./use-game-attempt";
import { useSkillBoard } from "./use-skill-board";
import { useRoundTimers } from "./useRoundTimers";
import { SkillStageBriefingModal } from "./SkillStageBriefingModal";
import { shuffleVocabulary } from "../../../data/skills/games/website-books-vocab";
import { STREET_SECONDS, vocabularyResult } from "../../../lib/skills/vocabulary-rules";
import { useEffectEvent } from "react";
import { getSpeechRecognitionCtor } from "@/lib/speech-recognition";
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import styles from "./street-vibe.module.css";
import type { GameLevel } from "../../../data/skills/games/types";
import type {
  StreetVibeStage,
  StreetVibeWave1Item,
  StreetVibeWave2Item,
  StreetVibeWave3ChainTurn,
  MatchTurnLog,
  MatchPayload,
  NpcReactionMood,
} from "../../../data/skills/games/street-vibe-types";
import {
  STREET_VIBE_LOCATIONS,
  getStreetVibeStage,
} from "../../../data/skills/games/street-vibe-data";
import {
  calculateQuestionScore,
  resolveDoubleOrNothingVault,
  recordWordResult,
  getMissedWordsQueue,
  getLiveGhostRival,
  validateMatchSubmission,
} from "../../../lib/skills/street-vibe-engine";
import {
  recordVocabRushCompletion,
} from "../../../lib/skills/game-storage";
import { soundSynth } from "../../../lib/skills/game-audio";
import { playEnglishSpeech, stopEnglishSpeech } from "../../../lib/speech";
import { endooraWithCsrf } from "@/lib/endoora-api";

interface Props {
  level: GameLevel;
  onClose: () => void;
  onNextLevel?: () => void;
  onOpenLeaderboard?: () => void;
}

// Browser events use a monotonic clock. Store epoch milliseconds in the match log.
function eventTime(event: { timeStamp: number }) {
  return Math.round(performance.timeOrigin + event.timeStamp);
}

export function StreetVibeArena(props: Props) {
  const [attempt, setAttempt] = useState(0);
  return <StreetMatch key={attempt} {...props} onRetry={() => setAttempt(n => n + 1)} />;
}

function StreetMatch({ level, onClose, onNextLevel, onOpenLeaderboard, onRetry }: Props & { onRetry: () => void }) {
  const attempt = useGameAttempt(level);
  const stage: StreetVibeStage = useMemo(() => getStreetVibeStage(level.levelNumber), [level.levelNumber]);
  const [deck] = useState(() => ({
    replies: stage.wave1Items.map(item => shuffleVocabulary(item.options)),
    trays: stage.wave2Items.map(item => shuffleVocabulary(item.trayItems)),
    boss: stage.wave3Boss.turns.map(turn => shuffleVocabulary(turn.options)),
    vault: shuffleVocabulary(stage.vaultQuestion.options),
  }));
  const { delay, clear } = useRoundTimers();
  const busy = useRef(false);
  const ended = useRef(false);
  const saved = useRef(false);
  const endTime = useRef(0);
  const [briefing, setBriefing] = useState(true);
  const locationInfo = STREET_VIBE_LOCATIONS[stage.locationId];

  // Match loop timers (one shared clock for all three waves)
  const [matchTimeLeft, setMatchTimeLeft] = useState<number>(STREET_SECONDS);
  const [isMatchActive, setIsMatchActive] = useState<boolean>(true);
  const [activeWave, setActiveWave] = useState<1 | 2 | 3>(1);

  // Score & Streak State
  const [score, setScore] = useState<number>(0);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [unstoppableCount, setUnstoppableCount] = useState<number>(0);
  const [isUnstoppableActive, setIsUnstoppableActive] = useState<boolean>(false);

  // Turn logs for Anti-Cheat
  const [turnLogs, setTurnLogs] = useState<MatchTurnLog[]>([]);
  const matchStartTimeRef = useRef<number>(0);
  const questionStartTimeRef = useRef<number>(0);

  // Wave 1 State
  const [w1Index, setW1Index] = useState<number>(0);
  const currentW1: StreetVibeWave1Item = stage.wave1Items[Math.min(w1Index, stage.wave1Items.length - 1)];

  // Wave 2 State
  const [w2Index, setW2Index] = useState<number>(0);
  const currentW2: StreetVibeWave2Item = stage.wave2Items[Math.min(w2Index, stage.wave2Items.length - 1)];
  const [grabbedItemIds, setGrabbedItemIds] = useState<string[]>([]);

  // Wave 3 Boss State
  const [w3TurnStep, setW3TurnStep] = useState<1 | 2 | 3 | 4>(1);
  const currentW3Turn: StreetVibeWave3ChainTurn = stage.wave3Boss.turns[w3TurnStep - 1];

  // Dynamic NPC Reaction & Patience State (20s for Wave 1/2, 15s for Wave 3 Boss)
  const [activeNpcMood, setActiveNpcMood] = useState<NpcReactionMood>("happy");
  const [activeComedyReaction, setActiveComedyReaction] = useState<string | null>(null);
  const [patiencePercent, setPatiencePercent] = useState<number>(100);
  const patienceDurationSeconds = activeWave === 3 ? 15.0 : 20.0;

  // Speak-to-Win Mic State
  const [isListeningMic, setIsListeningMic] = useState<boolean>(false);
  const [micStatusText, setMicStatusText] = useState<string>("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  // Live Ghost Rival
  const daily = useSkillBoard("A1", "daily", true, "vocabulary");
  const ghostRival = useMemo(() => {
    if (!daily.owner) return getLiveGhostRival(score);
    const rivals = daily.tables?.vocabulary.entries.filter(entry => !entry.isCurrentUser) ?? [];
    const next = rivals.filter(entry => entry.score >= score).at(-1);
    if (next) return { ...next, distanceToOvertake: next.score - score + 1 };
    return rivals[0] ? { ...rivals[0], distanceToOvertake: 0 } : null;
  }, [daily.owner, daily.tables, score]);
  const previousRival = useRef(ghostRival);

  // Double-or-Nothing Vault Modal State
  const [isVaultModalOpen, setIsVaultModalOpen] = useState<boolean>(false);
  const [isVaultQuestionActive, setIsVaultQuestionActive] = useState<boolean>(false);
  const [vaultSelectedChoice, setVaultSelectedChoice] = useState<number | null>(null);

  // Celebration Modal State
  const [isCelebrationOpen, setIsCelebrationOpen] = useState<boolean>(false);
  const [celebrationData, setCelebrationData] = useState<{
    passed: boolean;
    stars: number;
    finalScore: number;
    xpEarned: number;
    wordsLearned: number;
    valid: boolean;
    accuracy: number;
    isDailyRecord: boolean;
  } | null>(null);

  // Floating score toast
  const [floatingToast, setFloatingToast] = useState<{ text: string; color: string } | null>(null);

  // Manual Audio Playback State (No automatic voice playing)
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const speakCurrentNpcLine = useCallback((text: string) => {
    try {
      if (isPlayingAudio) {
        stopEnglishSpeech();
        setIsPlayingAudio(false);
        return;
      }
      setIsPlayingAudio(true);
      playEnglishSpeech(text, {
        accent: "en-US",
        rate: 0.95,
        onEnd: () => setIsPlayingAudio(false),
      });
    } catch {
      setIsPlayingAudio(false);
    }
  }, [isPlayingAudio]);

  useEffect(() => {
    if (briefing || !isMatchActive) return;
    questionStartTimeRef.current = Date.now();
    busy.current = false;
    return () => {
      const mic = recognitionRef.current;
      recognitionRef.current = null;
      mic?.abort();
    };
  }, [briefing, isMatchActive, activeWave, w1Index, w2Index, w3TurnStep]);

  // Clean audio on unmount
  useEffect(() => {
    return () => {
      stopEnglishSpeech();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, []);

  // Show floating toast helper
  const showToast = useCallback((text: string, color = "#facc15") => {
    const toast = { text, color };
    setFloatingToast(toast);
    delay(() => setFloatingToast(current => current === toast ? null : current), 950);
  }, [delay]);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = originalOverflow; };
  }, []);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const previous = previousRival.current;
    if (previous && score > previous.score && previous.distanceToOvertake > 0) {
      showToast(`OVERTAKEN: ${previous.name}! 🚀`, "#10b981");
      soundSynth.playCombo(3);
    }
    previousRival.current = ghostRival;
  }, [ghostRival, score, showToast]);

  const endMatch = () => {
    if (ended.current) return;
    ended.current = true;
    endTime.current = Date.now();
    setIsPlayingAudio(false);
    clear();
    stopEnglishSpeech();
    setFloatingToast(null);
    setIsMatchActive(false);
    setIsVaultModalOpen(true);
  };

  const advance = () => {
    if (ended.current) return;
    setActiveComedyReaction(null);
    setActiveNpcMood("happy");
    setPatiencePercent(100);
    setGrabbedItemIds([]);
    setIsPlayingAudio(false);
    setIsListeningMic(false);
    setMicStatusText("");
    stopEnglishSpeech();
    if (activeWave === 1) {
      if (w1Index + 1 < stage.wave1Items.length) setW1Index(w1Index + 1);
      else setActiveWave(2);
    } else if (activeWave === 2) {
      if (w2Index + 1 < stage.wave2Items.length) setW2Index(w2Index + 1);
      else setActiveWave(3);
    } else if (w3TurnStep < 4) {
      setW3TurnStep((w3TurnStep + 1) as 2 | 3 | 4);
    } else endMatch();
  };

  const resolveTurn = (correct: boolean, selectedText: string, answeredAt: number, usedMic = false) => {
    if (busy.current || ended.current || briefing) return;
    busy.current = true;
    const item = activeWave === 1 ? currentW1 : activeWave === 2 ? currentW2 : currentW3Turn;
    const questionId = activeWave === 1 ? currentW1.id : activeWave === 2 ? currentW2.id : stage.wave3Boss.id + "_step" + w3TurnStep;
    const responseTimeMs = Math.max(1, answeredAt - questionStartTimeRef.current);
    const streak = correct ? currentStreak + 1 : 0;
    setCurrentStreak(streak);
    setIsUnstoppableActive(streak >= 8);
    if (streak === 8) {
      setUnstoppableCount(c => c + 1);
      setMatchTimeLeft(t => t + 5);
    }
    const calc = calculateQuestionScore({
      wave: activeWave, targetWord: item.targetWord, responseTimeSeconds: responseTimeMs / 1000,
      currentStreak: streak, usedMic, voiceMatched: usedMic,
    });
    const selected = !selectedText ? [] : "options" in item
      ? [item.options.findIndex(o => o.text === selectedText)]
      : selectedText.split(", ").map(id => item.trayItems.findIndex(t => t.id === id));
    attempt.add(Math.round(calc.speedBonus * 10), Math.round(calc.noveltyWeight * 10), +usedMic, ...selected);
    const completedChain = activeWave === 3 && w3TurnStep === 4 &&
      turnLogs.filter(t => t.wave === 3 && t.isCorrect).length === 3;
    const earnedPoints = correct ? calc.finalQuestionPoints + (completedChain ? stage.wave3Boss.completionBonus : 0) : 0;
    const log: MatchTurnLog = {
      turnIndex: turnLogs.length + 1, wave: activeWave, questionId, targetWord: item.targetWord,
      shownAt: questionStartTimeRef.current, answeredAt, responseTimeMs, isCorrect: correct,
      selectedText, usedMic, noveltyWeight: calc.noveltyWeight, comboMultiplier: calc.comboMultiplier,
      speedBonus: calc.speedBonus, earnedPoints,
    };
    setTurnLogs(logs => [...logs, log]);
    recordWordResult(item.targetWord, correct);
    if (correct) {
      soundSynth.playCorrect();
      setActiveNpcMood("proud");
      setScore(s => s + earnedPoints);
      showToast("+" + earnedPoints + (streak === 8 ? " · +5s" : ""), "#10b981");
    } else {
      soundSynth.playWrong();
      setActiveNpcMood("facepalm");
      if (!selectedText) {
        setScore(s => Math.max(0, s - 50));
        showToast("زمان پاسخ تمام شد", "#ef4444");
      }
      const answer = "options" in item
        ? item.playerTemplate.replace("___", item.options.find(o => o.isCorrect)!.text)
        : item.trayItems.filter(t => item.targetItemIds.includes(t.id)).map(t => t.nameEn).join(" + ");
      attempt.miss(questionId, "options" in item ? item.playerTemplate : "Find " + item.targetWord,
        answer, "واژه را در موقعیت مکالمه دوباره به کار ببر.");
      setActiveComedyReaction(answer);
    }
    delay(advance, correct ? 650 : 2000);
  };

  const onSilence = useEffectEvent(() => {
    if (busy.current || ended.current) return;
    const next = Math.max(0, patiencePercent - 100 / (patienceDurationSeconds * 10));
    setPatiencePercent(next);
    if (next <= 0.001) resolveTurn(false, "", Date.now());
  });
  const onMatchTick = useEffectEvent(() => {
    if (ended.current) return;
    setMatchTimeLeft(t => Math.max(0, t - 1));
    if (matchTimeLeft <= 1) endMatch();
  });
  useEffect(() => {
    if (briefing || !isMatchActive) return;
    const patience = setInterval(() => onSilence(), 100);
    const timer = setInterval(() => onMatchTick(), 1000);
    return () => {
      clearInterval(timer);
      clearInterval(patience);
    };
  }, [briefing, isMatchActive]);

  const selectReply = (index: number, answeredAt: number, usedMic = false) => {
    const option = (activeWave === 1 ? deck.replies[w1Index] : deck.boss[w3TurnStep - 1])[index];
    if (option) resolveTurn(option.isCorrect, option.text, answeredAt, usedMic);
  };
  const handleWave2ItemTap = (itemId: string, answeredAt: number) => {
    if (busy.current || ended.current || grabbedItemIds.includes(itemId)) return;
    const grabbed = [...grabbedItemIds, itemId];
    if (!currentW2.targetItemIds.includes(itemId)) {
      resolveTurn(false, grabbed.join(", "), answeredAt);
    } else {
      setGrabbedItemIds(grabbed);
      if (currentW2.targetItemIds.every(id => grabbed.includes(id))) {
        resolveTurn(true, grabbed.join(", "), answeredAt);
      } else soundSynth.playClick();
    }
  };
  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || activeWave === 2 || !/^[123]$/.test(event.key)) return;
    selectReply(Number(event.key) - 1, eventTime(event));
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onShortcut(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // SPEAK-TO-WIN MIC BOOSTER (WEB SPEECH API)
  // --------------------------------------------------------------------------

  const toggleMicrophone = () => {
    if (busy.current || ended.current || briefing) return;
    if (isListeningMic) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setIsListeningMic(false);
      return;
    }

    // Check browser SpeechRecognition support
    const SpeechRecognition = getSpeechRecognitionCtor();

    if (!SpeechRecognition) {
      alert("مرورگر شما از SpeechRecognition پشتیبانی نمی‌کند. از گزینه‌های متنی استفاده کنید.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        if (recognitionRef.current !== recognition) return;
        setIsListeningMic(true);
        setMicStatusText("در حال شنیدن... جمله را بخوانید 🎙️");
      };

      recognition.onresult = (event) => {
        if (recognitionRef.current !== recognition) return;
        const transcript = event.results[0][0].transcript.toLowerCase().trim();
        setIsListeningMic(false);
        setMicStatusText(`شنیده شد: "${transcript}"`);

        if (busy.current || ended.current) return;
        const options = activeWave === 1 ? deck.replies[w1Index] : deck.boss[w3TurnStep - 1];
        const template = activeWave === 1 ? currentW1.playerTemplate : currentW3Turn.playerTemplate;
        const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/ +/g, " ").trim();
        const heard = normalize(transcript);
        const index = options.findIndex(o => heard === normalize(o.text) || heard === normalize(template.replace("___", o.text)));
        if (index >= 0) {
          selectReply(index, eventTime(event), true);
        } else {
          showToast("تلفظ تطبیق نیافت، دوباره تلاش کنید", "#ef4444");
        }
      };

      recognition.onerror = () => {
        if (recognitionRef.current !== recognition) return;
        setIsListeningMic(false);
        setMicStatusText("خطا در تشخیص صدا");
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return;
        setIsListeningMic(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListeningMic(false);
    }
  };

  // --------------------------------------------------------------------------
  // Optional score challenge
  // --------------------------------------------------------------------------

  const handleBankPoints = () => {
    setIsVaultModalOpen(false);
    finalizeMatch(score);
  };

  const handleTriggerVaultQuestion = () => {
    setIsVaultModalOpen(false);
    setIsVaultQuestionActive(true);
  };

  const handleVaultAnswer = (choiceIndex: number) => {
    if (saved.current || vaultSelectedChoice !== null) return;
    setVaultSelectedChoice(choiceIndex);
    const option = deck.vault[choiceIndex];

    attempt.add(stage.vaultQuestion.options.indexOf(option));
    if (!option.isCorrect) attempt.miss("vault", stage.vaultQuestion.playerTemplate,
      stage.vaultQuestion.options.find(o => o.isCorrect)!.text, "به واژه‌های قبل و بعد از جای خالی دقت کن.");
    const outcome = resolveDoubleOrNothingVault(score, true, option.isCorrect);

    if (option.isCorrect) {
      soundSynth.playFanfare();
    } else {
      soundSynth.playWrong();
    }

    setIsVaultQuestionActive(false);
    finalizeMatch(outcome.finalScore, true, option.isCorrect);
  };

  // --------------------------------------------------------------------------
  // MATCH FINALIZATION & ANTI-CHEAT SUBMISSION
  // --------------------------------------------------------------------------

  const finalizeMatch = (
    finalScore: number,
    vaultAttempted: boolean = false,
    vaultSuccess?: boolean
  ) => {
    if (saved.current) return;
    saved.current = true;
    stopEnglishSpeech();
    const finishedAt = endTime.current;
    const totalDurationMs = finishedAt - matchStartTimeRef.current;
    const correctCount = turnLogs.filter((t) => t.isCorrect).length;
    const totalCount = stage.wave1Items.length + stage.wave2Items.length + stage.wave3Boss.turns.length;
    const accuracyPct = Math.round((correctCount / totalCount) * 100);

    const payload: MatchPayload = {
      stageNumber: stage.stageNumber,
      locationId: stage.locationId,
      startedAt: matchStartTimeRef.current,
      finishedAt,
      totalDurationMs,
      allowedTimeSeconds: STREET_SECONDS + unstoppableCount * 5,
      turns: turnLogs,
      finalScore,
      accuracyPct,
      correctTurns: correctCount,
      totalTurns: totalCount,
      unstoppableCount,
      vaultAttempted,
      vaultSuccess,
    };

    // Validate the timed portion only. The optional bonus is untimed.
    const clientValidation = validateMatchSubmission(payload);

    const verdict = vocabularyResult("A1", stage.stageNumber, correctCount, totalCount);
    const passed = clientValidation.isValid && verdict.passed;
    const outcome = recordVocabRushCompletion("vocabulary", "A1", stage.stageNumber,
      finalScore, accuracyPct, correctCount, totalCount, stage.xpReward, { ...verdict, passed, attempt: attempt.result() });

    // Asynchronously send to server anti-cheat endpoint
    try {
      endooraWithCsrf("/api/skills/streetvibe/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    } catch {}

    setCelebrationData({
      passed,
      stars: passed ? verdict.stars : 0,
      finalScore,
      xpEarned: outcome.xpEarned,
      wordsLearned: correctCount,
      valid: clientValidation.isValid,
      accuracy: accuracyPct,
      isDailyRecord: outcome.isDailyRecord,
    });

    setIsCelebrationOpen(true);
  };

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  if (briefing) return (
    <SkillStageBriefingModal skill="vocabulary" cefr="A1" levelNumber={stage.stageNumber}
      isOpen onStart={() => {
        matchStartTimeRef.current = Date.now();
        setBriefing(false);
      }} />
  );

  // Check if current target word is in missed bounty queue
  const isBountyTarget =
    activeWave === 1
      ? getMissedWordsQueue().includes(currentW1?.targetWord.toLowerCase())
      : false;

  return (
    <div
      className={styles.arenaOverlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`${styles.arcadeContainer} ${
          isUnstoppableActive ? styles.unstoppableMode : ""
        } ${activeWave === 3 ? styles.feverMode : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {isMatchActive && <>
        {/* Floating Score Toast */}
        {floatingToast && (
          <div
            style={{
              position: "absolute",
              top: "20%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: floatingToast.color,
              fontSize: "1.75rem",
              fontWeight: 900,
              textShadow: "0 0 20px rgba(0,0,0,0.8)",
              zIndex: 100,
              pointerEvents: "none",
              animation: "bounceBounty 0.5s ease",
            }}
          >
            {floatingToast.text}
          </div>
        )}

        {/* TOP HUD BAR */}
        <div className={styles.topHud}>
          <div className={styles.hudLeft}>
            <button className={styles.exitBtn} onClick={onClose} type="button">
              ✕ خروج
            </button>
            <div className={styles.locationBadge} style={{ borderColor: locationInfo.themeColor }}>
              <span>{locationInfo.icon}</span>
              <span>{locationInfo.titleEn}</span>
              <span style={{ opacity: 0.6 }}>|</span>
              <span>استیج {stage.stageNumber}</span>
            </div>
          </div>

          {/* Match Timer (MM:SS) */}
          <div className={`${styles.timerCluster} ${matchTimeLeft <= 15 ? styles.timerUrgent : ""}`}>
            <span>⏱️</span>
            <span className={`${styles.timerText} ${matchTimeLeft <= 15 ? styles.timerTextUrgent : ""}`}>
              {Math.floor(matchTimeLeft / 60).toString().padStart(2, "0")}:{(matchTimeLeft % 60).toString().padStart(2, "0")}
            </span>
          </div>

        {/* Wave Indicator */}
        <div className={styles.waveIndicator}>
          <span className={`${styles.wavePill} ${activeWave === 1 ? styles.wavePillActive : ""}`}>
            W1: PingPong
          </span>
          <span className={`${styles.wavePill} ${activeWave === 2 ? styles.wavePillActive : ""}`}>
            W2: Grab
          </span>
          <span className={`${styles.wavePill} ${activeWave === 3 ? styles.wavePillActive : ""}`}>
            W3: Boss 2X
          </span>
        </div>

        {/* Combo Multiplier Bar */}
        <div className={styles.comboContainer}>
          <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 700 }}>COMBO:</span>
          <span
            className={`${styles.comboPill} ${
              currentStreak >= 8
                ? styles.combo8x
                : currentStreak >= 6
                ? styles.combo4x
                : currentStreak >= 3
                ? styles.combo2x
                : ""
            }`}
          >
            {currentStreak >= 8 ? "8x UNSTOPPABLE" : currentStreak >= 6 ? "4x" : currentStreak >= 3 ? "2x" : "1x"}
          </span>
        </div>

        {/* Score Display */}
        <div className={styles.scoreDisplay}>
          <span>🪙</span>
          <span>{score.toLocaleString()}</span>
        </div>

        {/* Live Ghost Rival Mini-HUD */}
        {ghostRival && (
          <div
            className={styles.ghostRivalWidget}
            title={daily.owner ? "مقایسه با رکوردهای امروز واژگان A1" : "رقیب تمرینی نمونه"}
            onClick={onOpenLeaderboard}
            style={{ cursor: "pointer" }}
          >
            <div className={styles.ghostAvatar}>{ghostRival.avatar}</div>
            <div className={styles.ghostDetails}>
              <span className={styles.ghostName}>{ghostRival.name}</span>
              <span className={styles.ghostPoints}>
                {ghostRival.distanceToOvertake > 0
                  ? `سبقت: ${ghostRival.distanceToOvertake} pts`
                  : "🏆 بالاتر از رکورد رقیب"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* PLAY ARENA BODY */}
      <div className={styles.arenaBody}>
        {/* Comeback Bounty Badge */}
        {isBountyTarget && (
          <div className={styles.bountyBadge}>
            <span>🔥</span>
            <span>بونوس انتقام ۲.۵ برابری (Comeback Bounty)</span>
          </div>
        )}

        {/* NPC Character Box */}
        <div className={styles.npcBox}>
          {/* NPC Patience Meter */}
          <div className={styles.npcPatienceMeter} title="فرصت پاسخ سریع برای کسب تیپ کاریزما">
            <div
              className={`${styles.npcPatienceFill} ${
                patiencePercent > 50
                  ? styles.patienceHigh
                  : patiencePercent > 20
                  ? styles.patienceMed
                  : styles.patienceLow
              }`}
              style={{ width: `${patiencePercent}%` }}
            />
          </div>

          {/* NPC Avatar & Mood */}
          <div className={styles.npcAvatarBox}>
            {activeWave === 1
              ? currentW1.npcAvatar
              : activeWave === 2
              ? currentW2.npcAvatar
              : stage.wave3Boss.bossAvatar}
            <div className={styles.npcMoodBadge}>
              {activeNpcMood === "happy"
                ? "😊"
                : activeNpcMood === "shocked_laugh"
                ? "😂"
                : activeNpcMood === "confused_smirk"
                ? "😏"
                : activeNpcMood === "facepalm"
                ? "🤦"
                : activeNpcMood === "proud"
                ? "🤩"
                : "😐"}
            </div>
          </div>

          <span className={styles.npcNameLabel}>
            {activeWave === 1
              ? currentW1.npcName
              : activeWave === 2
              ? currentW2.npcName
              : `${stage.wave3Boss.bossName} (${stage.wave3Boss.bossRoleFa})`}
          </span>

          {/* NPC Speech Line Bubble */}
          <div className={styles.speechBubble}>
            <p style={{ margin: 0 }}>
              {activeWave === 1
                ? `"${currentW1.npcLine}"`
                : activeWave === 2
                ? `"${currentW2.npcRequestLine}"`
                : `"${currentW3Turn.npcLine}"`}
            </p>
            <button
              className={`${styles.ttsListenBtn} ${isPlayingAudio ? styles.ttsPlaying : ""}`}
              onClick={() =>
                speakCurrentNpcLine(
                  activeWave === 1
                    ? currentW1.npcLine
                    : activeWave === 2
                    ? currentW2.npcRequestLine
                    : currentW3Turn.npcLine
                )
              }
              type="button"
            >
              {isPlayingAudio ? "⏹️ توقف صدا" : "🔊 شنیدن تلفظ (پخش صدا)"}
            </button>
          </div>

          {/* Scripted Comedy Feedback Reaction Bubble */}
          {activeComedyReaction && (
            <div className={styles.comedyReactionBubble}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", width: "100%" }}>
                <span>💡 {activeComedyReaction}</span>
                <button
                  className={styles.miniAudioBtn}
                  onClick={() => speakCurrentNpcLine(activeComedyReaction)}
                  type="button"
                  title="شنیدن پاسخ درست"
                >
                  🔊
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------------
            WAVE 1: QUICK-REPLY PING-PONG INTERACTION
            ------------------------------------------------------------------ */}
        {activeWave === 1 && (
          <div className={styles.playerReplySection}>
            <div className={styles.playerTemplateBubble}>
              {currentW1.playerTemplate.split("___").map((part, i, arr) => (
                <React.Fragment key={i}>
                  {part}
                  {i < arr.length - 1 && <span className={styles.blankSlot}>[ ... ]</span>}
                </React.Fragment>
              ))}
            </div>

            {/* Options Grid */}
            <div className={styles.optionsGrid}>
              {deck.replies[w1Index].map((opt, idx) => (
                <button
                  key={idx}
                  className={styles.optionBtn}
                  onClick={(event) => selectReply(idx, eventTime(event))}
                  type="button"
                >
                  <span>{opt.text}</span>
                  <span className={styles.optionHotkey}>کلید {idx + 1}</span>
                </button>
              ))}
            </div>

            {/* Microphone Booster */}
            <div className={styles.micSection}>
              <button
                className={`${styles.micBtn} ${isListeningMic ? styles.micListening : ""}`}
                onClick={toggleMicrophone}
                type="button"
              >
                <span>🎙️</span>
                <span>{isListeningMic ? "در حال شنیدن گفتار شما..." : "گفتن گزینه یا خواندن جمله (امتیاز سه‌برابر)"}</span>
              </button>
              {micStatusText && (
                <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{micStatusText}</span>
              )}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------
            WAVE 2: REAL-WORLD GRAB (ZERO TRANSLATION)
            ------------------------------------------------------------------ */}
        {activeWave === 2 && (
          <div className={styles.trayContainer}>
            <span className={styles.trayTitle}>
              👇 وسایل درخواستی را سریعاً لمس کن و به شخصیت تحویل بده (بدون ترجمه!):
            </span>
            <div className={styles.trayGrid}>
              {deck.trays[w2Index].map((item) => {
                const isSelected = grabbedItemIds.includes(item.id);
                return (
                  <button type="button" aria-pressed={isSelected}
                    key={item.id}
                    className={`${styles.trayItemCard} ${
                      isSelected ? styles.trayItemCardSelected : ""
                    }`}
                    onClick={(event) => handleWave2ItemTap(item.id, eventTime(event))}
                  >
                    <span className={styles.trayItemIcon}>{item.icon}</span>
                    <span className={styles.trayItemLabel}>{item.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------
            WAVE 3: BOSS FIGHT CONTINUOUS 4-TURN CHAIN
            ------------------------------------------------------------------ */}
        {activeWave === 3 && (
          <div className={styles.playerReplySection}>
            {/* Step Pills */}
            <div className={styles.bossChainSteps}>
              <span
                className={`${styles.chainStepPill} ${
                  w3TurnStep === 1 ? styles.chainStepActive : w3TurnStep > 1 ? styles.chainStepDone : ""
                }`}
              >
                ۱. سلام سریع
              </span>
              <span
                className={`${styles.chainStepPill} ${
                  w3TurnStep === 2 ? styles.chainStepActive : w3TurnStep > 2 ? styles.chainStepDone : ""
                }`}
              >
                ۲. پرسش کلیدی
              </span>
              <span
                className={`${styles.chainStepPill} ${
                  w3TurnStep === 3 ? styles.chainStepActive : w3TurnStep > 3 ? styles.chainStepDone : ""
                }`}
              >
                ۳. حل مشکل
              </span>
              <span
                className={`${styles.chainStepPill} ${
                  w3TurnStep === 4 ? styles.chainStepActive : ""
                }`}
              >
                ۴. پایان مکالمه
              </span>
            </div>

            <div className={styles.playerTemplateBubble}>
              {currentW3Turn.playerTemplate.split("___").map((part, i, arr) => (
                <React.Fragment key={i}>
                  {part}
                  {i < arr.length - 1 && <span className={styles.blankSlot}>[ ... ]</span>}
                </React.Fragment>
              ))}
            </div>

            {/* Boss Options */}
            <div className={styles.optionsGrid}>
              {deck.boss[w3TurnStep - 1].map((opt, idx) => (
                <button
                  key={idx}
                  className={styles.optionBtn}
                  onClick={(event) => selectReply(idx, eventTime(event))}
                  type="button"
                >
                  <span>{opt.text}</span>
                  <span className={styles.optionHotkey}>کلید {idx + 1}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

        </>}

      {isVaultModalOpen && (
        <div className={styles.vaultOverlay}>
          <div className={styles.vaultModal}>
            <div className={styles.vaultIcon}>🏦</div>
            <h2 className={styles.vaultTitle}>امتیازت را ثبت می‌کنی یا ریسک می‌کنی؟</h2>
            <p className={styles.vaultDesc}>
              {turnLogs.filter(t => t.isCorrect).length} پاسخ درست از ۱۳ نوبت. سؤال صندوق فقط امتیازت را تغییر می‌دهد.
            </p>
            <div className={styles.vaultScoreHighlight}>{score.toLocaleString()} امتیاز</div>
            <p style={{ fontSize: "0.88rem", color: "#64748b" }}>
              می‌توانید امتیازتان را همین الان ثبت کنید، یا با پاسخ به یک سؤال اختیاری، امتیازتان را
              ۱.۵ برابر (۵۰٪ بیشتر) کنید! (هشدار: در صورت پاسخ اشتباه، ۳۰٪ از امتیاز شما می‌سوزد).
            </p>
            <div className={styles.vaultActions}>
              <button className={styles.vaultBankBtn} onClick={handleBankPoints} type="button">
                💰 ثبت مستقیم {score.toLocaleString()} امتیاز
              </button>
              <button
                className={styles.vaultGambleBtn}
                onClick={handleTriggerVaultQuestion}
                type="button"
              >
                ⚡ ورود به چالش صندوق (۱.۵ برابر)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------------
          OPTIONAL BONUS QUESTION
          ---------------------------------------------------------------------- */}
      {isVaultQuestionActive && (
        <div className={styles.vaultOverlay}>
          <div className={styles.vaultModal} style={{ maxWidth: 700 }}>
            <span style={{ fontSize: "2.5rem" }}>⚡</span>
            <h3 style={{ color: "#d97706", margin: 0, fontWeight: 900 }}>
              سؤال اختیاری صندوق
            </h3>
            <p style={{ color: "#1e293b", fontSize: "1.1rem", fontWeight: 700 }}>
              {stage.vaultQuestion.npcAvatar} {stage.vaultQuestion.npcName}: &quot;
              {stage.vaultQuestion.npcLine}&quot;
            </p>
            <button
              className={`${styles.ttsListenBtn} ${isPlayingAudio ? styles.ttsPlaying : ""}`}
              onClick={() => speakCurrentNpcLine(stage.vaultQuestion.npcLine)}
              type="button"
              style={{ margin: "0.25rem auto 1rem", display: "inline-flex" }}
            >
              {isPlayingAudio ? "⏹️ توقف صدا" : "🔊 شنیدن سؤال صندوق"}
            </button>
            <div className={styles.playerTemplateBubble}>
              {stage.vaultQuestion.playerTemplate}
            </div>
            <div className={styles.optionsGrid}>
              {deck.vault.map((opt, idx) => (
                <button
                  key={idx}
                  className={styles.optionBtn}
                  onClick={() => handleVaultAnswer(idx)}
                  disabled={vaultSelectedChoice !== null}
                  type="button"
                >
                  <span>{opt.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------------
          POST-MATCH CELEBRATION SUMMARY MODAL
          ---------------------------------------------------------------------- */}
      {isCelebrationOpen && celebrationData && (
        <div className={styles.vaultOverlay}>
          <div className={styles.celebrationModal}>
            <div className={styles.starsRow}>
              {[1, 2, 3].map((starNum) => (
                <span
                  key={starNum}
                  className={starNum <= celebrationData.stars ? styles.starEarned : styles.starEmpty}
                >
                  ★
                </span>
              ))}
            </div>

            <h2 className={styles.celebrationTitle}>
              {celebrationData.passed ? "مرحله را با موفقیت تمام کردی!" : "مرحله را دوباره تمرین کن"}
            </h2>
            <p>
              {celebrationData.valid
                ? <>{celebrationData.wordsLearned} پاسخ درست از ۱۳ نوبت · حداقل لازم ۱۰ پاسخ درست</>
                : "زمان ثبت‌شده معتبر نبود. برای ثبت نتیجه، مرحله را دوباره انجام بده."}
              {vaultSelectedChoice !== null && <>
                <br />
                {deck.vault[vaultSelectedChoice].isCorrect ? "پاسخ صندوق درست بود، ۵۰٪ امتیاز بیشتر گرفتی." : "پاسخ صندوق اشتباه بود، ۳۰٪ امتیاز کم شد."}
                <br />
                <span dir="ltr">{stage.vaultQuestion.playerTemplate.replace("___", deck.vault.find(o => o.isCorrect)!.text)}</span>
              </>}
            </p>
            <button className={styles.vaultBankBtn} type="button" onClick={onRetry}>تلاش دوباره</button>

            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{celebrationData.finalScore.toLocaleString()}</span>
                <span className={styles.statLabel}>امتیاز نهایی مسابقه</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>+{celebrationData.xpEarned} XP</span>
                <span className={styles.statLabel}>تجربه دریافتی</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{celebrationData.accuracy}٪</span>
                <span className={styles.statLabel}>دقت گفت‌وگو</span>
              </div>
            </div>

            {celebrationData.isDailyRecord && (
              <div style={{ color: "#d97706", fontWeight: 800, fontSize: "0.95rem" }}>
                🔥 رکورد روزانه استریت‌وایب را شکستید!
              </div>
            )}

            <div style={{ display: "flex", gap: "1rem", width: "100%", marginTop: "0.5rem" }}>
              <button
                style={{
                  flex: 1,
                  background: "#f1f5f9",
                  border: "1.5px solid #cbd5e1",
                  color: "#1e293b",
                  padding: "0.85rem",
                  borderRadius: "0.75rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
                onClick={onClose}
                type="button"
              >
                بازگشت به نقشه شهر
              </button>

              {celebrationData.passed && onNextLevel && level.levelNumber < 10 && (
                <button
                  style={{
                    flex: 1,
                    background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                    border: "none",
                    color: "#ffffff",
                    padding: "0.85rem",
                    borderRadius: "0.75rem",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: "0 4px 15px rgba(59, 130, 246, 0.4)",
                  }}
                  onClick={() => {
                    setIsCelebrationOpen(false);
                    onNextLevel();
                  }}
                  type="button"
                >
                  استیج بعدی ➔
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
