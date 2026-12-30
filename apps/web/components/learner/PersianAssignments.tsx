"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { fetchLearnerAssignments, type LearnerAssignmentItem as Item } from "@/lib/teacher-assignments";
import { deadline, needsSubmission, persianDateTime } from "@/lib/student-plan";
import { digits } from "@/lib/student-learning";
import { PanelIcon } from "./PersianPanel";
import s from "./persian-learning.module.css";
import p from "./persian-study.module.css";

const categories = ["در انتظار انجام", "ارسال‌شده", "نمره‌دار", "مهلت گذشته"];
function group(item: Item, now: Date) {
  if (item.in_progress_attempt_id) return 0;
  if (item.latest_result_id) return Number.isFinite(item.best_score) ? 2 : 1;
  return needsSubmission(item) && deadline(item) >= now.getTime() ? 0 : 3;
}
function due(item: Item, now: Date) {
  const end = deadline(item);
  if (!Number.isFinite(end)) return "بدون مهلت مشخص";
  return (end < now.getTime() ? "مهلت گذشته · " : "مهلت · ") + persianDateTime(new Date(end), now);
}
export function PersianAssignments({ rows, loading, error }: { rows: Item[]; loading: boolean; error: string | null }) {
  const [filter, select] = useState(0);
  const now = new Date();
  const groups = categories.map((_,i) => rows.filter(item => group(item,now) === i).sort((a,b) => deadline(a) - deadline(b)));
  return <div className={s.page}>
    <div className={s.heading}><h1>تکالیف من</h1><Link href="/grades">نمره‌های من</Link></div>
    <div className={p.tabs} role="group" aria-label="وضعیت تکالیف">
      {categories.map((label,i) => <button key={label} aria-pressed={filter === i} onClick={() => select(i)}>
        {label} {digits(groups[i].length)}</button>)}
    </div>
    {error ? <p role="alert">تکالیف دریافت نشد. <button className={s.link} onClick={() => location.reload()}>تلاش دوباره</button></p>
      : loading ? <p role="status">در حال دریافت تکالیف…</p>
      : !groups[filter].length ? <p className={s.box}>در این بخش تکلیفی نداری.</p> :
        groups[filter].map(item => {
          const remaining = Math.max(0, item.max_attempts - item.attempts_used);
          return <article key={item.id} className={s.box}>
            <div className={s.heading}><small>{item.class_title} · {item.teacher_name}</small>
              <strong>{item.in_progress_attempt_id ? "در حال انجام" : due(item,now)}</strong></div>
            <h2>{item.title}</h2>
            {item.description && <p>{item.description}</p>}
            <p className={s.hint}>{item.time_limit_minutes ? `${digits(item.time_limit_minutes)} دقیقه` : "بدون زمان‌سنج"} · {digits(remaining)} تلاش باقی‌مانده</p>
            {item.best_score != null && Number.isFinite(item.total_points) && <p>بهترین نمره · {digits(item.best_score)} از {digits(item.total_points)}</p>}
            <div className={s.links}>
              {item.latest_result_id && <Link href={`/assignments/${item.id}/results/${item.latest_result_id}`}>نتیجه و بازخورد مدرس</Link>}
              {(item.in_progress_attempt_id || (item.is_open && remaining > 0)) &&
                <Link href={`/assignments/${item.id}`}>{item.in_progress_attempt_id ? "ادامه تکلیف" : item.latest_result_id ? "تلاش دوباره" : "مشاهده تکلیف"}<PanelIcon name="next" /></Link>}
            </div>
          </article>;
        })}
  </div>;
}

export function AttemptGate({ id, children }: { id: string; children: (resumeId?: string) => ReactNode }) {
  const [item, setItem] = useState<Item | null>();
  const [started, start] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void fetchLearnerAssignments().then(rows => {
      if (!cancelled) setItem(rows.find(row => row.id === id) ?? null);
    }).catch(() => { if (!cancelled) setItem(null); });
    return () => { cancelled = true; };
  }, [id]);
  if (started) return children(item?.in_progress_attempt_id || undefined);
  return <div className={s.page}>
    <Link href="/assignments">بازگشت به تکالیف</Link>
    {item === undefined ? <p role="status">در حال بررسی تکلیف…</p> : !item ?
      <p role="alert">اطلاعات تکلیف در دسترس نیست. <button className={s.link} onClick={() => location.reload()}>تلاش دوباره</button></p> :
      <section className={s.box}>
        <h1>{item.title}</h1>
        <p>{item.description}</p>
        <p className={s.hint}>{due(item,new Date())}</p>
        <p>{item.in_progress_attempt_id ? "این تلاش قبلاً شروع شده است. خروج از صفحه زمان‌سنج را متوقف نمی‌کند." :
          item.time_limit_minutes ? `با شروع تکلیف، یک تلاش ثبت می‌شود و زمان‌سنج ${digits(item.time_limit_minutes)} دقیقه‌ای شروع می‌شود. خروج از صفحه زمان‌سنج را متوقف نمی‌کند.`
          : "با شروع تکلیف یک تلاش برایت ثبت می‌شود."}</p>
        <div className={s.links}>
          {item.in_progress_attempt_id || (item.is_open && item.attempts_used < item.max_attempts) ?
            <button className={s.primary} onClick={() => start(true)}>{item.in_progress_attempt_id ? "ادامه تکلیف" : "شروع تکلیف"}</button> : <strong>امکان شروع تلاش جدید وجود ندارد.</strong>}
          <Link href="/assignments">فعلاً نه</Link>
        </div>
      </section>}
  </div>;
}
