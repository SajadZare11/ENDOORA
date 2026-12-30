"use client";

import Link from "next/link";
import { useState } from "react";
import type { LearnerGradebookSummary } from "@/lib/teacher-gradebook";
import { digits } from "@/lib/student-learning";
import { resultLink, hasFeedback } from "@/lib/student-school";
import s from "./persian-learning.module.css";
import ui from "./school.module.css";

const labels: Record<string,string> = {
  graded:"تصحیح شده", submitted:"در انتظار تصحیح", missing:"مهلت گذشته", not_started:"شروع نشده",
  timed_out:"زمان تمام شده", revision_requested:"نیاز به اصلاح", in_progress:"در حال انجام"
};

export function PersianGrades({data, loading}: {data: LearnerGradebookSummary | null; loading: boolean}) {
  const [group, setGroup] = useState("");
  const [status, setStatus] = useState("");
  const [period, setPeriod] = useState("");
  const rows = (data?.classes || []).flatMap(c => c.assignments.map(a => ({
    ...a, course:c.class_title, group:c.class_id, due:Date.parse(a.due_date || ""),
    state:a.feedback_status === "revision_requested" ? "revision_requested" : a.status
  })));
  const selected = rows.filter(a => !group || a.group === group);
  const graded = selected.filter(a => a.status === "graded" && Number.isFinite(a.percentage));
  const recent = graded.filter(a => Number.isFinite(a.due)).sort((a,b) => b.due - a.due);
  const trend = recent.length >= 2 && recent[0].due !== recent[1].due ?
    Math.round((recent[0].percentage! - recent[1].percentage!) * 10)/10 : null;
  const average = graded.length ? graded.reduce((sum,a) => sum + a.percentage!, 0) / graded.length : null;
  const months = new Map(selected.filter(a => Number.isFinite(a.due)).sort((a,b) => b.due-a.due)
    .map(a => [new Date(a.due).toLocaleDateString("fa-IR",{month:"long",year:"numeric"}), true]));
  const filtered = selected.filter(a => (!period || (Number.isFinite(a.due) &&
    new Date(a.due).toLocaleDateString("fa-IR",{month:"long",year:"numeric"}) === period)) &&
    (!status || (status === "feedback" ? hasFeedback(a) && !a.acknowledged : status === a.state)))
    .sort((a,b) => Number(hasFeedback(b) && !b.acknowledged) - Number(hasFeedback(a) && !a.acknowledged)
      || (b.due || 0) - (a.due || 0));
  return <div className={s.page}>
    <div className={s.heading}><h1>نمره‌های من</h1><Link href="/assignments">تکالیف من</Link></div>
    {loading ? <p role="status">در حال دریافت نمره‌ها…</p> : !data ?
      <p role="alert">نمره‌ها دریافت نشد. <button className={s.link} onClick={() => location.reload()}>تلاش دوباره</button></p> :
      !rows.length ? <p className={s.box}>هنوز تکلیفی برای نمایش در کارنامه نداری.</p> : <>
      <div className={ui.summary}>
        <div><small>میانگین تکالیف تصحیح‌شده</small><strong>{average == null ? "—" : digits(Math.round(average*10)/10)+"٪"}</strong></div>
        <div><small>تصحیح شده</small><strong>{digits(graded.length)} از {digits(selected.length)}</strong></div>
        <div><small>بازخورد تازه</small><strong>{digits(selected.filter(a => hasFeedback(a) && !a.acknowledged).length)}</strong></div>
      </div>
      {trend !== null && <p className={s.hint}>دو نمرهٔ آخر به ترتیب مهلت تکلیف · {digits(recent[1].percentage!)}٪ و {digits(recent[0].percentage!)}٪
        {trend === 0 ? " · بدون تغییر" : " · " + digits(Math.abs(trend)) + " واحد درصد " + (trend > 0 ? "بیشتر" : "کمتر")}</p>}
      <div className={ui.filters}>
        <select aria-label="کلاس" value={group} onChange={e => {setGroup(e.target.value); setPeriod("");}}>
          <option value="">همهٔ کلاس‌ها</option>{data.classes.map(c => <option key={c.class_id} value={c.class_id}>{c.class_title}</option>)}
        </select>
        <select aria-label="وضعیت" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">همهٔ وضعیت‌ها</option><option value="feedback">بازخورد تازه</option>
          {Object.entries(labels).filter(([id]) => rows.some(a => a.state === id)).map(([id,text]) => <option key={id} value={id}>{text}</option>)}
        </select>
        <select aria-label="ماه مهلت تکلیف" value={period} onChange={e => setPeriod(e.target.value)}>
          <option value="">همهٔ تاریخ‌ها</option>{Array.from(months.keys()).map(month => <option key={month}>{month}</option>)}
        </select>
      </div>
      {!filtered.length ? <p role="status">تکلیفی با این مشخصات پیدا نشد. <button className={s.link} onClick={() => {
        setGroup(""); setPeriod(""); setStatus("");
      }}>نمایش همه</button></p> :
      <div className={ui.gradeList}>
        <div className={ui.gradeHead} aria-hidden="true"><span>تکلیف و مهلت</span><span>وضعیت</span><span>نمره</span><span>بازخورد مدرس</span><span>جزئیات</span></div>
        {filtered.map(a => {
          const hasResult = a.attempt_id && a.state !== "in_progress";
          return <article className={ui.grade} key={a.assignment_id}>
            <div><strong>{a.title}</strong><small>{a.course}{Number.isFinite(a.due) && " · "+new Date(a.due).toLocaleDateString("fa-IR")}</small></div>
            <span>{labels[a.state] || "در حال بررسی"}</span>
            <b>{a.status === "graded" && a.score_awarded != null ? digits(a.score_awarded)+" از "+digits(a.total_points) : "—"}</b>
            <div>{hasFeedback(a) && !a.acknowledged && <strong className={ui.time}>بازخورد تازه</strong>}
              <p dir="auto">{a.teacher_feedback_snippet || (hasFeedback(a) ? "پیام مدرس را ببین" : "—")}</p></div>
            <Link href={resultLink(a)}>{hasResult ? "نتیجه و بازخورد" : a.state === "in_progress" ? "ادامه تکلیف" : "مشاهده تکلیف"}</Link>
          </article>;
        })}
      </div>}
    </>}
  </div>;
}
