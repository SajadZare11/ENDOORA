"use client";

import { useGameAttempt } from "./use-game-attempt";
import {
  advanceWiretap, initialWiretap, prepareWiretap, wiretapStars, type WiretapAction,
} from "../../../lib/skills/wiretap-game";
import React, { useState, useEffect, useEffectEvent, useRef } from "react";
import styles from "./wiretap-cipher.module.css";
import type { GameLevel } from "../../../data/skills/games/types";
import { getWiretapStage } from "../../../data/skills/games/wiretap-cipher-curriculum";
import type { WiretapStage } from "../../../data/skills/games/wiretap-cipher-types";
import { wiretapAudio } from "../../../lib/skills/wiretap-audio-engine";
import { recordWiretapCompletion } from "../../../lib/skills/game-storage";
import { soundSynth } from "../../../lib/skills/game-audio";
import { WiretapDossierModal } from "./WiretapDossierModal";

interface Props {
  level: GameLevel;
  onClose: () => void;
  onNextLevel?: () => void;
  onOpenLeaderboard?: () => void;
}

export function WiretapCipherArena({
  level,
  onClose,
  onNextLevel,
  onOpenLeaderboard,
}: Props) {
  const stage = getWiretapStage(level.cefr, level.levelNumber);
  if (!stage) return <button onClick={onClose}>این پرونده در دسترس نیست. بازگشت به فهرست</button>;
  return <WiretapRound key={stage.caseCode} activeStage={stage} level={level} onClose={onClose}
    onNextLevel={onNextLevel} onOpenLeaderboard={onOpenLeaderboard} />;
}

function WiretapRound({ activeStage, level, onClose, onNextLevel, onOpenLeaderboard }: Props & { activeStage: WiretapStage }) {
  const attempt = useGameAttempt(level);
  const [round, setRound] = useState(() => prepareWiretap(activeStage));
  const [game, setGame] = useState(() => initialWiretap(activeStage));
  const gameRef = useRef(game);
  const { phase, signalIntegrity, score, timeRemaining, interceptedWordIds, decoyHitIds, filledGaps } = game;
  const [currentMHz, setCurrentMHz] = useState(round.frequency);
  const isSignalLocked = phase !== 1 && phase !== "lose";
  const [isPlayingTape, setIsPlayingTape] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [speechRate, setSpeechRate] = useState(activeStage.speechRate);
  const [earnedXp, setEarnedXp] = useState(0);
  const [isDossierOpen, setIsDossierOpen] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => () => wiretapAudio.dispose(), []);

  useEffect(() => {
    if (phase === 1 && !isDossierOpen) wiretapAudio.startRadioStatic(activeStage.targetFrequencyMHz, round.frequency);
    return () => wiretapAudio.stopRadioStatic();
  }, [activeStage, round, phase, isDossierOpen]);

  // Smooth Modern Audio Wave Canvas (Clean Indigo / Sky Blue on Light Background)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let phaseOffset = 0;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = -Infinity;
    const renderWave = (now = 0) => {
      if (!reduced) animFrameRef.current = requestAnimationFrame(renderWave);
      if (document.hidden || now - last < (isPlayingTape ? 33 : 100)) return;
      last = now;
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Soft clean grid lines
      ctx.strokeStyle = "rgba(226, 232, 240, 0.8)";
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Draw active waveform
      ctx.beginPath();
      const centerY = height / 2;
      const amplitude = isPlayingTape ? (isSignalLocked ? 20 : 10) : 4;
      const freqMultiplier = isSignalLocked ? 0.045 : 0.08;

      ctx.strokeStyle = isSignalLocked ? "#2563eb" : "#f59e0b";
      ctx.lineWidth = 2.5;

      for (let x = 0; x < width; x++) {
        const noise = (Math.random() - 0.5) * (isSignalLocked ? 1.5 : 5);
        const y = centerY + Math.sin(x * freqMultiplier + phaseOffset) * amplitude + noise;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phaseOffset += isPlayingTape ? 0.22 : 0.06;
    };

    renderWave();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlayingTape, isSignalLocked]);

  const stopTapePlayback = () => {
    wiretapAudio.stopSpeaking();
    setIsPlayingTape(false);
  };

  const send = (action: WiretapAction) => {
    const previous = gameRef.current;
    const next = advanceWiretap(activeStage, previous, action);
    if (next === previous) return;
    const wrong = next.signalIntegrity < previous.signalIntegrity;
    if (action.type === "word") {
      const index = activeStage.interceptWords.findIndex(w => w.id === action.id);
      const word = activeStage.interceptWords[index];
      attempt.add(0, index, 0);
      if (wrong) attempt.miss(word.id, "کدام واژه‌ها در فایل شنیده شدند؟ " + activeStage.caseTitleFa,
        activeStage.interceptWords.filter(w => !w.isDistractor).map(w => w.word).join(" · "), word.explanationFa);
    } else if (action.type === "gap") {
      const index = activeStage.burntGaps.findIndex(g => g.id === action.id);
      const gap = activeStage.burntGaps[index];
      attempt.add(1, index, gap.options.indexOf(action.word));
      if (wrong) attempt.miss(gap.id, gap.beforeText + " ___ " + gap.afterText, gap.correctWord, gap.explanationFa);
    } else if (action.type === "deduce") {
      const q = activeStage.deduction;
      attempt.add(2, 0, action.index);
      if (wrong) attempt.miss("deduction", q.questionFa, q.optionsFa[q.correctOptionIndex], q.explanationFa);
    }
    gameRef.current = next;
    setGame(next);

    if (next.phase === "win" || next.phase === "lose") stopTapePlayback();
    if (next.phase === "win") {
      const result = recordWiretapCompletion(activeStage.cefr, activeStage.levelNumber, {
        caseCode: activeStage.caseCode, attempt: attempt.result(), finalScore: next.score,
        accuracyPct: next.signalIntegrity, signalIntegrity: next.signalIntegrity,
        stars: wiretapStars(next.signalIntegrity), passed: true, baseXp: activeStage.xpReward,
      });
      setEarnedXp(result.xpEarned);
      soundSynth.playFanfare();
    } else if (next.phase === "lose" || next.signalIntegrity < previous.signalIntegrity) {
      wiretapAudio.playSignalLossWarning();
    } else if (action.type === "word") {
      wiretapAudio.playWordInterceptHit();
    } else if (action.type === "gap" || action.type === "tune") {
      soundSynth.playCorrect();
    }
  };

  const startTapePlayback = (rate = speechRate) => {
    setAudioFailed(false);
    setIsPlayingTape(true);
    wiretapAudio.playStageAudio(
      activeStage.audioUrl, activeStage.audioScriptEn, activeStage.speaker.accent, rate,
      undefined, () => setIsPlayingTape(false),
      () => send({ type: "heard" }),
      () => {
        setIsPlayingTape(false);
        setAudioFailed(true);
      }
    );
  };

  const handleFrequencyChange = (frequency: number) => {
    if (gameRef.current.phase !== 1 || isDossierOpen) return;
    const rounded = Number(frequency.toFixed(1));
    send({ type: "tune", frequency: rounded });
    if (gameRef.current.phase !== 1) {
      setCurrentMHz(activeStage.targetFrequencyMHz);
      wiretapAudio.stopRadioStatic();
      startTapePlayback();
    } else {
      setCurrentMHz(rounded);
      wiretapAudio.playDialTick();
      wiretapAudio.updateTuningStatic(activeStage.targetFrequencyMHz, rounded);
    }
  };

  // Keep the clock running across phase changes. Reading the briefing or
  // waiting for the first audible playback never consumes the player's time.
  const paused = isDossierOpen || audioFailed || phase === "win" || phase === "lose" || (phase === 2 && !game.heard);
  const onCountdownTick = useEffectEvent(() => {
    if (!paused) send({ type: "tick" });
  });
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(onCountdownTick, 1000);
    return () => clearInterval(timer);
  }, [paused]);

  const handleRetry = () => {
    attempt.reset();
    stopTapePlayback();
    const fresh = prepareWiretap(activeStage);
    gameRef.current = initialWiretap(activeStage);
    setGame(gameRef.current);
    setRound(fresh);
    setCurrentMHz(fresh.frequency);
    setAudioFailed(false);
    setEarnedXp(0);
  };

  const getSignalColor = () => {
    if (signalIntegrity > 60) return "#10b981";
    if (signalIntegrity > 30) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.consoleContainer} inert={isDossierOpen}>
        {/* Top Clean Header Panel */}
        <div className={styles.headerPanel}>
          <div className={styles.tapeInfo}>
            <span className={styles.classifiedBadge}>
              🎧 تمرین شنیداری • سطح {activeStage.cefr}
            </span>
            <h2 className={styles.stageTitle}>{activeStage.caseTitleFa}</h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <button
              className={styles.dossierBtn}
              onClick={() => { stopTapePlayback(); setIsDossierOpen(true); }}
              title="مشاهده راهنمای مرحله"
            >
              💡 راهنمای تمرین
            </button>
            <button className={styles.closeButton} onClick={onClose} title="بستن پنجره">
              ✕
            </button>
          </div>
        </div>

        {/* Telemetry Row */}
        <div className={styles.telemetryRow}>
          <div className={styles.signalBlock}>
            <span className={styles.signalLabel}>سلامت سیگنال:</span>
            <div className={styles.signalBarTrack}>
              <div
                className={styles.signalBarFill}
                style={{
                  width: `${signalIntegrity}%`,
                  background: getSignalColor(),
                }}
              />
            </div>
            <span className={styles.signalPercent} style={{ color: getSignalColor() }}>
              {signalIntegrity}٪
            </span>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <span className={styles.timerPill}>
              ⏱️ {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, "0")}
            </span>
            <span className={styles.scorePill}>🏆 {score.toLocaleString("fa-IR")} امتیاز</span>
          </div>
        </div>

        {/* Main Operational Deck */}
        <div className={styles.operationalDeck}>
          {/* Modern Audio Player & Waveform Deck */}
          <div className={styles.deckHardware}>
            {/* Visual Reel Spools */}
            <div className={styles.reelConsole}>
              <div className={styles.reelsContainer}>
                <div className={`${styles.spool} ${isPlayingTape ? styles.spoolSpinning : ""}`}>
                  <div className={styles.spoolInnerHoles} />
                </div>
                <div className={`${styles.spool} ${isPlayingTape ? styles.spoolSpinning : ""}`}>
                  <div className={styles.spoolInnerHoles} />
                </div>
              </div>

              <div className={styles.recIndicator}>
                <div
                  className={`${styles.recLed} ${isPlayingTape ? styles.recLedBlinking : ""}`}
                />
                <span>{isPlayingTape ? "در حال پخش صوت... 🔊" : "آماده پخش 🎧"}</span>
              </div>
            </div>

            {/* Clean Audio Wave Display */}
            <div className={styles.crtMonitor}>
              <div className={styles.crtHeader}>
                <span>نمایشگر موج صدا</span>
                <span>
                  🗣️ {activeStage.speaker.name} ({activeStage.speaker.accent})
                </span>
              </div>

              <canvas
                ref={canvasRef}
                className={styles.oscilloscopeCanvas}
                width={480}
                height={64}
              />

              <div className={styles.frequencyDisplayRow}>
                <div>
                  <span className={styles.currentFreqText}>{currentMHz.toFixed(1)} MHz</span>
                </div>
                <div>
                  <span
                    className={`${styles.lockBadge} ${
                      isSignalLocked ? styles.lockBadgeLocked : styles.lockBadgeSearching
                    }`}
                  >
                    {isSignalLocked ? "🔒 موج تنظیم شد" : "📻 در حال تنظیم موج..."}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stepper Navigation */}
          <div className={styles.stepperRow}>
            <div
              className={`${styles.stepPill} ${
                phase === 1
                  ? styles.stepPillActive
                  : (typeof phase === "number" && phase > 1) || phase === "win"
                  ? styles.stepPillCompleted
                  : ""
              }`}
            >
              <span>۱. تنظیم موج صدا</span>
            </div>
            <div
              className={`${styles.stepPill} ${
                phase === 2
                  ? styles.stepPillActive
                  : (typeof phase === "number" && phase > 2) || phase === "win"
                  ? styles.stepPillCompleted
                  : ""
              }`}
            >
              <span>۲. شکار کلمات</span>
            </div>
            <div
              className={`${styles.stepPill} ${
                phase === 3
                  ? styles.stepPillActive
                  : (typeof phase === "number" && phase > 3) || phase === "win"
                  ? styles.stepPillCompleted
                  : ""
              }`}
            >
              <span>۳. تکمیل متن</span>
            </div>
            <div
              className={`${styles.stepPill} ${
                phase === 4
                  ? styles.stepPillActive
                  : phase === "win"
                  ? styles.stepPillCompleted
                  : ""
              }`}
            >
              <span>۴. درک مطلب</span>
            </div>
          </div>

          {/* Audio Controls Bar */}
          {isSignalLocked && phase !== "win" && (
            <div className={styles.tapeControlsBar}>
              <button
                className={`${styles.controlBtn} ${styles.controlBtnPlay}`}
                onClick={isPlayingTape ? stopTapePlayback : () => startTapePlayback()}
              >
                {isPlayingTape ? "⏹ توقف پخش" : "▶️ پخش مجدد صدا"}
              </button>
              {audioFailed && <span role="alert">صدا پخش نشد. زمان متوقف است. دوباره پخش را بزنید.</span>}
              {isPlayingTape && <button className={styles.controlBtn} onClick={() => startTapePlayback()}>🔄 پخش از اول</button>}

              <div className={styles.speedSelector}>
                <span style={{ fontSize: "0.82rem", color: "#64748b", marginInline: "0.3rem" }}>
                  سرعت:
                </span>
                {Array.from(new Set([0.8, 0.9, 1, 1.15, activeStage.speechRate])).sort((a,b) => a-b).map((s) => (
                  <button
                    key={s}
                    aria-pressed={speechRate === s}
                    className={`${styles.speedBtn} ${speechRate === s ? styles.speedBtnActive : ""}`}
                    onClick={() => {
                      if (s === speechRate) return;
                      setSpeechRate(s);
                      wiretapAudio.setPlaybackRate(s);
                    }}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 1: Frequency Tuner */}
          {phase === 1 && (
            <div className={styles.phaseCard}>
              <div className={styles.phaseHeader}>
                <h3 className={styles.phaseTitle}>
                  <span>🎛️ گام اول: تنظیم موج رادیو</span>
                </h3>
                <span className={styles.targetHintPill}>
                  فرکانس هدف: {activeStage.targetFrequencyMHz} MHz
                </span>
              </div>
              <p className={styles.phaseHelp}>
                اسلایدر را جابجا کنید تا روی موج <strong>{activeStage.targetFrequencyMHz} MHz</strong>{" "}
                قرار بگیرید. به محض رسیدن به موج درست، صدا شفاف شده و مرحله بعد فعال می‌شود.
              </p>

              <div className={styles.tunerModule}>
                <div className={styles.tunerSliderWrapper}>
                  <button
                    className={styles.tunerFineBtn}
                    onClick={() => handleFrequencyChange(Math.max(88.0, currentMHz - 0.2))}
                  >
                    - ۰.۲
                  </button>
                  <input
                    aria-label="تنظیم فرکانس رادیو"
                    type="range"
                    min="88.0"
                    max="108.0"
                    step="0.1"
                    value={currentMHz}
                    onChange={(e) => handleFrequencyChange(parseFloat(e.target.value))}
                    className={styles.tunerSlider}
                  />
                  <button
                    className={styles.tunerFineBtn}
                    onClick={() => handleFrequencyChange(Math.min(108.0, currentMHz + 0.2))}
                  >
                    + ۰.۲
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 2: Live Word Intercept */}
          {phase === 2 && (
            <div className={styles.phaseCard}>
              <div className={styles.phaseHeader}>
                <h3 className={styles.phaseTitle}>
                  <span>🎙️ گام دوم: کلمات شنیده‌شده را انتخاب کنید</span>
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#16a34a", fontWeight: 700 }}>
                  یافت‌شده: {interceptedWordIds.length} از {activeStage.requiredInterceptCount}
                </span>
              </div>
              <p className={styles.phaseHelp}>
                به پیام گوش کنید و {activeStage.requiredInterceptCount} واژه یا عبارت را که شنیدید انتخاب کنید. هر انتخاب اشتباه ۱۵ واحد از سیگنال کم می‌کند.
              </p>

              <div className={styles.wordPoolGrid}>
                {round.words.map((wordObj) => {
                  const isCaught = interceptedWordIds.includes(wordObj.id);
                  const isDecoy = decoyHitIds.includes(wordObj.id);
                  return (
                    <button
                      key={wordObj.id}
                      disabled={!game.heard || isCaught || isDecoy}
                      onClick={() => send({ type: "word", id: wordObj.id })}
                      className={`${styles.wordChip} ${
                        isCaught
                          ? styles.wordChipIntercepted
                          : isDecoy
                          ? styles.wordChipDecoyHit
                          : ""
                      }`}
                      title={isCaught || isDecoy ? wordObj.explanationFa : undefined}
                    >
                      <span>{isCaught ? "✓ " : isDecoy ? "✗ " : ""}{wordObj.word}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PHASE 3: Gap Fill */}
          {phase === 3 && (
            <div className={styles.phaseCard}>
              <div className={styles.phaseHeader}>
                <h3 className={styles.phaseTitle}>
                  <span>✍️ گام سوم: جای خالی متن را تکمیل کنید</span>
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#2563eb", fontWeight: 700 }}>
                  تکمیل: {Object.keys(filledGaps).length} از {activeStage.burntGaps.length}
                </span>
              </div>
              <p className={styles.phaseHelp}>
                جاهای خالی را با توجه به پیام پر کنید. هر پاسخ اشتباه ۱۸ واحد از سیگنال کم می‌کند.
              </p>

              <div className={styles.memoBoard}>
                {round.gaps.map((gap) => {
                  const isFilled = filledGaps[gap.id] === gap.correctWord;
                  return (
                    <div key={gap.id} className={styles.gapSentenceCard}>
                      <div className={styles.gapTextPrompt}>
                        {gap.beforeText}{" "}
                        <span
                          className={`${styles.burntBlank} ${
                            isFilled ? styles.burntBlankFilled : ""
                          }`}
                        >
                          {isFilled ? gap.correctWord : "[ ... ]"}
                        </span>
                        {/^[.,!?]/.test(gap.afterText) ? "" : " "}{gap.afterText}
                      </div>

                      {!isFilled && (
                        <div className={styles.gapOptionsRow}>
                          {gap.options.map((opt) => (
                            <button
                              key={opt}
                              className={styles.gapOptionBtn}
                              disabled={game.rejected.includes(gap.id + ":" + opt)}
                              onClick={() => send({ type: "gap", id: gap.id, word: opt })}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PHASE 4: Deduction Quiz */}
          {phase === 4 && (
            <div className={styles.phaseCard}>
              <div className={styles.phaseHeader}>
                <h3 className={styles.phaseTitle}>
                  <span>🎯 گام چهارم: درک مطلب و نتیجه‌گیری</span>
                </h3>
              </div>
              <div className={styles.deductionQuestion}>{activeStage.deduction.questionFa}</div>

              <p className={styles.phaseHelp}>هر پاسخ اشتباه ۲۵ واحد از سیگنال کم می‌کند.</p>
              <div className={styles.deductionOptionsList}>
                {round.answers.map(({ text, originalIndex }, idx) => (
                  <button
                    type="button"
                    key={originalIndex}
                    className={styles.deductionOptionItem}
                    disabled={game.rejected.includes("answer:" + originalIndex)}
                    onClick={() => send({ type: "deduce", index: originalIndex })}
                  >
                    <span>{idx + 1}.</span>
                    <span>{text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* WIN OUTCOME */}
          {phase === "win" && (
            <div className={styles.outcomeModal}>
              <div className={styles.starsRow}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <span
                    key={i}
                    style={{
                      color:
                        i < wiretapStars(signalIntegrity)
                          ? "#f59e0b"
                          : "#cbd5e1",
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>
              <h2 className={styles.outcomeTitle}>
                آفرین! تمرین رو عالی انجام دادی 🎉
              </h2>
              <p className={styles.outcomeDesc}>
                {activeStage.deduction.explanationFa}
              </p>

              <div className={styles.statsGrid}>
                <div className={styles.statBox}>
                  <span className={styles.statLabel}>امتیاز کسب‌شده</span>
                  <span className={styles.statVal}>{score.toLocaleString("fa-IR")}</span>
                </div>
                <div className={styles.statBox}>
                  <span className={styles.statLabel}>سلامت سیگنال</span>
                  <span className={styles.statVal} style={{ color: "#16a34a" }}>
                    {signalIntegrity}٪
                  </span>
                </div>
                <div className={styles.statBox}>
                  <span className={styles.statLabel}>پاداش XP</span>
                  <span className={styles.statVal} style={{ color: "#2563eb" }}>
                    +{earnedXp}
                  </span>
                </div>
              </div>

              <details className={styles.aftermathCard}>
                <summary>مرور متن و ترجمهٔ پیام</summary>
                {activeStage.audioUrl && <audio controls preload="none" style={{maxWidth:"100%"}}
                  aria-label="بازشنوی همراه متن" src={activeStage.audioUrl} />}
                <p dir="ltr" lang="en">{activeStage.audioScriptEn}</p>
                <p>{activeStage.audioScriptFa}</p>
              </details>

              {activeStage.aftermathReportFa && (
                <div className={styles.aftermathCard}>
                  <div className={styles.aftermathHeader}>
                    <span>💡 نتیجه تمرین:</span>
                  </div>
                  <p className={styles.aftermathText}>{activeStage.aftermathReportFa}</p>
                  {activeStage.cliffhangerFa && (
                    <div className={styles.cliffhangerBox}>
                      <span>✨ {activeStage.cliffhangerFa}</span>
                    </div>
                  )}
                </div>
              )}

              <div className={styles.actionBtnRow}>
                {onNextLevel && level.levelNumber < 10 && (
                  <button className={styles.primaryActionBtn} onClick={onNextLevel}>
                    🎧 رفتن به تمرین بعدی ({level.levelNumber + 1}) →
                  </button>
                )}
                {onOpenLeaderboard && (
                  <button className={styles.secondaryActionBtn} onClick={onOpenLeaderboard}>
                    📊 تابلوی امتیازات
                  </button>
                )}
                <button className={styles.secondaryActionBtn} onClick={onClose}>
                  بازگشت به فهرست
                </button>
              </div>
            </div>
          )}

          {/* LOSE OUTCOME */}
          {phase === "lose" && (
            <div className={styles.outcomeModal}>
              <div style={{ fontSize: "2.8rem" }}>🎧💫</div>
              <h2 className={styles.outcomeTitle} style={{ color: "#e11d48" }}>
                اشکالی نداره دوست من! دوباره امتحان کنیم؟
              </h2>
              <p className={styles.outcomeDesc}>
                {timeRemaining === 0 ? "وقت تمام شد." : "سلامت سیگنال به صفر رسید."} دوباره به پیام گوش بده.
              </p>

              <div className={styles.actionBtnRow}>
                <button className={styles.primaryActionBtn} onClick={handleRetry}>
                  🔄 شروع مجدد تمرین
                </button>
                <button className={styles.secondaryActionBtn} onClick={onClose}>
                  بازگشت به فهرست
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Friendly Briefing Modal */}
      <WiretapDossierModal
        stage={activeStage}
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        onStart={() => setIsDossierOpen(false)}
      />
    </div>
  );
}
