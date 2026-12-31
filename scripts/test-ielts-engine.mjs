import { createNewAttempt, listAttemptsFromStorage, readRoomDraft, saveAttemptToStorage } from "../apps/web/lib/ielts-state.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import recordings from "../apps/web/data/ielts/papers.json" with { type: "json" };

import productive from "../apps/web/data/ielts/productive-papers.json" with { type: "json" };
import readings from "../apps/web/data/ielts/reading-papers.json" with { type: "json" };
import editions from "./ielts-reading-sources.json" with { type: "json" };

const readingAudit = new Map(readFileSync(new URL("./ielts-reading-review.csv", import.meta.url), "utf8")
  .trim().split(/\r?\n/).slice(1).map(row => {
    const [exam, ...fields] = row.split(",");
    return [exam, fields];
  }));
const seenReading = new Set();
const readingPages = new Set();
function checkReading(exam, reading, book, paper) {
  const general = exam.category === "General";
  const edition = book + (general ? "G" : "A");
  const code = edition + paper;
  assert(!seenReading.has(code), code);
  seenReading.add(code);
  const source = editions[edition];
  const test = source.tests[paper - 1];
  const label = book === 12 ? paper + 4 : paper;
  assert.equal(reading.reading_source, "Cambridge IELTS " + book + " · Test " + label +
    (general ? " · General Training" : " · Academic"));
  assert.equal(reading.duration_minutes, 60);
  const parts = readings[code];
  assert.deepEqual(parts.map(p => p.key), test.keys);
  const bundle = digest(JSON.stringify([code, source.sha256, test.boundaries, test.keyPages,
    parts.map(p => [p.key, p.pages])]));
  assert.deepEqual(readingAudit.get(exam.id), [edition, String(label),
    ...test.boundaries.slice(0, 3).map((n, i) => n + "-" + (code === "20A1" && i === 1 ? 16 : test.boundaries[i+1]-1)),
    test.keyPages.join("+"), String(parts.flatMap(p => p.pages).length), bundle], code);
  const expected = {};
  const symbols = new Map([["t","TRUE"],["f","FALSE"],["ng","NOT GIVEN"],["y","YES"],["n","NO"]]);
  let number = 0;
  for (const [i, section] of reading.sections.entries()) {
    assert.equal(section.questions.length, (general ? [14,13,13] : [13,13,14])[i]);
    assert.equal(section.paper_pages.length, parts[i].pages.length);
    assert.equal(section.paper_pages.length, test.boundaries[i+1]-test.boundaries[i]+Number(code==="20A1" && i===1));
    section.paper_pages.forEach((url, j) => {
      assert.equal(url, "/ielts-papers/reading/" + [code,i+1,j+1].join("-") + ".webp");
      assert(!readingPages.has(url));
      readingPages.add(url);
      assert.equal(digest(readFileSync(new URL("../apps/web/public" + url, import.meta.url))), parts[i].pages[j], url);
    });
    let pos = 0;
    for (const entry of test.keys[i].split(" ")) {
      const group = entry.split("&");
      const first = number + 1;
      for (const token of group) {
        const q = section.questions[pos++];
        assert.equal(q.question_number, ++number);
        assert.equal(q.answer_group, group.length === 2 ? first : undefined);
        const key = symbols.get(token) ?? token.split("/")[0].replaceAll("_", " ");
        assert.equal(q.accepted_answers[0], key, q.id);
        expected[number] = key;
        for (const alt of q.accepted_answers) {
          assert.equal(gradeExamModule(reading, {[number]: " " + alt.toUpperCase() + " "}, exam.category).summary.raw_score, 1, q.id);
        }
      }
    }
  }
  const score = answers => gradeExamModule(reading, answers, exam.category).summary;
  const partial = {};
  for (let raw = 0; raw <= 40; raw++) {
    if (raw) partial[raw] = expected[raw];
    const summary = score(partial);
    assert.equal(summary.raw_score, raw);
    assert.equal(summary.band_score, raw ? calculateIeltsBandScore(raw, "reading", exam.category) : 0);
  }
  for (const q of reading.sections.flatMap(s => s.questions)) {
    const n = q.question_number;
    if (q.answer_group !== n) continue;
    assert.equal(score({...expected, [n]:expected[n+1], [n+1]:expected[n]}).raw_score, 40);
    assert.equal(score({...expected, [n+1]:expected[n]}).raw_score, 39);
    assert.equal(score({[n+1]:expected[n]}).raw_score, 1);
  }
}

const digest = value => createHash("sha256").update(value).digest("hex");
const audioHashes = new Set(), sheets = new Set(), listeningKeys = new Set();
import { gradeExamModule, normalizeAnswer, isAnswerCorrect, calculateIeltsBandScore, mapBandToCEFR } from "../apps/web/lib/ielts-grading.ts";
import { ALL_IELTS_EXAMS, getIeltsExamById, filterIeltsExams } from "../apps/web/data/ielts/index.ts";

console.log("=== RUNNING IELTS ENGINE INTEGRATION VERIFICATION ===");

// 1. Verify Exam Count
import { candidateCatalog, markingData } from "./export-ielts-candidates.mjs";
import { markedModule } from "../apps/web/app/(learner)/ielts/score/marked-module.ts";
import marking from "../apps/web/app/(learner)/ielts/score/marking.json" with { type: "json" };
import candidates from "../apps/web/data/ielts/candidate.json" with { type: "json" };
const exams = ALL_IELTS_EXAMS;
assert.equal(JSON.stringify(marking), JSON.stringify(markingData(exams)), "Regenerate server marking data");
// Client assets, server grading and review links must refer to the same edition.
import keyBank from "../apps/api/ielts/skill_keys.json" with { type: "json" };
import evidence from "../apps/web/app/(learner)/ielts/score/evidence.json" with { type: "json" };
assert.equal(exams.length, 50);
assert.equal(Object.keys(keyBank).length, exams.length);
const layouts = new Set();
let checkedVariants = 0;
for (const exam of exams) {
  assert.equal(keyBank[exam.id].category, exam.category);
  for (const mod of exam.modules.filter(m => ["listening","reading"].includes(m.skill))) {
    const candidate = candidates.find(e => e.id === exam.id).modules.find(m => m.skill === mod.skill);
    const marked = markedModule(candidate);
    const fields = m => m.sections.flatMap(s => s.questions.map(q =>
      [q.id, q.question_number, q.accepted_answers, q.passage_reference, q.transcript_timestamp]));
    assert.deepEqual(fields(marked), fields(mod));
    assert.ok(candidate.sections.every(s => s.questions.every(q => !("accepted_answers" in q))));
    assert.deepEqual(keyBank[exam.id][mod.skill],
      mod.sections.flatMap(section => section.questions.map(q=>[q.answer_group ?? 0,q.accepted_answers])));
    for (const q of mod.sections.flatMap(section => section.questions)) {
      const single = value => gradeExamModule(mod, {[q.question_number]: value}, exam.category);
      for (const key of q.accepted_answers) {
        const result = single(key);
        assert.equal(result.summary.raw_score, 1, q.id + " " + key);
        assert.equal(result.gradingResults[q.question_number - 1].is_correct, true, q.id);
        checkedVariants++;
      }
      assert.equal(single("invalid fixture answer").summary.raw_score, 0, q.id);
    }
    for (const section of mod.sections) {
      const stem = section.paper_pages[0].split("/").at(-1).replace(/-1\.webp$/, "");
      const refs = evidence[mod.skill][stem];
      assert.equal(refs?.length, section.questions.length, stem);
      for (const item of refs) {
        if (mod.skill === "reading") {
          const [page,kind] = item;
          assert(Number.isInteger(page) && page >= 0 && page <= section.paper_pages.length, stem);
          if (page) assert(["term","possible","question"].includes(kind), JSON.stringify(item));
        } else {
          assert(Number.isInteger(item) && item >= 0 && item < mod.duration_minutes*60, stem);
        }
      }
      for (const url of section.paper_pages) {
        const name = url.split("/").at(-1).replace(".webp", ".json");
        if (layouts.has(name)) continue;
        layouts.add(name);
        const layout = JSON.parse(readFileSync(new URL("../apps/web/public/ielts-papers/layout/" + name, import.meta.url), "utf8"));
        assert(layout.width > 0 && layout.height > 0 && layout.lines.length, name);
        for (const line of layout.lines) for (const [text,x,y,w,h] of line) {
          assert(typeof text === "string" && x>=0 && y>=0 && w>=0 && h>=0 &&
            x+w<=layout.width+1 && y+h<=layout.height+1, name);
        }
      }
    }
  }
}
assert.equal(layouts.size, 900);
console.log("Accepted answer variants checked individually:", checkedVariants);
console.log("✓ 900 text layers, 4,000 question references and server answer keys checked");
const safe = JSON.stringify(candidates);
assert(safe === JSON.stringify(candidateCatalog(exams)), "Regenerate candidate.json with scripts/export-ielts-candidates.mjs --write");
assert(!/"(?:accepted_answers|explanation|transcript|correct_answers|key)":/.test(safe));
if (exams.length < 30) {
  throw new Error(`Expected at least 30 exams, got ${exams.length}`);
}
console.log(`✓ ${exams.length} Mock exams verified in catalog (Goal: 30-50 tests)`);

assert.equal(filterIeltsExams({ searchQuery: "Cambridge IELTS 12 Test 5" })[0].id, "c12-acad-t1");
assert.equal(filterIeltsExams({ searchQuery: "Cambridge IELTS 20 Test 1" })[0].id, "rec-actual-acad-05");
const bookletKeys = readFileSync(new URL("./ielts-listening-keys.txt", import.meta.url), "utf8")
  .split(/\r?\n/).filter(line => line && !line.startsWith("#"));
assert.equal(bookletKeys.length, 40);
assert.equal(Object.keys(recordings).length, bookletKeys.length);
for (const line of bookletKeys) {
  const [id, , widths, ...keys] = line.split(/\s+/);
  assert.deepEqual(recordings[id].map(part => part.key), keys.join(" ").split(" | "), id);
  assert.equal(recordings[id].map(part => part.pages.length).join(""), widths, id);
}
// This snapshot is independent of the import script. Recheck the audio and
// question booklet together before updating an entry when an edition changes.
const reviewed = new Map();
const reviewRows = readFileSync(new URL("./ielts-listening-review.csv", import.meta.url), "utf8")
  .trim().split(/\r?\n/).slice(1);
for (const row of reviewRows) {
  const [file, volume, test, part, first, last, , , , seconds, rank, hash] = row.split(",");
  assert.equal(rank, "1", file);
  assert.equal(+first, +part * 10 - 9);
  assert.equal(+last, +part * 10);
  assert(!reviewed.has(file));
  reviewed.set(file, { volume: +volume, test: +test, part: +part, seconds: +seconds, hash });
}
assert.equal(reviewed.size, 160);
const tracks = new Set();
const sequences = new Set();
const ids = new Set();
for (const exam of exams) {
  assert.equal(getIeltsExamById(exam.id), exam);
  assert(!ids.has(exam.id));
  ids.add(exam.id);
  const [listening, reading, writing, speaking] = exam.modules;
  for (const section of [...writing.sections, ...speaking.sections]) {
    assert(section.passage_content.trim().length <= 2600, section.id);
  }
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
          if (section.paper_pages) continue;
          const source = section.passage_content;
          assert(q.accepted_answers.some(k => source.toLowerCase().includes(k.toLowerCase())), q.id);
        } else if (["matching_headings", "multiple_choice"].includes(q.question_type)) {
          const choices = q.options.map(o => typeof o === "string" ? o.split(")")[0] : o.id);
          assert(choices.includes(key), q.id);
          assert.equal(new Set(choices).size, choices.length);
          if (q.question_number === 40 && q.question_type === "multiple_choice") {
            assert.deepEqual(choices, ["A", "B", "C", "D"]);
            assert(section.passage_content.includes(q.passage_reference), q.id);
          }
        }
        assert(!q.prompt.includes("regarding Question"), q.id);
      }
    }
    assert.equal(gradeExamModule(mod, answers, exam.category).summary.raw_score, 40);
    const blank = gradeExamModule(mod, {1: "   "}, exam.category);
    assert.equal(blank.summary.raw_score, 0);
    assert.equal(blank.summary.band_score, 0);
    assert.equal(gradeExamModule(mod, {1: "wrong"}, exam.category).summary.band_score, 1);
  }
  const code = listening.id.match(/^c(\d+)-(?:acad|gen)-t(\d+)-listening$/);
  const recent = Number(listening.id.match(/acad-0(\d)-listening$/)?.[1]);
  const book = code ? Number(code[1]) : recent === 5 ? 20 : 19;
  const paper = code ? Number(code[2]) : recent === 5 ? 1 : recent;
  checkReading(exam, reading, book, paper);
  const source = recordings[book + "." + paper];
  assert.equal(listening.listening_source, "Cambridge IELTS " + book + " · Test " + (book === 12 ? paper + 4 : paper));
  const canonical = Object.fromEntries(listening.sections.flatMap(s=>s.questions.map(q=>[q.question_number, q.accepted_answers[0]])));
  // Sweep every possible raw mark. Wrong and omitted answers both lose the point,
  // but a wholly blank submission has a different status from 40 wrong answers.
  const partial = {};
  for (let raw = 0; raw <= 40; raw++) {
    if (raw) partial[raw] = canonical[raw];
    const result = gradeExamModule(listening, partial, exam.category);
    assert.equal(result.summary.raw_score, raw);
    assert.equal(result.summary.band_score, raw ? calculateIeltsBandScore(raw, "listening") : 0);
    for (let part = 1; part <= 4; part++) {
      const expected = Math.min(10, Math.max(0, raw - 10 * (part - 1)));
      assert.equal(result.gradingResults.filter(r => r.section_number === part && r.is_correct).length, expected);
    }
  }
  for (const part of listening.sections) {
    assert.equal(part.questions.length, 10);
    const recording = source[part.section_number - 1];
    const prefix = "/ielts-papers/" + [book, paper, part.section_number].join("-");
    assert(recording.seconds >= 300 && recording.seconds < 600);
    const stem = [book, paper, part.section_number].join("-");
    assert.deepEqual(reviewed.get(stem + ".mp3"), {
      volume: book, test: book === 12 ? paper + 4 : paper, part: part.section_number,
      seconds: recording.seconds,
      hash: digest(JSON.stringify([stem, recording.audio, recording.pages, recording.key])),
    }, "Listening material changed since review: " + stem);
    assert.equal(part.audio_url, prefix + ".mp3");
    assert.equal(digest(readFileSync(new URL("../apps/web/public" + part.audio_url, import.meta.url))), recording.audio);
    assert.equal(part.paper_pages.length, recording.pages.length);
    assert(part.paper_pages.length > 0);
    part.paper_pages.forEach((url,i)=>{
      assert.equal(url,prefix + "-" + (i + 1) + ".webp");
      assert.equal(digest(readFileSync(new URL("../apps/web/public" + url, import.meta.url))), recording.pages[i]);
      sheets.add(url);
    });
    for (const q of part.questions) {
      const n = q.question_number;
      for (const key of q.accepted_answers) {
        const variant = gradeExamModule(listening, {[n]: key}, exam.category);
        assert.equal(variant.summary.raw_score, 1, q.id + " " + key);
      }
      if (q.answer_group !== n) continue;
      for (const value of [canonical[n], canonical[n+1]]) {
        for (const pos of [n, n+1]) {
          assert.equal(gradeExamModule(listening, {[pos]: value}, exam.category).summary.raw_score, 1);
        }
      }
      const swapped = {...canonical, [n]:canonical[n+1], [n+1]:canonical[n]};
      assert.equal(gradeExamModule(listening, swapped, exam.category).summary.raw_score,40);
      assert.equal(gradeExamModule(listening, {...swapped, [n]:canonical[n]}, exam.category).summary.raw_score,39);
    }
    audioHashes.add(recording.audio);
    listeningKeys.add(part.questions.map(q => q.accepted_answers[0]).join("|"));
    tracks.add(part.audio_url);
  }
  sequences.add(listening.sections.map(s => s.audio_url).join(","));
  const [one, two] = writing.sections.map(s => s.passage_content);
  assert(!/<[^>]*>/.test(one + two));
  const codeWS = book + (exam.category === "General" ? "G" : "A") + paper;
  const taskPaper = productive[codeWS];
  assert.deepEqual(taskPaper.speaking.map(q => q.length), [4,5,6]);
  assert.deepEqual(taskPaper.writing, [one,two]);
  if (exam.category === "General") assert(/letter|email/i.test(one), exam.id);
  for (const [i, section] of [...writing.sections, ...speaking.sections].entries()) {
    const path = "/ielts-papers/tasks/" + codeWS + "-" + (i + 1) + ".webp";
    assert.deepEqual(section.paper_pages, [path]);
    assert.equal(digest(readFileSync(new URL("../apps/web/public" + path, import.meta.url))), taskPaper.hashes[i], path);
  }
  assert(one.includes("150") && two.includes("250"), exam.id);
  const [first, cue, last] = speaking.sections.map(s => s.passage_content);
  assert(first.includes("?") && last.includes("?") && cue.startsWith("Describe"), exam.id);
  assert.equal(cue.split("\n- ").length, 5);
  assert(cue.split("\n- ").every(line => line.trim()), exam.id);
  assert(!/<[^>]*>/.test(first + cue + last));
}
const listeningScore = (id, n, answer) => gradeExamModule(getIeltsExamById(id).modules[0], {[n]: answer}, "Academic").summary.raw_score;
assert.equal(listeningScore("c10-acad-t3", 4, "۰۸:۳۰"), 1);
assert.equal(listeningScore("c10-acad-t3", 4, "8.3"), 0);
assert.equal(listeningScore("c10-acad-t1", 2, "the newspaper"), 0);
assert.equal(listeningScore("c10-acad-t1", 7, "$2020"), 0);
assert.equal(listeningScore("c11-acad-t2", 10, "7788136711"), 0);
assert.equal(listeningScore("c10-acad-t1", 7, "۲٬۰۲۰"), 1);
assert.equal(listeningScore("c10-acad-t1", 7, "20"), 0);
assert.equal(listeningScore("c11-acad-t1", 2, "£ ۱۱۵"), 1);
assert.equal(listeningScore("c11-acad-t1", 2, "$115"), 0);
assert.equal(listeningScore("rec-actual-acad-03", 3, "half three"), 1);
assert.equal(listeningScore("rec-actual-acad-03", 3, "3"), 0);
assert.equal(readingAudit.size, 50);
assert.equal(seenReading.size, 50);
assert.equal(Object.keys(readings).length, 50);
assert.equal(readingPages.size, 645);
const readingScore = (id, answers) => {
  const exam = getIeltsExamById(id);
  return gradeExamModule(exam.modules[1], answers, exam.category).summary.raw_score;
};
assert.equal(readingScore("c11-acad-t3", {15:"True",16:"Not Given"}), 2);
assert.equal(readingScore("c17-acad-t4", {28:"E"}), 1);
assert.equal(readingScore("c17-acad-t4", {28:"F",29:"False",33:"No"}), 0);
assert.equal(readingScore("c10-acad-t2", {23:"books"}), 0);
assert.equal(readingScore("c10-acad-t2", {23:"activities and books"}), 1);
assert.equal(readingScore("c15-acad-t4", {7:"bark"}), 0);
assert.equal(readingScore("c15-acad-t4", {7:"bark and leaves"}), 1);
assert.equal(readingScore("c16-acad-t4", {12:"the architect's name"}), 0);
assert.equal(readingScore("c16-acad-t4", {12:"architect’s name"}), 1);
assert.equal(readingScore("c18-acad-t1", {2:"۱٬۰۰۰ kg"}), 1);
assert.equal(readingScore("rec-actual-acad-05", {31:"B",32:"G",33:"F",34:"E",35:"D"}), 5);
for (const [n, band] of [[15,5],[23,6],[30,7],[35,8]]) {
  assert.equal(calculateIeltsBandScore(n, "reading", "Academic"), band);
  assert.equal(calculateIeltsBandScore(n, "reading", "General"), band-1);
}
console.log("Verified 50 unique Reading papers, 645 page images, all 2,000 keys and 2,050 raw scores.");
assert.equal(sequences.size, 40);
for (const set of [tracks, audioHashes, listeningKeys]) assert.equal(set.size, 160);
console.log("Verified " + sheets.size + " question sheet images, 40 distinct papers and 10 shared General Training mappings.");
for (const skill of ["reading", "writing"]) {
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
  { skill: "reading", raw: 34, expected: 6.5, category: "General" },
  { skill: "reading", raw: 35, expected: 7.0, category: "General" }, // General vs Academic curve distinction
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
const listeningMod = exam1.modules[0];
assert.equal(gradeExamModule(listeningMod, {1: "DW30 7YZ", 2: "24th April", 3: "dentist"}).summary.raw_score, 3);
assert.equal(gradeExamModule(listeningMod, {1: "Wilson", 2: "April"}).summary.raw_score, 0);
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

for (const [key, answer, expected] of [
  ["garden", " The Garden! ", true], ["60", "£۶۰", true],
  ["6.5", "٦٫٥٠", true], ["8:30", "08.30", true],
  ["8:30", "8.3", false], ["25", "-25", false],
  ["25", "2.5e1", false], ["garden", "", false],
  ["garden", "constructor", false], ["garden", "__proto__", false],
]) assert.equal(isAnswerCorrect(answer, [key]), expected, answer);

const lowerBand = gradeExamModule(readingMod, {...simAnswers, 35: ""}, "General");
assert.equal(lowerBand.summary.band_score, 6.5);
assert(!lowerBand.recommendations.some(line => line.includes("۸ به بالا")));

const storage = new Map();
let deniedKey = "";
globalThis.window = { localStorage: {
  getItem(key) { return storage.get(key) ?? null; },
  setItem(key, value) { if (!deniedKey || !key.endsWith(deniedKey)) storage.set(key, value); },
  removeItem(key) { storage.delete(key); },
}};
try {
  const guest = createNewAttempt(exam1, "reading", null);
  assert.equal(listAttemptsFromStorage(null)[0].id, guest.id);
  assert.equal(listAttemptsFromStorage("learner").length, 0);
  const completed = { ...guest, id: "final", status: "submitted" };
  for (deniedKey of ["ielts_attempt_final", "ielts_attempts_index"]) {
    assert.equal(saveAttemptToStorage(completed, "learner"), false);
    assert(!storage.has("endoora_u_learner__ielts_attempt_final"));
  }
  deniedKey = "";
  assert(saveAttemptToStorage(completed, "learner"));
  assert(saveAttemptToStorage(completed, "learner"));
  assert.equal(listAttemptsFromStorage("learner").length, 1);
  const draft = { question: 25, answers: {25: "garden"}, flagged: [25], secondsRemaining: 0 };
  storage.set("endoora_u_learner__draft", JSON.stringify(draft));
  assert.deepEqual(readRoomDraft("draft", "learner", 3600), draft);
  const timed = {...draft, deadline: Date.now() + 50000, playback: {part1:-1,part2:105.34}};
  storage.set("endoora_u_learner__draft", JSON.stringify(timed));
  assert.deepEqual(readRoomDraft("draft", "learner", 3600), timed);
  for (const invalid of [{deadline:"never"}, {deadline:Date.now()+7200000}, {playback:{part1:-2}}]) {
    storage.set("endoora_u_learner__draft", JSON.stringify({...timed,...invalid}));
    assert.equal(readRoomDraft("draft", "learner", 3600), null);
  }
  assert.equal(readRoomDraft("draft", "other", 3600), null);
  storage.set("endoora_u_learner__draft", JSON.stringify({...draft, secondsRemaining: 5000}));
  assert.equal(readRoomDraft("draft", "learner", 3600), null);
} finally {
  delete globalThis.window;
}
console.log("✓ Answer formats, band feedback, draft recovery, quota failure and account separation verified");

console.log("\nALL VERIFICATIONS PASSED SUCCESSFULLY!");
