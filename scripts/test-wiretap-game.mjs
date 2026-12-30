import assert from "node:assert/strict";
import test from "node:test";
import { statSync } from "node:fs";
import { WIRETAP_CURRICULUM, getWiretapStage } from "../apps/web/data/skills/games/wiretap-cipher-curriculum.ts";
import { getSkillLevels } from "../apps/web/data/skills/games/game-data.ts";
import { advanceWiretap, initialWiretap, prepareWiretap, wiretapStars } from "../apps/web/lib/skills/wiretap-game.ts";
import { WiretapAudioEngine } from "../apps/web/lib/skills/wiretap-audio-engine.ts";
import { getSolvedWiretapCases, loadAllSkillsProgress, recordWiretapCompletion } from "../apps/web/lib/skills/game-storage.ts";

const clean = text => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const includes = (script, phrase) => (" " + clean(script) + " ").includes(" " + clean(phrase) + " ");
const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const unique = items => assert.equal(new Set(items).size, items.length);

for (const level of levels) {
  const stages = WIRETAP_CURRICULUM[level];
  test(level + " — all recordings, transcripts, choices and clues agree", () => {
    assert.equal(stages.length, 10);
    const numbers = Array.from({length: 10}, (_, i) => i + 1);
    assert.deepEqual(getSkillLevels("listening", level).map(x => x.levelNumber), numbers);
    for (const n of numbers) {
      const s = getWiretapStage(level, n);
      assert.equal(s.cefr, level);
      const prefix = level + "-" + String(n).padStart(2, "0");
      assert.equal(s.caseCode, "CASE-" + prefix);
      assert.equal(s.audioUrl, "/audio/skills/listening/" + prefix.toLowerCase() + ".mp3");
      assert.ok(statSync(new URL("../apps/web/public" + s.audioUrl, import.meta.url)).size > 10000);
      assert.ok(s.sherlockBriefingFa && s.cliffhangerFa && s.aftermathReportFa && s.audioScriptFa);
      assert.ok(s.targetFrequencyMHz >= 88 && s.targetFrequencyMHz <= 108);
      assert.ok(s.speechRate >= 0.8 && s.speechRate <= 1);
      unique(s.interceptWords.map(x => x.id));
      unique(s.interceptWords.map(x => clean(x.word)));
      for (const word of s.interceptWords) {
        assert.equal(includes(s.audioScriptEn, word.word), !word.isDistractor, prefix + " " + word.word);
      }
      const genuine = s.interceptWords.filter(w => !w.isDistractor).length;
      assert.ok(s.requiredInterceptCount > 0 && s.requiredInterceptCount <= genuine && genuine < s.interceptWords.length);
      unique(s.burntGaps.map(x => x.id));
      for (const gap of s.burntGaps) {
        unique(gap.options);
        assert.ok(gap.options.includes(gap.correctWord));
        const fragment = [gap.beforeText, gap.correctWord, gap.afterText].join(" ");
        assert.ok(includes(s.audioScriptEn, fragment), prefix + " " + fragment);
        for (const option of gap.options.filter(x => x !== gap.correctWord)) {
          assert.ok(!includes(s.audioScriptEn, [gap.beforeText, option, gap.afterText].join(" ")));
        }
      }
      unique(s.deduction.optionsFa);
      assert.ok(s.deduction.optionsFa[s.deduction.correctOptionIndex]);
    }
  });

  test(level + " — perfect, imperfect, exhausted signal, timeout and retry on every tape", () => {
    for (const s of stages) {
      for (const mode of ["perfect", "mistakes", "exhausted", "timeout"]) {
        const round = prepareWiretap(s);
        let state = initialWiretap(s);
        const send = action => state = advanceWiretap(s, state, action);
        const repeated = action => {
          const once = send(action);
          assert.strictEqual(send(action), once);
        };
        send({ type: "tune", frequency: round.frequency });
        assert.equal(state.phase, 1);
        send({ type: "tune", frequency: s.targetFrequencyMHz });
        assert.equal(state.phase, 2);
        const real = round.words.filter(w => !w.isDistractor);
        send({ type: "word", id: real[0].id });
        assert.equal(state.score, 0);
        send({ type: "heard" });
        if (mode !== "perfect") repeated({ type: "word", id: round.words.find(w => w.isDistractor).id });
        for (const word of real.slice(0, s.requiredInterceptCount)) repeated({ type: "word", id: word.id });
        assert.equal(state.phase, 3);
        if (mode === "timeout") {
          for (let i = 0; i < s.timeLimitSeconds; i++) send({ type: "tick" });
        } else {
          for (const gap of round.gaps) {
            if (mode === "exhausted" || (mode === "mistakes" && gap === round.gaps[0])) {
              repeated({ type: "gap", id: gap.id, word: gap.options.find(w => w !== gap.correctWord) });
            }
            repeated({ type: "gap", id: gap.id, word: gap.correctWord });
          }
          assert.equal(state.phase, 4);
          const wrong = round.answers.filter(a => a.originalIndex !== s.deduction.correctOptionIndex);
          if (mode === "exhausted") for (const a of wrong) repeated({ type: "deduce", index: a.originalIndex });
          if (mode === "mistakes") repeated({ type: "deduce", index: wrong[0].originalIndex });
          const correct = round.answers.find(a => a.text === s.deduction.optionsFa[s.deduction.correctOptionIndex]);
          repeated({ type: "deduce", index: correct.originalIndex });
        }
        const won = mode === "perfect" || mode === "mistakes";
        assert.equal(state.phase, won ? "win" : "lose");
        if (won) {
          const remaining = mode === "perfect" ? 100 : 42;
          assert.equal(state.signalIntegrity, remaining);
          assert.equal(state.score, s.requiredInterceptCount * 150 + s.burntGaps.length * 200 + 400 + Math.round(remaining * 2.5));
        }
        const final = state;
        for (const action of [{type:"tick"}, {type:"heard"}, {type:"deduce", index:s.deduction.correctOptionIndex}]) {
          assert.strictEqual(send(action), final);
        }
        assert.equal(initialWiretap(s).signalIntegrity, 100);
        assert.equal(initialWiretap(s).score, 0);
      }
    }
  });
}

test("a low-signal solve unlocks the next case with the same stars and XP shown on the map", () => {
  const saved = new Map();
  globalThis.window = { localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } };
  try {
    assert.deepEqual([0,1,39,40,69,70,100].map(wiretapStars), [0,1,1,2,2,3,3]);
    for (const [i, signal] of [17,42,85].entries()) {
      const s = getWiretapStage("A1", i + 1);
      const before = loadAllSkillsProgress().listening.A1.totalXp;
      const result = recordWiretapCompletion("A1", i + 1, {
        finalScore: 1100, caseCode: s.caseCode, signalIntegrity: signal, accuracyPct: signal,
        stars: wiretapStars(signal), passed: true, baseXp: s.xpReward,
      });
      const progress = loadAllSkillsProgress();
      assert.equal(progress.listening.A1.unlockedLevel, i + 2);
      assert.equal(progress.listening.A1.stars[i + 1], wiretapStars(signal));
      assert.equal(progress.listening.A1.totalXp - before, result.xpEarned);
      assert.deepEqual(progress.listening.A2.stars, {});
      assert.deepEqual(progress.speaking.A1.stars, {});
      assert.ok(getSolvedWiretapCases("A1").includes(s.caseCode));
    }
  } finally { delete globalThis.window; }
});

test("a cancelled play promise cannot start a second voice, replay, or unlock a new round", async () => {
  let failures = 0, starts = 0, ends = 0;
  const players = [];
  globalThis.window = {};
  globalThis.Audio = class {
    constructor(url) { this.url = url; players.push(this); }
    set src(url) { this.playbackRate = this.defaultPlaybackRate; }
    play() { return new Promise((_, reject) => { this.fail = reject; }); }
    pause() {}
  };
  try {
    const engine = new WiretapAudioEngine();
    const play = () => engine.playStageAudio("test.mp3","Hello","en-GB",0.9,undefined,()=>ends++,()=>starts++,()=>failures++);
    play();
    assert.equal(players[0].playbackRate, 0.9);
    engine.setPlaybackRate(1.15);
    assert.equal(players[0].playbackRate, 1.15);
    assert.equal(players[0].preservesPitch, true);
    const late = players[0].onplaying;
    play();
    late();
    players[0].fail();
    await Promise.resolve();
    assert.equal(players.length, 2);
    assert.equal(starts, 0);
    players[1].onplaying();
    assert.equal(starts, 1);
    players[1].onerror();
    players[1].fail();
    await Promise.resolve();
    // The fallback is now an MP3 from Endoora's own speech service.
    assert.equal(players.length, 3);
    assert.equal(players[2].url, "/api/speech/synthesize?text=Hello&lang=en-GB");
    assert.equal(players[2].playbackRate, 0.9);
    engine.setPlaybackRate(1.15);
    assert.equal(players[2].playbackRate, 1.15);
    assert.equal(ends, 0);
    players[2].onerror();
    players[2].fail();
    await Promise.resolve();
    assert.equal(failures, 1);
    assert.equal(ends, 0);
    play();
    players[3].onerror();
    const delayed = players[4].onplaying;
    engine.dispose();
    delayed();
    players[4].fail();
    await Promise.resolve();
    assert.equal(failures, 1);
    assert.equal(starts, 1);
    assert.equal(ends, 0);
  } finally {
    delete globalThis.window;
    delete globalThis.Audio;
  }
});
