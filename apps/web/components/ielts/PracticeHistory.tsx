import { useEffect, useState } from "react";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import { endooraApi } from "@/lib/endoora-api";
import { getIeltsExamById } from "@/data/ielts/candidate";
import { saveAttemptToStorage } from "@/lib/ielts-state";
import type { ExamAttempt } from "@endoora/contracts";
import { useRouter } from "next/navigation";
import { type gradeExamModule, mapBandToCEFR } from "@/lib/ielts-grading";
import styles from "./study.module.css";

const path = "/api/ielts/skill-practice/";
type RecordRow = { reference:string; exam:string; skill:"listening"|"reading"; seconds:number;
  answers: Record<number,string>; raw:number; band:number; created_at:string };

export function SaveToAccount({attempt}:{attempt:ExamAttempt}) {
  const [status,setStatus]=useState("");
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    const owner=getActiveUserId();
    if (!owner || attempt.user_id !== owner || !attempt.grading_results?.length ||
        !attempt.grading_results[0].question_id.includes("-part-")) return;
    const push=async()=>{
      if (getActiveUserId()!==owner) return;
      try {
        const key = "synced:" + attempt.id;
        if (!scopedLocalStorage.getItem(key,owner)) {
          const saved = await endooraApi<{raw:number;band:number}>(path,{method:"POST",json:{
            reference:attempt.id,exam:attempt.exam_id,skill:attempt.skill,seconds:attempt.time_spent_seconds,answers:attempt.user_answers
          }});
          if (saved.raw!==attempt.raw_score || Number(saved.band)!==attempt.band_score) throw Error();
          scopedLocalStorage.setItem(key,"1",owner);
        }
        if (getActiveUserId()===owner) setStatus("نتیجه در حساب شما ذخیره شد.");
      } catch { setStatus("همگام‌سازی تأیید نشد. نسخهٔ محلی محفوظ است."); }
    };
    void push();
    window.addEventListener("online",push);
    return ()=>window.removeEventListener("online",push);
  },[attempt,retry]);
  return status ? <p role="status">{status} {status.includes("نشد") &&
    <button onClick={()=>setRetry(n=>n+1)}>تلاش دوباره</button>}</p>:null;
}

export function CloudHistory() {
  const router = useRouter();
  const [rows,setRows]=useState<RecordRow[]>([]);
  const [failure,setFailure]=useState(false);
  const [owner,setOwner]=useState<string|null>(null);
  useEffect(()=>{
    let generation=0;
    const load=()=>{
      const current=++generation;
      const account=getActiveUserId();
      setOwner(account); setRows([]); setFailure(false);
      if (!account) return;
      void endooraApi<RecordRow[]>(path).then(items=>{
        if (generation===current && getActiveUserId()===account) setRows(items);
      }).catch(()=>{if(generation===current)setFailure(true);});
    };
    window.addEventListener("endoora:auth-user-changed",load);
    window.addEventListener("storage",load);
    load();
    return ()=>{ generation++; window.removeEventListener("endoora:auth-user-changed",load); window.removeEventListener("storage",load); };
  },[]);
  async function open(row:RecordRow){
    try {
      const exam=getIeltsExamById(row.exam);
      if (!exam || !owner || getActiveUserId()!==owner) return;
      const response=await fetch("/ielts/score",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({exam:row.exam,skill:row.skill,answers:row.answers})});
      if (!response.ok) throw Error();
      const result:ReturnType<typeof gradeExamModule>=await response.json();
      if (getActiveUserId()!==owner || row.raw!==result.summary.raw_score) throw Error();
      const cefr = mapBandToCEFR(result.summary.band_score);
      const source = exam.modules.find(m=>m.skill===row.skill);
      const saved=saveAttemptToStorage({
        id:row.reference,user_id:owner,exam_id:exam.id,exam_title:source?.reading_source ?? exam.title,
        category:exam.category,skill:row.skill,status:"submitted",started_at:new Date(Date.parse(row.created_at)-row.seconds*1000).toISOString(),
        finished_at:row.created_at,time_spent_seconds:row.seconds,user_answers:row.answers,flagged_questions:[],
        raw_score:row.raw,band_score:Number(row.band),grading_results:result.gradingResults,
        section_scores:{[row.skill]:result.summary},diagnostic:{
          cefr_level:cefr.level,cefr_description_en:cefr.descriptor_en,cefr_description_fa:cefr.descriptor_fa,
          accuracy_rate:result.summary.accuracy_rate,
          recommendations:result.recommendations,question_type_stats:result.questionTypeStats},
      },owner);
      if (!saved) throw Error();
      scopedLocalStorage.setItem("synced:"+row.reference,"1",owner);
      router.push("/ielts/results/"+row.reference);
    }catch{ setFailure(true); }
  }
  if(!owner) return null;
  return <details className={styles.card}><summary>سوابق ذخیره‌شده در حساب · {rows.length}</summary>
    {failure && <p role="alert">دریافت یا بازیابی کارنامه انجام نشد.</p>}
    {rows.map(row=><p key={row.reference}><bdi>{getIeltsExamById(row.exam)?.description} · {row.skill} · {row.raw}/40</bdi>
      {" "}{new Date(row.created_at).toLocaleDateString("fa-IR")} <button onClick={()=>open(row)}>باز کردن کارنامه</button></p>)}
  </details>;
}
