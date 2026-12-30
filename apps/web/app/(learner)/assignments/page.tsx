"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@endoora/ui";
import { useLearnerHome } from "@/components/learner/LearnerShell";
import { PersianAssignments } from "@/components/learner/PersianAssignments";
import { needsSubmission } from "@/lib/student-plan";
import styles from "./learner-assignments.module.css";
import { fetchLearnerAssignments, LearnerAssignmentItem } from "@/lib/teacher-assignments";

export default function LearnerAssignmentsPage() {
  const isFa = useLearnerHome().locale === "fa";
  const [assignments, setAssignments] = useState<LearnerAssignmentItem[]>([]);
  const [activeTab, setActiveTab] = useState<"pending" | "completed">("pending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchLearnerAssignments();
        if (!cancelled) {
          setAssignments(data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "خطا در دریافت تکالیف کلاسی.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  if (isFa) return <PersianAssignments rows={assignments} loading={loading} error={error} />;
  const pendingList = assignments.filter((a) => {
    if (isFa) return needsSubmission(a);
    const hasAttemptsLeft = a.attempts_used < a.max_attempts;
    return (a.is_open && hasAttemptsLeft) || a.in_progress_attempt_id !== null;
  });

  const completedList = assignments.filter((a) => {
    return Boolean(a.latest_result_id);
  });

  const displayList = activeTab === "pending" ? pendingList : completedList;

  return (
    <div className={styles.container} dir={isFa ? "rtl" : undefined}>
      {/* Header Card */}
      <div className={styles.headerCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-4)" }}>
          <div>
            <h1 className={styles.title}>تکالیف و ارزیابی‌های کلاسی من</h1>
            <p className={styles.description}>
              {isFa ? "مهلت هر تکلیف را ببین و بعد از ارسال، نمره و بازخوردت را بررسی کن." : "مشاهده، انجام و پیگیری تکالیف محول شده توسط مدرسین، زمان‌بندی ددلاین‌ها و بررسی کارنامه‌های خودکار."}
            </p>
          </div>
          <Link
            href="/grades"
            className={styles.primaryButton}
            style={{ inlineSize: "auto", textDecoration: "none", whiteSpace: "nowrap" }}
          >
            {isFa ? "کارنامه من" : "کارنامه جامع من (My Grades) 📊"}
          </Link>
        </div>

        {/* Tab Bar */}
        <div className={styles.tabBar} role="tablist">
          <Button
            type="button"
            size="sm"
            variant={activeTab === "pending" ? "primary" : "secondary"}
            onClick={() => setActiveTab("pending")}
          >
            {isFa ? `در انتظار انجام (${pendingList.length.toLocaleString("fa-IR")})` : `تکالیف پیش‌رو و فعال (${pendingList.length})`}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === "completed" ? "primary" : "secondary"}
            onClick={() => setActiveTab("completed")}
          >
            {isFa ? `ارسال‌شده (${completedList.length.toLocaleString("fa-IR")})` : `تکمیل شده و نمرات (${completedList.length})`}
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className={styles.contentCard}>
        {error && (
          <div style={{ color: "var(--color-feedback-error)", marginBlockEnd: "var(--space-4)" }}>
            {error}
          </div>
        )}

        {isFa && error ? null : loading ? (
          <div className={styles.emptyState}>
            <p style={{ color: "var(--color-muted)" }}>در حال بارگذاری تکالیف...</p>
          </div>
        ) : displayList.length === 0 ? (
          <div className={styles.emptyState}>
            <h3 style={{ fontSize: "var(--font-size-h3)", margin: 0 }}>
              {activeTab === "pending"
                ? "تکلیف فعالی در حال حاضر ندارید"
                : "هنوز تکلیفی را تکمیل نکرده‌اید"}
            </h3>
            <p style={{ color: "var(--color-muted)", marginBlockStart: "var(--space-2)" }}>
              {activeTab === "pending"
                ? "هر زمان مدرس شما تمرین یا آزمون جدیدی منتشر کند، در این قسمت نمایش داده خواهد شد."
                : "پس از ارسال پاسخ‌های آزمون، نمرات و بازخوردهای مدرس را در این بخش مشاهده خواهید کرد."}
            </p>
          </div>
        ) : (
          <div className={styles.assignmentsGrid}>
            {displayList.map((item) => {
              const attemptsLeft = item.max_attempts - item.attempts_used;
              const hasInProgress = !!item.in_progress_attempt_id;

              return (
                <div key={item.id} className={styles.assignmentCard}>
                  <div>
                    <div className={styles.cardHeader}>
                      <span className={styles.classBadge}>
                        {item.class_title} {(!isFa || item.teacher_name) && `(${item.teacher_name})`}
                      </span>
                      {(!isFa || item.target_cefr) && <span
                        style={{
                          fontSize: "var(--font-size-caption)",
                          fontWeight: 700,
                          paddingInline: "var(--space-2)",
                          paddingBlock: "var(--space-0-5)",
                          borderRadius: "var(--radius-button)",
                          background: "var(--color-surface-subtle)",
                          color: "var(--color-endoora-blue)",
                          border: "1px solid var(--color-endoora-blue)",
                        }}
                      >
                        {item.target_cefr}
                      </span>}
                    </div>

                    <h2 className={styles.cardTitle}>{item.title}</h2>
                    {item.description && (
                      <p style={{ fontSize: "var(--font-size-body-sm)", color: "var(--color-muted)", margin: 0 }}>
                        {item.description}
                      </p>
                    )}

                    <div className={styles.cardMetaList} style={{ marginBlockStart: "var(--space-3)" }}>
                      <div className={styles.cardMetaItem}>
                        <span>مهلت تحویل:</span>
                        <strong>
                          {item.due_date
                            ? new Date(item.due_date).toLocaleString("fa-IR", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "نامحدود"}
                        </strong>
                      </div>

                      <div className={styles.cardMetaItem}>
                        <span>محدودیت زمان:</span>
                        <span>
                          {item.time_limit_minutes ? `${item.time_limit_minutes} دقیقه` : "بدون تایمر"}
                        </span>
                      </div>

                      <div className={styles.cardMetaItem}>
                        <span>دفعات تلاش:</span>
                        <span>
                          {attemptsLeft > 0 ? `${attemptsLeft} تلاش باقی‌مانده` : "فرصت‌های تلاش تمام شده"}
                        </span>
                      </div>

                      {item.best_score !== null && (!isFa || (Number.isFinite(item.best_score) && Number.isFinite(item.total_points))) && (
                        <div className={styles.cardMetaItem}>
                          <span>بهترین نمره:</span>
                          <strong style={{ color: "var(--color-learning-teal)" }}>
                            {Number(item.best_score)} از {Number(item.total_points)}
                          </strong>
                        </div>
                      )}

                      <div className={styles.cardMetaItem}>
                        <span>وضعیت:</span>
                        {item.is_open ? (
                          <span className={styles.statusOpen}>مهلت ثبت فعال است</span>
                        ) : (
                          <span className={styles.statusClosed}>مهلت ثبت پایان یافته</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    {isFa && activeTab === "completed" && item.is_open && attemptsLeft > 0 && !hasInProgress && (
                      <Link href={`/assignments/${item.id}`} className={styles.primaryButton}>
                        شروع تلاش دوباره
                      </Link>
                    )}
                    {activeTab === "completed" && item.latest_result_id ? (
                      <Link href={`/assignments/${item.id}/results/${item.latest_result_id}`} className={styles.secondaryButton}>
                        مشاهده کارنامه و بازخورد
                      </Link>
                    ) : hasInProgress ? (
                      <Link href={`/assignments/${item.id}`} className={styles.primaryButton}>
                        ادامه تلاش ناتمام ←
                      </Link>
                    ) : item.is_open && attemptsLeft > 0 ? (
                      <Link href={`/assignments/${item.id}`} className={styles.primaryButton}>
                        شروع آزمون / تکلیف ←
                      </Link>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
