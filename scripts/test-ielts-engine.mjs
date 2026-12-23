import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { gradeExamModule, normalizeAnswer, isAnswerCorrect, calculateIeltsBandScore, mapBandToCEFR } from "../apps/web/lib/ielts-grading.ts";
import { ALL_IELTS_EXAMS, getIeltsExamById } from "../apps/web/data/ielts/index.ts";

console.log("=== RUNNING IELTS ENGINE INTEGRATION VERIFICATION ===");

// 1. Verify Exam Count
const exams = ALL_IELTS_EXAMS;
if (exams.length < 30) {
  throw new Error(`Expected at least 30 exams, got ${exams.length}`);
}
console.log(`✓ ${exams.length} Mock exams verified in catalog (Goal: 30-50 tests)`);

const tracks = new Set();
const sequences = new Set();
const ids = new Set();
for (const exam of exams) {
  assert.equal(getIeltsExamById(exam.id), exam);
  assert(!ids.has(exam.id));
  ids.add(exam.id);
  const [listening, reading, writing, speaking] = exam.modules;
  assert.deepEqual(exam.modules.map(m => m.skill), ["listening", "reading", "writing", "speaking"]);
  assert.deepEqual(exam.modules.map(m => m.sections.length), [4, 3, 2, 3]);
  assert.equal(exam.total_duration_minutes, exam.modules.reduce((total, m) => total + m.duration_minutes, 0));
  for (const mod of exam.modules) {
    assert.equal(mod.exam_id, exam.id);
    for (const [i, section] of mod.sections.entries()) {
      assert.equal(section.section_number, i + 1);
      assert.equal(section.module_id, mod.id);
      assert(section.passage_content.trim());
      for (const q of section.questions) assert.equal(q.section_id, section.id, q.id);
    }
  }
  for (const mod of [listening, reading]) {
    const questions = mod.sections.flatMap(s => s.questions);
    assert.deepEqual(questions.map(q => q.question_number), Array.from({length: 40}, (_, i) => i + 1));
    const answers = {};
    for (const section of mod.sections) {
      for (const q of section.questions) {
        const [key] = q.accepted_answers;
        assert(key && q.prompt && q.explanation, q.id);
        answers[q.question_number] = key;
        if (q.question_type === "fill_in_the_blank") {
          assert(q.prompt.includes("[blank_" + q.question_number + "]"), q.id);
          const source = section.transcript || section.passage_content;
          assert(q.accepted_answers.some(k => source.toLowerCase().includes(k.toLowerCase())), q.id);
        } else if (["matching_headings", "multiple_choice"].includes(q.question_type)) {
          const choices = q.options.map(o => typeof o === "string" ? o.split(")")[0] : o.id);
          assert(choices.includes(key), q.id);
          assert.equal(new Set(choices).size, choices.length);
        }
        assert(!q.prompt.includes("regarding Question"), q.id);
      }
    }
    assert.equal(gradeExamModule(mod, answers, exam.category).summary.raw_score, 40);
    assert.equal(gradeExamModule(mod, {}, exam.category).summary.raw_score, 0);
  }
  for (const part of listening.sections) {
    assert.equal(part.questions.length, 10);
    assert(part.transcript && !/@\d/.test(part.transcript));
    assert(statSync(new URL("../apps/web/public" + part.audio_url, import.meta.url)).size > 100000);
    tracks.add(part.audio_url);
  }
  sequences.add(listening.sections.map(s => s.audio_url).join(","));
  const [one, two] = writing.sections.map(s => s.passage_content);
  assert(!/<[^>]*>/.test(one + two));
  assert(exam.category === "General" ? /letter/i.test(one) : /Country \||→/.test(one), exam.id);
  assert(one.includes("150") && two.includes("250"), exam.id);
  const [first, cue, last] = speaking.sections.map(s => s.passage_content);
  assert(first.includes("?") && last.includes("?") && cue.startsWith("Describe"), exam.id);
  assert.equal(cue.split("\n- ").length, 5);
  assert(!/<[^>]*>/.test(first + cue + last));
}
assert.equal(sequences.size, exams.length);
for (const skill of ["reading", "writing", "speaking"]) {
  const versions = exams.map(e => e.modules.find(m => m.skill === skill).sections.map(s => s.passage_content).join("|"));
  assert.equal(new Set(versions).size, exams.length, skill + " duplicate complete sets");
}
console.log("✓ All four skills, question links, keys, empty submissions and " + tracks.size + " audio files verified");

// 3. Verify Normalization & Answer Matching
const norm1 = normalizeAnswer("  The Central Library.  ");
if (norm1 !== "central library") throw new Error(`Normalization failed for articles/spaces: ${norm1}`);

if (!isAnswerCorrect("True", ["TRUE", "T"])) throw new Error("T/F matching failed");
if (!isAnswerCorrect("8:30", ["8.30"])) throw new Error("Time format equivalence failed");
if (!isAnswerCorrect("  the green tree. ", ["Green Tree"])) throw new Error("Article/punctuation match failed");

console.log(`✓ String normalization & answer matcher verified`);

// 4. Verify Raw to Band Score Curves
const testCases = [
  { skill: "listening", raw: 39, expected: 9.0, category: "Academic" },
  { skill: "listening", raw: 35, expected: 8.0, category: "Academic" },
  { skill: "listening", raw: 30, expected: 7.0, category: "Academic" },
  { skill: "listening", raw: 23, expected: 6.0, category: "Academic" },
  { skill: "reading", raw: 34, expected: 7.5, category: "Academic" },
  { skill: "reading", raw: 34, expected: 7.0, category: "General" }, // General vs Academic curve distinction
  { skill: "reading", raw: 39, expected: 9.0, category: "Academic" },
  { skill: "reading", raw: 39, expected: 8.5, category: "General" },
];

for (const tc of testCases) {
  const band = calculateIeltsBandScore(tc.raw, tc.skill, tc.category);
  if (band !== tc.expected) {
    throw new Error(`Band conversion failed for ${tc.skill} (${tc.category}) raw ${tc.raw}: got ${band}, expected ${tc.expected}`);
  }
}
console.log(`✓ Practice raw-to-band conversion curves verified (Academic vs General distinction)`);

// 5. Test Full Module Auto-Grading
const exam1 = exams[0];
if (!exam1) throw new Error("Could not find exam");
const readingMod = exam1.modules.find(m => m.skill === "reading");

// Simulate answers: answer first 35 correctly, rest blank
const simAnswers = {};
let correctExpected = 0;
readingMod.sections.forEach(s => {
  s.questions.forEach(q => {
    if (q.question_number <= 35) {
      simAnswers[q.question_number] = q.accepted_answers[0];
      correctExpected++;
    } else {
      simAnswers[q.question_number] = "";
    }
  });
});

const gradeResult = gradeExamModule(readingMod, simAnswers, "Academic");
if (gradeResult.summary.raw_score !== 35) {
  throw new Error(`Expected raw_score 35, got ${gradeResult.summary.raw_score}`);
}
if (gradeResult.summary.band_score !== 8.0) {
  throw new Error(`Expected band_score 8.0, got ${gradeResult.summary.band_score}`);
}
if (gradeResult.gradingResults.length !== 40) {
  throw new Error(`Expected 40 question results, got ${gradeResult.gradingResults.length}`);
}

console.log(`✓ Full module grading engine verified (Raw: ${gradeResult.summary.raw_score}/40, Band: ${gradeResult.summary.band_score})`);

console.log("\nALL VERIFICATIONS PASSED SUCCESSFULLY!");
