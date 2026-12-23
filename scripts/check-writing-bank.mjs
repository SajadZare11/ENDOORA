// Reproducible, synthetic regression cases. No submissions or network access.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import * as ort from "onnxruntime-node";
import { bank } from "./writing-fixtures/bank.mjs";
import { createEncoder, createNli, inferRelations, selectPairs } from "../apps/web/public/workers/writing-encoder.mjs";
import { getWritingStageCase } from "../apps/web/data/skills/games/writing-clue-curriculum.ts";
import { evaluateStudentWriting, inspectWriting } from "../apps/web/lib/skills/writing-evaluator.ts";
import { reviewInputs } from "../apps/web/lib/skills/writing-review.ts";

const cases=[...bank()];
assert.equal(cases.length,4800);
for (const key of ["id","text"]) assert.equal(new Set(cases.map(r=>r[key])).size,4800);
const groups=Map.groupBy(cases,r=>r.level+"-"+r.stage+"-"+r.kind);
assert.equal(groups.size,480);
for (const rows of groups.values()) assert.equal(rows.length,10);
// The optional NLI pass is advisory only. Quick score checks run separately
// so that they never overwrite the full report with fewer diagnostics.
const scoresOnly=process.argv.includes("--scores-only");
const out=new URL(scoresOnly ? "../.cache/writing-scores/" : "../.cache/writing-bank/",import.meta.url);
mkdirSync(out,{recursive:true});
writeFileSync(new URL("cases.jsonl",out),cases.map(r=>JSON.stringify(r)).join("\n")+"\n");
const folder=new URL("../apps/web/public/models/writing/",import.meta.url);
const read=name=>readFileSync(new URL(name,folder));
const load=name=>ort.InferenceSession.create(read(name+"-v1.onnx"),{intraOpNumThreads:1});
const vocabulary=read("vocab.txt").toString();
const encode=createEncoder(ort,await load("minilm"),vocabulary);
const classify=createNli(ort,await load("mnli"),vocabulary);
const cache=new Map(), predictions=new Map();
const totals={}, byStage={}, failures=[], results=[];
for (const {id,text,level,stage,kind} of cases) {
  const inputs=reviewInputs(text,level,stage);
  const unknown=[...new Set(inputs.filter(x=>!cache.has(x)))];
  if(unknown.length) {
    const embeddings=await encode(unknown);
    unknown.forEach((s,i)=>cache.set(s,embeddings[i]));
  }
  const vectors=inputs.map(x=>cache.get(x));
  const lines=inputs.slice(3);
  const pairs=scoresOnly?[]:selectPairs(lines,vectors.slice(3));
  const relations=await inferRelations(lines,pairs,async batch=>{
    const key=JSON.stringify(batch);
    if(!predictions.has(key)) predictions.set(key,await classify(batch));
    return predictions.get(key);
  });
  const terms=getWritingStageCase(level,stage).mainWritingTask.suggestedWords;
  const result=evaluateStudentWriting(text,level,terms,"draft2",0,stage,{vectors,relations});
  const positive=kind==="excellent" || kind==="good";
  if(positive) assert.deepEqual(inspectWriting(text,terms,level,stage).issues,[],id);
  const passed=result.isReadyForNextLevel;
  const codes=result.review.findings.map(x=>x.code);
  const row={id,score:result.score,passed,relevance:result.review.relevance,coherence:result.review.coherence,codes,issues:result.issues};
  results.push(row);
  const summary=totals[kind]??={cases:0,passed:0,score:0,meaningWarnings:0};
  summary.cases++;
  summary.passed+=Number(passed);
  summary.score+=row.score;
  summary.meaningWarnings+=Number(result.review.issues.length>0);
  if(positive && !passed || ["unrelated","gaming","incoherent","contradiction"].includes(kind) && passed) {
    const key=level+"-"+stage+" "+kind;
    byStage[key]=(byStage[key]??0)+1;
    failures.push(row);
  }
  if(results.length%800===0)console.log(level,results.length,"cases",cache.size,"sentences",predictions.size,"pairs");
}
for(const v of Object.values(totals))v.score=Number((v.score/v.cases).toFixed(2));
const report={synthetic:true,scoresOnly,totals,byStage,exceptions:failures.length,sentences:cache.size,pairs:predictions.size};
writeFileSync(new URL("summary.json",out),JSON.stringify(report,null,2)+"\n");
writeFileSync(new URL("results.jsonl",out),results.map(x=>JSON.stringify(x)).join("\n")+"\n");
console.table(totals);
console.log("Exceptions",failures.length,byStage);
assert.equal(totals.gaming.passed+totals.unrelated.passed+totals.contradiction.passed,0);
for(const level of ["A1","A2","B1","B2","C1","C2"])for(let stage=1;stage<=10;stage++){
  assert.ok((byStage[level+"-"+stage+" excellent"]??0)<10,level+"-"+stage);
}
