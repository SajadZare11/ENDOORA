"use client";

import Link from "next/link";
import { useState } from "react";
import { scopedLocalStorage } from "@/lib/client-storage";
import { coaching, progress, skillNames, type HistoryRow, type Scores } from "@/lib/ielts-progress";
import css from "./mock-progress.module.css";

const key = "ielts-mock-target-v1";
function initialTarget() {
  const n = Number(scopedLocalStorage.getItem(key));
  return n>=1 && n<=9 && Number.isInteger(2*n) ? n : 7;
}

export function MockProgress({history}:{history:HistoryRow[]}) {
  const [general,select] = useState(history.find(row=>row.finished)?.general ?? false);
  const [target,setTarget] = useState(initialTarget);
  const [now] = useState(()=>Date.now());
  const {tracks,estimate,overall,met,recent} = progress(history,general,target,now);
  const priority = tracks.filter(t=>t.repeated).sort((a,b)=>a.latest-b.latest)[0];
  return <section className={css.dashboard} aria-labelledby="mock-progress">
    <header className={css.head}>
      <h2 id="mock-progress">روند چهار مهارت</h2>
      <div className={css.controls}>
        <label>نوع آزمون<select value={general?"general":"academic"} onChange={e=>select(e.target.value==="general")}>
          <option value="academic">Academic</option><option value="general">General Training</option>
        </select></label>
        <label>هدف من<select value={target} onChange={e=>{
          setTarget(Number(e.target.value)); scopedLocalStorage.setItem(key,e.target.value);
        }}>{Array.from({length:17},(_,i)=><option key={i}>{1+i/2}</option>)}</select></label>
      </div>
    </header>
    <div className={css.outlook} role="status">
      {estimate===null ? <>
        <strong>برای برآورد آمادگی، {3-overall.length} آزمون دیگر لازم است.</strong>
        <span>در هر آزمون هر دو تکلیف نگارش و هر سه ضبط گفتار را تکمیل کن. نتیجه پس از بررسی ارزیاب وارد برآورد می‌شود.</span>
      </> : <>
        <strong>برآورد فعلی باند کل <bdi>{estimate}</bdi> · هدف <bdi>{target}</bdi></strong>
        <span>در {met} آزمون از {overall.length} آزمون بررسی‌شده به هدف رسیده‌ای. دامنهٔ نمره‌ها از {Math.min(...overall)} تا {Math.max(...overall)} است.</span>
      </>}
    </div>
    <p className={css.note}>پنج آزمون متفاوت اخیر در ۹۰ روز گذشته · فقط آخرین تلاش هر آزمون. برآورد از میانهٔ باند کل حداقل سه آزمون کامل با گرد کردن به نیم‌باند به دست می‌آید و تضمین نمرهٔ آزمون اصلی نیست.</p>
    {recent.length>0 && <div className={css.tracks}>
      {tracks.map(({skill,points,latest,change,repeated})=><article key={skill} className={css.track}>
        <h3>{skillNames[skill]}</h3>
        {points.length ? <>
          <div className={css.summary}><strong className={css.value}>{latest}</strong>
          <span className={css.delta}>{change===null?"اولین نمره":change===0?"بدون تغییر":Math.abs(change)+(change>0?" افزایش":" کاهش")}</span></div>
          <div className={css.chart} dir="ltr">
            {[...points].reverse().map(point=>{
              const label = new Date(point.date).toLocaleDateString("fa-IR")+" · "+point.band;
              return <Link key={point.id} title={label} aria-label={"کارنامه "+skillNames[skill]+" "+label}
                href={"/ielts/mock?attempt="+point.id}><span>{point.band}</span>
                <i style={{height:(point.band/9)*44+2}}/></Link>;
            })}
          </div>
          <small>آخرین نمره در {new Date(points[0].date).toLocaleDateString("fa-IR")}</small>
          {repeated && <p className={css.flag}><bdi>{repeated[0]}</bdi> · نیاز به مرور در {repeated[1]} آزمون</p>}
        </> : <p>هنوز نمرهٔ قابل مقایسه‌ای ثبت نشده است.</p>}
      </article>)}
    </div>}
    {priority && <div className={css.action}>
      <strong>تمرین پیشنهادی امروز · {skillNames[priority.skill]}</strong>
      <p>{coaching[priority.repeated[0]] ?? (priority.skill==="reading" ?
        priority.repeated[0]+" را دوباره بخوان. پیش از انتخاب پاسخ، جملهٔ پشتیبان هر گزینه را پیدا کن." :
        priority.repeated[0]+" را دوباره گوش بده و پیش از پخش دوم کلماتی را که نشنیده‌ای یادداشت کن.")}</p>
      <Link href={priority.skill==="reading" || priority.skill==="listening" ?
        "/ielts/mock?attempt="+priority.points[0].id+"#review-"+priority.skill : "/ielts/"+priority.skill}>
        {priority.skill==="reading" || priority.skill==="listening" ? "باز کردن کارنامه برای مرور" : "شروع تمرین"}
      </Link>
    </div>}
  </section>;
}

export function ScoreOverview({scores}:{scores:Scores}) {
  return <section aria-label="خلاصهٔ نمره‌ها" className={css.report}>
    <div className={css.outlook}>
      <strong>{scores.overall===undefined ? "در انتظار بررسی نگارش و گفتار" : "باند کل تمرینی "+scores.overall}</strong>
      <span>{scores.overall===undefined ? "نمرهٔ کل با تکمیل ارزیابی هر چهار مهارت محاسبه می‌شود." :
        "میانگین چهار مهارت با گرد کردن به نزدیک‌ترین نیم‌باند"}</span>
    </div>
    <div className={css.tracks}>
      {(["listening","reading","writing","speaking"] as const).map(skill=>{
        const section = skill==="listening"||skill==="reading" ? scores[skill] : undefined;
        const band = section ? section.band : skill==="writing" ? scores.writing : scores.speaking;
        return <article key={skill} className={css.track}>
          <h3>{skillNames[skill]}</h3>
          <strong className={css.value}>{band??"—"}</strong>
          {band!==undefined && <progress max={9} value={band} aria-label={skillNames[skill]}/>}
          {section ? <p>{section.correct} پاسخ درست از {section.total}</p> : <p>{band===undefined?"در انتظار ارزیابی":"بررسی‌شده"}</p>}
        </article>;
      })}
    </div>
  </section>;
}
