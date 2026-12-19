import {
  VOCAB_DAILY_STEPS,
  type VocabCefrLevel,
  type VocabDossierItem,
  type VocabPartOfSpeech,
  type VocabRegister,
  type VocabStepId,
  type VocabTopicSession,
} from "@/data/vocabulary/types";

export const VOCAB_PROGRESS_STORAGE_KEY = "endoora_vocab_program_v1";
export const VOCAB_PROGRESS_EVENT = "endoora:vocab-progress-updated";

export interface VocabPersonalNote {
  wordId: string;
  mySentence: string;
  source?: string;
  extraCollocations?: string;
  personalNotes?: string;
  updatedAt: string;
}

export interface CustomNotebookWord {
  id: string;
  word: string;
  level: VocabCefrLevel;
  topicId?: string;
  topicTitleFa?: string;
  source: string;
  meaningFa: string;
  englishDefinition: string;
  ipa: string;
  partOfSpeech: VocabPartOfSpeech;
  partOfSpeechFa: string;
  wordFamily: string[];
  collocations: string[];
  grammarPattern: string;
  synonyms: string[];
  antonyms: string[];
  register: VocabRegister;
  exampleEn: string;
  mySentence: string;
  createdAt: string;
}

export interface VocabDay7Evaluation {
  recognition: number; // 1..5
  recall: number; // 1..5
  pronunciation: number; // 1..5
  collocation: number; // 1..5
  context: number; // 1..5
  production: number; // 1..5
  retention: number; // 1..5
  totalPercent: number; // 0..100
  recallPercent: number; // 0..100
  productionPercent: number; // 0..100
  evaluatedAt: string;
}

export interface VocabTopicProgress {
  topicId: string;
  completedSteps: VocabStepId[];
  extractedWordIds: string[];
  activeRecallBestPercent: number;
  weakWordIds: string[];
  speakingTranscript: string;
  writingText: string;
  fluencyTranscript: string;
  fluencyNotes: string;
  weekCycleNumber: number;
  evaluations: VocabDay7Evaluation[];
  updatedAt: string;
}

export interface VocabProgressStore {
  topics: Record<string, VocabTopicProgress>;
  personalNotes: Record<string, VocabPersonalNote>;
  customWords: CustomNotebookWord[];
  lastActiveLevel: VocabCefrLevel;
  lastTopicId?: string;
}

export function createEmptyVocabStore(): VocabProgressStore {
  return {
    topics: {},
    personalNotes: {},
    customWords: [],
    lastActiveLevel: "A1",
  };
}

export function createEmptyTopicProgress(topicId: string): VocabTopicProgress {
  return {
    topicId,
    completedSteps: [],
    extractedWordIds: [],
    activeRecallBestPercent: 0,
    weakWordIds: [],
    speakingTranscript: "",
    writingText: "",
    fluencyTranscript: "",
    fluencyNotes: "",
    weekCycleNumber: 1,
    evaluations: [],
    updatedAt: new Date().toISOString(),
  };
}

export function loadVocabProgress(): VocabProgressStore {
  if (typeof window === "undefined") {
    return createEmptyVocabStore();
  }
  try {
    const raw = window.localStorage.getItem(VOCAB_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyVocabStore();
    const parsed = JSON.parse(raw) as Partial<VocabProgressStore>;
    return {
      topics: parsed.topics && typeof parsed.topics === "object" ? parsed.topics : {},
      personalNotes:
        parsed.personalNotes && typeof parsed.personalNotes === "object"
          ? parsed.personalNotes
          : {},
      customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
      lastActiveLevel: parsed.lastActiveLevel ?? "A1",
      lastTopicId: parsed.lastTopicId,
    };
  } catch {
    return createEmptyVocabStore();
  }
}

export function saveVocabProgress(store: VocabProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VOCAB_PROGRESS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(VOCAB_PROGRESS_EVENT, { detail: store }));
  } catch {
    // Ignore private mode / quota errors
  }
}

export function getTopicProgress(
  store: VocabProgressStore,
  topicId: string
): VocabTopicProgress {
  return store.topics[topicId] ?? createEmptyTopicProgress(topicId);
}

export function updateTopicProgress(
  topicId: string,
  updater: (current: VocabTopicProgress) => VocabTopicProgress,
  level?: VocabCefrLevel
): VocabProgressStore {
  const store = loadVocabProgress();
  const current = getTopicProgress(store, topicId);
  const nextTopic: VocabTopicProgress = {
    ...updater(current),
    topicId,
    updatedAt: new Date().toISOString(),
  };
  const nextStore: VocabProgressStore = {
    ...store,
    topics: {
      ...store.topics,
      [topicId]: nextTopic,
    },
    lastTopicId: topicId,
    lastActiveLevel: level ?? store.lastActiveLevel,
  };
  saveVocabProgress(nextStore);
  return nextStore;
}

export function toggleTopicStep(
  topicId: string,
  stepId: VocabStepId,
  forceValue?: boolean,
  level?: VocabCefrLevel
): VocabProgressStore {
  return updateTopicProgress(
    topicId,
    (current) => {
      const exists = current.completedSteps.includes(stepId);
      const shouldComplete = forceValue !== undefined ? forceValue : !exists;
      const completedSteps = shouldComplete
        ? exists
          ? current.completedSteps
          : [...current.completedSteps, stepId]
        : current.completedSteps.filter((s) => s !== stepId);
      return { ...current, completedSteps };
    },
    level
  );
}

export function savePersonalWordNote(
  wordId: string,
  patch: Partial<Omit<VocabPersonalNote, "wordId" | "updatedAt">>
): VocabProgressStore {
  const store = loadVocabProgress();
  const existing = store.personalNotes[wordId] ?? {
    wordId,
    mySentence: "",
    updatedAt: new Date().toISOString(),
  };
  const nextStore: VocabProgressStore = {
    ...store,
    personalNotes: {
      ...store.personalNotes,
      [wordId]: {
        ...existing,
        ...patch,
        wordId,
        updatedAt: new Date().toISOString(),
      },
    },
  };
  saveVocabProgress(nextStore);
  return nextStore;
}

export function addCustomNotebookWord(
  entry: Omit<CustomNotebookWord, "id" | "createdAt">
): { store: VocabProgressStore; created: CustomNotebookWord } {
  const store = loadVocabProgress();
  const slug = entry.word
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const created: CustomNotebookWord = {
    ...entry,
    id: `custom-${entry.level.toLowerCase()}-${slug || "word"}-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  const nextStore: VocabProgressStore = {
    ...store,
    customWords: [created, ...store.customWords],
  };
  saveVocabProgress(nextStore);
  return { store: nextStore, created };
}

export function deleteCustomNotebookWord(wordId: string): VocabProgressStore {
  const store = loadVocabProgress();
  const nextStore: VocabProgressStore = {
    ...store,
    customWords: store.customWords.filter((w) => w.id !== wordId),
  };
  saveVocabProgress(nextStore);
  return nextStore;
}

export function recordTopicDay7Evaluation(
  topicId: string,
  scores: Omit<VocabDay7Evaluation, "totalPercent" | "evaluatedAt">,
  level?: VocabCefrLevel
): VocabProgressStore {
  const clamp5 = (n: number) => Math.max(1, Math.min(5, Math.round(n)));
  const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const recognition = clamp5(scores.recognition);
  const recall = clamp5(scores.recall);
  const pronunciation = clamp5(scores.pronunciation);
  const collocation = clamp5(scores.collocation);
  const context = clamp5(scores.context);
  const production = clamp5(scores.production);
  const retention = clamp5(scores.retention);

  const sum =
    recognition +
    recall +
    pronunciation +
    collocation +
    context +
    production +
    retention;
  const totalPercent = Math.round((sum / 35) * 100);

  const evaluation: VocabDay7Evaluation = {
    recognition,
    recall,
    pronunciation,
    collocation,
    context,
    production,
    retention,
    totalPercent,
    recallPercent: clamp100(scores.recallPercent),
    productionPercent: clamp100(scores.productionPercent),
    evaluatedAt: new Date().toISOString(),
  };

  return updateTopicProgress(
    topicId,
    (current) => ({
      ...current,
      evaluations: [evaluation, ...current.evaluations].slice(0, 12),
    }),
    level
  );
}

/**
 * Count English words in a draft or transcript
 */
export function countEnglishWords(text: string): number {
  const matches = text.trim().match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g);
  return matches ? matches.length : 0;
}

/**
 * Detect which target vocabulary items (or inflected word-family forms) appear in a learner's text.
 */
export function detectUsedTargetWords(
  text: string,
  words: VocabDossierItem[]
): {
  usedIds: string[];
  missingIds: string[];
  coveragePercent: number;
} {
  const normalized = ` ${text.toLowerCase().replace(/[^a-z0-9'\-\s]+/g, " ")} `;
  const usedIds: string[] = [];
  const missingIds: string[] = [];

  for (const item of words) {
    const candidates = new Set<string>();
    const base = item.word.toLowerCase().trim();
    if (base) candidates.add(base);

    // Add word-family roots (strip POS markers like "(v)")
    for (const fam of item.wordFamily) {
      const cleaned = fam.replace(/\([^)]*\)/g, "").toLowerCase().trim();
      if (cleaned.length >= 3) candidates.add(cleaned);
    }

    let matched = false;
    for (const cand of candidates) {
      const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // Match whole word or simple English inflections (s, es, ed, ing, d, ly)
      const re = new RegExp(`\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b`, "i");
      if (re.test(normalized)) {
        matched = true;
        break;
      }
    }

    if (matched) {
      usedIds.push(item.id);
    } else {
      missingIds.push(item.id);
    }
  }

  const coveragePercent =
    words.length > 0 ? Math.round((usedIds.length / words.length) * 100) : 0;

  return { usedIds, missingIds, coveragePercent };
}

export function getLevelVocabStats(
  store: VocabProgressStore,
  levelTopics: VocabTopicSession[]
): {
  totalTopics: number;
  completedTopics: number;
  completedSteps: number;
  totalSteps: number;
  percent: number;
} {
  const totalTopics = levelTopics.length;
  const totalSteps = totalTopics * VOCAB_DAILY_STEPS.length;
  let completedTopics = 0;
  let completedSteps = 0;

  for (const topic of levelTopics) {
    const p = store.topics[topic.id];
    if (!p) continue;
    completedSteps += p.completedSteps.length;
    if (p.completedSteps.length >= VOCAB_DAILY_STEPS.length) {
      completedTopics += 1;
    }
  }

  return {
    totalTopics,
    completedTopics,
    completedSteps,
    totalSteps,
    percent: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
  };
}

export function getOverallVocabStats(
  store: VocabProgressStore,
  allTopics: VocabTopicSession[]
): {
  totalTopics: number;
  completedTopics: number;
  completedSteps: number;
  totalSteps: number;
  percentSteps: number;
  evaluatedTopics: number;
  averageEvalPercent: number | null;
} {
  const totalTopics = allTopics.length;
  const totalSteps = totalTopics * VOCAB_DAILY_STEPS.length;
  let completedTopics = 0;
  let completedSteps = 0;
  let evaluatedTopics = 0;
  let evalSum = 0;

  for (const topic of allTopics) {
    const p = store.topics[topic.id];
    if (!p) continue;
    completedSteps += p.completedSteps.length;
    if (p.completedSteps.length >= VOCAB_DAILY_STEPS.length) {
      completedTopics += 1;
    }
    if (p.evaluations.length > 0) {
      evaluatedTopics += 1;
      evalSum += p.evaluations[0].totalPercent;
    }
  }

  return {
    totalTopics,
    completedTopics,
    completedSteps,
    totalSteps,
    percentSteps: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
    evaluatedTopics,
    averageEvalPercent:
      evaluatedTopics > 0 ? Math.round(evalSum / evaluatedTopics) : null,
  };
}

/**
 * Generate a clean tab-separated (.tsv) file directly importable into Anki.
 * Front: Gap sentence / English definition / situation clue (active recall cue)
 * Back: Word, IPA, POS, Persian Meaning, Collocations, Grammar Pattern, Example, Personal Sentence
 */
export function buildAnkiTsvExport(
  rows: Array<{
    word: string;
    level: VocabCefrLevel;
    topicTitle: string;
    ipa: string;
    partOfSpeechFa: string;
    meaningFa: string;
    englishDefinition: string;
    collocations: string[];
    grammarPattern: string;
    exampleEn: string;
    mySentence: string;
    gapSentenceEn?: string;
  }>
): string {
  const clean = (s: string) => s.replace(/[\t\r\n]+/g, " ").trim();
  const lines = rows.map((r) => {
    const front = [
      `[${r.level} · ${r.topicTitle}]`,
      r.gapSentenceEn ? `Gap: ${r.gapSentenceEn}` : `Definition: ${r.englishDefinition}`,
      `Hint (FA): ${r.meaningFa}`,
    ]
      .map(clean)
      .join("<br>");

    const back = [
      `<b>${clean(r.word)}</b> ${clean(r.ipa)} (${clean(r.partOfSpeechFa)})`,
      `Meaning: ${clean(r.meaningFa)} — ${clean(r.englishDefinition)}`,
      r.collocations.length > 0 ? `Collocations: ${clean(r.collocations.join(" · "))}` : "",
      r.grammarPattern ? `Pattern: ${clean(r.grammarPattern)}` : "",
      r.exampleEn ? `Example: ${clean(r.exampleEn)}` : "",
      r.mySentence ? `My Sentence: ${clean(r.mySentence)}` : "",
    ]
      .filter(Boolean)
      .join("<br>");

    const tags = `endoora vocab ${r.level}`;
    return `${front}\t${back}\t${tags}`;
  });

  return lines.join("\n");
}
