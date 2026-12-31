import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { practiceHints } from "../apps/web/lib/persian-practice-hints.ts";

const data = (file) => JSON.parse(readFileSync(new URL("../apps/web/data/" + file, import.meta.url), "utf8"));
const practice = data("distractors/enriched_adaptive_questions.json");
const sources = new Map(data("placement/core-items.json").map(item => [item.id, item]));

test("every practice question has its own Persian explanation across all six levels", () => {
  assert.deepEqual(Object.keys(practiceHints).sort(), practice.map(item => item.id).sort());
  for (const skill of ["grammar", "vocabulary", "reading", "listening"]) {
    const items = practice.filter(item => item.section === skill);
    assert.deepEqual([...new Set(items.map(item => item.cefr_level))].sort(), ["A1", "A2", "B1", "B2", "C1", "C2"]);
    for (const item of items) {
      const { reason } = practiceHints[item.id];
      assert.match(reason, /[آ-ی]/u, item.id);
      assert.doesNotMatch(reason, /LinUCB|DKT|جزئیات فنی|پاسخ درست را با متن مقایسه کن/i, item.id);
    }
  }
});

test("reading and listening clues quote the matching passage or transcript verbatim", () => {
  for (const item of practice) {
    const source = sources.get(item.id);
    assert.equal(item.correct_option, source.correct_option, item.id);
    assert.equal(item.question, source.question, item.id);
    if (item.section !== "reading" && item.section !== "listening") continue;
    const { clue } = practiceHints[item.id];
    const text = item.section === "reading" ? source.passage : source.transcript;
    assert.ok(clue?.trim() && text.includes(clue), item.id);
    assert.equal(source.options.filter(answer => answer === item.correct_option).length, 1, item.id);
  }
});

test("the introductory reading clue explains Ali's goal", () => {
  const { clue, reason } = practiceHints["reading-a1-001"];
  assert.equal(clue, "travel the world");
  assert.match(reason, /سفر/);
});
