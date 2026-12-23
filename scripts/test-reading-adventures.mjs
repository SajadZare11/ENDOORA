import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import ts from "typescript";
import { readingOptions, readingTokens, readingScore } from "../apps/web/lib/skills/reading-adventure.ts";
import { getAdventureProgress, recordAdventureCompletion } from "../apps/web/lib/skills/reading-adventure-storage.ts";
import { getStageBestTime, getLevelDailyHighScore, loadAllSkillsProgress } from "../apps/web/lib/skills/game-storage.ts";

const web = new URL("../apps/web/", import.meta.url);
// The story bank uses extensionless imports resolved by the web bundler.
const modules = new Map();
function readStoryModule(url) {
  if (modules.has(url.href)) return modules.get(url.href);
  const compiled = ts.transpileModule(readFileSync(url, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText;
  const exports = {};
  modules.set(url.href, exports);
  new Function("exports", "require", compiled)(exports, name => readStoryModule(new URL(name + ".ts", url)));
  return exports;
}
const {ADVENTURE_STORIES_BY_CEFR: levels, getAdventureStory} =
  readStoryModule(new URL("data/skills/games/adventures/index.ts", web));
const all = Object.values(levels).flat();

for (const [cefr, stories] of Object.entries(levels)) {
  test(cefr + " — every question, clue, keyword, branch and ending is reachable", () => {
    assert.equal(stories.length, ["A2","B1","B2"].includes(cefr) ? 6 : 5);
    assert.equal(getAdventureStory(cefr,"unknown"),undefined);
    assert.equal(getAdventureStory(cefr,99),undefined);
    for (const [i,story] of stories.entries()) {
      assert.equal(story.cefr,cefr);
      assert.equal(story.storyIndex,i+1);
      assert.equal(getAdventureStory(cefr,story.id),story);
      assert.ok(existsSync(new URL("public"+story.coverImage,web)),story.id);
      const nodes = new Set(), endings = new Set(), titles = new Set();
      function check(id,path) {
        const node=story.nodes[id], at=story.id+" "+path;
        assert.ok(node && !nodes.has(id),at);
        nodes.add(id);
        assert.equal(node.pathCode,path || "root",at);
        assert.equal(node.stepNumber,path.length+1,at);
        const q=node.question;
        assert.ok(q.promptEn && q.promptFa && q.clueFa && q.hintSnippet && node.passageEn.includes(q.hintSnippet),at+" hint "+q.hintSnippet);
        assert.ok(q.options.length>=3 && q.options[q.correctIndex],at);
        assert.equal(new Set(q.options.map(o=>o.trim().toLowerCase())).size,q.options.length,at);
        for (const seed of [0,0.3,0.7,0.99]) {
          const order=readingOptions(node,()=>seed);
          assert.deepEqual(order.slice().sort(),q.options.map((_,j)=>j));
          assert.equal(order.filter(idx=>idx===q.correctIndex).length,1);
        }
        assert.notDeepEqual(readingOptions(node,()=>0),readingOptions(node,()=>0.99));
        const tokens=readingTokens(node).map(t=>t.toLowerCase());
        for (const keyword of node.keywords) {
          assert.ok(keyword.meaningFa && tokens.includes(keyword.word.toLowerCase()),at+" keyword "+keyword.word);
        }
        assert.deepEqual(node.choices.map(c=>c.id),["A","B"]);
        assert.notEqual(node.choices[0].labelEn,node.choices[1].labelEn);
        for(const c of node.choices) {
          const route=path+c.id;
          assert.ok(c.labelEn && c.labelFa && c.descriptionFa,at);
          const numbered=c.descriptionFa.match(/^پایان(?:‌های| شماره)? ([۰-۹]+)(?: و ([۰-۹]+))?/u);
          if(numbered) {
            const count=2**(5-route.length);
            const first=1+count*parseInt(route.replaceAll("A","0").replaceAll("B","1"),2);
            const fa=n=>n.toLocaleString("fa-IR");
            assert.equal(numbered[1],fa(first),at+" "+c.id);
            assert.equal(numbered[2],count===1 ? undefined : fa(first+count-1),at+" "+c.id);
          }
          if(route.length<5) {
            assert.equal(c.endingId,undefined);
            check(c.nextNodeId,route);
          } else {
            assert.equal(c.nextNodeId,undefined);
            const end=story.endings[c.endingId];
            assert.ok(end && !endings.has(end.id),at);
            assert.equal(end.pathCode,route);
            assert.ok(end.climaxEn && end.climaxFa && end.titleFa && end.titleEn && end.xpReward>0);
            endings.add(end.id);
            titles.add(end.titleEn);
          }
        }
      }
      check(story.rootNodeId,"");
      assert.equal(nodes.size,31);
      assert.equal(endings.size,32);
      assert.equal(titles.size,32);
    }
  });
}

test("corrected story choices lead to their own conclusions",()=>{
  for(const [cefr,index,path,pattern] of [
    ["A1",3,"ABBAA",/diary/i],
    ["A2",5,"BAAAB",/Lisa and her father/i],
    ["B1",2,"BAAAA",/Nora and Leo cut the ribbon/i],
    ["B2",2,"ABAAB",/rain-fed/i],
    ["C1",5,"BABAA",/Miller and Walsh/i],
    ["C2",2,"BBBAA",/titles of five/i],
    ["C2",5,"BBABB",/frigate/i],
    ["A1",5,"AABAB",/students|school/i],
    ["B1",2,"AAABA",/badges/i],
    ["B1",3,"ABBAA",/badges/i],
    ["B2",2,"AAABA",/Oxford/i],
    ["B2",6,"BBBBB",/screenplay/i],
    ["C1",4,"BBABB",/second watch/i],
    ["C2",4,"BABAB",/training centre/i],
    ["C2",4,"BABBB",/measurements/i],
    ["C2",5,"BBBBB",/aurora|constellations/i],
  ]) {
    const end=getAdventureStory(cefr,index).endings["ending-"+path];
    assert.match(end.titleEn+" "+end.climaxEn,pattern);
  }
});

test("no reward on defeat, no duplicate ending XP, two distinct stories pass, and accounts stay separate",()=>{
  const mem=new Map();
  globalThis.window={localStorage:{getItem:key=>mem.get(key)??null,setItem:(key,value)=>mem.set(key,value)}};
  try {
    mem.set("endoora_active_user_id","reader-1");
    for (const [cefr,stories] of Object.entries(levels)) {
      const first=stories.at(-1), second=stories[0], id="ending-AAAAA";
      const progress=()=>loadAllSkillsProgress().reading[cefr];
      assert.throws(()=>recordAdventureCompletion(first,id,0,20));
      assert.throws(()=>recordAdventureCompletion(first,"missing",4,20));
      assert.equal(progress().totalXp,0);
      assert.equal(getAdventureProgress(cefr).completedStoryIds.length,0);
      const run=recordAdventureCompletion(first,id,2,68);
      assert.ok(run.saved && run.isNewEnding && !run.isLevelPassed);
      assert.equal(run.stars,1);
      assert.equal(run.xpEarned,first.endings[id].xpReward);
      const replay=recordAdventureCompletion(first,id,5,50);
      assert.equal(replay.xpEarned,0);
      assert.equal(progress().totalXp,run.xpEarned);
      assert.equal(progress().stars[first.storyIndex],3);
      assert.equal(getStageBestTime("reading",cefr,first.storyIndex),50);
      assert.equal(getLevelDailyHighScore("reading",cefr),replay.score);
      const other=recordAdventureCompletion(first,"ending-BBBBB",4,80);
      assert.equal(other.totalStoryEndings,2);
      assert.ok(!other.isLevelPassed && other.xpEarned>0);
      assert.equal(recordAdventureCompletion(second,id,1,80).newlyPassed,true);
      assert.equal(recordAdventureCompletion(second,id,4,50).newlyPassed,false);
      assert.equal(getAdventureProgress(cefr).completedStoryIds.length,2);
      mem.set("endoora_active_user_id","reader-2");
      assert.equal(progress().totalXp,0);
      assert.deepEqual(getAdventureProgress(cefr).completedStoryIds,[]);
      mem.set("endoora_active_user_id","reader-1");
    }
  } finally {delete globalThis.window;}
});

test("all 1,056 endings reward faster or more accurate runs",()=>{
  assert.equal(new Set(all.map(s=>s.id)).size,33);
  for (const story of all) for (const id of Object.keys(story.endings)) {
    const perfect = readingScore(story,id,5,15);
    assert.ok(perfect.score > readingScore(story,id,5,90).score);
    assert.ok(perfect.score > readingScore(story,id,4,15).score);
    assert.equal(perfect.accuracy,100);
  }
});
