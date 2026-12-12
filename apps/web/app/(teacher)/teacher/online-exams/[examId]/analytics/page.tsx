"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import styles from "../../online-exams.module.css";
import { getExamAnalytics, type ExamAnalytics } from "@/lib/online-exams";
import { useTeacherHome } from "@/components/teacher/TeacherShell";

export default function ExamAnalyticsPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const { locale } = useTeacherHome();
  const fa = locale === "fa";
  const [data, setData] = useState<ExamAnalytics | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let current = true;
    getExamAnalytics(examId).then(result => {
      if (current) setData(result);
    }).catch(() => {
      if (current) setFailed(true);
    });
    return () => { current = false; };
  }, [examId, retry]);

  const back = <Link href={`/teacher/online-exams/${examId}`}>{fa ? "بازگشت به مدیریت آزمون" : "Back to exam"}</Link>;
  if (failed) return <div className={styles.container}>
    {back}
    <p role="alert">{fa ? "دریافت گزارش آزمون انجام نشد." : "Could not load this exam report."}</p>
    <button type="button" onClick={() => { setFailed(false); setRetry(n => n + 1); }}>
      {fa ? "تلاش دوباره" : "Retry"}
    </button>
  </div>;
  if (!data || data.id !== examId) return <p role="status">{fa ? "در حال دریافت گزارش…" : "Loading report…"}</p>;

  const format = new Intl.NumberFormat(fa ? "fa-IR" : "en", { maximumFractionDigits: 2 });
  const pct = (value: number | null) => value === null ? "—" : format.format(value) + (fa ? "٪" : "%");
  const types: Record<string, string> = fa ? {
    mcq: "تک‌گزینه‌ای", multi_select: "چندگزینه‌ای", gap: "جای خالی", short_answer: "پاسخ کوتاه",
    matching: "تطبیق", ordering: "مرتب‌سازی", audio: "شنیداری", speaking: "گفتاری", long_writing: "نگارش",
  } : {
    mcq: "Multiple choice", multi_select: "Multiple selection", gap: "Gap fill", short_answer: "Short answer",
    matching: "Matching", ordering: "Ordering", audio: "Listening", speaking: "Speaking", long_writing: "Writing",
  };
  const cards = [
    [fa ? "شرکت‌کنندگان" : "Learners", format.format(data.learners)],
    [fa ? "پاسخ‌نامه‌های تصحیح‌شده" : "Graded attempts", format.format(data.graded)],
    [fa ? "در انتظار تصحیح" : "Awaiting grading", format.format(data.pending)],
    [fa ? "میانگین نمره" : "Average grade", pct(data.average)],
    [fa ? "نرخ قبولی" : "Pass rate", pct(data.pass_rate)],
    [fa ? "میانگین شاخص اصالت" : "Average integrity score", pct(data.integrity)],
  ];
  const api = `/backend/api/online-exams/${examId}/`;
  const cell = { padding: "0.85rem", borderBottom: "1px solid #e2e8f0", textAlign: "start" as const };
  return <div className={styles.container} dir={fa ? "rtl" : "ltr"}>
    {back}
    <header style={{ marginBlock: "1.25rem" }}>
      <h1 className={styles.title}>{fa ? "گزارش آزمون" : "Exam report"} · <bdi>{data.title}</bdi></h1>
      <p className={styles.subtitle}>{fa
        ? "هر تلاش تصحیح‌شده یک بار محاسبه می‌شود. سوال بدون پاسخ نمره صفر دارد. حد نصاب قبولی " + pct(data.pass_mark)
        : "Each graded attempt counts once. Unanswered questions receive zero. Pass mark " + pct(data.pass_mark)}</p>
      <nav style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "1rem" }}>
        <a href={api + "export_excel/"} download>{fa ? "دریافت فایل اکسل" : "Download Excel"}</a>
        <a href={api + "export_pdf_summary/"} download>{fa ? "دریافت گزارش PDF" : "Download PDF"}</a>
      </nav>
    </header>
    <div className={styles.statsGrid}>
      {cards.map(([label, value]) => <div key={label} className={styles.statCard}>
        <div className={styles.statNumber}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>)}
    </div>
    {!data.graded ? <p role="status">{fa ? "هنوز نمره نهایی ثبت نشده است." : "No attempts have a final grade yet."}</p> : <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 17rem), 1fr))", gap: "1rem", marginBlock: "1rem" }}>
        <section className={styles.tableCard} style={{ padding: "1.25rem" }}>
          <h2>{fa ? "توزیع نمرات" : "Grade distribution"}</h2>
          {data.distribution.map((count, i) => <p key={i}>
            <bdi>{["0–40%", ">40–60%", ">60–75%", ">75–85%", ">85–100%"][i]}</bdi>{" · "}{format.format(count)}
            <progress style={{ width: "100%" }} max={data.graded} value={count} aria-label={fa ? "تعداد پاسخ‌نامه" : "Attempts"} />
          </p>)}
        </section>
        <section className={styles.tableCard} style={{ padding: "1.25rem" }}>
          <h2>{fa ? "نمره به تفکیک نوع سوال" : "Grades by question type"}</h2>
          {Object.entries(data.by_type).map(([type, value]) => <p key={type}>
            {types[type] ?? type} · {pct(value)}
            <progress style={{ width: "100%" }} aria-label={types[type] ?? type} max={100} value={value} />
          </p>)}
        </section>
      </div>
      <section className={styles.tableCard} style={{ padding: "1rem", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <caption>{fa ? "عملکرد به تفکیک سوال" : "Results by question"}</caption>
          <thead><tr>{(fa ? ["سوال", "نوع", "پاسخ‌ها", "میانگین نمره", "بارم"] :
            ["Question", "Type", "Answered", "Mean points", "Max points"]).map(label =>
            <th style={cell} scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{data.questions.map(q => <tr key={q.id}>
            <th scope="row" style={cell}><bdi>{(fa ? q.title_fa : q.title_en) || q.title_en || q.title_fa || q.order}</bdi></th>
            <td style={cell}>{types[q.type] ?? q.type}</td>
            <td style={cell}>{format.format(q.answered)} / {format.format(data.graded)}</td>
            <td style={cell}>{q.mean === null ? "—" : format.format(q.mean)}</td>
            <td style={cell}>{format.format(q.points)}</td>
          </tr>)}</tbody>
        </table>
      </section>
    </>}
  </div>;
}
