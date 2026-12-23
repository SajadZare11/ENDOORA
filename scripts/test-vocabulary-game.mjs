import test from "node:test";
import assert from "node:assert/strict";
import { STREET_VIBE_STAGES } from "../apps/web/data/skills/games/street-vibe-data.ts";
import { getScenarioForStage } from "../apps/web/data/skills/games/continuous-dialogues.ts";
import { getShuffledCascadePairs, refillCascade } from "../apps/web/data/skills/games/website-books-vocab.ts";
import { getSkillStageBriefing } from "../apps/web/data/skills/games/skill-stage-briefings.ts";
import { getSkillLevels } from "../apps/web/data/skills/games/game-data.ts";
import { vocabularyStage } from "../apps/web/data/skills/games/vocabulary-game.ts";
import { getVocabStagePassThreshold, vocabularyResult } from "../apps/web/lib/skills/vocabulary-rules.ts";
import { CEFR_ORDER, getStageBestTime, loadAllSkillsProgress, recordVocabRushCompletion, recordSpeedDialogueCompletion } from "../apps/web/lib/skills/game-storage.ts";

const unique = values => assert.equal(new Set(values).size, values.length);

test("all ten city visits have their own prompts, trays and four-turn endings", () => {
  const prompts = [], requests = [];
  for (const stage of STREET_VIBE_STAGES) {
    assert.equal(stage.wave1Items.length, 6);
    assert.equal(stage.wave2Items.length, 3);
    assert.equal(stage.wave3Boss.turns.length, 4);
    for (const question of [...stage.wave1Items, ...stage.wave3Boss.turns, stage.vaultQuestion]) {
      assert.equal(question.playerTemplate.split("___").length, 2);
      prompts.push(question.npcLine);
      unique(question.options.map(o => o.text.toLowerCase()));
      const correct = question.options.filter(o => o.isCorrect);
      assert.equal(correct.length, 1);
      if ("fullSentenceText" in question) {
        assert.equal(question.playerTemplate.replace("___", correct[0].text), question.fullSentenceText);
      }
    }
    for (const tray of stage.wave2Items) {
      requests.push(tray.npcRequestLine);
      unique(tray.trayItems.map(t => t.id));
      unique(tray.targetItemIds);
      assert.equal(tray.targetItemIds.length, 2);
      for (const id of tray.targetItemIds) assert.ok(tray.trayItems.find(t => t.id === id), tray.id);
    }
  }
  unique(prompts);
  unique(requests);
});

for (const cefr of CEFR_ORDER) {
  test(cefr + " map, briefing and playable content agree at every stage", () => {
    const levels = getSkillLevels("vocabulary", cefr);
    assert.equal(levels.length, 10);
    const titles = [];
    for (const level of levels) {
      const n = level.levelNumber;
      const content = vocabularyStage(cefr, n);
      const briefing = getSkillStageBriefing("vocabulary", cefr, n);
      assert.equal(briefing.titleFa, content.titleFa);
      assert.equal(briefing.titleEn, content.titleEn);
      assert.ok(briefing.missionFa && briefing.contextFa);
      titles.push(briefing.titleFa);
      if (cefr === "A1") {
        assert.equal(content.titleFa, STREET_VIBE_STAGES[n-1].titleFa);
      } else if (cefr.startsWith("C")) {
        const scenario = getScenarioForStage(cefr, n);
        assert.equal(scenario.stageNumber, n);
        assert.equal(scenario.titleFa, content.titleFa);
        assert.deepEqual(scenario.turns.map(t => t.turnIndex), [0, 1, 2, 3]);
        assert.ok(scenario.turns.every(t => t.partnerPrompt && t.correctComeback && t.targetIdiom && t.contextFa));
        assert.ok(scenario.distractorPool.length >= 2);
        unique([...scenario.turns.map(t => t.correctComeback), ...scenario.distractorPool]);
      } else {
        const pool = getShuffledCascadePairs(cefr, n);
        assert.equal(pool.length, 12);
        assert.ok(pool.every(p => p.stageGroup === Math.ceil(n/2) && p.english === p.audioText && p.match));
        unique(pool.flatMap(p => [p.english.toLowerCase(), (p.synonym || p.match).toLowerCase()]));
        let board = pool.slice(0, 8), reserve = pool.slice(8);
        for (let i = 0; i < 100; i++) {
          const count = i % 3 ? 1 : 2;
          const next = refillCascade(cefr, n, board.map(p => p.id), reserve, count);
          assert.equal(next.replacements.length, count);
          unique([...board, ...next.replacements, ...next.reserve].map(p => p.id));
          board = [...board.slice(count), ...next.replacements];
          reserve = next.reserve;
        }
      }
    }
    unique(titles);
  });
}

test("all 60 stages reject failure and locked attempts, then award the displayed result on success", () => {
  const mem = new Map();
  globalThis.window = {localStorage: {getItem:k=>mem.get(k)??null, setItem:(k,v)=>mem.set(k,v)}};
  try {
    for (const cefr of CEFR_ORDER) {
      const progress = () => loadAllSkillsProgress().vocabulary[cefr];
      const save = (n, pass) => {
        const correct = cefr === "A1" ? (pass ? 10 : 9)
          : cefr.startsWith("C") ? 4 : getVocabStagePassThreshold(n) - (pass ? 0 : 1);
        const attempts = cefr === "A1" ? 13 : cefr.startsWith("C") ? (pass ? 5 : 6) : correct + 1;
        const result = vocabularyResult(cefr, n, correct, attempts);
        assert.equal(result.passed, pass);
        const outcome = cefr.startsWith("C")
          ? recordSpeedDialogueCompletion("vocabulary", cefr, n, pass ? 30 : 10, result.accuracy, correct, attempts, 120)
          : recordVocabRushCompletion("vocabulary", cefr, n, 1500, result.accuracy, correct, attempts, 120, result);
        return {result, outcome};
      };
      assert.equal(save(2,true).outcome.xpEarned, 0);
      for (let n=1; n<=10; n++) {
        const before = progress();
        assert.equal(save(n,false).outcome.xpEarned, 0);
        assert.deepEqual(progress(), before);
        assert.equal(getStageBestTime("vocabulary",cefr,n), 0);
        const {result, outcome} = save(n,true);
        assert.ok(outcome.xpEarned > 0);
        const after = progress();
        assert.equal(after.stars[n],result.stars);
        assert.equal(after.highScores[n],result.accuracy);
        assert.equal(after.totalXp,before.totalXp+outcome.xpEarned);
        assert.equal(after.unlockedLevel,Math.min(n+1,10));
        if (cefr.startsWith("C")) assert.equal(getStageBestTime("vocabulary",cefr,n), 30);
      }
    }
  } finally { delete globalThis.window; }
});
