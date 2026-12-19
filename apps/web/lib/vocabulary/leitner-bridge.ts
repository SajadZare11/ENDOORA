"use client";

import type {
  CEFRCardState,
  CEFRLevel,
  CEFRWord,
  PartOfSpeech,
} from "@/data/cefr/types";
import type {
  VocabCefrLevel,
  VocabDossierItem,
  VocabPartOfSpeech,
} from "@/data/vocabulary/types";
import {
  addWordToBox1,
  demoteCard,
  getAllLevelsStats,
  getDueCardsForLevel,
  getLevelDeck,
  isCardDue,
  promoteCard,
  resolveLeitnerWord,
} from "@/lib/cefr-leitner-storage";

export const LEITNER_SYNC_EVENT = "endoora:cefr-leitner-updated";

function mapPartOfSpeech(pos: VocabPartOfSpeech): PartOfSpeech {
  switch (pos) {
    case "noun":
    case "verb":
    case "adjective":
    case "adverb":
    case "preposition":
      return pos;
    default:
      return "other";
  }
}

export function dossierToCefrWord(params: {
  item: VocabDossierItem;
  level: VocabCefrLevel;
  topicNumber: number;
  topicTitleEn: string;
}): CEFRWord {
  const { item, level, topicNumber } = params;
  const pos = mapPartOfSpeech(item.partOfSpeech);
  const shortTag =
    item.partOfSpeech === "phrase"
      ? "phr"
      : item.partOfSpeech.slice(0, 1);

  return {
    id: item.id,
    level: level as CEFRLevel,
    word: item.word,
    displayTerm: `${item.word} (${shortTag})`,
    partOfSpeech: pos,
    partOfSpeechLabelFa: item.partOfSpeechFa,
    phonetic: item.ipa,
    meaningFa: item.meaningFa,
    englishDefinition: item.englishDefinition,
    inductiveClues: {
      contextClueEn: item.gapSentenceEn.replace("______", "[ ___ ]"),
      situationHintFa: item.situationHintFa,
      synonyms: item.synonyms,
      antonyms: item.antonyms,
    },
    practicalExample: {
      sentenceEn: item.contextExample,
      translationFa: item.contextTranslationFa,
    },
    lessonIndex: topicNumber,
  };
}

export function addDossierWordToLeitner(params: {
  item: VocabDossierItem;
  level: VocabCefrLevel;
  topicNumber: number;
  topicTitleEn: string;
}): CEFRCardState {
  const cefrWord = dossierToCefrWord(params);
  return addWordToBox1(cefrWord);
}

export function addCustomNotebookWordToLeitner(params: {
  id: string;
  word: string;
  level: VocabCefrLevel;
  meaningFa: string;
  englishDefinition: string;
  ipa: string;
  partOfSpeech: VocabPartOfSpeech;
  partOfSpeechFa: string;
  exampleEn: string;
  exampleFa?: string;
  synonyms?: string[];
  antonyms?: string[];
}): CEFRCardState {
  const gapSentence = params.exampleEn
    ? params.exampleEn.replace(
        new RegExp(params.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
        "[ ___ ]"
      )
    : `Use "${params.word}" in context: [ ___ ].`;

  const cefrWord: CEFRWord = {
    id: params.id,
    level: params.level as CEFRLevel,
    word: params.word,
    displayTerm: `${params.word} (${params.partOfSpeech === "phrase" ? "phr" : params.partOfSpeech.slice(0, 1)})`,
    partOfSpeech: mapPartOfSpeech(params.partOfSpeech),
    partOfSpeechLabelFa: params.partOfSpeechFa,
    phonetic: params.ipa || "",
    meaningFa: params.meaningFa,
    englishDefinition: params.englishDefinition || params.meaningFa,
    inductiveClues: {
      contextClueEn: gapSentence,
      situationHintFa: params.meaningFa,
      synonyms: params.synonyms ?? [],
      antonyms: params.antonyms ?? [],
    },
    practicalExample: {
      sentenceEn: params.exampleEn || `I practice using ${params.word} in daily English.`,
      translationFa: params.exampleFa || params.meaningFa,
    },
    lessonIndex: 1,
  };

  return addWordToBox1(cefrWord);
}

export function getLeitnerCardForWord(
  level: VocabCefrLevel,
  wordId: string
): CEFRCardState | null {
  const deck = getLevelDeck(level as CEFRLevel);
  return deck[wordId] ?? null;
}

export function getLeitnerReviewQueueForLevel(level: VocabCefrLevel): Array<{
  card: CEFRCardState;
  word: CEFRWord;
  isDue: boolean;
}> {
  const due = getDueCardsForLevel(level as CEFRLevel).map((item) => ({
    ...item,
    isDue: true,
  }));
  if (due.length > 0) return due;

  // If nothing is strictly due right now, return recently added cards from Box 1–3 for active warm-up review
  const deck = getLevelDeck(level as CEFRLevel);
  const warmup: Array<{ card: CEFRCardState; word: CEFRWord; isDue: boolean }> = [];
  for (const card of Object.values(deck)) {
    const word = resolveLeitnerWord(level as CEFRLevel, card.wordId);
    if (!word) continue;
    warmup.push({
      card,
      word,
      isDue: isCardDue(card),
    });
  }
  warmup.sort(
    (a, b) =>
      new Date(a.card.nextReviewAt).getTime() -
      new Date(b.card.nextReviewAt).getTime()
  );
  return warmup.slice(0, 12);
}

export function getTotalLeitnerSummary(): {
  totalLearned: number;
  totalDue: number;
  totalMastered: number;
  byLevel: Record<
    VocabCefrLevel,
    { learned: number; due: number; mastered: number; boxCounts: Record<1 | 2 | 3 | 4 | 5, number> }
  >;
} {
  const stats = getAllLevelsStats();
  let totalLearned = 0;
  let totalDue = 0;
  let totalMastered = 0;

  const levels: VocabCefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const byLevel = {} as Record<
    VocabCefrLevel,
    { learned: number; due: number; mastered: number; boxCounts: Record<1 | 2 | 3 | 4 | 5, number> }
  >;

  for (const lvl of levels) {
    const s = stats[lvl];
    totalLearned += s.learnedCount;
    totalDue += s.dueTodayCount;
    totalMastered += s.masteredCount;
    byLevel[lvl] = {
      learned: s.learnedCount,
      due: s.dueTodayCount,
      mastered: s.masteredCount,
      boxCounts: s.boxCounts,
    };
  }

  return { totalLearned, totalDue, totalMastered, byLevel };
}

export function reviewLeitnerWord(
  level: VocabCefrLevel,
  wordId: string,
  remembered: boolean
): CEFRCardState | null {
  return remembered
    ? promoteCard(level as CEFRLevel, wordId)
    : demoteCard(level as CEFRLevel, wordId);
}
