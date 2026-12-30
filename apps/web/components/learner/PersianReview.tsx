"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { endooraApi } from "@/lib/endoora-api";
import { digits } from "@/lib/student-learning";
import { useLearnerHome } from "./LearnerShell";
import s from "./persian-learning.module.css";

type Status = "occasional" | "recurring" | "mastered" | "disputed";
type Evidence = {
  id: number;
  raw_mistake_snippet: string;
  correction_snippet: string;
  explanation_fa: string;
  is_scrubbed: boolean;
};
type Pattern = {
  id: number;
  status: Status;
  title_fa: string;
  title_en: string;
  category: string;
  description_fa?: string;
  l1_interference_note_fa?: string;
  evidence_count: number;
  evidence_records: Evidence[];
};

const pending = (p: Pattern) => p.status === "recurring" || p.status === "occasional";

export function PersianReview({ children, remaining }: { children?: ReactNode; remaining?: number }) {
  const { data } = useLearnerHome();
  const words = children !== undefined;
  const [patterns, setPatterns] = useState<Pattern[] | null>();
  const [reload, retry] = useState(0);
  const [filter, setFilter] = useState<"pending" | "mastered" | "disputed">("pending");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    void endooraApi<Pattern[]>("/mistakes/patterns/", { signal: controller.signal })
      .then((rows) => { if (!controller.signal.aborted) setPatterns(Array.isArray(rows) ? rows : null); })
      .catch(() => { if (!controller.signal.aborted) setPatterns(null); });
    return () => controller.abort();
  }, [reload]);

  const openCount = patterns?.filter(pending).length;
  const visible = patterns?.filter((p) => filter === "pending" ? pending(p) : p.status === filter);
  const due = words ? remaining : data.srs_due_count;

  return (
    <div className={s.page}>
      <div className={s.heading}>
        <h1>مرور امروز</h1>
        <Link href="/leitner">واژگان من</Link>
      </div>
      <nav className={s.switcher} aria-label="انتخاب نوع مرور">
        <Link href="/review" aria-current={words ? "page" : undefined}>واژه‌ها {due !== undefined && digits(due)}</Link>
        <Link href="/mistakes" aria-current={!words ? "page" : undefined}>اشتباهات {openCount !== undefined && digits(openCount)}</Link>
      </nav>
      {words ? children : (
        <>
          <div className={s.filters} role="group" aria-label="وضعیت اشتباه">
            {([["pending", "نیاز به تمرین"], ["mastered", "یاد گرفتم"], ["disputed", "گزارش‌شده"]] as const).map(([id, label]) =>
              <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); setNotice(""); }}>{label}</button>)}
          </div>
          {notice && <p role="status">{notice}</p>}
          {patterns === undefined ? <p role="status">در حال دریافت اشتباهات…</p>
            : patterns === null ? <div role="alert">اشتباهات بارگیری نشدند. <button className={s.link} onClick={() => { setPatterns(undefined); retry(reload + 1); }}>تلاش دوباره</button></div>
            : !visible?.length ? (
              <div className={s.box}>
                <p>{filter === "pending" ? "فعلاً اشتباهی برای مرور نداری." : "در این بخش چیزی ثبت نشده است."}</p>
                <Link className={s.link} href="/learn">ادامه یادگیری</Link>
              </div>
            ) : visible.map((item) => <Correction key={item.id} item={item} onChange={(updated) => {
              setPatterns((rows) => rows?.map((row) => row.id === updated.id ? updated : row));
              setNotice(updated.status === "mastered" ? "به بخش «یاد گرفتم» منتقل شد." : "گزارش ثبت شد.");
            }} />)}
        </>
      )}
      <div className={s.links}>
        {words && <Link href="/mistakes">{openCount ? `مرور ${digits(openCount)} اشتباه` : "دیدن اشتباهات"}</Link>}
        <Link href="/vocabulary">بانک واژگان حساب</Link>
        <Link href="/mistakes/leitner">فلش‌کارت‌های کلاس و نمونه‌های تمرینی</Link>
        <Link href="/practice-ai">تمرین جمله‌سازی</Link>
      </div>
    </div>
  );
}

function Correction({ item, onChange }: { item: Pattern; onChange: (item: Pattern) => void }) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reason, setReason] = useState("");
  const record = item.evidence_records?.find((r) => !r.is_scrubbed && r.correction_snippet);
  const note = record?.explanation_fa || item.description_fa || item.l1_interference_note_fa;
  async function update(action: "resolve" | "dispute") {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      const updated = await endooraApi<Pattern>(`/mistakes/patterns/${item.id}/${action}/`, {
        method: "POST", json: action === "dispute" ? { reason: reason.trim() } : {},
      });
      if (updated?.id !== item.id || updated.status !== (action === "resolve" ? "mastered" : "disputed")) {
        throw new Error("Unconfirmed review");
      }
      onChange(updated);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <article className={s.box}>
      <div className={s.heading}>
        <h2><bdi>{item.title_fa || item.title_en || "تمرین زبان"}</bdi></h2>
        <span className={s.hint}>{digits(item.evidence_count)} بار ثبت شده</span>
      </div>
      {record?.raw_mistake_snippet && <p dir="auto" className={s.example}>{record.raw_mistake_snippet}</p>}
      <details className={s.disclosure} open={!record || !pending(item)}>
        <summary>{record ? "پاسخ درست و توضیح" : "راهنمای تمرین"}</summary>
        {record && <p className={s.correct} dir="auto">{record.correction_snippet}</p>}
        {note && <p>{note}</p>}
        <div className={s.links}>
          <Link href={item.category === "pronunciation" ? "/pronunciation" : `/practice?skill=${encodeURIComponent(item.category)}`}>تمرین بیشتر</Link>
          {pending(item) && <button className={s.primary} disabled={saving} onClick={() => void update("resolve")}>یاد گرفتم</button>}
        </div>
        {pending(item) && <details className={s.disclosure}>
          <summary>این اشتباه برای من نیست</summary>
          <label>دلیل گزارش (اختیاری)
            <textarea maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <button disabled={saving} className={s.link} onClick={() => void update("dispute")}>ثبت گزارش</button>
        </details>}
      </details>
      {failed && <p role="alert">تغییر ثبت نشد. دوباره تلاش کن.</p>}
    </article>
  );
}
