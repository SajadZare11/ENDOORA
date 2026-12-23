import type { WiretapStage } from "../../data/skills/games/wiretap-cipher-types";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function prepareWiretap(stage: WiretapStage) {
  const target = stage.targetFrequencyMHz;
  const distance = 3 + Math.random() * 2.5;
  const add = target - distance < 88 || (target + distance <= 108 && Math.random() < 0.5);
  return {
    frequency: Number((target + (add ? distance : -distance)).toFixed(1)),
    words: shuffle(stage.interceptWords),
    gaps: stage.burntGaps.map(gap => ({ ...gap, options: shuffle(gap.options) })),
    answers: shuffle(stage.deduction.optionsFa.map((text, originalIndex) => ({ text, originalIndex }))),
  };
}

export type WiretapState = {
  phase: 1 | 2 | 3 | 4 | "win" | "lose";
  timeRemaining: number;
  signalIntegrity: number;
  score: number;
  heard: boolean;
  interceptedWordIds: string[];
  decoyHitIds: string[];
  filledGaps: Record<string, string>;
  rejected: string[];
};

export function initialWiretap(stage: WiretapStage): WiretapState {
  return {
    phase: 1, timeRemaining: stage.timeLimitSeconds, signalIntegrity: 100, score: 0,
    heard: false, interceptedWordIds: [], decoyHitIds: [], filledGaps: {}, rejected: [],
  };
}

export type WiretapAction =
  | { type: "tick" }
  | { type: "tune"; frequency: number }
  | { type: "heard" }
  | { type: "word"; id: string }
  | { type: "gap"; id: string; word: string }
  | { type: "deduce"; index: number };

function damage(state: WiretapState, amount: number, key: string): WiretapState {
  if (state.rejected.includes(key)) return state;
  const signalIntegrity = Math.max(0, state.signalIntegrity - amount);
  return {
    ...state, signalIntegrity, rejected: [...state.rejected, key],
    phase: signalIntegrity ? state.phase : "lose",
  };
}

export function wiretapStars(signal: number) {
  return signal >= 70 ? 3 : signal >= 40 ? 2 : signal > 0 ? 1 : 0;
}

// The state transition is synchronous. Delayed audio events can never advance or
// revive a finished attempt, and each distinct answer can affect the score once.
export function advanceWiretap(stage: WiretapStage, state: WiretapState, action: WiretapAction): WiretapState {
  const { phase } = state;
  if (phase === "win" || phase === "lose") return state;
  switch (action.type) {
    case "tick": {
      const timeRemaining = Math.max(0, state.timeRemaining - 1);
      return { ...state, timeRemaining, phase: timeRemaining ? phase : "lose" };
    }
    case "tune":
      return phase === 1 && Math.abs(action.frequency - stage.targetFrequencyMHz) <= 0.35
        ? { ...state, phase: 2 } : state;
    case "heard":
      return phase === 2 && !state.heard ? { ...state, heard: true } : state;
    case "word": {
      if (phase !== 2 || !state.heard) return state;
      const item = stage.interceptWords.find(word => word.id === action.id);
      if (!item || state.interceptedWordIds.includes(item.id) || state.decoyHitIds.includes(item.id)) return state;
      if (item.isDistractor) {
        return { ...damage(state, 15, item.id), decoyHitIds: [...state.decoyHitIds, item.id] };
      }
      const interceptedWordIds = [...state.interceptedWordIds, item.id];
      return {
        ...state, interceptedWordIds, score: state.score + 150,
        phase: interceptedWordIds.length >= stage.requiredInterceptCount ? 3 : 2,
      };
    }
    case "gap": {
      if (phase !== 3 || state.filledGaps[action.id]) return state;
      const gap = stage.burntGaps.find(item => item.id === action.id);
      if (!gap?.options.includes(action.word)) return state;
      if (gap.correctWord !== action.word) return damage(state, 18, gap.id + ":" + action.word);
      const filledGaps = { ...state.filledGaps, [gap.id]: action.word };
      return {
        ...state, filledGaps, score: state.score + 200,
        phase: Object.keys(filledGaps).length === stage.burntGaps.length ? 4 : 3,
      };
    }
    case "deduce":
      if (phase !== 4 || !stage.deduction.optionsFa[action.index]) return state;
      if (action.index !== stage.deduction.correctOptionIndex) return damage(state, 25, "answer:" + action.index);
      return { ...state, phase: "win", score: state.score + 400 + Math.round(state.signalIntegrity * 2.5) };
  }
}
