import test from "node:test";
import assert from "node:assert/strict";
import { gameCards, nextPractice, rememberMistake, reviewCard } from "../apps/web/lib/skills/game-practice.ts";
import { recordWordResult, getWordMastery } from "../apps/web/lib/skills/street-vibe-engine.ts";
import { getSherlockStage } from "../apps/web/data/skills/games/sherlock-detective-curriculum.ts";
import { matchSherlockSpeech } from "../apps/web/data/skills/games/sherlock-story.ts";
import { getStageRequirements } from "../apps/web/lib/skills/writing-evaluator.ts";

const tiers = ["A1","A2","B1","B2","C1","C2"];
const skills = ["speaking","listening","grammar","vocabulary","writing","reading"];
function storage(t) {
  const values = new Map();
  globalThis.window = {dispatchEvent() {}, localStorage: {
    getItem: key => values.get(key) ?? null,
    setItem: (key,value) => values.set(key,value),
    removeItem: key => values.delete(key),
  }};
  t.after(() => { delete globalThis.window; });
  return owner => values.set("endoora_active_user_id",owner);
}

test("all 36 skill tiers isolate mistakes, schedule recall once and reset after relapse", t => {
  const login = storage(t);
  login("alpha");
  for (const cefr of tiers) {
    for (const skill of skills) {
      const exercise = {skill, cefr, stage:2, key:"k", prompt:"cue", answer:"answer", hint:"hint"};
      rememberMistake(exercise);
      rememberMistake(exercise);
      const cards = gameCards(cefr, skill);
      assert.equal(cards.length,1);
      const [card] = cards;
      assert.equal(card.lapseCount,2);
      assert.equal(nextPractice(cards,1,{2:23}), undefined);
      assert.equal(nextPractice(cards,3,{1:75}), 2);
      assert.equal(reviewCard(card.id,true).intervalDays,3);
      assert.equal(reviewCard(card.id,true),undefined);
      rememberMistake(exercise);
      assert.equal(reviewCard(card.id,false).intervalDays,1);
    }
    assert.equal(gameCards(cefr).length,6);
  }
  recordWordResult("book",false);
  assert.equal(getWordMastery("book"),"bounty");
  login("beta");
  assert.equal(getWordMastery("book"),"learning");
  assert.equal(gameCards("A1").length,0);
  login("alpha");
  assert.equal(gameCards("A1").length,6);
  assert.equal(nextPractice([],4,{1:71,2:64,3:95}),2);
});

test("writing length progression and spoken model answers across 60 stages", () => {
  let words = 0;
  for (const tier of tiers) for (let n=1;n<=10;n++) {
    const req = getStageRequirements(tier,n);
    assert.ok(req.minWords >= words,tier+" "+n);
    words = req.minWords;
    for (const task of getSherlockStage(n,tier).tasks) {
      assert.equal(matchSherlockSpeech(task,"").accepted,false);
      assert.equal(matchSherlockSpeech(task,task.idealVoiceResponseEn).matched,task.targetKeywords.length);
      for (const distractor of task.fallbackChoices.slice(1)) {
        assert.equal(matchSherlockSpeech(task,distractor).accepted,false,distractor);
      }
      for (const alt of task.alternativeResponsesEn) {
        assert.equal(matchSherlockSpeech(task,alt.phraseEn).accepted,true,alt.phraseEn);
      }
    }
  }
});

test("a question stem alone cannot pass and equivalent spoken contractions are accepted", () => {
  const tasks = getSherlockStage(1,"A1").tasks;
  assert.equal(matchSherlockSpeech(tasks[1],"Where was the umbrella?").accepted,false);
  assert.equal(matchSherlockSpeech(tasks[0],"What's the girl's name?").matched,2);
  assert.equal(matchSherlockSpeech(tasks[1],"She was not kidnapped from school.").accepted,false);
});
