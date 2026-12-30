'use client';

import React, { useState, use } from "react";
import { getActiveUserId } from "@/lib/client-storage";

function subscribeAccount(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("endoora:auth-user-changed", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("endoora:auth-user-changed", refresh);
  };
}
import { SaveToAccount } from "@/components/ielts/PracticeHistory";
import Link from "next/link";
import { ListeningSheet } from "@/components/ielts/ListeningSheet";
import { getIeltsExamById } from "@/data/ielts/candidate";
import { loadAttemptFromStorage } from "@/lib/ielts-state.ts";
import { PublicShell } from "@/components/marketing/PublicShell";
import styles from "./ielts-results.module.css";

interface PageProps {
  params: Promise<{ attemptId: string }>;
}

export default function IELTSResultsPage({ params }: PageProps) {
  const { attemptId } = use(params);

  const owner = React.useSyncExternalStore(subscribeAccount, getActiveUserId, () => undefined);
  if (owner === undefined) {
    return (
      <PublicShell locale="fa" currentPath="/ielts">
        <div role="status" style={{ padding: "80px 20px", textAlign: "center" }}>
          در حال بارگذاری کارنامه و تحلیل تشخیصی آزمون آیلتس...
        </div>
      </PublicShell>
    );
  }
  return <StoredResult key={JSON.stringify([attemptId,owner])} attemptId={attemptId} />;
}

function StoredResult({ attemptId }: { attemptId: string }) {
  const [attempt] = useState(() => loadAttemptFromStorage(attemptId));
  const [clip, setClip] = useState<number>();
  const [openPart, setOpenPart] = useState<number>();
  const [filterMode, setFilterMode] = useState<"all" | "incorrect" | "correct" | "blank">("all");

  if (!attempt) {
    return (
      <PublicShell locale="fa" currentPath="/ielts">
        <div style={{ padding: "80px 20px", textAlign: "center" }}>
          <h2>کارنامه مورد نظر یافت نشد</h2>
          <p style={{ color: "#6b7280", margin: "12px 0 24px" }}>
            اطلاعات این آزمون در حافظه مرورگر شما موجود نیست یا منقضی شده است.
          </p>
          <Link href="/ielts" className={styles.primaryActionBtn}>
            بازگشت به بانک آزمون‌ها
          </Link>
        </div>
      </PublicShell>
    );
  }

  const results = attempt.grading_results || [];
  const reading = attempt.skill === "reading" || attempt.skill === "listening"
    ? getIeltsExamById(attempt.exam_id)?.modules.find(m => m.skill === attempt.skill) : undefined;
  // Only link a saved attempt to a booklet when it used this edition and these question IDs.
  const booklet = reading && (reading.skill === "listening" || reading.reading_source === attempt.exam_title) &&
    reading.sections.every(s => s.questions.every(q => results[q.question_number - 1]?.question_id === q.id))
    ? reading.sections : undefined;
  const section = booklet?.find(s => s.section_number === openPart);
  const isBlank = (q: typeof results[number]) => Array.isArray(q.user_answer)
    ? !q.user_answer.some(a => a.trim()) : !q.user_answer?.trim();
  const blanks = results.filter(isBlank).length;
  const parts = [...new Set(results.map(q => q.section_number).filter(Boolean))].map(part => {
    const items = results.filter(q => q.section_number === part);
    const correct = items.filter(q => q.is_correct).length;
    const blank = items.filter(isBlank).length;
    return { part, total: items.length, correct, blank, wrong: items.length - correct - blank };
  });
  const filteredQuestions = results.filter((q) => {
    if (filterMode === "blank") return isBlank(q);
    if (filterMode === "correct") return q.is_correct;
    if (filterMode === "incorrect") return !q.is_correct && !isBlank(q);
    return true;
  });

  const correctCount = results.filter((q) => q.is_correct).length;
  const incorrectCount = results.length - correctCount - blanks;

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m} دقیقه و ${s} ثانیه`;
  };

  return (
    <PublicShell locale="fa" currentPath="/ielts">
      <div className={styles.container}>
        <SaveToAccount attempt={attempt} />
        {/* Page Header */}
        <header className={styles.header}>
          <span className={styles.kicker}>IELTS Diagnostic Performance Report</span>
          <h1 className={styles.title}>کارنامه و تحلیل تشخیصی آزمون شبیه‌ساز آیلتس</h1>
          <p className={styles.subtitle}>
            این کارنامه فقط مهارت <bdi>{attempt.skill}</bdi> را نشان می‌دهد. هر پاسخ صحیح یک امتیاز دارد. نمرهٔ باند تخمینی است و با دشواری آزمون تغییر می‌کند.
          </p>
        </header>

        {/* Hero Score Card */}
        <section className={styles.heroCard} aria-label="خلاصه نمره مهارت">
          <div className={styles.heroScoreLeft}>
            <div className={styles.bandCircle}>
              <span className={styles.bandCircleNum}>
                {attempt.band_score !== undefined ? attempt.band_score : "—"}
              </span>
              <span className={styles.bandCircleLabel}>باند تخمینی</span>
            </div>

            <div className={styles.heroMeta}>
              <h2 className={styles.examTitleMeta}>{attempt.exam_title}</h2>
              {blanks === 0 && (attempt.band_score ?? 0) >= 4 && attempt.diagnostic?.cefr_level && (
                <span className={styles.cefrBadge}>
                  سطح تقریبی CEFR {attempt.diagnostic.cefr_level}
                </span>
              )}
              <p className={styles.cefrDesc}>
                {blanks === results.length ? "هیچ پاسخی ثبت نشد. از این نتیجه نمی‌توان سطح زبان را تعیین کرد."
                  : `${correctCount} درست، ${incorrectCount} نادرست و ${blanks} بی‌پاسخ`}
              </p>
            </div>
          </div>

          <div className={styles.heroStatsGrid}>
            <div className={styles.statItem}>
              <div className={styles.statVal}>
                {attempt.raw_score !== undefined ? `${attempt.raw_score}/${results.length || 40}` : "—"}
              </div>
              <div className={styles.statLbl}>نمره خام</div>
            </div>

            <div className={styles.statItem}>
              <div className={styles.statVal}>
                {attempt.diagnostic?.accuracy_rate !== undefined
                  ? `${attempt.diagnostic.accuracy_rate}%`
                  : "—"}
              </div>
              <div className={styles.statLbl}>درصد پاسخ صحیح</div>
            </div>

            <div className={styles.statItem}>
              <div className={styles.statVal} style={{ fontSize: "1.1rem" }}>
                {formatSeconds(attempt.time_spent_seconds)}
              </div>
              <div className={styles.statLbl}>زمان سپری‌شده</div>
            </div>
          </div>
        </section>

        {parts.length > 0 && <section className={styles.diagSection}>
          <h2 className={styles.sectionHeader}>عملکرد به تفکیک بخش</h2>
          <div className={styles.typeStatsGrid}>
            {parts.map(({ part, correct, total, blank, wrong }) => (
              <div key={part} className={styles.typeStatCard}>
                <div className={styles.typeStatTop}>
                  <span>بخش {part}</span>
                  <bdi dir="ltr">{correct}/{total}</bdi>
                </div>
                <div className={styles.progressBarBg}>
                  <div className={styles.progressBarFill} style={{width: (correct / total * 100) + "%", background: "#0f766e"}} />
                </div>
                <p>{wrong} نادرست و {blank} بی‌پاسخ</p>
                {booklet && <button type="button" className={styles.secondaryActionBtn}
                  aria-expanded={part === openPart}
                  onClick={() => setOpenPart(openPart === part ? undefined : part)}>
                  {openPart === part ? "بستن دفترچه" : "مرور متن و سؤال‌های بخش " + part}
                </button>}
              </div>
            ))}
          </div>
          {section?.paper_pages && <ListeningSheet key={section.id} reading={attempt.skill === "reading"}
            pages={section.paper_pages} title={section.passage_title} />}
        </section>}

        {/* Diagnostic Breakdown by Question Type */}
        {attempt.diagnostic?.question_type_stats && (
          <section className={styles.diagSection} aria-label="تحلیل انواع سوالات">
            <h2 className={styles.sectionHeader}>
              <span>📊</span> تفکیک عملکرد به ازای انواع سوالات
            </h2>

            <div className={styles.typeStatsGrid}>
              {Object.entries(attempt.diagnostic.question_type_stats).map(
                ([typeKey, stat]) => (
                  <div key={typeKey} className={styles.typeStatCard}>
                    <div className={styles.typeStatTop}>
                      <span>{typeKey.replace(/_/g, " ").toUpperCase()}</span>
                      <span>
                        {stat.correct}/{stat.total} ({stat.accuracy}%)
                      </span>
                    </div>
                    <div className={styles.progressBarBg}>
                      <div
                        className={styles.progressBarFill}
                        style={{
                          width: `${stat.accuracy}%`,
                          background:
                            stat.accuracy >= 75
                              ? "#10b981"
                              : stat.accuracy >= 50
                              ? "#f59e0b"
                              : "#ef4444",
                        }}
                      />
                    </div>
                  </div>
                )
              )}
            </div>

            {attempt.diagnostic.recommendations &&
              attempt.diagnostic.recommendations.length > 0 && (
                <ul className={styles.adviceList}>
                  {attempt.diagnostic.recommendations.map((rec, idx) => (
                    <li key={idx} style={{ marginBottom: "6px" }}>
                      {rec}
                    </li>
                  ))}
                </ul>
              )}

            {/* Engine 5: Gaze & Cognitive Proctoring Integrity Card */}
            {attempt.diagnostic?.proctoringTelemetry && (
              <div style={{
                background: "#172033",
                border: "1px solid rgba(16, 185, 129, 0.35)",
                borderRadius: "12px",
                padding: "16px 20px",
                marginTop: "16px",
                direction: "rtl"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                  <div style={{ fontWeight: "bold", fontSize: "0.95rem", color: "#34d399" }}>
                    👁️ پایش هوشمند سلامت آزمون و بار شناختی (MobileNetV3 + BiLSTM Proctoring)
                  </div>
                  <div style={{ display: "flex", gap: "8px", fontSize: "0.78rem" }}>
                    <span style={{
                      background: attempt.diagnostic.proctoringTelemetry.cheatSuspicionLevel === "low"
                        ? "rgba(16, 185, 129, 0.2)"
                        : attempt.diagnostic.proctoringTelemetry.cheatSuspicionLevel === "medium"
                        ? "rgba(245, 158, 11, 0.2)"
                        : "rgba(239, 68, 68, 0.2)",
                      color: attempt.diagnostic.proctoringTelemetry.cheatSuspicionLevel === "low"
                        ? "#34d399"
                        : attempt.diagnostic.proctoringTelemetry.cheatSuspicionLevel === "medium"
                        ? "#fbbf24"
                        : "#f87171",
                      padding: "3px 8px",
                      borderRadius: "6px",
                      border: "1px solid currentColor"
                    }}>
                      شاخص سلامت آزمون: {attempt.diagnostic.proctoringTelemetry.integrityScore}% ({attempt.diagnostic.proctoringTelemetry.cheatSuspicionLevel === "low" ? "معتبر و استاندارد" : "نیازمند بازبینی"})
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>
                  خروج نگاه از صفحه: {attempt.diagnostic.proctoringTelemetry.gazeAwayCount} مرتبه | غیبت طولانی: {attempt.diagnostic.proctoringTelemetry.longAbsenceCount} مرتبه | پردازش کاملاً امن و محلی در مرورگر (Client-Side Edge AI) بدون ذخیره یا ارسال ویدیو
                </div>
              </div>
            )}

            {/* Engine 4: NeuralCDM Causal Diagnostics Card */}
            {attempt.diagnostic.cdmCausalDiagnosis && (
              <div style={{
                background: "#172033",
                border: "1px solid rgba(59, 130, 246, 0.35)",
                borderRadius: "12px",
                padding: "16px 20px",
                marginTop: "16px",
                direction: "rtl"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                  <div style={{ fontWeight: "bold", fontSize: "0.95rem", color: "#60a5fa" }}>
                    الگوهای احتمالی خطا برای تمرین بیشتر
                  </div>
                  <div style={{ display: "flex", gap: "8px", fontSize: "0.78rem" }}>
                    <span style={{ background: "rgba(16, 185, 129, 0.2)", color: "#34d399", padding: "3px 8px", borderRadius: "6px", border: "1px solid rgba(16, 185, 129, 0.4)" }}>
                      لغزش تصادفی: {attempt.diagnostic.cdmCausalDiagnosis.slipCount} مورد
                    </span>
                    <span style={{ background: "rgba(239, 68, 68, 0.2)", color: "#f87171", padding: "3px 8px", borderRadius: "6px", border: "1px solid rgba(239, 68, 68, 0.4)" }}>
                      نقص پیش‌نیاز پایه: {attempt.diagnostic.cdmCausalDiagnosis.deficitCount} مورد
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: "0.85rem", color: "#e2e8f0", margin: "0 0 10px 0", lineHeight: 1.6 }}>
                  {attempt.diagnostic.cdmCausalDiagnosis.remediationSummaryFa}
                </p>

                {attempt.diagnostic.cdmCausalDiagnosis.topRootDeficits && attempt.diagnostic.cdmCausalDiagnosis.topRootDeficits.length > 0 && (
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#cbd5e1", marginBottom: "6px" }}>
                      پیش‌نیازهای ریشه‌ای نیازمند بازبینی بر اساس گراف وابستگی دروس (DAG):
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {attempt.diagnostic.cdmCausalDiagnosis.topRootDeficits.map((d, dIdx) => (
                        <div key={dIdx} style={{
                          background: "rgba(30, 41, 59, 0.8)",
                          border: "1px solid rgba(251, 191, 36, 0.4)",
                          borderRadius: "8px",
                          padding: "6px 10px",
                          fontSize: "0.78rem",
                          color: "#fef08a"
                        }}>
                          <strong>[{d.cefr}] {d.titleFa}</strong> ({d.titleEn}) — {d.frequency} خطا
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Question-by-Question Review */}
        <section className={styles.reviewSection} aria-label="مرور تک‌تک سوالات">
          <h2 className={styles.sectionHeader}>
            <span>🔍</span> مرور تحلیلی تک‌تک سوالات آزمون
          </h2>

          <div className={styles.filterPillsRow}>
            <button
              type="button"
              className={`${styles.filterPill} ${
                filterMode === "all" ? styles.filterPillActive : ""
              }`}
              aria-pressed={filterMode === "all"} onClick={() => setFilterMode("all")}
            >
              همه سوالات ({results.length})
            </button>
            <button
              type="button"
              className={`${styles.filterPill} ${
                filterMode === "incorrect" ? styles.filterPillActive : ""
              }`}
              aria-pressed={filterMode === "incorrect"} onClick={() => setFilterMode("incorrect")}
            >
              پاسخ‌های نادرست ({incorrectCount})
            </button>
            <button type="button" className={`${styles.filterPill} ${filterMode === "blank" ? styles.filterPillActive : ""}`}
              aria-pressed={filterMode === "blank"} onClick={() => setFilterMode("blank")}>
              بی‌پاسخ ({blanks})
            </button>
            <button
              type="button"
              className={`${styles.filterPill} ${
                filterMode === "correct" ? styles.filterPillActive : ""
              }`}
              aria-pressed={filterMode === "correct"} onClick={() => setFilterMode("correct")}
            >
              پاسخ‌های صحیح ({correctCount})
            </button>
          </div>

          <div>
            {filteredQuestions.map((q) => (
              <div
                key={q.question_id}
                className={`${styles.questionReviewCard} ${
                  q.is_correct
                    ? styles.questionReviewCardCorrect
                    : styles.questionReviewCardIncorrect
                }`}
              >
                <div className={styles.qReviewHeader}>
                  <strong style={{ fontSize: "1rem", color: "#0f172a" }}>
                    Question {q.question_number}
                  </strong>
                  <span
                    className={
                      q.is_correct
                        ? styles.statusBadgeCorrect
                        : styles.statusBadgeIncorrect
                    }
                  >
                    {q.is_correct ? "✓ Correct (+1)" : isBlank(q) ? "Unanswered (0)" : "✗ Incorrect (0)"}
                  </span>
                </div>

                {q.prompt && <p lang="en" dir="ltr">{q.prompt}</p>}
                <div className={styles.answersCompareRow}>
                  <div>
                    <span style={{ color: "#64748b", fontWeight: 700 }}>
                      Your Answer:{" "}
                    </span>
                    <strong
                      style={{
                        color: q.is_correct ? "#16a34a" : "#dc2626",
                        marginRight: "16px",
                      }}
                    >
                      {Array.isArray(q.user_answer)
                        ? q.user_answer.join(", ")
                        : q.user_answer || "(Unanswered)"}
                    </strong>
                  </div>

                  <div>
                    <span style={{ color: "#64748b", fontWeight: 700 }}>
                      Accepted Answer(s):{" "}
                    </span>
                    <strong style={{ color: "#16a34a" }}>
                      {q.accepted_answers.join(" / ")}
                    </strong>
                  </div>

                  {q.transcript_timestamp && (
                    <div style={{ color: "#2563eb", fontWeight: 700 }}>
                      <button type="button" className={styles.secondaryActionBtn}
                        onClick={() => setClip(clip === q.question_number ? undefined : q.question_number)}>
                        {clip === q.question_number ? "بستن پخش" : "پخش از حدود"} <bdi>{q.transcript_timestamp}</bdi>
                      </button>
                      {clip === q.question_number && booklet && <audio controls autoPlay
                        style={{width:"100%"}} src={booklet.find(s => s.section_number === q.section_number)?.audio_url}
                        onLoadedMetadata={event => {
                          const [m,s] = q.transcript_timestamp!.split(":").map(Number);
                          event.currentTarget.currentTime = m*60+s;
                        }} />}
                    </div>
                  )}
                </div>

                {q.explanation && (
                  <div className={styles.explanationBox}>
                    <strong>راهنمای مرور </strong>
                    {q.explanation}
                    {q.passage_reference && (
                      <span style={{ display: "block", marginTop: "4px", color: "#1d4ed8" }}>
                        📌 Reference: {q.passage_reference}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Action Buttons */}
        <div className={styles.actionsBar}>
          <Link
            href={`/ielts/exam/${attempt.exam_id}?skill=${attempt.skill}`}
            className={styles.primaryActionBtn}
          >
            تکرار مجدد این آزمون (Retake Exam)
          </Link>
          <Link href="/ielts" className={styles.secondaryActionBtn}>
            بازگشت به بانک تمام آزمون‌ها
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
