import assert from "node:assert/strict";

const counts = { A1: 12, A2: 14, B1: 16, B2: 16, C1: 14, C2: 12 };
const preview = process.argv.includes("--practice-data");
const exercises = [];
const names = new Set();
const ids = new Set();
let total = 0;
for (const [level, count] of Object.entries(counts)) {
  const code = level.toLowerCase();
  const data = await import('../apps/web/data/culture/levels-' + code + '.ts');
  const lessons = data[level + "_CULTURE_LESSONS"];
  const project = data[level + "_CAPSTONE"];
  assert.equal(lessons.length, count, level);
  assert.equal(project.id, code + "-capstone");
  assert.ok(project.scenarios.length && project.checklistFa.length);
  assert.equal(new Set(project.scenarios.map(s => s.id)).size, project.scenarios.length);
  for (const [index, item] of lessons.entries()) {
    const id = code + "-" + String(index + 1).padStart(2, "0");
    assert.equal(item.id, id);
    assert.equal(item.level, level, id);
    assert.equal(item.lessonNumber, index + 1, id);
    assert.equal(item.globalNumber, ++total, id);
    assert.ok(!ids.has(id) && !names.has(item.titleEn), id);
    ids.add(id);
    names.add(item.titleEn);
    const { situation, culturalContext, pronunciation, roleplay, independentTask, notebookTemplate } = item;
    assert.ok(item.titleFa && item.titleEn && item.culturalThemes.length, id);
    assert.ok(situation.dialogue.length >= 4 && situation.observationQuestionFa, id);
    assert.ok(situation.dialogue.every(line => line.textEn && line.translationFa && line.speaker), id);
    assert.ok(item.functionalPhrases.length >= 3 && item.functionalPhrases.every(p => p.phraseEn && p.meaningFa && p.exampleEn), id);
    assert.ok(culturalContext.coreNormFa && culturalContext.exceptionsFa && culturalContext.quiz.length, id);
    for (const q of culturalContext.quiz) {
      assert.ok(q.promptEn && q.promptFa && q.options.length >= 2, id);
      assert.equal(q.options.filter(o => o.isBest).length, 1, id + " " + q.id);
      assert.ok(q.options.every(o => o.textEn && o.feedbackFa), id);
    }
    assert.ok(pronunciation.reductions.length && pronunciation.drillSentences.length, id);
    assert.ok(roleplay.roles.length >= 2 && roleplay.roles.every(r => r.turns.length && r.turns.every(t => t.partnerEn && t.sampleReplyEn && t.hintFa)), id);
    for (const list of [roleplay.roles, culturalContext.quiz]) {
      assert.equal(new Set(list.map(r => r.id)).size, list.length, id);
    }
    assert.ok(independentTask.taskFa && independentTask.checklistFa.length && independentTask.targetMinutes > 0, id);
    assert.equal(Object.keys(notebookTemplate).length, 9, id);
    assert.ok(Object.values(notebookTemplate).every(v => v.trim()), id);
    if ((total >= 23 && total <= 26) || (total >= 37 && total <= 42) ||
        (total >= 51 && total <= 58) || (total >= 82 && total <= 84)) {
      assert.equal(situation.dialogue.length, 8, id);
      assert.ok(new Set(situation.dialogue.map(line => line.speaker)).size >= 2, id);
      assert.equal(culturalContext.quiz.length, 2, id);
      assert.ok(pronunciation.reductions.length >= 2 && roleplay.roles.every(r => r.turns.length >= 3), id);
      exercises.push({id, goal: notebookTemplate.goal, task: independentTask.taskFa,
        answers: culturalContext.quiz.map(q => q.options.find(o => o.isBest).textEn)});
    }
  }
  if (!preview) console.log("PASS", level, count, "lessons and final project");
}
assert.equal(total, 84);
assert.equal(exercises.length, 21);
if (preview) console.log(JSON.stringify(exercises));
else console.log("PASS 84 unique sequential lessons and all seven activities");
