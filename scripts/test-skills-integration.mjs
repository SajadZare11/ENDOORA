import test from "node:test";
import assert from "node:assert/strict";
import * as games from "../apps/web/lib/skills/game-storage.ts";
import { recordAdventureCompletion } from "../apps/web/lib/skills/reading-adventure-storage.ts";
import { getWritingDailyBounty } from "../apps/web/data/skills/games/writing-clue-curriculum.ts";
import { DktEngine } from "../apps/web/lib/dkt-engine/dkt-engine.ts";
import { NeuralCdmEngine } from "../apps/web/lib/ai/neural-cdm-engine.ts";

function profile(t) {
  const values = new Map();
  globalThis.window = { localStorage: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  }};
  t.after(() => { delete globalThis.window; });
  return id => values.set("endoora_active_user_id", id);
}
function user(table) {
  return table.entries.find(row => row.isCurrentUser);
}
const board = (skill, period, cefr = "A1") => user(games.getLevelLeaderboard(skill, cefr, period));
const listen = (n, points, passed = true) => games.recordWiretapCompletion("A1", n, {
  caseCode: "case-" + n, passed, finalScore: points, accuracyPct: 90, signalIntegrity: 90, stars: 3
});
const grammar = (score, streak, seconds) => games.recordGrammarHexCompletion("A1", 1, {
  passed: true, finalScore: score, accuracy: 100, stars: 3, cleanStreak: streak, speedrunSeconds: seconds
});

test("shared map: all six skills contribute only to the selected level, including hinted dialogue and reading replays", t => {
  profile(t);
  const story = { id:"a1-test", storyIndex:1, cefr:"A1", endings:{"ending-AAAAA":{xpReward:55}} };
  const results = [
    games.recordSpeakingMissionCompletion("A1",1,1000,50,82,120),
    games.recordVocabRushCompletion("vocabulary","A1",1,850,90,18,20,90,{passed:true,stars:2}),
    grammar(780,5,11), listen(1,850),
    games.recordWritingCaseCompletion("A1",1,{caseCode:"A1-01",passed:true,baseXp:75,accuracyPct:84,
      finalScore:1010,stars:2,improvementXp:20,masteryXp:0}),
    recordAdventureCompletion(story,"ending-AAAAA",5,15)
  ];
  assert.equal(recordAdventureCompletion(story,"ending-AAAAA",3,24).xpEarned,0);
  const total = results.reduce((sum,r) => sum + r.xpEarned,0);
  assert.equal(games.calculateGrandTotalXp(),total);
  assert.equal(games.calculateCefrTotalXp("A1"),total);
  assert.equal(games.calculateCefrTotalXp("A2"),0);
  assert.equal(games.calculateTotalStars(),14);
  for (const [skill,tiers] of Object.entries(games.loadAllSkillsProgress())) {
    if (skill !== "reading") assert.equal(tiers.A1.unlockedLevel,2);
    assert.deepEqual(tiers.B1.stars,{});
    for (const period of ["daily","weekly","all-time"]) {
      assert.equal(user(games.getGlobalLeaderboard(period)).score,total);
      assert.equal(board(skill,period).score,tiers.A1.bestPoints[1]);
      assert.equal(board(skill,period).starsCount,tiers.A1.stars[1]);
    }
  }
});

test("unplayed, locked and lost rounds have no rank, solved cases, records or XP", t => {
  profile(t);
  assert.equal(listen(2,9999).xpEarned,0);
  assert.equal(listen(1,9999,false).xpEarned,0);
  assert.equal(games.recordSpeakingMissionCompletion("A1",3,2000,100,95,120).xpEarned,0);
  assert.equal(games.getStageBestPoints("speaking","A1",3),0);
  assert.deepEqual(games.getSolvedWiretapCases("A1"),[]);
  assert.equal(games.getBestSkillRankForCefr("A1").bestRank,0);
  assert.equal(games.calculateGrandTotalXp(),0);
  listen(1,1);
  const rank = board("listening","daily").rank;
  assert.ok(rank > 7);
  assert.equal(games.getBestSkillRankForCefr("A1").bestRank,rank);
  assert.equal(games.getBestSkillRankForCefr("A1").bestSkill,"listening");
});

test("local midnight and rolling seven days reset daily records, speed, streak, XP and writing bonus independently", t => {
  profile(t);
  const day = n => new Date(2026,11,30+n,12).getTime();
  t.mock.timers.enable({apis:["Date"],now:day(0)});
  const write = () => {
    const pick = getWritingDailyBounty(new Date(),games.loadAllSkillsProgress().writing);
    return games.recordWritingCaseCompletion(pick.cefr,pick.levelNumber,{...pick,passed:true,baseXp:100,
      finalScore:1000,accuracyPct:90,stars:3,masteryXp:50,improvementXp:0});
  };
  assert.equal(write().dailyXp,120);
  assert.equal(write().dailyXp,0);
  listen(1,1300);
  listen(2,800);
  grammar(5000,15,2);
  assert.equal(board("listening","daily").score,1300);
  assert.equal(board("listening","all-time").score,2180);
  const before = games.calculateGrandTotalXp();
  t.mock.timers.setTime(day(1));
  assert.equal(board("grammar","daily").bestStreak,0);
  assert.equal(board("grammar","daily").bestTimeSeconds,undefined);
  assert.equal(board("grammar","daily").rank,0);
  assert.equal(user(games.getGlobalLeaderboard("daily")).score,0);
  assert.equal(games.writingBountyClaimed(),false);
  assert.equal(write().dailyXp,120);
  listen(1,400);
  const after = games.calculateGrandTotalXp();
  assert.equal(user(games.getGlobalLeaderboard("daily")).score,after-before);
  assert.equal(user(games.getGlobalLeaderboard("weekly")).score,after);
  assert.equal(board("listening","weekly").score,1700);
  assert.equal(board("listening","all-time").score,2180);
  t.mock.timers.setTime(day(7));
  assert.equal(board("listening","weekly").score,400);
  assert.equal(board("grammar","weekly").bestTimeSeconds,undefined);
  assert.equal(board("grammar","all-time").bestTimeSeconds,2);
  assert.equal(user(games.getGlobalLeaderboard("weekly")).score,after-before);
  assert.equal(user(games.getGlobalLeaderboard("all-time")).score,after);
});

test("advanced dialogue uses time before points and the fastest valid attempt in each period", t => {
  profile(t);
  const play = seconds => games.recordSpeedDialogueCompletion("vocabulary","C1",1,seconds,100,4,4);
  play(12); play(55);
  for (const period of ["daily","weekly","all-time"]) {
    const row = board("vocabulary",period,"C1");
    assert.equal(row.rank,1);
    assert.equal(row.bestTimeSeconds,12);
  }
});

test("switching local users isolates map, records, nickname, radar and diagnostic history", t => {
  const login = profile(t);
  login("alpha");
  listen(1,888);
  games.saveLocalUserProfile({nickname:"Alpha",avatar:"A",city:"City"});
  const engine = DktEngine.getInstance();
  const cdm = NeuralCdmEngine.getInstance();
  assert.equal(engine.reviewStage("A1",1),undefined);
  engine.recordInteraction({conceptId:"a1-01",isCorrect:true,latencyMs:500});
  engine.recordInteraction({conceptId:"a1-02",isCorrect:false,latencyMs:700});
  cdm.diagnoseFailure({conceptId:"a1-02",itemId:"hex_primary_a1_02",latencyMs:700});
  assert.equal(engine.reviewStage("A1",1),1);
  assert.equal(engine.reviewStage("A1",2),2);
  assert.equal(engine.reviewStage("B2",1),undefined);
  login("beta");
  assert.equal(DktEngine.getInstance().reviewStage("A1",2),undefined);
  assert.equal(NeuralCdmEngine.getInstance().getDiagnosticHistory().length,0);
  assert.equal(games.calculateGrandTotalXp(),0);
  assert.equal(board("listening","daily").score,0);
  assert.notEqual(games.getLocalUserProfile().nickname,"Alpha");
  login("alpha");
  assert.equal(DktEngine.getInstance().reviewStage("A1",2),2);
  assert.equal(NeuralCdmEngine.getInstance().getDiagnosticHistory().length,1);
  assert.equal(board("listening","daily").score,888);
});

test("a newly unlocked case cannot replace the announced bounty or collect its XP", t => {
  profile(t);
  const progress = games.getDefaultProgress();
  progress.writing.A1.unlockedLevel = 2;
  games.saveAllSkillsProgress(progress);
  // A day whose target would change if the available stage count changed from 2 to 3.
  const day = new Date(2026,0,1,12);
  for (let i=0; i<36; i++, day.setDate(day.getDate()+1)) {
    const pick = getWritingDailyBounty(day,progress.writing);
    const next = getWritingDailyBounty(day,{ ...progress.writing, A1:{unlockedLevel:3} });
    if (pick.cefr === "A1" && pick.levelNumber === 1 && next.levelNumber !== 1) break;
  }
  t.mock.timers.enable({apis:["Date"], now:day.getTime()});
  const target = games.currentWritingBounty();
  assert.equal(target.levelNumber,1);
  const save = (n,caseCode) => games.recordWritingCaseCompletion("A1",n,{caseCode,baseXp:75,
    accuracyPct:80,passed:true,stars:2,finalScore:1000,masteryXp:0,improvementXp:0});
  assert.equal(save(2,"BOT-A1-02").dailyXp,0);
  assert.equal(games.getSkillProgress("writing","A1").unlockedLevel,3);
  assert.deepEqual(games.currentWritingBounty(),target);
  assert.equal(save(1,target.caseCode).dailyXp,120);
  assert.equal(games.currentWritingBounty(),null);
  assert.equal(save(1,target.caseCode).dailyXp,0);
});
