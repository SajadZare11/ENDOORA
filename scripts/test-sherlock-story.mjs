import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { getSherlockStage } from "../apps/web/data/skills/games/sherlock-detective-curriculum.ts";
import {
  chooseSherlockPath, matchSherlockSpeech, resolveSherlockStage, reviewSherlockCase,
} from "../apps/web/data/skills/games/sherlock-story.ts";

// Independent answer key in episode order. Both A1 warehouse entrances work.
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const stageNumbers = level => level === "A1" ? [3, 5, 6, 7, 9] : [2, 5, 7, 9];
const weights = {
  A1: [15, 20, 10, 15, 40],
  A2: [20, 10, 30, 40],
  B1: [10, 30, 20, 40],
  B2: [10, 30, 25, 35],
  C1: [15, 25, 20, 40],
  C2: [10, 20, 35, 35],
};
const bestRoute = level => level === "A1" ? "bbaaa" : "aaaa";
const choice = (level, index, letter) =>
  "choice-" + (level === "A1" ? stageNumbers(level)[index] : index + 1) + letter;

function play(level, route) {
  const scenes = [];
  let saved = {};
  let index = 0;
  for (let n = 1; n <= 10; n++) {
    const stage = getSherlockStage(n, level);
    assert.equal(stage.levelNumber, n);
    if (stage.decisionPoint) {
      assert.equal(n, stageNumbers(level)[index]);
      const id = choice(level, index, route[index]);
      saved = chooseSherlockPath(stage, saved, id);
      assert.equal(saved[n], id);
      index++;
    }
    const scene = resolveSherlockStage(stage, JSON.parse(JSON.stringify(saved)));
    assert.ok(scene.cutscene.dialogues.length && scene.tasks.length >= 3, level + " episode " + n);
    assert.ok(existsSync(new URL("../apps/web/public" + scene.cutscene.imageSrc, import.meta.url)), scene.cutscene.imageSrc);
    for (const task of scene.tasks) {
      assert.equal(matchSherlockSpeech(task, task.idealVoiceResponseEn.replace(/[^a-z0-9' ]/gi, " ")).accepted, true, task.id);
      assert.ok(task.idealVoiceResponseEn && task.targetKeywords.length);
      assert.equal(task.fallbackChoices[0], task.idealVoiceResponseEn, task.id);
      assert.equal(new Set(task.fallbackChoices).size, task.fallbackChoices.length, task.id);
      for (const wrong of task.fallbackChoices.slice(1)) {
        assert.equal(matchSherlockSpeech(task, wrong).accepted, false, task.id + " " + wrong);
      }
    }
    const variant = stage.branchVariants?.find(v => Object.values(saved).includes(v.conditionChoiceId));
    if (variant) {
      assert.equal(scene.storyIntroFa, variant.storyIntroFa);
      if (variant.cutscene) assert.equal(scene.cutscene, variant.cutscene);
    }
    scenes[n] = scene;
  }
  return { scenes, saved };
}

for (const level of levels) {
  const steps = stageNumbers(level);
  test(level + " – all " + 2 ** steps.length + " complete routes", () => {
    for (let mask = 0; mask < 2 ** steps.length; mask++) {
      const route = steps.map((_, i) => mask & (1 << i) ? "b" : "a").join("");
      const { scenes, saved } = play(level, route);
      const review = reviewSherlockCase(level, saved);
      const points = steps.map((step, i) =>
        route[i] === bestRoute(level)[i] || (level === "A1" && step === 6) ? weights[level][i] : 0);
      const total = points.reduce((a, b) => a + b, 0);
      assert.equal(review.score, total);
      assert.equal(review.maxScore, 100);
      assert.deepEqual(review.breakdown.map(row => row.weight), weights[level]);
      assert.deepEqual(review.breakdown.map(row => row.points), points);
      const won = total >= 60;
      if (review.mistakes.length <= 1) assert.ok(won);
      if (won && total < 100) assert.equal(scenes[10].storyIntroFa, scenes[10].ending.climaxStoryFa);
      const expected = level === "A1"
        ? won ? "ending-2-girl-rescue" : "ending-1-vault-trap"
        : won ? "ending-1-case-solved" : "ending-2-case-failed";
      assert.equal(review.won, won, route);
      assert.equal(scenes[10].ending.endingType, expected, route);
      assert.ok(existsSync(new URL("../apps/web/public" + scenes[10].ending.imageSrc, import.meta.url)));
      if (!won) assert.doesNotMatch(scenes[10].ending.revealDialogueFa, /undefined/);
      for (const step of steps) {
        const incomplete = { ...saved };
        delete incomplete[step];
        const partial = reviewSherlockCase(level, incomplete);
        assert.equal(partial.missing, step);
        assert.equal(partial.won, false);
        assert.equal(resolveSherlockStage(getSherlockStage(10, level), incomplete).ending, undefined);
      }
    }
  });
  test(level + " – changing an earlier choice invalidates only later decisions", () => {
    const { saved } = play(level, bestRoute(level));
    for (const n of steps) {
      const stage = getSherlockStage(n, level);
      const other = stage.decisionPoint.choices.find(x => x.id !== saved[n]);
      assert.deepEqual(chooseSherlockPath(stage, saved, saved[n]), saved);
      const replay = chooseSherlockPath(stage, saved, other.id);
      assert.equal(replay[n], other.id);
      for (const step of steps) {
        if (step !== n) assert.equal(replay[step], step < n ? saved[step] : undefined);
      }
    }
    for (const invalid of [null, "abc", [], { 9: saved[9] }, { ...saved, [steps[0]]: saved[9] }]) {
      assert.deepEqual(reviewSherlockCase(level, invalid).decisions, {});
    }
  });
}

test("dialogue and outcomes respect the selected action even in mixed routes", () => {
  const line = scene => scene.tasks[0].idealVoiceResponseEn;
  const last = (level, route) => play(level, route).scenes[10].ending.climaxStoryEn;
  assert.match(line(play("A1", "abaaa").scenes[10]), /safe/i);
  assert.match(line(play("A2", "aaab").scenes[9]), /white wire/i);
  assert.match(last("A2", "baaa"), /black wire/i);
  assert.match(line(play("B1", "aaaa").scenes[7]), /medicine/);
  assert.match(line(play("B1", "bbbb").scenes[9]), /disconnect/i);
  assert.match(last("B1", "aaba"), /snow/);
  assert.match(line(play("B2", "bbbb").scenes[6]), /steam/);
  assert.match(last("B2", "abaa"), /axle/);
  assert.match(line(play("C1", "bbbb").scenes[7]), /Howard/);
  assert.match(last("C1", "abaa"), /disarm/);
  assert.match(last("C2", "aaab"), /handcuffs.*intact/);
  assert.match(last("C2", "aaba"), /falls.*damaged/);
});

test("weight rather than the number of correct decisions determines the result", () => {
  const result = route => reviewSherlockCase("B1", play("B1", route).saved);
  assert.equal(result("bbaa").score, 60);
  assert.equal(result("bbaa").won, true);
  assert.equal(result("aabb").score, 40);
  assert.equal(result("aabb").won, false);
  assert.equal(result("aaab").won, true);
  const nearly = reviewSherlockCase("B2", play("B2", "baab").saved);
  assert.equal(nearly.score, 55);
  assert.equal(nearly.won, false);
});

test("winning after a setback preserves the actual action and the available evidence", () => {
  const final = (level, route) => play(level, route).scenes[10];
  assert.match(final("A1", "bbaab").storyIntroFa, /اسکله/);
  assert.match(final("A2", "aaab").ending.climaxStoryEn, /white wire.*77/);
  assert.doesNotMatch(final("A2", "baaa").ending.climaxStoryFa, /۷۷/);
  assert.match(final("B1", "aaab").ending.climaxStoryEn, /coaches separate/);
  assert.match(final("B2", "aaab").ending.climaxStoryEn, /Vance is injured/);
  assert.match(final("C1", "aaab").ending.climaxStoryEn, /gears break/);
  assert.match(final("C2", "aaab").ending.climaxStoryEn, /handcuffs/);
  assert.doesNotMatch(final("C2", "aaab").cutscene.dialogues[0].textEn, /Baritsu/);
  assert.match(final("C2", "aaba").ending.climaxStoryEn, /damaged/);
});

test("opposite wire commands cannot pass on a shared prefix", () => {
  for (const [route, color, opposite] of [["aaaa", "black", "white"], ["aaab", "white", "black"]]) {
    const tasks = play("A2", route).scenes[9].tasks;
    for (const task of tasks) {
      const wrong = task.idealVoiceResponseEn.replace(color, opposite);
      assert.equal(matchSherlockSpeech(task, wrong).accepted, false, wrong);
      assert.equal(matchSherlockSpeech(task, "Watson, cut the").accepted, false);
    }
  }
});
