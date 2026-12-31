"use client";

import { useState } from "react";
import Link from "next/link";
import { ALL_IELTS_EXAMS } from "@/data/ielts/candidate";
import { scopedLocalStorage } from "@/lib/client-storage";
import { practicePatterns } from "@/lib/ielts-progress";
import type { ExamAttempt, IeltsQuestion, QuestionGradingResult } from "@endoora/contracts";
import { ListeningSheet } from "./ListeningSheet";
import styles from "./study.module.css";

type Review = {due:number; level:number; error:boolean};
type Plan = {target:number; current:number; date:string; minutes:number; category:string};
const defaults:Plan={target:7,current:5.5,date:"",minutes:45,category:"Academic"};
const day = 86400000;
function load<T,>(key:string,initial:T):T {
  try { return JSON.parse(scopedLocalStorage.getItem(key) ?? "null") ?? initial; } catch { return initial; }
}
function kind(q:IeltsQuestion) {
  if (q.answer_group) return "Choose two";
  if (q.question_type==="true_false_not_given") return "True / False / Not Given";
  if (q.question_type==="yes_no_not_given") return "Yes / No / Not Given";
  if (q.prompt.startsWith("Roman")) return "Matching headings";
  return q.prompt.startsWith("Letter") ? "Choice / matching" : "Completion";
}
function reason(row:QuestionGradingResult) {
  const answer=String(row.user_answer ?? "").trim().toLowerCase();
  if (!answer) return "بی‌پاسخ";
  if (row.accepted_answers.includes("NOT GIVEN") || /^(not given|ng)$/.test(answer)) return "تشخیص اطلاعات ناکافی";
  if (/\d/.test(answer+row.accepted_answers.join(""))) return "اعداد و واحدها";
  if (row.accepted_answers.some(k=>k.length>2 && k.toLowerCase().slice(0,-1)===answer.slice(0,-1))) return "بررسی املا";
  return "مرور پاسخ و متن";
}
const collection=ALL_IELTS_EXAMS.flatMap(exam=>exam.modules.slice(0,2).flatMap(mod=>
  mod.sections.flatMap(section=>section.questions.map(q=>({exam,mod,section,q,type:kind(q)})))));
const types=[...new Set(collection.map(x=>x.type))];
const questionTypes=new Map(collection.map(x=>[x.q.id,x.type]));

export function StudyDesk({attempts}:{attempts:ExamAttempt[]}) {
  const [plan,update]=useState(()=>load("ielts-plan-v1",defaults));
  const [reviews,setReviews]=useState(()=>load<Record<string,Review>>("ielts-reviews-v1",{}));
  const [skill,setSkill]=useState("reading");
  const [type,setType]=useState("");
  const [onlyErrors,filter]=useState(false);
  const [index,move]=useState(0);
  const [input,setInput]=useState("");
  const [result,show]=useState<QuestionGradingResult>();
  const [busy,setBusy]=useState(false);
  const [failed,fail]=useState(false);
  const [now,setNow]=useState(()=>Date.now());
  const {past,latest,repeated}=practicePatterns(attempts,plan.category,questionTypes);
  const scores=["reading","listening"].map(s=>({skill:s,band:past.find(a=>a.skill===s && a.grading_results?.some(q=>q.user_answer))?.band_score ?? plan.current}));
  const weak=repeated.length ? (repeated[0].skill==="reading"?"Reading":"Listening") :
    scores[0].band<=scores[1].band ? "Reading" : "Listening";
  const days=plan.date ? Math.max(0, Math.ceil((Date.parse(plan.date+"T23:59:59")-now)/day)) : 0;
  const minutes=Math.floor(plan.minutes*.5);
  const mistakes=collection.filter(x=>x.exam.category===plan.category && (reviews[x.q.id]?.error || latest.get(x.q.id)?.is_correct===false));
  const pool=(onlyErrors ? mistakes : collection).filter(x=>x.exam.category===plan.category && x.mod.skill===skill &&
    (!type || x.type===type) && (!onlyErrors || (reviews[x.q.id]?.due ?? 0)<=now));
  const item=pool[index%Math.max(1,pool.length)];
  function reset(){
    move(0);show(undefined);setInput("");fail(false);
  }
  function next(){
    if(item && result){
      const level=result.is_correct ? Math.min(4,(reviews[item.q.id]?.level ?? 0)+1) : 0;
      const nextReviews={...reviews,[item.q.id]:{due:Date.now()+[1,3,7,14,30][level]*day,level,
        error:!result.is_correct || !!reviews[item.q.id]?.error}};
      scopedLocalStorage.setItem("ielts-reviews-v1",JSON.stringify(nextReviews));
      setReviews(nextReviews);
    }
    setNow(Date.now());show(undefined);setInput("");move(onlyErrors ? 0 : index+1);fail(false);
  }
  function change(patch:Partial<Plan>){
    const value={...plan,...patch};
    update(value);scopedLocalStorage.setItem("ielts-plan-v1",JSON.stringify(value));reset();
  }
  async function check(){
    if(!item)return;
    setBusy(true);fail(false);
    try {
      const n=item.q.question_number;
      const r=await fetch("/ielts/score",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({exam:item.exam.id,skill,answers:{[n]:input},focus:n})});
      if(!r.ok)throw Error();
      show(await r.json());
    }catch{fail(true);}finally{setBusy(false);}
  }
  return <details className={styles.card} dir="rtl">
    <summary>برنامهٔ من، تمرین هدفمند و دفتر اشتباهات · {mistakes.length} سؤال</summary>
    <fieldset disabled={busy} style={{border:0,minWidth:0,padding:0}}>
    <div className={styles.grid}>
      <label>نوع آزمون<select value={plan.category} onChange={e=>change({category:e.target.value})}><option>Academic</option><option>General</option></select></label>
      {(["current","target"] as const).map(field=><label key={field}>{field==="target"?"باند هدف":"باند شروع"}
        <select value={plan[field]} onChange={e=>change({[field]:Number(e.target.value)})}>
          {Array.from({length:17},(_,i)=>1+i/2).map(n=><option key={n}>{n}</option>)}</select></label>)}
      <label>روز آزمون<input type="date" value={plan.date} onChange={e=>change({date:e.target.value})}/></label>
      <label>دقیقه در روز<select value={plan.minutes} onChange={e=>change({minutes:Number(e.target.value)})}>
        {[15,30,45,60,90,120,180].map(t=><option key={t}>{t}</option>)}</select></label>
    </div>
    <p>{plan.date ? days+" روز تا آزمون · " : ""}هدف {plan.target} · {scores.map(s=>s.skill+" "+s.band).join(" · ")}</p>
    {repeated.length>0 && <section className={styles.patterns} aria-label="اشتباهات تکراری">
      <strong>از این تمرین شروع کن</strong>
      {repeated.slice(0,3).map(group=>{
        const due=mistakes.filter(x=>x.mod.skill===group.skill && x.type===group.type && (reviews[x.q.id]?.due??0)<=now);
        return <div key={group.skill+group.type}>
          <bdi>{group.skill} · {group.type}</bdi>
          <p>در {group.exams.size} آزمون متفاوت اشتباه داشتی. از {group.total} پاسخ ثبت‌شده، {group.count} مورد نادرست بود.</p>
          <button type="button" onClick={()=>{
            setSkill(group.skill);setType(group.type);filter(due.length>0);reset();
          }}>{due.length ? "مرور "+due.length+" سؤال" : "تمرین بیشتر از همین نوع"}</button>
        </div>;
      })}
    </section>}
    <small>تا اولین کارنامهٔ هر مهارت از باند شروع استفاده می‌شود. تنظیمات و زمان‌بندی مرور در این مرورگر ذخیره می‌شوند.</small>
    <p>امروز {minutes} دقیقه {weak}، {Math.floor(plan.minutes/4)} دقیقه مرور اشتباهات و {plan.minutes-minutes-Math.floor(plan.minutes/4)} دقیقه تمرین {Math.floor(now/day)%2?"Writing":"Speaking"}.</p>
    <details><summary>برنامهٔ هفتگی</summary>
      {Array.from({length:Math.min(7,plan.date?days:7)},(_,i)=><p key={i}>{new Date(now+i*day).toLocaleDateString("fa-IR",{weekday:"long"})} ·
        {" "}{i===6 ? "مرور کارنامه‌ها و تکرار اشتباهات" : [weak,"Writing","Listening","Speaking","Reading",weak][i]} · {plan.minutes} دقیقه</p>)}
    </details>
    <div className={styles.grid}>
      <label>مهارت<select value={skill} onChange={e=>{setSkill(e.target.value); setType("");reset();}}>
        <option value="reading">Reading</option><option value="listening">Listening</option></select></label>
      <label>نوع سؤال<select value={type} onChange={e=>{setType(e.target.value);reset();}}>
        <option value="">همهٔ انواع</option>{types.filter(t=>collection.some(x=>x.type===t && x.mod.skill===skill)).map(t=><option key={t}>{t}</option>)}</select></label>
    </div>
    <label><input type="checkbox" checked={onlyErrors} onChange={e=>{filter(e.target.checked);reset();}}/> فقط اشتباهاتِ موعد مرور</label>
    {item ? <div key={item.q.id}>
      <p><bdi>{item.section.passage_title} · {item.type} · Question {item.q.question_number}</bdi></p>
      {item.section.audio_url && <audio controls preload="none" src={item.section.audio_url}/>}
      {item.section.paper_pages && <ListeningSheet pages={item.section.paper_pages} title={item.section.passage_title} reading={skill==="reading"}/>}
      <div className={styles.grid}><label>پاسخ سؤال {item.q.question_number}<input dir="ltr" maxLength={500} value={input} disabled={!!result}
        onChange={e=>setInput(e.target.value)}/></label></div>
      <button type="button" disabled={!input.trim() || !!result} onClick={check}>بررسی پاسخ</button>
      <button type="button" disabled={onlyErrors && !result} onClick={next}>{result?"ثبت مرور و ادامه":"بعدی"}</button>
      {failed && <p role="alert">ارتباط با سرویس تصحیح برقرار نشد.</p>}
      {result && <p role="status">{result.is_correct?"درست":"نیازمند مرور"} · <bdi>{result.accepted_answers.join(" / ")}</bdi> · {result.explanation}</p>}
    </div> : <p>برای این فیلتر سؤالی در صف مرور نیست.</p>}
    <details><summary>فهرست اشتباهات</summary>
      {mistakes.map(x=><p key={x.q.id}><bdi>{x.section.passage_title} · {x.q.question_number}</bdi> · {x.type} ·
        {" "}{latest.has(x.q.id) && !latest.get(x.q.id)?.is_correct ? reason(latest.get(x.q.id)!) : "تمرین هدفمند"}
        {reviews[x.q.id] && " · مرور " + new Date(reviews[x.q.id].due).toLocaleDateString("fa-IR")}
        <Link href={"/ielts/exam/"+x.exam.id+"?skill="+x.mod.skill+"&question="+x.q.question_number}>تمرین مجدد</Link></p>)}
    </details>
    </fieldset>
  </details>;
}
