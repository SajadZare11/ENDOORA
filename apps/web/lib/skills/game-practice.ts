import { getLeitnerDeck, saveLeitnerDeck, isCardDue, promoteCard, demoteCard, type LeitnerCard } from "../leitner-storage.ts";
import type { CefrLevel, SkillKey } from "../../data/skills/games/types";

const labels = { reading: "خواندن", speaking: "مکالمه", writing: "نوشتن", listening: "شنیدن",
  vocabulary: "واژگان", grammar: "گرامر" };
type Exercise = {
  skill: SkillKey; cefr: CefrLevel; stage: number; key: string;
  prompt: string; answer: string; hint: string;
};

// Store authored cues only. Never copy a student's draft, voice or transcript into a card.
export function rememberMistake({skill, cefr, stage, key, prompt, answer, hint}: Exercise) {
  if (!prompt.trim() || !answer.trim()) return;
  const deck = getLeitnerDeck();
  if (!Array.isArray(deck)) return;
  const id = ["game", cefr, skill, stage, key].join(":");
  const existing = deck.find(c => c.id === id);
  const now = new Date().toISOString();
  const card: LeitnerCard = {
    id, category: skill, categoryLabelFa: labels[skill], sourceTitle: labels[skill] + " · " + cefr + " · مرحله " + stage,
    originalMistake: prompt, correctedText: answer, explanationFa: hint,
    boxLevel: 1, intervalDays: 1, nextReviewAt: now, totalReviews: existing?.totalReviews ?? 0,
    consecutiveSuccesses: 0, lapseCount: (existing?.lapseCount ?? 0) + 1, isMastered: false,
    createdAt: existing?.createdAt ?? now,
  };
  saveLeitnerDeck([card, ...deck.filter(c => c.id !== id)], id);
}

export function gameCards(cefr: CefrLevel, skill?: SkillKey) {
  const deck = getLeitnerDeck();
  if (!Array.isArray(deck)) return [];
  return deck.filter(card => card?.id?.startsWith?.("game:" + cefr + ":") && (!skill || card.category === skill))
    .sort((a,b) => Number(isCardDue(b)) - Number(isCardDue(a)) ||
      b.lapseCount - a.lapseCount || Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt));
}

export function reviewCard(id: string, recalled: boolean) {
  const current = getLeitnerDeck().find(c => c.id === id);
  if (!current || !id.startsWith("game:") || !isCardDue(current)) return;
  return (recalled ? promoteCard : demoteCard)(id).updatedCard;
}

export function nextPractice(cards: LeitnerCard[], unlocked: number, scores: Record<number,number>) {
  const pressure = new Map<number, number>();
  for (const card of cards) {
    const stage = Number(card.id.split(":")[3]);
    if (stage < 1 || stage > unlocked || !Number.isInteger(stage) || card.isMastered) continue;
    pressure.set(stage, (pressure.get(stage) ?? 0) + (isCardDue(card) ? 4 : 1) * Math.min(5,card.lapseCount));
  }
  for (const [n,score] of Object.entries(scores)) {
    if (+n <= unlocked && score < 80) pressure.set(+n,(pressure.get(+n) ?? 0) + (80-score)/10);
  }
  return [...pressure].sort((a,b) => b[1]-a[1] || a[0]-b[0])[0]?.[0];
}
