// Regenerate after curriculum changes. This is the server's scoring catalog, without text or audio.
import fs from "node:fs";
import ts from "typescript";
import {createRequire} from "node:module";
const req = createRequire(import.meta.url);
req.extensions[".ts"] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,"utf8"), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,f);
const games = name => req("../apps/web/data/skills/games/" + name + ".ts");
const {getSkillLevel} = games("game-data");
const {getStreetVibeStage} = games("street-vibe-data");
const {getWiretapStage} = games("wiretap-cipher-curriculum");
const {getWritingStageCase} = games("writing-clue-curriculum");
const {getSherlockStage} = games("sherlock-detective-curriculum");
const {ADVENTURE_STORIES_BY_CEFR} = games("adventures/index");
const {getGrammarStageData} = games("grammar-aef-curriculum");
const {resolveSherlockStage} = games("sherlock-story");
const {WEBSITE_BOOKS_VOCAB_BANK} = games("website-books-vocab");
const {getStageRequirements} = req("../apps/web/lib/skills/writing-evaluator.ts");
const catalog = {};
for(const [tier,stories] of Object.entries(ADVENTURE_STORIES_BY_CEFR)){
  const rows = {};
  let routes = [{}];
  for(let n=1;n<=10;n++){
    const wire = getWiretapStage(tier,n), pen = getWritingStageCase(tier,n);
    const street = getStreetVibeStage(n);
    const scene = getSherlockStage(n,tier);
    if (scene.decisionPoint) routes = routes.flatMap(r =>
      scene.decisionPoint.choices.map(c => ({...r,[n]:c.id})));
    const replies = Object.fromEntries(routes.map(r => [Object.values(r).join("/"),
      resolveSherlockStage(scene,r).tasks.map(t=>[t.targetKeywords.length,t.fallbackChoices.length])]));
    const circuits = getGrammarStageData(tier,n).circuits.map(c => c.nodes.map(node =>
      node.isGoal ? [] : node.options.map(o => !o.isCorrect ? -1 :
        [c.nodes.findIndex(x=>x.id===o.nextNodeId),o.isBranchingClause ? o.comboBoost??2 : 0])));
    const {minWords,minSentences} = getStageRequirements(tier,n);
    const optionKey = options=>[options.length,options.findIndex(o=>o.isCorrect)];
    const streetItems = [...street.wave1Items,...street.wave2Items,...street.wave3Boss.turns];
    rows[n] = {
      circuits, replies,
      wire:[wire.requiredInterceptCount,wire.interceptWords.map(w=>+!w.isDistractor),
        wire.burntGaps.map(g=>[g.options.length,g.options.indexOf(g.correctWord)]),
        [wire.deduction.optionsFa.length,wire.deduction.correctOptionIndex]],
      pen:[pen.round1.correctSequence.map(v=>pen.round1.scrambledChips.findIndex(c=>c.text===v)),
        optionKey(pen.round2.connectorOptions),pen.round2.lexicalUpgrade?optionKey(pen.round2.lexicalUpgrade.upgrades):null,
        1+pen.round3.acceptableAnswers.length,minWords,minSentences,pen.mainWritingTask.suggestedWords.length],
      pairs:["A2","B1","B2"].includes(tier) ? WEBSITE_BOOKS_VOCAB_BANK.filter(p=>p.cefr===tier && p.stageGroup===Math.ceil(n/2))
        .map(p=>p.powerUp==="star"?1:p.powerUp==="bomb"?2:0) : undefined,
      street:tier==="A1"?[streetItems.map(item=>"options" in item ? optionKey(item.options) :
        [item.trayItems.length,item.targetItemIds.map(id=>item.trayItems.findIndex(t=>t.id===id)).sort()]),
        street.wave3Boss.completionBonus,optionKey(street.vaultQuestion.options)]:undefined,
      grammar:getSkillLevel("grammar",tier,n).xpReward,
      vocabulary:tier==="A1"?street.xpReward:getSkillLevel("vocabulary",tier,n).xpReward,
      turns:tier==="A1"?street.wave1Items.length+street.wave2Items.length+street.wave3Boss.turns.length:undefined,
      listening:wire.xpReward, tape:wire.caseCode,
      intercept:wire.requiredInterceptCount*150+wire.burntGaps.length*200+400,
      writing:pen.xpReward, case:pen.caseCode, writingTime:pen.timeLimitSeconds,
      warmup:pen.round2.lexicalUpgrade ? 540 : 490, speaking:150,
      choices:scene.decisionPoint && Object.fromEntries(scene.decisionPoint.choices.map(c=>[c.id,c.pointsDelta])),
    };
  }
  for(const book of stories) {
    const rewards = Array.from({length:32},(_,i)=>book.endings["ending-"+i.toString(2).padStart(5,"0").replaceAll("0","A").replaceAll("1","B")].xpReward);
    rows[book.storyIndex].story = book.id;
    function keys(node) {
      return [node.question.options.length,node.question.correctIndex,...node.choices.map(c=>c.nextNodeId?keys(book.nodes[c.nextNodeId]):null)];
    }
    rows[book.storyIndex].questions = keys(book.nodes[book.rootNodeId]);
    rows[book.storyIndex].rewards = rewards;
  }
  catalog[tier] = rows;
}
const file = new URL("../apps/api/gamification/skill_catalog.json",import.meta.url);
const result = JSON.stringify(catalog).replaceAll(',"circuits":', ',\n"circuits":')+"\n";
if(process.argv.includes("--check")) {
  if (fs.readFileSync(file,"utf8").replaceAll("\r\n","\n") !== result) throw Error("Run node scripts/build-skills-catalog.mjs");
} else fs.writeFileSync(file,result);
