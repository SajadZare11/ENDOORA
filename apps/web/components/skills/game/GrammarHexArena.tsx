"use client";

import { useGameAttempt } from "./use-game-attempt";
import { useEffectEvent } from "react";
import React, { useState, useEffect, useMemo } from "react";
import styles from "./grammar-hex.module.css";
import { initialGrammarRun, advanceGrammar, grammarResult, selectGrammarCircuit, grammarFeedback } from "../../../lib/skills/grammar-hex-game";
import type { GrammarStageData, GameLevel, HexEdgeOption, HexCircuitNode, GrammarCircuitRound } from "../../../data/skills/games/types";
import { getGrammarStageData } from "../../../data/skills/games/grammar-aef-curriculum";
import { recordGrammarHexCompletion, formatStopwatchTime } from "../../../lib/skills/game-storage";
import { soundSynth } from "../../../lib/skills/game-audio";
import { SkillStageBriefingModal, BriefingTriggerButton } from "./SkillStageBriefingModal";
import { useDktAdaptive } from "../../../lib/dkt-engine/useDktAdaptive";
import { DiagnosticMemoryRadar } from "./DiagnosticMemoryRadar";
import { useAdaptiveQuestion } from "../../../lib/ai/useAdaptiveQuestion";
import { EnDooraLinUCBBandit } from "../../../lib/ai/linucb-bandit-engine";
import type { AdaptiveQuestionPayload, RawAdaptiveQuestionPayload } from "../../../lib/ai/types";
import { NeuralCdmEngine } from "../../../lib/ai/neural-cdm-engine.ts";
import type { CdmDiagnosticResult } from "../../../lib/ai/neural-cdm-types.ts";
import { NeuralCdmDiagnosticPanel } from "./NeuralCdmDiagnosticPanel";
import { useGazeCognitive } from "../../../lib/ai/useGazeCognitive.ts";
import { getLearnerTwin, TWIN_CATALOG } from '../../../lib/ai/learner-twin-store';
import type { TwinPrediction } from '../../../lib/ai/learner-twin-types';

interface Props {
  level: GameLevel;
  onClose: () => void;
  onNextLevel: () => void;
  onReviewStage: (stage: number) => void;
  onOpenLeaderboard?: () => void;
  adaptivePayload?: AdaptiveQuestionPayload | RawAdaptiveQuestionPayload | string;
  useAdaptiveEngine?: boolean;
}

interface HexEdgeGeom {
  index: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  midX: number;
  midY: number;
}

interface CompletedMiniStep {
  stepIndex: number;
  word: string;
  edgeIndex: number;
  cx: number;
  cy: number;
  pointsStr: string;
}

// Preferred slot order for readability: Top, Upper-Right, Lower-Right, Bottom, Lower-Left, Upper-Left
const EDGE_SLOT_ORDER = [4, 5, 0, 1, 2, 3];

// Fisher-Yates array shuffle helper
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const MINI_HEX_RADIUS = 44;

// Mini-Hex single vertical rail along left margin (clean vertical trail with zero overlap)
function getMiniHexCoord(index: number): { cx: number; cy: number } {
  const cx = 68;
  const cy = 60 + index * 94;
  return { cx, cy };
}

// Helper to format text neatly inside mini-hexagons without overflowing
function renderMiniHexText(word: string, cx: number, _cy: number) {
  const trimmed = word.length > 17 ? word.slice(0, 14).trimEnd() + "…" : word.trim();
  const spaceIdx = trimmed.indexOf(" ");
  if (spaceIdx !== -1 && trimmed.length > 7) {
    const half = Math.floor(trimmed.length / 2);
    const spaces: number[] = [];
    for (let i = 0; i < trimmed.length; i++) {
      if (trimmed[i] === " ") spaces.push(i);
    }
    const bestSpace = spaces.reduce((prev, curr) => Math.abs(curr - half) < Math.abs(prev - half) ? curr : prev, spaceIdx);
    const line1 = trimmed.slice(0, bestSpace);
    const line2 = trimmed.slice(bestSpace + 1);
    return (
      <>
        <tspan x={cx} dy="-0.55em">{line1}</tspan>
        <tspan x={cx} dy="1.15em">{line2}</tspan>
      </>
    );
  }
  return trimmed;
}

function getMiniHexPoints(cx: number, cy: number, r = MINI_HEX_RADIUS): string {
  const pts: string[] = [];
  for (let k = 0; k < 6; k++) {
    const angle = (k * 60 * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function getMiniHexEdge(cx: number, cy: number, edgeIndex: number, r = MINI_HEX_RADIUS) {
  const a1 = (edgeIndex * 60 * Math.PI) / 180;
  const a2 = (((edgeIndex + 1) % 6) * 60 * Math.PI) / 180;
  return {
    x1: Number((cx + r * Math.cos(a1)).toFixed(1)),
    y1: Number((cy + r * Math.sin(a1)).toFixed(1)),
    x2: Number((cx + r * Math.cos(a2)).toFixed(1)),
    y2: Number((cy + r * Math.sin(a2)).toFixed(1)),
  };
}

export function GrammarHexArena(props: Props) {
  const { cefr, levelNumber } = props.level;
  const stage = useMemo(() => getGrammarStageData(cefr, levelNumber), [cefr, levelNumber]);
  if (!stage?.circuits.length) return <button onClick={props.onClose}>مرحله پیدا نشد. بازگشت به نقشه</button>;
  return <GrammarStage key={cefr + levelNumber} {...props} stageData={stage} />;
}

type StageProps = Props & { stageData: GrammarStageData };

function GrammarStage(props: StageProps) {
  const [retry, setRetry] = useState({ previous: "", count: 0, same: false });
  return <GrammarAttempt {...props} key={retry.count} previous={retry.previous} same={retry.same}
    onRetry={(previous, same) => setRetry({ previous, same, count: retry.count + 1 })} />;
}

function GrammarAttempt({ level, stageData, onReviewStage, onClose, onNextLevel, onOpenLeaderboard, adaptivePayload, previous, same, onRetry }:
  StageProps & { previous: string; same: boolean; onRetry: (id: string, same: boolean) => void }) {
  const attempt = useGameAttempt(level);
  const stageTimeLimit = level.cefr.startsWith("A") ? 50 : level.cefr.startsWith("C") ? 85 : 60;
  const { recordInteraction, pickCircuit } = useDktAdaptive();
  const adaptiveHook = useAdaptiveQuestion({
    question: adaptivePayload,
    conceptId: `${level.cefr.toLowerCase()}-${String(level.levelNumber).padStart(2, "0")}`,
  });
  const { assembledQuestion, renderHexOptions } = adaptiveHook;
  const [activeCircuit] = useState<GrammarCircuitRound>(() => {
    const repeat = same && stageData.circuits.find(c => c.id === previous);
    const circuit = repeat || selectGrammarCircuit(stageData.circuits, previous,
      pool => pickCircuit(pool, level.cefr, level.levelNumber, 0).selectedCircuit);
    if (adaptivePayload && assembledQuestion) {
      const options = renderHexOptions({ nextNodeId: "n_goal" });
      if (options.length <= 6 && options.some(o => o.isCorrect)) {
        return {
          ...circuit, id: assembledQuestion.questionId, startingPrompt: assembledQuestion.prompt,
          translationFa: assembledQuestion.promptFa || "", branchTranslationFa: undefined,
          nodes: [
            { id: "n0", stepIndex: 0, options },
            { id: "n_goal", stepIndex: 1, isGoal: true, options: [] },
          ],
        };
      }
    }
    return circuit;
  });
  const adaptive = !!adaptivePayload && assembledQuestion?.questionId === activeCircuit.id;
  const [currentNodeId, setCurrentNodeId] = useState("n0");
  const [run, setRun] = useState(initialGrammarRun);
  const runRef = React.useRef(initialGrammarRun);
  const busy = React.useRef(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [showPattern, setShowPattern] = useState(false);
  const { streak: cleanStreak, bestStreak: maxCleanStreak, score, multiplier: comboMultiplier } = run;
  const { passed: stagePassed, stars, accuracy } = grammarResult(run);
  const honoraryTitle = stars === 3 ? "مدار بی‌خطا ⚡" : stars === 2 ? "مهندس مدار" : "سازندهٔ جمله";
  const [completedSteps, setCompletedSteps] = useState<CompletedMiniStep[]>(() => {
    const { cx, cy } = getMiniHexCoord(0);
    return [{ stepIndex: 0, word: activeCircuit.startingPrompt, edgeIndex: -1, cx, cy, pointsStr: getMiniHexPoints(cx, cy) }];
  });
  const accumulatedWords = completedSteps.map(step => step.word);
  const translation = run.branched && activeCircuit.branchTranslationFa
    ? activeCircuit.branchTranslationFa : activeCircuit.translationFa;
  // Edge Cognitive Load & Saccade Tracking (MobileNetV3 + BiLSTM)
  useGazeCognitive({
    autoStart: true,
    useMouseFallback: true,
  });
  const [showRadarModal, setShowRadarModal] = useState(false);
  const [showCdmReviewModal, setShowCdmReviewModal] = useState(false);
  const nodeEntryTimeRef = React.useRef<number>(0);
  const twinPredictionRef=React.useRef<TwinPrediction|undefined>(undefined);

  // Transition & Laser States
  const [isWarping, setIsWarping] = useState(false);
  const [energizedEdge, setEnergizedEdge] = useState<{
    geom: HexEdgeGeom;
    option: HexEdgeOption;
    isCorrect: boolean;
  } | null>(null);
  const [isAtGoalTerminal, setIsAtGoalTerminal] = useState(false);

  // Electrical Short Circuit Freeze
  const [isFrozen, setIsFrozen] = useState(false);
  const [freezeSeconds, setFreezeSeconds] = useState(0);

  // Countdown Timer & Energy Bar
  const [timeLeft, setTimeLeft] = useState(stageTimeLimit);
  const [isTimerRunning, setIsTimerRunning] = useState(!!previous);
  const [isBriefingOpen, setIsBriefingOpen] = useState(!previous);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Results & Stage Completion (Vocabulary-style Modal)
  const [isGameOver, setIsGameOver] = useState(false);
  const [lastCdmDiagnosis, setLastCdmDiagnosis] = useState<CdmDiagnosticResult | null>(null);

  const activeNode: HexCircuitNode | undefined = activeCircuit?.nodes.find((n) => n.id === currentNodeId);
  useEffect(()=>{
    const id=TWIN_CATALOG.find(c=>c.id===`${level.cefr.toLowerCase()}-${String(level.levelNumber).padStart(2,'0')}`)?.skillId;
    const options=activeNode?.options??[];
    const floor=options.length?options.filter(o=>o.isCorrect).length/options.length:0.25;
    twinPredictionRef.current=id===undefined?undefined:getLearnerTwin()?.predictOutcomeBeforeInteraction([id],floor);
  },[activeNode,level.cefr,level.levelNumber]);

  const nodeOptions = activeNode?.options;
  const randomizedOptions = useMemo(() => {
    if (!nodeOptions) return [];
    return adaptive ? nodeOptions : shuffleArray(nodeOptions);
  }, [nodeOptions, adaptive]);

  useEffect(() => {
    if (!isBriefingOpen && !showRadarModal && !showCdmReviewModal) nodeEntryTimeRef.current = performance.now();
  }, [currentNodeId, isBriefingOpen, showRadarModal, showCdmReviewModal]);

  // --------------------------------------------------------------------------
  // Main Active Hexagon Geometry:
  // Perfectly positioned to give breathing room to the left Mini-Hex Trail
  // --------------------------------------------------------------------------
  const hexConfig = useMemo(() => {
    const viewWidth = 1080;
    const viewHeight = 620;
    const cx = 690;
    const cy = 295;
    const R = 195;
    const innerR = 180;

    // 6 Vertices at 0°, 60°, 120°, 180°, 240°, 300°
    const vertices: { x: number; y: number }[] = [];
    const innerVertices: { x: number; y: number }[] = [];
    for (let k = 0; k < 6; k++) {
      const angle = (k * 60 * Math.PI) / 180;
      vertices.push({
        x: Number((cx + R * Math.cos(angle)).toFixed(1)),
        y: Number((cy + R * Math.sin(angle)).toFixed(1)),
      });
      innerVertices.push({
        x: Number((cx + innerR * Math.cos(angle)).toFixed(1)),
        y: Number((cy + innerR * Math.sin(angle)).toFixed(1)),
      });
    }

    const pointsStr = vertices.map((v) => `${v.x},${v.y}`).join(" ");
    const innerPointsStr = innerVertices.map((v) => `${v.x},${v.y}`).join(" ");

    // 6 Physical Edges
    const edges: HexEdgeGeom[] = vertices.map((v, k) => {
      const nextV = vertices[(k + 1) % 6];
      const midX = Number(((v.x + nextV.x) / 2).toFixed(1));
      const midY = Number(((v.y + nextV.y) / 2).toFixed(1));

      return {
        index: k,
        x1: v.x,
        y1: v.y,
        x2: nextV.x,
        y2: nextV.y,
        midX,
        midY,
      };
    });

    return {
      viewWidth,
      viewHeight,
      cx,
      cy,
      R,
      vertices,
      pointsStr,
      innerPointsStr,
      edges,
    };
  }, []);

  const paused = !isTimerRunning || isBriefingOpen || showRadarModal || showCdmReviewModal
    || isGameOver || isAtGoalTerminal || !!energizedEdge?.isCorrect;

  // Commit only the visual transition here. The accepted answer and its reward
  // are already final even if the user closes the arena before the animation.
  useEffect(() => {
    if (!energizedEdge) return;
    if (!energizedEdge.isCorrect) {
      const shock = setTimeout(() => setEnergizedEdge(null), 500);
      return () => clearTimeout(shock);
    }
    const warp = setTimeout(() => setIsWarping(true), 420);
    const complete = setTimeout(() => {
      setCompletedSteps(prev => {
        const index = prev.length;
        const { cx, cy } = getMiniHexCoord(index);
        return [...prev, { stepIndex: index, word: energizedEdge.option.text, edgeIndex: energizedEdge.geom.index,
          cx, cy, pointsStr: getMiniHexPoints(cx, cy) }];
      });
      setIsAtGoalTerminal(run.status === "won");
      setCurrentNodeId(run.nodeId);
      setEnergizedEdge(null);
      setIsWarping(false);
      busy.current = false;
    }, 740);
    return () => { clearTimeout(warp); clearTimeout(complete); };
  }, [energizedEdge, run]);

  const diagnose = (latencyMs: number) => {
    try {
      const conceptId = `${level.cefr.toLowerCase()}-${String(level.levelNumber).padStart(2, "0")}`;
      setLastCdmDiagnosis(NeuralCdmEngine.getInstance().diagnoseFailure({
        itemId: "hex_primary_" + conceptId.replace(/-/g, "_"), conceptId, latencyMs,
      }));
    } catch { /* Optional diagnostic engine. */ }
  };

  const onCountdownTick = useEffectEvent(() => {
    if (paused || runRef.current.status !== "playing") return;
    setElapsedSeconds(prev => Number((prev + 0.1).toFixed(1)));
    setTimeLeft(Math.max(0, Number((timeLeft - 0.1).toFixed(1))));
    if (timeLeft <= 0.1) {
      runRef.current = advanceGrammar(activeCircuit, runRef.current, { type: "timeout" });
      setRun(runRef.current);
      setIsFrozen(false);
      setIsGameOver(true);
      setIsTimerRunning(false);
      soundSynth.playWrong();
      diagnose(stageTimeLimit * 1000);
    } else if (isFrozen) {
      setFreezeSeconds(Math.max(0, Number((freezeSeconds - 0.1).toFixed(1))));
      if (freezeSeconds <= 0.1) {
        busy.current = false;
        setIsFrozen(false);
      }
    }
  });
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(onCountdownTick, 100);
    return () => clearInterval(timer);
  }, [paused]);

  const handleEdgeClick = (edgeGeom: HexEdgeGeom, option: HexEdgeOption, answeredAt: number) => {
    if (paused || busy.current || isFrozen || energizedEdge || isWarping || timeLeft <= 0) return;
    const next = advanceGrammar(activeCircuit, runRef.current, { type: "choose", nodeId: currentNodeId, optionId: option.id });
    if (next === runRef.current) return;
    attempt.add(stageData.circuits.indexOf(activeCircuit), nodeOptions!.indexOf(option));
    if (!option.isCorrect) {
      attempt.miss(activeCircuit.id + "-" + currentNodeId, completedSteps.map(s => s.word).join(" ") + " ___",
        nodeOptions!.filter(o => o.isCorrect).map(o => o.text).join(" / "),
        grammarFeedback(option, activeCircuit.translationFa));
    }
    busy.current = true;
    runRef.current = next;
    setRun(next);
    setEnergizedEdge({ geom: edgeGeom, option, isCorrect: option.isCorrect });
    const latencyMs = Math.max(120, Math.round(answeredAt - nodeEntryTimeRef.current));
    if (!option.isCorrect) {
      setFeedback(grammarFeedback(option, "این عبارت با جملهٔ هدف هماهنگ نیست. به الگوی واژه‌ها دقت کن."));
      setShowPattern(true);
      setIsFrozen(true);
      setFreezeSeconds(2);
      soundSynth.playWrong();
      diagnose(latencyMs);
    } else {
      setFeedback("");
      setShowPattern(false);
      if (next.status === "won") {
        setIsTimerRunning(false);
        const outcome = recordGrammarHexCompletion(level.cefr, level.levelNumber, {
          ...grammarResult(next), attempt: attempt.result(), speedrunSeconds: Math.max(0.1, elapsedSeconds),
        }, level.xpReward || 150);
        setEarnedXp(outcome.xpEarned);
        soundSynth.playFanfare();
      } else soundSynth.playCorrect();
    }

    try {
      const conceptId = `${level.cefr.toLowerCase()}-${String(level.levelNumber).padStart(2, "0")}`;

      if (adaptive) {
        const optIdx = randomizedOptions.findIndex((o) => o.id === option.id);
        if (optIdx !== -1) {
          adaptiveHook.selectOption(optIdx, latencyMs);
        }
      } else {
        recordInteraction({
          conceptId,
          isCorrect: option.isCorrect,
          isTrap: !!option.isTrap,
          latencyMs,
          twinContext: {
            prediction: twinPredictionRef.current,
            itemId: activeCircuit.id,
            guessingFloor: randomizedOptions.filter(o => o.isCorrect).length / randomizedOptions.length,
          },
        });

        // Defensively record telemetry to LinUCBBandit for static circuit traps
        try {
          const bandit = EnDooraLinUCBBandit.getInstance();
          if (option.isTrap) {
            bandit.recordInteractionFeedback({
              category: "l1_persian",
              features: [0.35, 0.35, 0.35, 0.79],
              trapTriggered: true,
              latencyMs,
            });
          }
        } catch {
          // Safe fallback
        }
      }

    } catch { /* Telemetry must not interrupt an answer. */ }
  };

  const handleGoToNextLevel = () => {
    if (runRef.current.status === "won" && level.levelNumber < 10) onNextLevel();
  };
  const handleStageVictory = () => setIsGameOver(true);
  const handleRestart = () => onRetry(activeCircuit.id, false);

  const energyPercent = Math.max(0, Math.min(100, (timeLeft / stageTimeLimit) * 100));
  const isDangerTime = timeLeft <= 15;

  return (
    <div className={styles.overlay}>
      <SkillStageBriefingModal
        skill="grammar"
        cefr={level.cefr}
        levelNumber={level.levelNumber}
        isOpen={isBriefingOpen}
        onStart={() => {
          setIsBriefingOpen(false);
          setIsTimerRunning(true);
        }}
        titleFa={stageData?.titleFa || level.titleFa}
        titleEn={stageData?.titleEn || level.titleEn}
      />

      {showRadarModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(10px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => {
            setShowRadarModal(false);
            if (!isGameOver && !isAtGoalTerminal && !isBriefingOpen) {
              setIsTimerRunning(true);
            }
          }}
        >
          <div
            style={{ maxWidth: "860px", width: "100%", maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
              <button
                type="button"
                onClick={() => {
                  setShowRadarModal(false);
                  if (!isGameOver && !isAtGoalTerminal && !isBriefingOpen) {
                    setIsTimerRunning(true);
                  }
                }}
                style={{
                  background: "#1e293b",
                  border: "1px solid #475569",
                  color: "#f1f5f9",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontSize: "0.85rem",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                ✕ بستن رادار
              </button>
            </div>
            <DiagnosticMemoryRadar
              cefr={level.cefr}
              onStartAdaptiveGame={stage => {
                if (stage === level.levelNumber) onRetry(activeCircuit.id, false);
                else onReviewStage(stage);
              }}
            />
          </div>
        </div>
      )}

      {showCdmReviewModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(10px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => {
            setShowCdmReviewModal(false);
            if (!isGameOver && !isAtGoalTerminal && !isBriefingOpen) {
              setIsTimerRunning(true);
            }
          }}
        >
          <div
            style={{ maxWidth: "860px", width: "100%", maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
              <button
                type="button"
                onClick={() => {
                  setShowCdmReviewModal(false);
                  if (!isGameOver && !isAtGoalTerminal && !isBriefingOpen) {
                    setIsTimerRunning(true);
                  }
                }}
                style={{
                  background: "#1e293b",
                  border: "1px solid #475569",
                  color: "#f1f5f9",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontSize: "0.85rem",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                ✕ بستن پنل تشخیصی
              </button>
            </div>
            <NeuralCdmDiagnosticPanel
              activeDiagnosis={lastCdmDiagnosis}
              onClose={() => {
                setShowCdmReviewModal(false);
                if (!isGameOver && !isAtGoalTerminal && !isBriefingOpen) {
                  setIsTimerRunning(true);
                }
              }}
            />
          </div>
        </div>
      )}

      <div className={styles.arenaCard} inert={isBriefingOpen || showCdmReviewModal || showRadarModal}>
        {/* HUD Top Bar */}
        <div className={styles.hudBar}>
          <div className={styles.stageMeta}>
            <span className={styles.cefrPill}>{level.cefr}</span>
            <div>
              <h2 className={styles.stageTitle}>
                {stageData?.titleFa || level.titleFa} (مرحله {level.levelNumber})
              </h2>
              <span className={styles.aefBadge}>
                {stageData?.aefUnit || "American English File 3rd Edition"}
              </span>
            </div>
          </div>

          <div className={styles.hudMetrics}>
            <BriefingTriggerButton
              onClick={() => {
                setIsTimerRunning(false);
                setIsBriefingOpen(true);
              }}
            />

            <div
              className={`${styles.metricBadge} ${styles.stopwatch}`}
              style={{ color: isDangerTime ? "#ef4444" : undefined }}
            >
              ⏳ {Math.ceil(timeLeft)}s
            </div>
            <div className={`${styles.metricBadge} ${styles.streakFire}`}>
              🔥 {cleanStreak} پاسخ پیاپی {comboMultiplier > 1 && `(${comboMultiplier}x)`}
            </div>
            <div className={`${styles.metricBadge} ${styles.scoreGlow}`}>
              ⚡ {score.toLocaleString("fa-IR")} pts
            </div>
            <button
              type="button"
              className={styles.metricBadge}
              style={{
                background: "rgba(14, 165, 233, 0.15)",
                border: "1px solid rgba(56, 189, 248, 0.4)",
                color: "#38bdf8",
                cursor: "pointer",
              }}
              onClick={() => {
                setIsTimerRunning(false);
                setShowRadarModal(true);
              }}
              title="مشاهده وضعیت زوال حافظه و تسلط شناختی DKT"
            >
              🧠 رادار DKT
            </button>
            <button
              type="button"
              className={styles.metricBadge}
              style={{
                background: "rgba(168, 85, 247, 0.15)",
                border: "1px solid rgba(168, 85, 247, 0.4)",
                color: "#c084fc",
                cursor: "pointer",
              }}
              onClick={() => {
                setIsTimerRunning(false);
                setShowCdmReviewModal(true);
              }}
              title="مرکز تحلیل علّی و ریشه‌یابی خطاهای گرامر (NeuralCDM)"
            >
              🎯 تحلیل علّی CDM
            </button>
            <button className={styles.closeBtn} onClick={onClose} title="بستن بازی" type="button">
              ✕
            </button>
          </div>
        </div>

        {/* Energy & Countdown Bar */}
        <div className={styles.energyTrack}>
          <div
            className={`${styles.energyFill} ${isDangerTime ? styles.energyFillDanger : ""}`}
            style={{ width: `${energyPercent}%` }}
          />
        </div>

        {feedback && !isGameOver && (
          <div className={styles.feedback} role="status">{feedback}</div>
        )}
        {/* Prompt Banner */}
        <div className={styles.circuitPromptBanner}>
          <div className={styles.accumulatedSentence} dir="ltr" lang="en">
            {accumulatedWords.map((word, idx) => (
              <span key={idx} className={styles.sentenceFragment}>
                {word}
              </span>
            ))}
            {!isAtGoalTerminal && <span className={styles.activeTargetSlot}>…</span>}
          </div>
          {translation && (
            <div className={styles.sentenceTranslation}>
              {activeCircuit.branchTranslationFa && !run.branched && !stagePassed
                ? <>مسیر اصلی «{translation}» · مسیر امتیازی «{activeCircuit.branchTranslationFa}»</>
                : <>{activeCircuit.branchTranslationFa ? "معنی" : "سرنخ فارسی"} «{translation}»</>}
            </div>
          )}
          {!isGameOver && !stagePassed && !adaptive && (
            <div className={styles.hintRow}>
              <button type="button" onClick={() => setShowPattern(value => !value)} aria-expanded={showPattern}>
                {showPattern ? "بستن راهنما" : "الگوی عبارت بعدی"}
              </button>
              {showPattern && (
                <span dir="ltr" lang="en">{nodeOptions?.filter(o => o.isCorrect)
                  .map(o => o.text.replace(/[a-z]+/gi, word => word[0] + "·".repeat(word.length - 1))).join(" / ")}</span>
              )}
            </div>
          )}
        </div>

        {/* ================================================================
            Main Progressive Arena Canvas (Mini-Trail on Left, Active Hex on Right)
            ================================================================ */}
        <div className={styles.circuitCanvas}>
          <div className={styles.singleHexWrapper}>
            <svg
              className={styles.singleHexSvg}
              viewBox={`0 0 ${hexConfig.viewWidth} ${hexConfig.viewHeight}`}
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                {/* Neon Glow Filters */}
                <filter id="neonGlowGreen" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#10b981" floodOpacity="0.9" />
                  <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor="#34d399" floodOpacity="0.6" />
                </filter>
                <filter id="neonGlowRed" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#ef4444" floodOpacity="0.9" />
                  <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor="#f87171" floodOpacity="0.6" />
                </filter>

                {/* Cyber Radar Gradient */}
                <radialGradient id="radarCoreGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.25" />
                  <stop offset="65%" stopColor="#4f46e5" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* ============================================================
                  LEFT SIDE: Mini-Hex Trail with Flowing Electric Currents
                  ============================================================ */}
              {/* Electric Wires connecting completed mini-hex steps */}
              {completedSteps.map((step, idx) => {
                if (idx === 0) return null;
                const prev = completedSteps[idx - 1];
                return (
                  <line
                    key={`mini-wire-${idx}`}
                    x1={prev.cx}
                    y1={prev.cy}
                    x2={step.cx}
                    y2={step.cy}
                    className={styles.electricCurrentWire}
                  />
                );
              })}

              {/* Electric Feeder Line connecting latest Mini-Hex to Main Active Hex */}
              {completedSteps.length > 0 && !isAtGoalTerminal && (
                <line
                  x1={completedSteps[completedSteps.length - 1].cx + MINI_HEX_RADIUS}
                  y1={completedSteps[completedSteps.length - 1].cy}
                  x2={hexConfig.cx - hexConfig.R}
                  y2={hexConfig.cy}
                  className={styles.electricFeederLine}
                />
              )}

              {/* Render Completed Mini-Hexagons in Left Trail */}
              {completedSteps.map((step, idx) => {
                const activeMiniEdge =
                  step.edgeIndex >= 0 ? getMiniHexEdge(step.cx, step.cy, step.edgeIndex, MINI_HEX_RADIUS) : null;

                return (
                  <g key={`mini-hex-${idx}`} className={styles.miniHexGroup}>
                    {/* Glowing Green Hexagon Base */}
                    <polygon points={step.pointsStr} className={styles.miniHexPolygon} />

                    {/* Active Green Answer Edge Wire on the Mini-Hex */}
                    {activeMiniEdge && (
                      <line
                        x1={activeMiniEdge.x1}
                        y1={activeMiniEdge.y1}
                        x2={activeMiniEdge.x2}
                        y2={activeMiniEdge.y2}
                        className={styles.miniHexActiveEdge}
                      />
                    )}

                    {/* Glowing Green Answer Word in Mini-Hex */}
                    <text x={step.cx} y={step.cy} className={styles.miniHexLabel}>
                      {renderMiniHexText(step.word, step.cx, step.cy)}
                    </text>
                  </g>
                );
              })}

              {/* ============================================================
                  RIGHT SIDE: Main Active Hexagon with Radar & Animated Laser
                  ============================================================ */}
              <g className={isWarping ? styles.warpingOut : styles.warpingIn}>
                {/* Central Radar Rings */}
                <circle cx={hexConfig.cx} cy={hexConfig.cy} r={55} className={styles.radarRingSmall} />
                <circle cx={hexConfig.cx} cy={hexConfig.cy} r={100} className={styles.radarRingMed} />
                <circle cx={hexConfig.cx} cy={hexConfig.cy} r={145} className={styles.radarRingLarge} />
                <circle cx={hexConfig.cx} cy={hexConfig.cy} r={165} fill="url(#radarCoreGradient)" />

                {/* Radar Rotating Sweep Line */}
                <g
                  className={styles.radarScannerGroup}
                  style={{ transformOrigin: `${hexConfig.cx}px ${hexConfig.cy}px` }}
                >
                  <line
                    x1={hexConfig.cx}
                    y1={hexConfig.cy}
                    x2={hexConfig.cx + 145}
                    y2={hexConfig.cy}
                    className={styles.radarSweepLine}
                  />
                </g>

                {/* Main Hexagon Contour */}
                <polygon
                  points={hexConfig.pointsStr}
                  className={isAtGoalTerminal ? styles.mainHexGoalPolygon : styles.mainHexPolygon}
                />

                {/* Inner Hexagon Cyber Trim */}
                <polygon points={hexConfig.innerPointsStr} className={styles.innerHexTrim} />

                {/* 6 Physical Edge Base Wires */}
                {hexConfig.edges.map((edge) => (
                  <line
                    key={`base-wire-${edge.index}`}
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    className={styles.edgeBaseWire}
                  />
                ))}

                {/* Running Animated Laser Current along Selected Edge */}
                {energizedEdge && (
                  <g key={`laser-run-${energizedEdge.geom.index}`}>
                    <line
                      x1={energizedEdge.geom.x1}
                      y1={energizedEdge.geom.y1}
                      x2={energizedEdge.geom.x2}
                      y2={energizedEdge.geom.y2}
                      className={energizedEdge.isCorrect ? styles.edgeLaserRunning : styles.edgeShockRunning}
                      filter={energizedEdge.isCorrect ? "url(#neonGlowGreen)" : "url(#neonGlowRed)"}
                    />
                    {/* Energy Spark Head */}
                    <circle
                      cx={energizedEdge.geom.x2}
                      cy={energizedEdge.geom.y2}
                      r={8}
                      className={energizedEdge.isCorrect ? styles.vertexSparkCorrect : styles.vertexSparkWrong}
                    />
                  </g>
                )}

                {/* 6 Corner Vertex Dots */}
                {hexConfig.vertices.map((v, vIdx) => (
                  <circle
                    key={`vertex-${vIdx}`}
                    cx={v.x}
                    cy={v.y}
                    r={5.5}
                    className={isAtGoalTerminal ? styles.vertexDotGoal : styles.vertexDot}
                  />
                ))}

                {/* Central Core Indicator Badge */}
                {!isAtGoalTerminal && (
                  <g>
                    <text x={hexConfig.cx} y={hexConfig.cy} className={styles.coreCurrentPrompt}>
                      {renderMiniHexText(accumulatedWords[accumulatedWords.length - 1], hexConfig.cx, hexConfig.cy)}
                    </text>
                  </g>
                )}
              </g>
            </svg>

            {/* ================================================================
                6 Edge Capsule Buttons Situated Directly ON the Hexagon Edges
                ================================================================ */}
            {!isGameOver && !isAtGoalTerminal && (
              <div className={`${styles.edgePillsOverlay} ${isWarping ? styles.warpingOut : styles.warpingIn}`}>
                {hexConfig.edges.map((edgeGeom) => {
                  const optionIdx = EDGE_SLOT_ORDER.indexOf(edgeGeom.index);
                  const option = optionIdx !== -1 ? randomizedOptions[optionIdx] : undefined;
                  if (!option) return null;

                  const isEnergizedThisEdge = energizedEdge?.geom.index === edgeGeom.index;
                  const isThisCorrect = isEnergizedThisEdge && energizedEdge?.isCorrect;
                  const isThisWrong = isEnergizedThisEdge && !energizedEdge?.isCorrect;

                  let pillClass = styles.edgePillButton;
                  if (isThisCorrect) pillClass += ` ${styles.correct}`;
                  if (isThisWrong) pillClass += ` ${styles.wrong}`;

                  return (
                    <button
                      key={option.id}
                      className={pillClass}
                      style={{
                        left: `${(edgeGeom.midX / hexConfig.viewWidth) * 100}%`,
                        top: `${(edgeGeom.midY / hexConfig.viewHeight) * 100}%`,
                      }}
                      disabled={paused || isFrozen || !!energizedEdge || isWarping}
                      onClick={(event) => handleEdgeClick(edgeGeom, option, event.timeStamp)}
                      type="button"
                    >
                      <span lang="en">{option.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* ================================================================
                Glorious Goal Hexagon Terminal Card (When Sentence is Complete)
                ================================================================ */}
            {isAtGoalTerminal && !isGameOver && (
              <div className={styles.goalTerminalCard} role="status">

                <h3 className={styles.goalTerminalTitle}>جمله کامل شد!</h3>
                <div dir="ltr" lang="en" className={styles.goalCompletedSentence}>
                  {adaptive
                    ? activeCircuit.startingPrompt.replace(/_{2,}|\[\s*\]/, () => accumulatedWords[1] ?? "") +
                      (/_{2,}|\[\s*\]/.test(activeCircuit.startingPrompt) ? "" : " " + accumulatedWords[1])
                    : accumulatedWords.join(" ")}
                </div>
                {translation && (
                  <div className={styles.goalTranslation}>
                    «{translation}»
                  </div>
                )}
                <div className={styles.goalBadgeRewards}>
                  <span className={styles.goalRewardPill}>⚡ {score} امتیاز • {accuracy}٪ دقت • {earnedXp} XP</span>
                  {comboMultiplier > 1 && (
                    <span className={styles.goalRewardPillBonus}>🔥 {comboMultiplier}x ضریب کامبو</span>
                  )}
                  <span className={styles.goalRewardPill}>{"⭐".repeat(stars)} • {cleanStreak} پاسخ درست پیاپی</span>
                </div>
                {/* Primary Action Buttons: Go to Next Level above View Scorecard */}
                {level.levelNumber < 10 ? (
                  <>
                    <button
                      className={styles.goalNextLevelBtn}
                      onClick={handleGoToNextLevel}
                      type="button"
                    >
                      🚀 رفتن به مرحله بعد (مرحله {level.levelNumber + 1})
                    </button>
                    <button
                      className={styles.goalContinueBtn}
                      onClick={handleStageVictory}
                      type="button"
                    >
                      🏆 مشاهده کارنامه
                    </button>
                    <button
                      className={styles.goalContinueBtn}
                      style={{
                        background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                        marginTop: "0.5rem",
                      }}
                      onClick={() => {
                        setShowCdmReviewModal(true);
                      }}
                      type="button"
                    >
                      🎯 تحلیل شناختی مدار (NeuralCDM)
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className={styles.goalNextLevelBtn}
                      onClick={handleStageVictory}
                      type="button"
                    >
                      🏆 مشاهده کارنامه و پایان سطح
                    </button>
                    <button
                      className={styles.goalContinueBtn}
                      style={{
                        background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                        marginTop: "0.5rem",
                      }}
                      onClick={() => {
                        setShowCdmReviewModal(true);
                      }}
                      type="button"
                    >
                      🎯 تحلیل شناختی مدار (NeuralCDM)
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Frozen Short-Circuit Notice */}
          {isFrozen && (
            <div className={styles.freezeBanner}>
              <div role="status">❄️ {freezeSeconds.toFixed(1)} ثانیه تا تلاش بعدی</div>
            </div>
          )}
        </div>

        {/* ================================================================
            Vocabulary-Style Victory & Game Over Modal
            ================================================================ */}
        {isGameOver && (
          <div className={styles.victoryOverlay}>
            <div className={styles.victoryCard}>
              {/* Stars */}
              <div className={styles.victoryStars}>
                {stagePassed ? ("⭐".repeat(stars)) : "💔"}
              </div>

              {/* Title & Desc */}
              <h2 className={styles.victoryTitle}>
                {stagePassed
                  ? "آفرین رفیق! مدار گرامری این مرحله با موفقیت کامل شد 🎉"
                  : "زمان مدار تمام شد! نیاز به سرعت و تمرکز بیشتر داری 💪"}
              </h2>

              <p className={styles.victoryDesc}>
                {stagePassed
                  ? `مدار مرحلهٔ ${level.levelNumber} از سطح ${level.cefr} را کامل کردی.`
                  : "برای عبور از این مرحله دوباره تلاش کن و مسیر درست رو با دقت سیم‌کشی کن!"}
              </p>

              {!stagePassed && (
                <div style={{ width: "100%", margin: "14px 0" }}>
                  <NeuralCdmDiagnosticPanel
                    activeDiagnosis={lastCdmDiagnosis}
                    compact={true}
                    stagePassed={false}
                  />
                </div>
              )}

              {stagePassed && (
                <div style={{ width: "100%", margin: "12px 0" }}>
                  <NeuralCdmDiagnosticPanel
                    activeDiagnosis={lastCdmDiagnosis}
                    compact={true}
                    stagePassed={true}
                  />
                </div>
              )}

              {stagePassed && (
                <div className={styles.victoryHonorBadge}>
                  {honoraryTitle}
                </div>
              )}

              {/* Stats Row */}
              <div className={styles.victoryStatsRow}>
                <div className={styles.victoryStatItem}>
                  <span className={styles.victoryStatVal}>{score.toLocaleString("fa-IR")}</span>
                  <span className={styles.victoryStatLbl}>امتیاز نهایی</span>
                </div>
                <div className={styles.victoryStatItem}>
                  <span className={styles.victoryStatVal}>{accuracy}٪</span>
                  <span className={styles.victoryStatLbl}>{run.correct} درست، {run.mistakes} اشتباه</span>
                </div>
                <div className={styles.victoryStatItem}>
                  <span className={styles.victoryStatVal}>🔥 {maxCleanStreak}x</span>
                  <span className={styles.victoryStatLbl}>بیشترین پاسخ درست پیاپی</span>
                </div>
                <div className={styles.victoryStatItem}>
                  <span className={styles.victoryStatVal}>⏱️ {formatStopwatchTime(Math.max(0.1, elapsedSeconds))}</span>
                  <span className={styles.victoryStatLbl}>زمان ثبت‌شده</span>
                </div>
                <div className={styles.victoryStatItem}>
                  <span className={styles.victoryStatVal}>+{earnedXp}</span>
                  <span className={styles.victoryStatLbl}>XP کسب‌شده</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className={styles.victoryActions}>
                {stagePassed && level.levelNumber < 10 && (
                  <button className={styles.primaryBtn} onClick={handleGoToNextLevel} type="button">
                    🚀 رفتن به مرحله بعد
                  </button>
                )}
                {!stagePassed && !adaptive && (
                  <button type="button" className={styles.secondaryBtn} onClick={() => onRetry(activeCircuit.id, true)}>
                    تمرین دوبارهٔ همین جمله
                  </button>
                )}
                <button className={styles.primaryBtn} onClick={handleRestart} type="button">
                  🔄 {adaptive ? "تلاش دوباره" : "تمرین با جملهٔ جدید"}
                </button>
                {onOpenLeaderboard && (
                  <button className={styles.tabBtn} onClick={onOpenLeaderboard} type="button">
                    🏆 مشاهده لیدربرد
                  </button>
                )}
                <button
                  className={styles.tabBtn}
                  onClick={() => setShowCdmReviewModal(true)}
                  type="button"
                >
                  🎯 تحلیل علّی و ریشه‌یابی خطاها
                </button>
                <button className={styles.secondaryBtn} onClick={onClose} type="button">
                  بازگشت به نقشه
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
