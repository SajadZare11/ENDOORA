"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getExamByAccessCode, getExamSubmissionDetail, type ExamSubmissionDetail } from "@/lib/online-exams";
import styles from "@/components/exam/exam.module.css";

export default function ExamResultsPage({ params }: { params: Promise<{ accessCode: string }> }) {
  const { accessCode } = use(params);
  const [receipt, setReceipt] = useState<ExamSubmissionDetail | null>(null);
  const [message, setMessage] = useState("در حال دریافت رسید آزمون…");
  useEffect(() => {
    let current = true;
    async function load() {
      const id = new URLSearchParams(location.search).get("submission");
      if (!id) { setMessage("برای این پیوند شناسه رسید ثبت نشده است."); return; }
      try {
        const exam = await getExamByAccessCode(accessCode);
        const attempt = await getExamSubmissionDetail(exam.id, id);
        if (!current) return;
        if (attempt.id === id && attempt.submitted_at && attempt.status !== "in_progress") setReceipt(attempt);
        else setMessage("ثبت نهایی این پاسخ‌نامه هنوز تأیید نشده است.");
      } catch { if (current) setMessage("رسید در دسترس نیست. اتصال و حساب کاربری خود را بررسی کنید."); }
    }
    void load();
    return () => { current = false; };
  }, [accessCode]);
  return <main dir="rtl" className={styles.examContainer}>
    <h1>{receipt ? "رسید ثبت آزمون" : "وضعیت ارسال آزمون"}</h1>
    {receipt ? <><p>پاسخ‌نامه در {new Date(receipt.submitted_at!).toLocaleString("fa-IR")} ثبت شد.</p>
      <p>شناسه رسید <bdi>{receipt.id}</bdi></p>
      <p>{["auto_graded", "manually_graded"].includes(receipt.status) ? "تصحیح ثبت شده است." : "پاسخ‌نامه در انتظار تصحیح است."}</p>
      {receipt.is_late && <p>ثبت نهایی پس از پایان زمان آزمون انجام شد.</p>}
      {receipt.total_score !== null && ["auto_graded", "manually_graded"].includes(receipt.status) && (
        <section aria-label="نمره و بازخورد">
          <h2>نمره کل <bdi>{Number(receipt.total_score)} / {Number(receipt.max_possible_score)}</bdi></h2>
          {receipt.answers.map(answer => (
            <article key={answer.id}>
              <h3 dir="auto">{answer.question_title}</h3>
              {answer.score_awarded !== null && <p>نمره <bdi>{Number(answer.score_awarded)} / {Number(answer.question_points)}</bdi></p>}
              {answer.teacher_feedback && <p dir="auto">{answer.teacher_feedback}</p>}
            </article>
          ))}
        </section>
      )}
    </> : <p role="status">{message}</p>}
    <Link href="/dashboard">بازگشت به داشبورد</Link>
  </main>;
}
