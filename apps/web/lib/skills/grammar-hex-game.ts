import type { GrammarCircuitRound, HexEdgeOption } from "../../data/skills/games/types";

// A bank entry and a branching circuit can share a sentence despite different ids.
function standardSentence(circuit: GrammarCircuitRound) {
  const words = [circuit.startingPrompt];
  let node = circuit.nodes.find(n => n.id === "n0");
  for (let i = 0; i < circuit.nodes.length && node && !node.isGoal; i++) {
    const step: HexEdgeOption | undefined = node.options.find(o => o.isCorrect && !o.isBranchingClause);
    if (!step) break;
    words.push(step.text);
    node = circuit.nodes.find(n => n.id === step.nextNodeId);
  }
  return words.join(" ").toLowerCase().replace(/[.?!]$/, "");
}

// Use a fresh pool for each attempt. Ties in the adaptive picker favor the first
// item, so shuffle before selection and exclude the previous sentence on retry.
export function selectGrammarCircuit(
  circuits: GrammarCircuitRound[],
  previous: string | undefined,
  pick: (pool: GrammarCircuitRound[]) => GrammarCircuitRound | undefined,
) {
  const last = circuits.find(c => c.id === previous);
  const sentence = last && standardSentence(last);
  const candidates = circuits.filter(c => !last || standardSentence(c) !== sentence);
  if (!candidates.length) return circuits[0];
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  try {
    const choice = pick(candidates);
    if (choice && candidates.includes(choice)) return choice;
  } catch {
    // An unavailable learner model must not block a local exercise.
  }
  return candidates[0];
}

export const initialGrammarRun = {
  nodeId: "n0", correct: 0, mistakes: 0, streak: 0, bestStreak: 0,
  multiplier: 1, score: 0, branched: false, status: "playing" as "playing" | "won" | "lost",
};

export type GrammarRun = typeof initialGrammarRun;

export function grammarResult(run: GrammarRun) {
  const accuracy = Math.round(100 * run.correct / Math.max(1, run.correct + run.mistakes));
  const passed = run.status === "won";
  const stars = !passed ? 0 : accuracy === 100 ? 3 : accuracy >= 70 ? 2 : 1;
  return { accuracy, stars, passed, finalScore: run.score, cleanStreak: run.bestStreak };
}

export function advanceGrammar(
  circuit: GrammarCircuitRound,
  state: GrammarRun,
  action: { type: "timeout" } | { type: "choose"; nodeId: string; optionId: string },
): GrammarRun {
  if (state.status !== "playing") return state;
  if (action.type === "timeout") return { ...state, status: "lost" };
  if (state.nodeId !== action.nodeId) return state;
  const node = circuit.nodes.find(n => n.id === state.nodeId);
  const option = node?.options.find(o => o.id === action.optionId);
  if (!option || node?.isGoal) return state;
  if (!option.isCorrect) {
    return { ...state, mistakes: state.mistakes + 1, streak: 0, multiplier: 1 };
  }
  const next = circuit.nodes.find(n => n.id === option.nextNodeId);
  if (!next) return state;
  const streak = state.streak + 1;
  const multiplier = option.isBranchingClause ? option.comboBoost ?? 2
    : streak >= 8 ? 2.5 : streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
  const points = Math.round((option.isBranchingClause ? 340 : 140) * multiplier);
  return {
    ...state, nodeId: next.id, correct: state.correct + 1, streak, multiplier,
    bestStreak: Math.max(streak, state.bestStreak),
    branched: state.branched || !!option.isBranchingClause,
    score: state.score + points + (next.isGoal ? 500 : 0),
    status: next.isGoal ? "won" : "playing",
  };
}

export function grammarFeedback(option: HexEdgeOption, hint: string) {
  return option.trapExplanationFa || hint;
}
