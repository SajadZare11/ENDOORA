import type { AdventureStory, AdventureNode } from "../../data/skills/games/reading-adventure-types";

// Shuffle indices once per visit. Grading still uses the author's original index.
export function readingOptions(node: AdventureNode, random = Math.random) {
  const order = node.question.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function readingTokens(node: AdventureNode) {
  const keywords = node.keywords.map(k => k.word).sort((a, b) => b.length - a.length);
  const passage = node.passageEn.replace(/\*([^*]+)\*/g, "$1");
  if (!keywords.length) return [passage];
  const alternatives = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return passage.split(new RegExp("(?<![\\p{L}\\p{N}])(" + alternatives + ")(?![\\p{L}\\p{N}])", "giu"));
}

export function readingScore(story: AdventureStory, endingId: string, hearts: number, seconds: number) {
  const ending = story.endings[endingId];
  if (!ending || !Number.isInteger(hearts) || hearts < 1 || hearts > 5 || !Number.isFinite(seconds) || seconds < 0) {
    throw new Error("Cannot score an unfinished reading adventure");
  }
  const elapsed = Math.max(1, Math.round(seconds));
  const bonus = Math.max(10, Math.min(50, Math.round(55 - elapsed * 0.5)));
  return {
    stars: hearts === 5 ? 3 : hearts >= 3 ? 2 : 1,
    accuracy: Math.round(500 / (5 + (5 - hearts))),
    score: ending.xpReward + hearts * 10 + bonus,
    elapsed,
  };
}
