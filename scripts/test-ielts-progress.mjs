import assert from "node:assert/strict";
import {progress,practicePatterns} from "../apps/web/lib/ielts-progress.ts";
const now = Date.UTC(2026,11,31), day=86400000;
function entry(id,band,days,overrides={}) {
  const date = new Date(now-days*day).toISOString();
  const section = {total:40,blank:0,correct:30,band,parts:[{part:1,correct:10,total:10},{part:2,correct:5,total:10}]};
  return {id,test:id, general:false,started:date,finished:date,complete:true,reviewed:true,
    scores:{reading:section,listening:section,overall:band,writing:band,speaking:band,
      rubric:{task1:{"Lexical resource":5},task2:{"Lexical resource":5},speaking:{Pronunciation:6}}},...overrides};
}
const history = [entry("new",7,1),entry("old",5,7),entry("middle",6.5,3),
  entry("general",9,1,{general:true}),entry("expired",9,91),entry("future",9,-1),
  entry("pending",8,2,{reviewed:false}),entry("partial",2,4,{complete:false}),
  entry("repeat",9,5,{test:"new"}),entry("running",9,0,{finished:null})];
const report=progress(history,false,7,now);
assert.deepEqual(report.overall,[7,6.5,5]);
assert.equal(report.met,1);
assert.equal(report.estimate,6.5);
assert.equal(report.tracks[0].points.length,5);
assert.equal(report.tracks[0].repeated[1],5);
assert.equal(report.tracks[2].change,2);
assert.deepEqual(report.tracks[2].repeated,["Lexical resource",3]);
assert.deepEqual(report.tracks[3].repeated,["Pronunciation",3]);
assert.equal(progress(history,false,6,now).tracks[3].repeated,undefined);
assert.equal(progress(history,true,7,now).estimate,null);
assert.equal(progress([entry("one",8,0),entry("two",7,1)],false,7,now).estimate,null);
assert.equal(progress([entry("a",6,0),entry("b",6.5,1),entry("c",5,2),entry("d",8,3)],false,7,now).estimate,6.5);
const blank=entry("blank",0,1,{complete:false});
blank.scores.reading={total:40,blank:40,band:0};
assert.equal(progress([blank],false,7,now).tracks[1].points.length,0);
assert.equal(progress([],false,7,now).estimate,null);
console.log("Mock readiness, trends, criterion recurrence and exclusions passed.");
const questionTypes = new Map([["a","Completion"],["b","Completion"],["c","Completion"]]);
const practice = (id,days,is_correct=false,user_answer="word")=>({
  exam_id:id,category:"Academic",skill:"reading",status:"submitted",
  finished_at:new Date(now-days*day).toISOString(),grading_results:[{question_id:id,user_answer,is_correct}]});
const previous=[practice("a",4),practice("a",2),practice("b",3),practice("c",3,false,"")];
const pattern=practicePatterns(previous,"Academic",questionTypes).repeated[0];
assert.equal(pattern.count,2);
assert.equal(pattern.exams.size,2);
assert.equal(pattern.total,2);
assert.equal(practicePatterns([...previous,practice("a",1,true)],"Academic",questionTypes).repeated.length,0);
assert.equal(practicePatterns(previous,"General",questionTypes).repeated.length,0);
console.log("Recurring question types, empty answers, restored attempts and retakes passed.");
