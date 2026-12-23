import test from "node:test";
import assert from "node:assert/strict";
import { getGrammarStageData } from "../apps/web/data/skills/games/grammar-aef-curriculum.ts";
import { getSkillLevels } from "../apps/web/data/skills/games/game-data.ts";
import { getSkillStageBriefing } from "../apps/web/data/skills/games/skill-stage-briefings.ts";
import { advanceGrammar, grammarResult, initialGrammarRun, selectGrammarCircuit } from "../apps/web/lib/skills/grammar-hex-game.ts";
import { loadAllSkillsProgress, recordGrammarHexCompletion, getStageBestTime, getLevelLeaderboard } from "../apps/web/lib/skills/game-storage.ts";

const levels = ["A1","A2","B1","B2","C1","C2"];
const choose = (c,run,o) => advanceGrammar(c,run,{type:"choose",nodeId:run.nodeId,optionId:o.id});
const timeout = (c,run) => advanceGrammar(c,run,{type:"timeout"});
const ids = new Set();
let paths = 0;
let errors = 0;
for (const level of levels) {
  test(level + " — every circuit, branch, incorrect edge, timeout and replay", () => {
    const stages = getSkillLevels("grammar",level);
    assert.deepEqual(stages.map(s=>s.levelNumber),Array.from({length:10},(_,i)=>i+1));
    for(const {levelNumber:n} of stages) {
      const s = getGrammarStageData(level,n);
      assert.equal(s.cefr,level);
      assert.equal(s.levelNumber,n);
      assert.ok(s.circuits.length>=21);
      const brief=getSkillStageBriefing("grammar",level,n);
      assert.equal(brief.titleFa,s.titleFa);
      assert.equal(brief.contextFa,s.descriptionFa);
      for(const c of s.circuits) {
        assert.ok(!ids.has(c.id),c.id);
        ids.add(c.id);
        const next = selectGrammarCircuit(s.circuits,c.id,pool=>pool[0]);
        assert.notEqual(c.id,next.id);
        const seen=new Set();
        const targets=new Set();
        function walk(run,words,trail) {
          const node=c.nodes.find(n=>n.id===run.nodeId);
          assert.ok(node && !trail.includes(node.id),c.id+" "+run.nodeId);
          seen.add(node.id);
          assert.ok(node.isGoal ? node.options.length===0 : node.options.length>=4 && node.options.length<=6,c.id);
          if (node.isGoal) {
            paths++;
            assert.equal(run.status,"won");
            assert.equal(grammarResult(run).stars,3);
            assert.equal(grammarResult(run).accuracy,100);
            assert.ok(run.score>=640);
            assert.strictEqual(timeout(c,run),run);
            assert.strictEqual(choose(c,run,c.nodes[0].options[0]),run);
            const sentence = words.join(" ");
            assert.match(sentence,/[.!?]$/,c.id+" "+sentence);
            assert.ok(!targets.has(sentence));
            targets.add(sentence);
            const meaning=run.branched?c.branchTranslationFa:c.translationFa;
            assert.match(meaning,/[\u0600-\u06ff]/,c.id);
            if (run.branched) assert.notEqual(meaning,c.translationFa);
            return;
          }
          assert.equal(run.status,"playing");
          const loss=timeout(c,run);
          assert.equal(loss.status,"lost");
          assert.equal(grammarResult(loss).stars,0);
          assert.equal(new Set(node.options.map(o=>o.text.toLowerCase().trim())).size,node.options.length,c.id);
          assert.equal(new Set(node.options.map(o=>o.id)).size,node.options.length);
          assert.ok(node.options.some(o=>o.isCorrect));
          for(const o of node.options) {
            assert.ok(o.text.trim()&&!o.id.includes("-pad-"));
            assert.strictEqual(choose(c,loss,o),loss);
            const result=choose(c,run,o);
            if (!o.isCorrect) {
              errors++;
              assert.equal(result.nodeId,run.nodeId);
              assert.equal(result.score,run.score);
              assert.equal(result.mistakes,run.mistakes+1);
              assert.equal(result.streak,0);
              assert.ok(!grammarResult(result).passed);
              continue;
            }
            assert.ok(result.score>run.score);
            assert.equal(result.correct,run.correct+1);
            walk(result,[...words,o.text],[...trail,node.id]);
          }
        }
        walk(initialGrammarRun,[c.startingPrompt],[]);
        assert.equal(seen.size,c.nodes.length,c.id);
      }
    }
  });
}
test("the advanced circuits actually exercise the named structures",()=>{
  for (const [l,n,pattern] of [
    ["C1",2,/^(What|It |The |All )/],["C1",8,/^(Hardly|Scarcely|No sooner)/],
    ["C2",1,/\bthat\b/i],["C2",3,/having been/],["C2",5,/^(Be that|Come what|Suffice|Far be|Heaven|So be)/],
    ["C2",8,/high time|about time|would rather|wish|if only|as if|as though/i],
  ]) {
    for (const c of getGrammarStageData(l,n).circuits.filter(c=>c.id.startsWith("cir-"))) {
      const answer = [c.startingPrompt,...c.nodes.filter(node=>!node.isGoal).map(node=>node.options.find(o=>o.isCorrect).text)].join(" ");
      assert.match(answer,pattern,c.id+" "+answer);
    }
  }
});
test("a recovered error reduces accuracy and the displayed stars and XP match the map",()=>{
  const mem=new Map();
  globalThis.window={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}};
  try {
    const c=getGrammarStageData("A1",1).circuits[0];
    const record=run=>recordGrammarHexCompletion("A1",1,{...grammarResult(run),speedrunSeconds:8.5},120);
    assert.equal(record(timeout(c,initialGrammarRun)).xpEarned,0);
    assert.equal(loadAllSkillsProgress().grammar.A1.unlockedLevel,1);
    assert.equal(getStageBestTime("grammar","A1",1),0);
    let run=choose(c,initialGrammarRun,c.nodes[0].options.find(o=>!o.isCorrect));
    while(run.status==="playing")run=choose(c,run,c.nodes.find(n=>n.id===run.nodeId).options.find(o=>o.isCorrect));
    assert.equal(grammarResult(run).accuracy,67);
    assert.equal(grammarResult(run).stars,1);
    const saved=record(run);
    const tier=loadAllSkillsProgress().grammar.A1;
    assert.equal(tier.stars[1],1);
    assert.equal(tier.highScores[1],67);
    assert.equal(tier.unlockedLevel,2);
    assert.equal(tier.bestPoints[1],run.score);
    assert.equal(tier.totalXp,saved.xpEarned);
    assert.equal(getStageBestTime("grammar","A1",1),8.5);
    assert.equal(getLevelLeaderboard("grammar","A1","daily").entries.find(x=>x.isCurrentUser).bestStreak,run.bestStreak);
  } finally {delete globalThis.window;}
  console.log({circuits:ids.size,paths,errors});
});
