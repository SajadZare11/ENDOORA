"use client";

import React, { useState, useEffect } from "react";
import styles from "./ProgressReportCardStudio.module.css";
import {
  fetchProgressReportData,
  dispatchReportCard,
  downloadReportCardDocx,
  downloadReportCardPdf,
} from "../../lib/teacheros-api";
import { fetchTeacherClassDetail, type TeacherLearnerLink, type TeacherClass } from "../../lib/teacher-classes";
import type { ProgressReportCardData } from "@endoora/contracts";

export interface ProgressReportCardStudioProps {
  initialClassId?: string;
  initialLearnerId?: string;
  classes?: Pick<TeacherClass, "id" | "title" | "level">[];
  locale?: "fa" | "en";
}

export function ProgressReportCardStudio(props: ProgressReportCardStudioProps) {
  const initialClassId = props.initialClassId || props.classes?.[0]?.id || "";
  return <ReportSelection {...props} key={initialClassId + "/" + props.initialLearnerId} initialClassId={initialClassId} />;
}

function ReportSelection({
  initialClassId,
  initialLearnerId,
  classes = [],
  locale = "fa",
}: ProgressReportCardStudioProps) {
  const isFa = locale === "fa";

  const [currentClassId, setCurrentClassId] = useState(initialClassId ?? "");
  const [requestedLearner, setRequestedLearner] = useState(initialLearnerId ?? "");
  const [learners, setLearners] = useState<TeacherLearnerLink[]>([]);
  const [loadingLearners, setLoadingLearners] = useState(Boolean(currentClassId));
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const activeClassObj = classes.find(c => c.id === currentClassId);
  const currentLearnerId = requestedLearner
    ? learners.find(l => l.learner === requestedLearner)?.learner ?? ""
    : learners[0]?.learner ?? "";

  function selectClass(id: string) {
    setLearners([]);
    setRequestedLearner("");
    setFailed(false);
    setLoadingLearners(Boolean(id));
    setCurrentClassId(id);
    setVersion(n => n + 1);
  }

  useEffect(() => {
    if (!currentClassId) return;
    let cancelled = false;
    fetchTeacherClassDetail(currentClassId)
      .then(detail => {
        if (!cancelled) setLearners(detail.enrollments.filter(l => l.status === "active"));
      })
      .catch(() => { if (!cancelled) setFailed(true); })
      .finally(() => { if (!cancelled) setLoadingLearners(false); });
    return () => { cancelled = true; };
  }, [currentClassId, version]);


  return (
    <div className={styles.container} dir={isFa ? "rtl" : "ltr"}>
      {/* Top Header Card */}
      <div className={styles.headerCard}>
        <div>
          <h2 className={styles.title}>
            <span>🎓</span> {isFa ? "کارنامه جامع و شناسنامه پیشرفت تحصیلی" : "Comprehensive Progress Report Card"}
          </h2>
          <p className={styles.subtitle}>
            {isFa
              ? "گزارش بر اساس نمرات ثبت‌شده برای این زبان‌آموز تهیه می‌شود."
              : "Only recorded skill scores are included in the average."}
          </p>
        </div>

        {activeClassObj ? (
          <span className={`${styles.badge} ${styles.badgeInfo}`}>
            {activeClassObj.title} ({activeClassObj.level})
          </span>
        ) : null}
      </div>

      {/* Class & Learner Selectors */}
      <div className={styles.surfaceCard}>
        <div className={styles.controlRow}>
          <div className={styles.selectorGroup}>
            {classes.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label htmlFor="report-class" style={{ fontSize: "0.88rem", fontWeight: 700 }}>
                  {isFa ? "کلاس:" : "Class:"}
                </label>
                <select id="report-class"
                  value={currentClassId}
                  onChange={(e) => selectClass(e.target.value)}
                  className={styles.selectInput}
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.title} ({cls.level})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <label htmlFor="report-learner" style={{ fontSize: "0.88rem", fontWeight: 700 }}>
                {isFa ? "زبان‌آموز:" : "Student:"}
              </label>
              <select id="report-learner"
                value={currentLearnerId}
                onChange={(e) => setRequestedLearner(e.target.value)}
                className={styles.selectInput}
                disabled={loadingLearners || learners.length === 0}
              >
                {learners.length > 0 && !currentLearnerId && <option value="">{isFa ? "انتخاب زبان‌آموز" : "Select a learner"}</option>}
                {learners.map((l) => (
                  <option key={l.learner} value={l.learner}>
                    {l.learner_email}
                  </option>
                ))}
                {learners.length === 0 && (
                  <option value="">
                    {loadingLearners
                      ? isFa ? "در حال دریافت..." : "Loading..."
                      : isFa ? "دانش‌آموزی یافت نشد" : "No learners enrolled"}
                  </option>
                )}
              </select>
            </div>
          </div>
        </div>
      </div>
      {failed && <p role="alert">{isFa ? "دریافت فهرست ممکن نشد." : "Could not load the class."}
        <button onClick={() => selectClass(currentClassId)}>{isFa ? "تلاش دوباره" : "Retry"}</button>
      </p>}
      {currentLearnerId && <LoadReport key={currentClassId + "/" + currentLearnerId}
        classId={currentClassId} learnerId={currentLearnerId} isFa={isFa} />}
    </div>
  );
}

type Selection = { classId: string; learnerId: string; isFa: boolean };

function LoadReport({ classId, learnerId, isFa }: Selection) {
  const [report, setReport] = useState<ProgressReportCardData | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    fetchProgressReportData(classId, learnerId)
      .then(data => {
        if (data.learner_id !== learnerId || data.class_id !== classId) throw new Error("Report mismatch");
        if (!cancelled) setReport(data);
      })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [classId, learnerId, retry]);
  if (error) return <p role="alert">{isFa ? "دریافت کارنامه ممکن نشد." : "Could not load the report."}
    <button onClick={() => { setError(false); setRetry(n => n + 1); }}>{isFa ? "تلاش دوباره" : "Retry"}</button>
  </p>;
  if (!report) return <p role="status">{isFa ? "در حال دریافت…" : "Loading report…"}</p>;
  if (report.overall_score == null) return <p role="status">
    {isFa ? "ابتدا نمرات مهارت‌ها را در پرونده زبان‌آموز ثبت کنید." : "Record skill scores in this student's dossier first."}
  </p>;
  return <ReportEditor reportData={report} score={report.overall_score} isFa={isFa} />;
}

function ReportEditor({ reportData, score, isFa }: { reportData: ProgressReportCardData; score: number; isFa: boolean }) {
  const currentClassId = reportData.class_id;
  const currentLearnerId = reportData.learner_id;
  const [teacherComment, setTeacherComment] = useState(reportData.teacher_comment);
  const [termTitle, setTermTitle] = useState(reportData.term);
  const [dispatchingReport, setDispatchingReport] = useState(false);
  const [reportDispatched, setReportDispatched] = useState(false);
  const [exportingReportDocx, setExportingReportDocx] = useState(false);
  const [exportingReportPdf, setExportingReportPdf] = useState(false);
  // Dispatch handler
  const handleDispatchReport = async () => {
    if (dispatchingReport || reportDispatched) return;
    setDispatchingReport(true);
    setReportDispatched(false);
    try {
      await dispatchReportCard(currentClassId, currentLearnerId, {
        term: termTitle,
        teacher_comment: teacherComment,
        overall_score: score,
      });
      setReportDispatched(true);

    } catch (err) {
      console.error(err);
      alert(isFa ? "خطا در ارسال کارنامه به کارتابل زبان‌آموز." : "Failed to dispatch report card.");
    } finally {
      setDispatchingReport(false);
    }
  };

  // Docx Export
  const handleExportReportDocx = async () => {
    if (!currentClassId || !currentLearnerId) return;
    setExportingReportDocx(true);
    try {
      await downloadReportCardDocx(
        currentClassId,
        currentLearnerId,
        {
          term: termTitle,
          teacher_comment: teacherComment,
          overall_score: score,
        },
        `Official_Report_Card_${(reportData?.learner_name || "Student").replace(/\s+/g, "_")}.docx`
      );
    } catch (err) {
      console.error(err);
      alert(isFa ? "خطا در دانلود کارنامه Word." : "Failed to export Word report card.");
    } finally {
      setExportingReportDocx(false);
    }
  };

  // PDF Export
  const handleExportReportPdf = async () => {
    if (!currentClassId || !currentLearnerId) return;
    setExportingReportPdf(true);
    try {
      await downloadReportCardPdf(
        currentClassId,
        currentLearnerId,
        {
          term: termTitle,
          teacher_comment: teacherComment,
          overall_score: score,
        },
        `Official_Report_Card_${(reportData?.learner_name || "Student").replace(/\s+/g, "_")}.pdf`
      );
    } catch (err) {
      console.error(err);
      alert(isFa ? "خطا در دانلود کارنامه PDF." : "Failed to export PDF report card.");
    } finally {
      setExportingReportPdf(false);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div>
      <label htmlFor="report-term">{isFa ? "دوره تحصیلی" : "Term"}</label>
      <input id="report-term" value={termTitle} maxLength={120} disabled={dispatchingReport}
        onChange={e => { setTermTitle(e.target.value); setReportDispatched(false); }} className={styles.selectInput} />
      <div className={styles.reportCard}>
        {/* Header */}
        <div className={styles.reportHeader}>
          <div className={styles.reportBrand}>
            <div className={styles.brandLogo}>E</div>
            <div>
              <div className={styles.reportBrandTitle}>ENDOORA ACADEMY</div>
              <div className={styles.reportBrandSubtitle}>
                Student progress report
              </div>
            </div>
          </div>

          <div style={{ textAlign: isFa ? "left" : "right" }}>
            <span className={`${styles.badge} ${styles.badgePurple}`}>
              {isFa ? "سطح کلاس" : "Class level"} {reportData.cefr_level}
            </span>
            <div style={{ fontSize: "0.82rem", color: "var(--color-muted)", marginTop: "4px" }}>
              {isFa ? `تاریخ گزارش: ${reportData?.issue_date || "امروز"}` : `Issue Date: ${reportData?.issue_date || "Today"}`}
            </div>
          </div>
        </div>

        {/* Student Metadata */}
        <div className={styles.reportStudentInfo}>
          <div className={styles.reportInfoItem}>
            <span className={styles.reportInfoLabel}>{isFa ? "زبان‌آموز" : "Student"}</span>
            <span className={styles.reportInfoValue}>
              {reportData.learner_name}
            </span>
          </div>
          <div className={styles.reportInfoItem}>
            <span className={styles.reportInfoLabel}>{isFa ? "کلاس آموزشی" : "Class Title"}</span>
            <span className={styles.reportInfoValue}>
              {reportData.class_title}
            </span>
          </div>
          <div className={styles.reportInfoItem}>
            <span className={styles.reportInfoLabel}>{isFa ? "میانگین مهارت‌های ثبت‌شده" : "Mean recorded score"}</span>
            <span className={styles.reportInfoValue}>
              {score} / 20
            </span>
          </div>
          <div className={styles.reportInfoItem}>
            <span className={styles.reportInfoLabel}>{isFa ? "دوره تحصیلی" : "Term"}</span>
            <span className={styles.reportInfoValue}>{termTitle}</span>
          </div>
        </div>

        {/* 7 CEFR Skill Matrix */}
        <div>
          <h4 style={{ margin: "0 0 12px 0", fontSize: "1rem", fontWeight: 700 }}>
            {isFa ? "نمرات ثبت‌شده" : "Recorded skill scores"}
          </h4>

          <div className={styles.skillsRatingGrid}>
            {Object.entries(reportData.cefr_skills).map(([skill, data]) => (
                  <div key={skill} className={styles.skillRatingRow}>
                    <div className={styles.skillRatingHeader}>
                      <span style={{ textTransform: "capitalize" }}>{skill}</span>
                      <span style={{ color: "#0284c7", fontWeight: 800 }}>{data.score} / 20</span>
                    </div>
                    <div className={styles.progressBarTrack}>
                      <div
                        className={styles.progressBarFill}
                        style={{ width: `${(data.score / 20) * 100}%` }}
                      />
                    </div>
                  </div>
            ))}
          </div>
        </div>

        {/* Qualitative Feedback */}
        <div className={styles.qualitativeGrid}>
          <div className={styles.strengthsBox}>
            <strong style={{ fontSize: "0.9rem", color: "#065f46", display: "block", marginBottom: "6px" }}>
              {isFa ? "نقاط قوت برجسته (Key Strengths)" : "Key Strengths"}
            </strong>
            <ul style={{ margin: 0, paddingInlineStart: "20px", fontSize: "0.88rem", lineHeight: 1.6, color: "#065f46" }}>
              {reportData?.strengths?.map((st, i) => (
                <li key={i}>{st}</li>
              ))}
            </ul>
          </div>

          <div className={styles.growthBox}>
            <strong style={{ fontSize: "0.9rem", color: "#92400e", display: "block", marginBottom: "6px" }}>
              {isFa ? "زمینه‌های نیازمند تمرکز (Areas for Development)" : "Areas for Development"}
            </strong>
            <ul style={{ margin: 0, paddingInlineStart: "20px", fontSize: "0.88rem", lineHeight: 1.6, color: "#92400e" }}>
              {reportData?.growth_areas?.map((ga, i) => (
                <li key={i}>{ga}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Formal Teacher Commendation Textarea */}
        <div className={styles.formGroup}>
          <label htmlFor="report-comment" className={styles.formLabel}>
            {isFa ? "یادداشت و جمع‌بندی رسمی مدرس (Teacher's Formal Commendation):" : "Teacher's Formal Commendation:"}
          </label>
          <textarea id="report-comment" disabled={dispatchingReport} maxLength={4000}
            rows={3}
            value={teacherComment}
            onChange={(e) => { setTeacherComment(e.target.value); setReportDispatched(false); }}
            className={styles.textarea}
          />
        </div>

        {/* Action Footer */}
        <div className={styles.actionFooter}>
          <div>
            {reportDispatched && (
              <span role="status" style={{ color: "#047857", fontWeight: 700 }}>
                {isFa ? "کارنامه در پرونده زبان‌آموز ثبت شد." : "Report recorded in the student's dossier."}
              </span>
            )}
          </div>

          <div className={styles.actionButtonsRow}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={handleExportReportPdf}
              disabled={exportingReportPdf || !currentLearnerId}
            >
              {exportingReportPdf ? (isFa ? "در حال صدور..." : "Exporting...") : (isFa ? "🖨️ PDF رسمی کارنامه" : "🖨️ Official PDF")}
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={handleExportReportDocx}
              disabled={exportingReportDocx || !currentLearnerId}
            >
              {exportingReportDocx ? (isFa ? "در حال صدور..." : "Exporting...") : (isFa ? "📄 خروجی Word (.docx)" : "📄 Export Word")}
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={handlePrintReport}
            >
              {isFa ? "🖨️ چاپ سریع" : "🖨️ Quick Print"}
            </button>
            <button
              type="button"
              className={styles.btnSuccess}
              onClick={handleDispatchReport}
              disabled={dispatchingReport || reportDispatched || !termTitle.trim()}
            >
              {dispatchingReport
                ? (isFa ? "در حال ارسال..." : "Dispatching...")
                : (isFa ? "ثبت در پرونده زبان‌آموز" : "Save to student dossier")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
