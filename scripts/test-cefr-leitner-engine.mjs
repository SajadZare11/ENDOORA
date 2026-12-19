import { readFileSync } from "node:fs";
import { hasUsableGloss } from "../apps/web/data/cefr/quality.ts";
import {
  CEFR_VOCAB_REGISTRY,
  getVocabForLevel,
  CEFR_LEVELS_META,
  LEITNER_BOX_META,
  LEITNER_INTERVALS,
} from "../apps/web/data/cefr/index.ts";

console.log("=== RUNNING CEFR VOCABULARY & LEITNER ENGINE TESTS ===");

// The practice selection has at least one complete ten-card lesson per level.
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
for (const level of levels) {
  if (!Array.isArray(CEFR_VOCAB_REGISTRY[level]) || !CEFR_LEVELS_META[level]) {
    throw new Error(`CEFR registry or metadata missing for ${level}`);
  }
}
let total = 0;
let held = 0;
for (const level of levels) {
  const cards = getVocabForLevel(level);
  const source = JSON.parse(readFileSync(new URL(
    "../apps/web/data/cefr/" + level.toLowerCase() + "-vocab.json", import.meta.url
  )));
  const sourceWords = new Map(source.map(row => [row.id, row.word]));
  const practice = JSON.parse(readFileSync(new URL(
    "../apps/web/data/cefr/" + level.toLowerCase() + "-practice.json", import.meta.url
  )));
  if (cards.length !== practice.length || cards.some(row =>
      sourceWords.get(row.id) !== row.word || !hasUsableGloss(row))) {
    throw new Error("Invalid or filtered practice selection for " + level);
  }
  if (cards.length < (level === "A1" ? 32 : 10)) throw new Error("Missing starter content for " + level);
  cards.forEach((row, index) => {
    if (row.lessonIndex !== 1 + Math.floor(index / 10)) throw new Error("Non-contiguous lessons at " + row.id);
  });
  const remaining = source.length - cards.length;
  total += cards.length;
  held += remaining;
  console.log(level, "practice", cards.length, "held", remaining);
}
if (process.argv.includes("--full") && held) {
  console.error("Full catalogue blocked.", held, "source entries outside the practice selection.");
  process.exitCode = 1;
}

// 2. Verify A1 Word Schema & Inductive Clues
const a1Words = getVocabForLevel("A1");
const testWord = a1Words.find((w) => w.word === "action") || a1Words[0];
console.log(`Inspecting test word "${testWord.word}":`, {
  id: testWord.id,
  displayTerm: testWord.displayTerm,
  partOfSpeech: testWord.partOfSpeech,
  partOfSpeechLabelFa: testWord.partOfSpeechLabelFa,
  phonetic: testWord.phonetic,
  meaningFa: testWord.meaningFa,
  hasInductiveClues: Boolean(testWord.inductiveClues.contextClueEn && testWord.inductiveClues.situationHintFa),
  hasPracticalExample: Boolean(testWord.practicalExample.sentenceEn && testWord.practicalExample.translationFa),
  lessonIndex: testWord.lessonIndex,
});

if (!testWord.inductiveClues.contextClueEn.includes("[ ___ ]")) {
  throw new Error(`Expected inductive clue to contain masked [ ___ ], but got: ${testWord.inductiveClues.contextClueEn}`);
}

// 3. Check all available entries, including future levels and duplicate IDs.
for (const level of levels) {
  const ids = new Set();
  for (const w of getVocabForLevel(level)) {
    if (!w.id || ids.has(w.id) || w.level !== level || !w.word?.trim() || !w.meaningFa?.trim() ||
        !w.englishDefinition?.trim() || !w.phonetic?.trim() || !w.partOfSpeechLabelFa?.trim() ||
        !w.inductiveClues?.contextClueEn?.includes("[ ___ ]") || !w.inductiveClues?.situationHintFa?.trim() ||
        !w.practicalExample?.sentenceEn?.trim() || !w.practicalExample?.translationFa?.trim()) {
      throw new Error(`Invalid or duplicate vocabulary entry in ${level}: ${w.id}`);
    }
    ids.add(w.id);
  }
}
console.log(`✓ All ${total} practice cards successfully validated with complete inductive schema.`);

// 4. Verify 5 Leitner Boxes Metadata & Intervals
for (let b = 1; b <= 5; b++) {
  const meta = LEITNER_BOX_META[b];
  const interval = LEITNER_INTERVALS[b];
  if (!meta || !meta.labelFa || !meta.color || !meta.intervalDescFa) {
    throw new Error(`Missing metadata for box ${b}`);
  }
  if (!interval || interval <= 0) {
    throw new Error(`Invalid interval for box ${b}`);
  }
}
console.log("✓ 5-Box Leitner interval progression (1, 3, 7, 14, 30 days) and visual metadata verified.");

// 5. Verify Storage & Leitner Transitions
// Setup mock localStorage in Node
const mockStorage = {};
const localStorage = {
  getItem: (key) => mockStorage[key] || null,
  setItem: (key, val) => { mockStorage[key] = String(val); },
  removeItem: (key) => { delete mockStorage[key]; },
  clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); }
};
globalThis.window = {
  localStorage,
  dispatchEvent: () => true
};

const {
  addWordToBox1,
  promoteCard,
  demoteCard,
  getLevelStats, getNextAvailableLesson,
} = await import("../apps/web/lib/cefr-leitner-storage.ts");

for (const level of levels) {
  const stats = getLevelStats(level);
  const lesson = getNextAvailableLesson(level);
  if (stats.learnedCount || stats.dueTodayCount || lesson.lessonIndex !== 1 || lesson.words.length !== 10) {
    throw new Error("Invalid new learner state for " + level);
  }
}
for (const level of levels.slice(1)) {
  const first = getVocabForLevel(level)[0];
  addWordToBox1(first);
  if (getLevelStats(level).learnedCount !== 1 || getLevelStats("A1").learnedCount !== 0) {
    throw new Error("Cross-level progress for " + level);
  }
}

// Add word to Box 1
const card1 = addWordToBox1(testWord);
if (card1.boxLevel !== 1 || card1.intervalDays !== 1) {
  throw new Error(`Card not initialized correctly in Box 1: ${JSON.stringify(card1)}`);
}
console.log("✓ addWordToBox1 correctly registered card into Box 1 (1-day interval).");

// Promote card 1 -> 2 -> 3 -> 4 -> 5
const card2 = promoteCard("A1", testWord.id);
if (card2.boxLevel !== 2 || card2.intervalDays !== 3) {
  throw new Error(`Promote to Box 2 failed: ${JSON.stringify(card2)}`);
}
if (addWordToBox1(testWord).boxLevel !== 2 || getNextAvailableLesson("A1").words.some(w => w.id === testWord.id)) {
  throw new Error("Reopening the lesson reset an existing review or repeated a learned word");
}
const card3 = promoteCard("A1", testWord.id);
if (card3.boxLevel !== 3 || card3.intervalDays !== 7) {
  throw new Error(`Promote to Box 3 failed: ${JSON.stringify(card3)}`);
}
const card4 = promoteCard("A1", testWord.id);
if (card4.boxLevel !== 4 || card4.intervalDays !== 14) {
  throw new Error(`Promote to Box 4 failed: ${JSON.stringify(card4)}`);
}
const card5 = promoteCard("A1", testWord.id);
if (card5.boxLevel !== 5 || card5.intervalDays !== 30 || !card5.isMastered) {
  throw new Error(`Promote to Box 5 Golden failed: ${JSON.stringify(card5)}`);
}
console.log("✓ Progressive promotion 1 -> 2 -> 3 -> 4 -> 5 (Golden Mastered) verified.");

// Demote card from Box 5 back to Box 1
const demoted = demoteCard("A1", testWord.id);
if (demoted.boxLevel !== 1 || demoted.intervalDays !== 1 || demoted.lapseCount !== 1) {
  throw new Error(`Demote back to Box 1 failed: ${JSON.stringify(demoted)}`);
}
console.log("✓ Leitner penalty: Demoting card dropped it directly back to Box 1 with lapse counter.");

// Test Stats
const stats = getLevelStats("A1");
if (stats.learnedCount !== 1 || stats.boxCounts[1] !== 1) {
  throw new Error(`Stats mismatch: ${JSON.stringify(stats)}`);
}
console.log(`✓ getLevelStats computed accurately: ${JSON.stringify(stats)}`);

console.log("Six-level starter lessons and storage checks passed.");
