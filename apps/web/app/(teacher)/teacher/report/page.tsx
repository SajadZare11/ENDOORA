"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./report.module.css";
import {
  fetchTeacherMonthlyProgressReport,
  type TeacherMonthlyProgressReport,
} from "../../../../lib/marketplace";

export default function TeacherMonthlyReportPage() {
  const [report, setReport] = useState<TeacherMonthlyProgressReport | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [days, setDays] = useState<number>(30);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchTeacherMonthlyProgressReport({
      class_id: selectedClassId || undefined,
      days,
    })
      .then((res) => {
        if (!cancelled) {
          setReport(res);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "خطا در دریافت گزارش ماهانه پیشرفت دانش‌آموزان.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedClassId, days]);

  const handleCopyParentMsg = (learnerId: string, msg: string) => {
    navigator.clipboard?.writeText(msg).catch(() => undefined);
    setCopiedId(learnerId);
    setTimeout(() => setCopiedId((prev) => (prev === learnerId ? null : prev)), 2500);
  };

  return (
    <div className={styles.container} dir="rtl">
      <header className={styles.header}>
        <div>
          <span className={styles.kicker}>📊 ویژه ارسال برای والدین و مدیران مدارس</span>
          <h1 className={styles.title}>گزارش ماهانه پیشرفت دانش‌آموزان</h1>
          <p className={styles.subtitle}>
            خلاصه شفاف حضور در کلاس، تکالیف و نمرات آزمون‌های آنلاین هر دانش‌آموز؛ آماده چاپ (PDF) یا کپی مستقیم برای ارسال در ایتا، واتساپ و تلگرام.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.printBtn}
            onClick={() => window.print()}
          >
            🖨️ چاپ / ذخیره PDF گزارش
          </button>
          <Link href="/teacher/tools" className={styles.secondaryLink}>
            ابزارهای تدریس ←
          </Link>
        </div>
      </header>

      {/* Teacher SaaS Quota & Plan Banner */}
      {report?.saas_quota && (
        <section className={styles.quotaBanner} aria-label="وضعیت پلن پنل مدرس">
          <div className={styles.quotaInfo}>
            <strong>{report.saas_quota.tier_label_fa}</strong>
            <span>
              شاگردان فعال: <strong>{report.saas_quota.active_students_count.toLocaleString("fa-IR")}</strong>
              {report.saas_quota.active_students_limit !== null
                ? ` از ${report.saas_quota.active_students_limit.toLocaleString("fa-IR")}`
                : " (نامحدود)"}
            </span>
            <span>
              • آزمون‌های فعال: <strong>{report.saas_quota.active_exams_count.toLocaleString("fa-IR")}</strong>
              {report.saas_quota.active_exams_limit !== null
                ? ` از ${report.saas_quota.active_exams_limit.toLocaleString("fa-IR")}`
                : " (نامحدود)"}
            </span>
          </div>
          {report.saas_quota.tier === "free" && (
            <Link href="/pricing?tab=b2b" className={styles.upgradeLink}>
              ارتقا به پنل مدرس حرفه‌ای (تا ۳۰ شاگرد — ۲۹۰ هزار/ماه) ←
            </Link>
          )}
        </section>
      )}

      {/* Filters */}
      <div className={styles.filtersBar}>
        <label className={styles.filterField}>
          <span>کلاس:</span>
          <select
            value={selectedClassId}
            onChange={(e) => {
              setLoading(true);
              setSelectedClassId(e.target.value);
            }}
            className={styles.select}
          >
            <option value="">همه کلاس‌های فعال</option>
            {(report?.classes || []).map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.title} ({cls.level})
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filterField}>
          <span>بازه گزارش:</span>
          <select
            value={days}
            onChange={(e) => {
              setLoading(true);
              setDays(Number(e.target.value));
            }}
            className={styles.select}
          >
            <option value={30}>۳۰ روز اخیر (ماهانه)</option>
            <option value={90}>۹۰ روز اخیر (فصلی / نوبت)</option>
            <option value={180}>۶ ماه اخیر (نیم‌سال)</option>
          </select>
        </label>
      </div>

      {error && (
        <div role="alert" className={styles.errorBox}>
          {error}
        </div>
      )}

      {loading && !report ? (
        <p role="status" className={styles.loadingText}>در حال آماده‌سازی گزارش پیشرفت کلاس‌ها…</p>
      ) : report ? (
        <>
          {/* Summary KPI Strip */}
          <section className={styles.kpiGrid} aria-label="خلاصه عملکرد کلاس">
            <article className={styles.kpiCard}>
              <span className={styles.kpiLabel}>دانش‌آموزان فعال</span>
              <strong className={styles.kpiValue}>
                {report.summary.total_students.toLocaleString("fa-IR")}
              </strong>
            </article>
            <article className={styles.kpiCard}>
              <span className={styles.kpiLabel}>جلسات برگزارشده</span>
              <strong className={styles.kpiValue}>
                {report.summary.total_sessions_completed.toLocaleString("fa-IR")}
              </strong>
            </article>
            <article className={styles.kpiCard}>
              <span className={styles.kpiLabel}>تکالیف انجام‌شده</span>
              <strong className={styles.kpiValue}>
                {report.summary.total_assignments_completed.toLocaleString("fa-IR")}
              </strong>
            </article>
            <article className={styles.kpiCard}>
              <span className={styles.kpiLabel}>میانگین آزمون‌های آنلاین</span>
              <strong className={styles.kpiValue}>
                {report.summary.class_avg_exam_percent !== null
                  ? `${report.summary.class_avg_exam_percent.toLocaleString("fa-IR")}٪`
                  : "—"}
              </strong>
            </article>
          </section>

          {/* Student Report Cards */}
          {report.students.length === 0 ? (
            <div className={styles.emptyCard}>
              <h3>هنوز دانش‌آموز فعالی در این کلاس ثبت نشده است</h3>
              <p>
                کافیه کد ۷ رقمی کلاس خودتون رو به دانش‌آموزها بدید تا به کلاس وصل بشن و گزارش ماهانه‌شون به‌صورت خودکار اینجا ساخته بشه.
              </p>
              <Link href="/teacher/classes" className={styles.upgradeLink}>
                مدیریت کلاس‌ها و دعوت دانش‌آموز ←
              </Link>
            </div>
          ) : (
            <section className={styles.studentsList} aria-label="کارنامه پیشرفت هر دانش‌آموز">
              {report.students.map((st) => (
                <article key={`${st.class_id}-${st.learner_id}`} className={styles.studentCard}>
                  <div className={styles.studentTop}>
                    <div>
                      <h2 className={styles.studentName}>{st.learner_name}</h2>
                      <span className={styles.studentMeta}>
                        {st.class_title} • سطح {st.class_level}
                      </span>
                    </div>
                    <span className={styles.statusPill} data-level={st.status_level}>
                      {st.status_fa}
                    </span>
                  </div>

                  <div className={styles.metricsRow}>
                    <div className={styles.metricBox}>
                      <span>جلسات کلاس</span>
                      <strong>{st.sessions_completed.toLocaleString("fa-IR")}</strong>
                    </div>
                    <div className={styles.metricBox}>
                      <span>تکالیف تحویلی</span>
                      <strong>{st.assignments_completed.toLocaleString("fa-IR")}</strong>
                    </div>
                    <div className={styles.metricBox}>
                      <span>آزمون‌های آنلاین</span>
                      <strong>{st.exams_taken.toLocaleString("fa-IR")}</strong>
                    </div>
                    <div className={styles.metricBox}>
                      <span>میانگین نمره</span>
                      <strong>
                        {st.avg_exam_percent !== null
                          ? `${st.avg_exam_percent.toLocaleString("fa-IR")}٪`
                          : "—"}
                      </strong>
                    </div>
                  </div>

                  <div className={styles.parentMsgBox}>
                    <div className={styles.parentMsgHeader}>
                      <span>متن آماده گزارش برای والدین / مدیر مدرسه:</span>
                      <button
                        type="button"
                        className={styles.copyBtn}
                        onClick={() => handleCopyParentMsg(st.learner_id, st.parent_message_fa)}
                      >
                        {copiedId === st.learner_id ? "✓ کپی شد!" : "📋 کپی برای ایتا / واتساپ"}
                      </button>
                    </div>
                    <pre className={styles.parentMsgPre}>{st.parent_message_fa}</pre>
                  </div>
                </article>
              ))}
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
