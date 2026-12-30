import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import * as ort from "onnxruntime-node";
import { createEncoder, createNli, selectPairs, inferRelations } from "../apps/web/public/workers/writing-encoder.mjs";
import { analyzeDiscourse } from "../apps/web/lib/skills/writing-discourse.ts";
import { writingGoals } from "../apps/web/data/skills/games/writing-goals.ts";
import { reviewInputs, reviewWriting } from "../apps/web/lib/skills/writing-review.ts";
import { ALL_WRITING_CASES, getWritingDailyBounty, getWritingStageCase } from "../apps/web/data/skills/games/writing-clue-curriculum.ts";
import { getSkillStageBriefing } from "../apps/web/data/skills/games/skill-stage-briefings.ts";
import { getSkillLevels } from "../apps/web/data/skills/games/game-data.ts";
import { evaluateStudentWriting, getStageRequirements, inspectWriting, writingAnswerMatches, writingStars } from "../apps/web/lib/skills/writing-evaluator.ts";
import { getWritingSolvedCases, loadAllSkillsProgress, recordWritingCaseCompletion } from "../apps/web/lib/skills/game-storage.ts";

const stages = Object.values(ALL_WRITING_CASES).flat();
const unique = items => assert.equal(items.length, new Set(items).size);
function checkOptions(options) {
  unique(options.map(x => x.text.trim().toLowerCase()));
  assert.equal(options.filter(x => x.isCorrect).length, 1);
  assert.ok(options.every(x => x.text.trim() && x.explanationFa.trim()));
}

// Mechanical fixture for exercising the word/sentence thresholds, not a model essay.
function fixture(s) {
  const { minSentences } = getStageRequirements(s.cefr, s.levelNumber);
  const terms = s.mainWritingTask.suggestedWords;
  const subjects = ["I","We","They","Readers","Writers","Students","Friends","Teachers","Editors","Reviewers","Visitors","Colleagues","Researchers","Authors","Members","Guests","Families","Groups","Pupils","Parents","Tutors","Staff"];
  const verbs = ["discuss","compare","study","consider","use","check","examine","review","explore","present","analyze"];
  const reasons = ["to clarify a difficult point","when preparing a short talk","as part of a longer explanation","to help the group understand the story"];
  const sources = ["the opening paragraph","the original text","a second account","the final section","another example","our notes","a new reading","the latest version","an early edition"];
  const contexts = ["school","library","training","planning","writing","debate","research","community","history","poetry","language","science","theatre","policy","reading","journalism","education","translation","culture","literature","media","arts"];
  return subjects.slice(0,minSentences).map((subject,i) =>
    subject + " " + verbs[i % verbs.length] + " the expression “" + terms[i % terms.length] + "” from " + sources[i % sources.length] + " " + reasons[i % reasons.length] + " during our weekly " + contexts[i] + " meeting."
  ).join(" ");
}

for (const [level, cases] of Object.entries(ALL_WRITING_CASES)) {
  test(level + " — every map entry, briefing and warm-up has a usable solution", () => {
    assert.equal(cases.length, 10);
    assert.deepEqual(getSkillLevels("writing", level).map(x => x.levelNumber), Array.from({length:10},(_,i)=>i+1));
    for (const [i,s] of cases.entries()) {
      assert.equal(s.cefr,level);
      assert.equal(s.levelNumber,i+1);
      assert.equal(getWritingStageCase(level,i+1),s);
      const brief = getSkillStageBriefing("writing",level,i+1);
      assert.equal(brief.titleFa,s.stageTitleFa);
      assert.equal(brief.missionFa,s.mainWritingTask.scenarioFa);
      assert.equal(brief.contextFa,s.scenarioFa);
      const {round1:a,round2:b,round3:c}=s;
      unique(a.scrambledChips.map(x=>x.id));
      assert.equal(a.correctSequence.join(" "),a.assembledSentence);
      assert.deepEqual(a.scrambledChips.filter(x=>!x.isDistractor).map(x=>x.text).sort(),a.correctSequence.slice().sort());
      assert.ok(a.scrambledChips.filter(x=>x.isDistractor).every(x=>!a.correctSequence.includes(x.text)));
      for (const template of [b.targetSlot,c.templateSentence]) assert.equal(template.split("[___]").length,2);
      checkOptions(b.connectorOptions);
      if (b.lexicalUpgrade) checkOptions(b.lexicalUpgrade.upgrades);
      assert.ok(c.quickChips.includes(c.targetBlank));
      assert.ok(c.acceptableAnswers.includes(c.targetBlank));
      for (const answer of c.acceptableAnswers) assert.ok(writingAnswerMatches("  "+answer.toUpperCase()+"!  ",c.acceptableAnswers));
      assert.ok(!writingAnswerMatches("wrong answer", c.acceptableAnswers));
    }
  });

  test(level + " — meeting the word and vocabulary thresholds alone cannot pass a task", () => {
    for (const s of cases) {
      const terms = s.mainWritingTask.suggestedWords;
      unique(terms);
      const evaluate = (text, draft = "draft2") => evaluateStudentWriting(text,level,terms,draft,0,s.levelNumber);
      const text = fixture(s);
      const mechanical = evaluate(text);
      assert.deepEqual(inspectWriting(text,terms,level,s.levelNumber).issues,[]);
      assert.ok(!mechanical.isReadyForNextLevel && mechanical.review.issues.length);
      assert.equal(mechanical.usedSuggestedWords.length,Math.min(terms.length,mechanical.requiredSentences));
      const examples = writingGoals[level][s.levelNumber-1];
      assert.equal(examples.length,3);
      unique(examples.map(g=>g[0]));
      const related = reviewWriting(examples.map(g=>g[1]).join("\n"),level,s.levelNumber);
      assert.ok(related.covered.length >= 2,s.caseCode);
      assert.equal(evaluate(text,"draft1").isReadyForNextLevel,false);
      for (const invalid of ["","...!","من یک نوشته دارم. ".repeat(90),terms.join(" ")+".",(terms.join(" ")+". ").repeat(70),text.replaceAll(".",""),text.slice(0,-1)]) {
        const result = evaluate(invalid);
        assert.ok(!result.isReadyForNextLevel && result.score < 60 && result.issues.length,s.caseCode);
      }
    }
  });
}

const model = new URL("../apps/web/public/models/writing/",import.meta.url);
const session = await ort.InferenceSession.create(readFileSync(new URL("minilm-v1.onnx",model)),{intraOpNumThreads:1});
const encode = createEncoder(ort,session,readFileSync(new URL("vocab.txt",model),"utf8"));
test("local NLI compares both directions and keeps uncertain conclusions advisory",async()=>{
  const mnli=await ort.InferenceSession.create(readFileSync(new URL("mnli-v1.onnx",model)),{intraOpNumThreads:1});
  const classify=createNli(ort,mnli,readFileSync(new URL("vocab.txt",model),"utf8"));
  for (const [a,b,code] of [
    ["I have a dog.","I own a dog.","RESTATE"],
    ["I can fly.","I cannot fly.","CONFLICT"],
    ["The visitor arrived at noon.","The guest came at midday.",null],
    ["The door was open.","Later the door was closed.",null],
  ]) {
    const lines=[a,b];
    const pairs=selectPairs(lines,await encode(lines));
    const predictions=await inferRelations(lines,pairs,classify);
    const codes=analyzeDiscourse(lines,"A2",1,predictions).map(f=>f.code);
    assert.deepEqual(codes,code?[code]:[],a+b);
  }
  const text="My name is Sparky. I have blue eyes. I can fly.";
  const vectors=await encode(reviewInputs(text,"A1",1));
  const partial=reviewWriting(text,"A1",1,{vectors,pending:true});
  assert.ok(partial.partial && partial.method==="minilm");
  const complete=reviewWriting(text,"A1",1,{vectors,relations:[{i:0,j:1,contradiction:.99,equivalent:0}]});
  assert.equal(complete.comparedPairs,1);
  assert.deepEqual(complete.issues,partial.issues);
  await mnli.release();
});

test("discourse feedback identifies evidence and respects context and level", async()=>{
  const examples=[
    ["Sara called Mary because she was worried.","REFERENCE"],
    ["My robot drinks happiness every morning.","ROLE"],
    ["The robot has two blue eyes. It has three eyes.","ENTITY"],
    ["The robot has two blue eyes. The drone has three eyes.",null],
    ["The robot is red. Later it is blue.",null],
    ["Education is important because it is important.","CIRCULAR"],
    ["Education is important because it helps children find work.",null],
    ["All students are lazy because one student failed.","GENERALIZATION"],
    ["It was raining. Therefore, the Earth is round.","CAUSE"],
    ["It was raining. Therefore, I took an umbrella.",null],
    ["The power failed. Therefore, the alarm stopped working.",null],
    ["The issue is gonna get worse.","REGISTER"],
    ["We should accept the claim. It is important. I agree with the author. The claim is right.","SUPPORT"],
  ];
  for (const [text,code] of examples) {
    const review=reviewWriting(text,"C2",8,await encode(reviewInputs(text,"C2",8)));
    if (!code) assert.equal(review.findings.length,0,text);
    else assert.ok(review.findings.some(f=>f.code===code && f.sentence>0 && f.excerpt && f.revision!==f.hint),text);
  }
  assert.deepEqual(analyzeDiscourse(["I think this is gonna work."],"A1",1,[]),[]);
});
async function grade(text,level="A1",stage=1,draft="draft2") {
  const vectors=await encode(reviewInputs(text,level,stage));
  const terms=getWritingStageCase(level,stage).mainWritingTask.suggestedWords;
  const result=evaluateStudentWriting(text,level,terms,draft,0,stage,vectors);
  assert.equal(result.review.method,"minilm");
  return result;
}

test("semantic grading recognizes paraphrases and rechecks the revision independently",async()=>{
  const text="My friends call me Sparky. I am a little robot with a shiny metal body. I know how to sing for the children.";
  const first=await grade(text,"A1",1,"draft1");
  const final=await grade(text);
  assert.ok(!first.isReadyForNextLevel && final.isReadyForNextLevel,JSON.stringify(final.review));
  assert.equal(first.score,final.score);
  const offTopic=await grade("My favorite football club has a robot mascot. We won our match against the other team. Our coach gave us a trophy.");
  const conflict=await grade("My name is Sparky. I am a little blue robot with big eyes. I can walk. I cannot walk.");
  for(const bad of [offTopic,conflict,await grade(text,"A1",6)]) {
    assert.ok(bad.score<60 && bad.review.issues.length && !bad.improvementBonusXp,JSON.stringify(bad.review));
  }
  assert.ok(conflict.review.comments.some(c=>c.excerpt?.includes("I cannot walk")));
  assert.ok(conflict.review.coherence<final.review.coherence);
  assert.ok(offTopic.review.relevance<final.review.relevance);
});

test("descriptions and evidence reports are graded against the selected task",async()=>{
  const diary = "Yesterday a visitor arrived at our factory at eight in the morning. Before he went inside, he showed me his badge at the gate. I wrote his name in the book and let him enter. After the inspection he thanked the workers and returned to his office.";
  const report = "A guard heard a noise at the museum just before midnight. He found that a painting had disappeared from its frame. The suspect told us that he had been at home all evening. His sister confirmed his alibi during our first interview.\n\nHowever, the cameras recorded a vehicle near the entrance at eleven. Its number plate matched the car registered to the suspect. The pictures were too dark for us to identify the driver. We still need to establish who was behind the wheel that night.";
  for (const [text,level] of [[diary,"A2"],[report,"B1"]]) {
    const result=await grade(text,level);
    assert.ok(result.isReadyForNextLevel,JSON.stringify(result));
  }
});

test("specific conflicts and repeated fragments are distinguished from changed circumstances", async()=>{
  for(const [text,level,stage] of [
    ["I have two eyes. I have three eyes.","A1",1],
    ["I like oranges. I don't like oranges.","A1",4],
    ["The evidence supports the claim. The evidence does not support the claim.","C2",4],
  ]) {
    const review=reviewWriting(text,level,stage);
    assert.ok(review.issues.some(x=>x.includes("تناقض")));
  }
  for (const text of ["The door was open. Later the door was closed.","The box is open. The box is empty.","I can walk. I cannot walk very fast."]) {
    assert.ok(!reviewWriting(text,"A1",1).issues.some(x=>x.includes("تناقض")));
  }
  const list=await grade("Robot name eyes friendly happy walk. My robot friendly eyes name happy walk. Happy robot name eyes friendly walk today.");
  assert.ok(!list.isReadyForNextLevel && list.review.issues.length);
});

test("the encoder distinguishes unrelated prose from each level's prompt", async()=>{
  for (const s of stages) {
    const wrong=await grade(fixture(s),s.cefr,s.levelNumber);
    assert.ok(wrong.review.issues.length && wrong.score<60,s.caseCode);
  }
});

test("advanced reports develop evidence and distinguish a qualification from a contradiction", async()=>{
  const reports = {
    B2: `The cartel members claimed that amnesia prevented them from recalling the night of the robbery. They also insisted that they had acted impulsively when they saw the open door. These statements raise a difficulty for the investigator. How could they remember making a sudden decision but forget every detail that followed it? The records of their preparation offer a possible answer.

Two weeks before the incident, one member booked a van under a false name. Another bought detailed plans of the building and marked the exits in red ink. These purchases suggest that the group had agreed on a route in advance. However, an accomplice told us that the van was originally intended for a different job. If his account is correct, the purchases may establish an intention to steal without proving that this particular robbery was planned. We should therefore check his dates against the rental agreement before reaching a conclusion.`,
    C1: `At midnight the network monitoring team reported an unusual increase in traffic leaving the eastern office. Seldom had the overnight staff seen such a sharp rise in activity outside business hours. Under normal conditions the office transfers a small archive to headquarters every evening. On this occasion the volume of data was nearly three times the usual amount reported by the network team last week. A scheduled transfer might explain the timing but cannot yet account for the additional volume.

Our review of the logs revealed a second difficulty. The central archive contains no entries for the first twelve minutes of the incident. Local telemetry indicates that two machines were active during this interval. However, their clocks disagree by several minutes and neither record identifies the user responsible. The apparent sequence of events may therefore reflect the clock settings rather than the actual order of activity.

The available evidence supports a finding of abnormal traffic but does not establish that confidential information left the office. The missing records also prevent us from determining whether the interruption was deliberate. We recommend that the oversight board obtain an independent copy of the transfer schedule from headquarters. Comparing that schedule with the surviving records should help distinguish a routine delay from a more serious incident.`,
    C2: `The manuscripts collected here owe their survival both to the power of patrons and to the eloquence of those who wrote for them. A ruler could commission a history, but only a reader could keep its language alive. The distinction matters when we ask why one account of a battle endured while another vanished within a generation. Political authority shaped the circumstances of production. Literary craft shaped the willingness of later generations to repeat what they read.

Consider the account of the siege that opens this volume. Its scribe worked at court and enjoyed privileged access to official records. The king paid for several copies to be sent to distant provincial libraries. Such patronage gave the manuscript an advantage that an independent chronicler could scarcely hope to match. Yet the passages copied most frequently by later readers contain almost no praise of the crown. They describe the ordinary families who waited outside the city walls for news. Their vivid language appears to have carried the story far beyond its intended audience.

There is a limit to what this evidence can establish. Our knowledge of the independent chronicler comes from a single quotation preserved by a hostile critic. His account might have been equally compelling had it reached the same number of readers. Nor can we assume that the surviving copies represent the tastes of everyone who heard the narrative read aloud. The historical legacy of these texts is therefore best understood as the product of an unequal partnership. Power determined which voices could initially be heard, while language helped determine which of those voices continued to resonate.`,
  };
  for (const [level,text] of Object.entries(reports)) {
    const result=await grade(text,level);
    assert.ok(result.isReadyForNextLevel,level+" "+JSON.stringify(result));
    const drifted=await grade(text+"\n\n"+reports[level==="C2"?"B2":"C2"],level);
    assert.ok(drifted.review.relevance < result.review.relevance,level);
    assert.equal(drifted.isReadyForNextLevel,false,level+JSON.stringify(drifted.review));
  }
});

test("requirements advance across all sixty cases and daily selection reaches each case", () => {
  assert.equal(stages.length,60);
  unique(stages.map(s=>s.caseCode));
  unique(stages.map(s=>s.mainWritingTask.scenarioFa));
  const daily = Array.from({length:60},(_,i)=>getWritingDailyBounty(new Date(2026,0,1+i)).caseCode);
  assert.deepEqual(daily.sort(),stages.map(s=>s.caseCode).sort());
  const unlocked = Object.fromEntries(Object.keys(ALL_WRITING_CASES).map((l,i)=>[l,{unlockedLevel:i+1}]));
  for (let day = 1; day <= 60; day++) {
    const pick = getWritingDailyBounty(new Date(2026,0,day),unlocked);
    assert.ok(pick.levelNumber >= 1 && pick.levelNumber <= unlocked[pick.cefr].unlockedLevel);
  }
  let words=0, sentences=0;
  for(const s of stages) {
    const req=getStageRequirements(s.cefr,s.levelNumber);
    assert.ok(req.minWords>words && req.minSentences>=sentences);
    words=req.minWords;
    sentences=req.minSentences;
  }
});

test("whole phrases, apostrophes, punctuation, article exceptions and error offsets", () => {
  const result = inspectWriting("Dr. Green likes candy. We came in   time!",["and","in time","I"],"A1",1);
  assert.deepEqual(result.usedSuggestedWords,["in time"]);
  assert.equal(result.sentenceCount,2);
  assert.ok(writingAnswerMatches(" Can’t! ",["can't"]));
  assert.ok(!writingAnswerMatches("can.t",["cant"]));
  const evaluate = text => evaluateStudentWriting(text,"A1",["robot"],"draft2");
  assert.deepEqual(evaluate("I listen to music. It is very important that we listen carefully. She visited a university for an hour.").detectedErrors,[]);
  const text="  He have a robot. Yesterday I went to see a friend.";
  const errors=evaluate(text).detectedErrors;
  assert.equal(errors.length,1);
  assert.equal(text.slice(errors[0].startIndex,errors[0].endIndex),"He have");
  assert.equal(errors[0].directCorrection,"He has");
  const natural = "My name is Sparky. I am a friendly robot with two green eyes. I can walk to school with my friends.";
  assert.ok(evaluate(natural).isReadyForNextLevel);
  const first = evaluateStudentWriting(natural.replace("I am","He are"),"A1",["robot"],"draft1");
  const revised = evaluateStudentWriting(natural,"A1",["robot"],"draft2",first.score);
  assert.equal(revised.improvementBonusXp,10);
  assert.equal(evaluate(natural).improvementBonusXp,0);
  assert.ok(!evaluate(natural.replace("Sparky.","Sparky,")).isReadyForNextLevel);
});

test("failed or locked cases cannot advance the map, earned XP and stars agree with each result", t => {
  // Start with an A1 day, so the first unlocked stage is the real target.
  t.mock.timers.enable({ apis:["Date"], now:new Date(2026,0,1,12).getTime() });
  const store = new Map();
  globalThis.window={localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}};
  try {
    assert.deepEqual([59,60,69,70,84,85,100].map(writingStars),[0,1,1,2,2,3,3]);
    const save = (s,score) => recordWritingCaseCompletion(s.cefr,s.levelNumber,{
      caseCode:s.caseCode, baseXp:100, accuracyPct:score, finalScore:1000,
      stars:writingStars(score), passed:score>=60, masteryXp:score>=85?50:0, improvementXp:10
    });
    assert.equal(save(stages[6],100).xpEarned,0);
    assert.equal(save(stages[0],59).xpEarned,0);
    assert.deepEqual(getWritingSolvedCases("A1"),[]);
    assert.equal(loadAllSkillsProgress().writing.A1.unlockedLevel,1);
    for (const [i,s] of stages.entries()) {
      const score=[60,70,85][i%3];
      const before=loadAllSkillsProgress().writing[s.cefr].totalXp;
      const result=save(s,score);
      assert.equal(result.dailyXp,i===0?120:0);
      assert.equal(result.xpEarned,score+80+10+result.dailyXp+(score>=85?50:0));
      const tier=loadAllSkillsProgress().writing[s.cefr];
      assert.equal(tier.unlockedLevel,Math.min(10,s.levelNumber+1));
      assert.equal(tier.stars[s.levelNumber],writingStars(score));
      assert.equal(tier.totalXp-before,result.xpEarned);
      assert.ok(getWritingSolvedCases(s.cefr).includes(s.caseCode));
    }
    assert.deepEqual(loadAllSkillsProgress().listening.A1.stars,{});
  } finally {delete globalThis.window;}
});
