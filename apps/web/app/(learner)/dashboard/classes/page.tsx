"use client";

import React, { useEffect, useState, useId, useMemo } from "react";
import Link from "next/link";
import { Button, Input } from "@endoora/ui";
import { PanelIcon } from "@/components/learner/PersianPanel";
import { ClassWeek } from "@/components/learner/PersianWeek";
import { SchoolOverview, useOptionalSchool } from "@/components/learner/PersianSchool";
import { cancelledOn } from "@/lib/student-plan";
import styles from "./classes.module.css";
import {
  fetchLearnerLinkedTeachers,
  joinClassByCode,
  acceptLearnerConsent,
  type LinkedTeacher,
} from "../../../../lib/teacher-classes";
import { fetchLearnerAssignments } from "../../../../lib/teacher-assignments";
import { useLearnerHome } from "../../../../components/learner/LearnerShell";
import { checkClassroomAccess, normalizeDayName } from "../../../../lib/classroom-schedule";
import { hasSchedule, needsSubmission, normalizeClassCode } from "@/lib/student-plan";
import { JoinClassroomModal } from "../../../../components/classroom/JoinClassroomModal";

export default function DashboardClassesPage() {
  const { locale } = useLearnerHome();
  const isFa = locale === "fa";

  const school = useOptionalSchool();
  const [rows, setClasses] = useState<LinkedTeacher[]>([]);
  const [fetching, setLoading] = useState(true);
  const [failed, setClassError] = useState(false);
  const classes = school?.classes ?? rows;
  const loading = school ? school.classes === undefined : fetching;
  const classError = school ? school.classes === null : failed;
  const [joinOpen, setJoinOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "past">("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [submittingCode, setSubmittingCode] = useState(false);
  const [codeFeedback, setCodeFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [selectedClassForModal, setSelectedClassForModal] = useState<LinkedTeacher | null>(null);
  const [pendingAssignmentsCount, setPendingAssignmentsCount] = useState<number | null>(null);
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  const inviteInputId = useId();

  const loadClasses = async () => {
    if (school) return school.retry();
    try {
      const data = await fetchLearnerLinkedTeachers();
      setClasses(data);
      setClassError(false);
    } catch {
      setClassError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFa) return;
    let cancelled = false;
    fetchLearnerLinkedTeachers()
      .then((data) => {
        if (!cancelled) {
          setClasses(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setClassError(true);
          setLoading(false);
        }
      });

    fetchLearnerAssignments()
      .then((items) => {
        if (!cancelled) {
          const pending = items.filter((a) => {
            if (isFa) return needsSubmission(a);
            const hasAttemptsLeft = a.attempts_used < a.max_attempts;
            return (a.is_open && hasAttemptsLeft) || a.in_progress_attempt_id !== null;
          });
          setPendingAssignmentsCount(pending.length);
        }
      })
      .catch(() => {
        if (!cancelled) setPendingAssignmentsCount(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingAssignments(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isFa]);

  const handleCopyCode = async (code: string, linkId: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedLinkId(linkId);
      setTimeout(() => setCopiedLinkId(null), 2500);
    } catch {
      // fallback
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = isFa ? normalizeClassCode(inviteCode) : inviteCode.trim();
    if (!clean) return;

    try {
      setSubmittingCode(true);
      setCodeFeedback(null);

      if (/^\d{7}$/.test(clean)) {
        const res = await joinClassByCode(clean);
        setCodeFeedback({
          type: "success",
          message:
            res.message ||
            (isFa
              ? `با موفقیت با کد اختصاصی ${clean} در کلاس «${res.class_title}» ثبت‌نام شدید.`
              : `Enrolled successfully in "${res.class_title}" using code ${clean}.`),
        });
      } else {
        await acceptLearnerConsent(clean);
        setCodeFeedback({
          type: "success",
          message: isFa
            ? "دعوت‌نامه با موفقیت پذیرفته شد و به کلاس افزوده شدید."
            : "Invitation accepted and class linked.",
        });
      }
      setInviteCode("");
      if (isFa) setJoinOpen(true);
      await loadClasses();
    } catch (err: unknown) {
      const errObj = err as { detail?: string; message?: string };
      setCodeFeedback({
        type: "error",
        message:
          errObj?.detail ||
          errObj?.message ||
          (isFa
            ? "کد وارد شده معتبر نیست یا کلاسی با این کد یافت نشد."
            : "Invalid code or class not found."),
      });
    } finally {
      setSubmittingCode(false);
    }
  };

  const { activeList, pastList } = useMemo(() => {
    const active: LinkedTeacher[] = [];
    const past: LinkedTeacher[] = [];

    classes.forEach((c) => {
      if (
        c.is_past ||
        c.class_status === "completed" ||
        c.class_status === "archived" ||
        c.link_status === "terminated"
      ) {
        past.push(c);
      } else {
        active.push(c);
      }
    });

    return { activeList: active, pastList: past };
  }, [classes]);

  const currentTabList = activeTab === "active" ? activeList : pastList;

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentTabList;
    return currentTabList.filter((item) => {
      const matchTitle = item.class_title?.toLowerCase().includes(q);
      const matchTeacher = (item.teacher_name || item.teacher_email || "").toLowerCase().includes(q);
      const matchSubject = item.subject?.toLowerCase().includes(q);
      const matchCode = (item.code || item.class_code || "").toLowerCase().includes(q);
      return matchTitle || matchTeacher || matchSubject || matchCode;
    });
  }, [currentTabList, searchQuery]);

  return (
    <div className={styles.container} dir={isFa ? "rtl" : "ltr"}>
      {/* 1. Header Card */}
      <section className={styles.headerCard}>
        <div className={styles.titleRow}>
          <div>
            <h1 className={styles.title}>
              {isFa ? "کلاس‌ها و تکالیف من" : "My Classes & Assignments"}
            </h1>
            <p className={styles.description}>
              {isFa
                ? "برنامه کلاس‌ها را ببین، وارد کلاس شو یا تکالیفت را انجام بده."
                : "Manage your active online classrooms, join via In-Site LiveKit Studio or BigBlueButton, and view past course archives."}
            </p>
          </div>
          {isFa && activeList.length > 0 && (
            <button type="button" className={styles.marketplaceBtn} aria-controls="join-class"
              aria-expanded={joinOpen} onClick={() => setJoinOpen(!joinOpen)}>
              {joinOpen ? "بستن فرم" : "عضویت در کلاس جدید"}
            </button>
          )}
          {(!isFa || !activeList.length || joinOpen) && (
            <Link href="/teachers" className={styles.marketplaceBtn}>
              {!isFa && <span>👥</span>}
              <span>{isFa ? "یافتن مدرس" : "Browse All Teachers"}</span>
            </Link>
          )}
        </div>

        {/* Quick Join via 7-Digit Code */}
        <div className={styles.joinCodeSection} id={isFa ? "join-class" : undefined}
          hidden={isFa && (loading || (activeList.length > 0 && !joinOpen))}>
          <h2 className={styles.joinCodeTitle}>
            {isFa ? "عضویت با کد کلاس" : "Join Class via 7-Digit Code"}
          </h2>
          <form onSubmit={handleJoinByCode} className={styles.joinCodeForm}>
            <label htmlFor={inviteInputId} className="sr-only">
              {isFa ? "کد کلاس" : "Class Code"}
            </label>
            <Input
              id={inviteInputId}
              type="text"
              placeholder={isFa ? "کد ۷ رقمی یا کد دعوت" : "7-digit class code or invite code..."}
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              style={{ flex: 1, minWidth: isFa ? "min(100%, 15rem)" : "15rem" }}
            />
            <Button type="submit" variant="primary" loading={submittingCode} disabled={submittingCode}>
              {submittingCode
                ? isFa
                  ? "در حال بررسی…"
                  : "Checking…"
                : isFa
                ? "عضویت در کلاس"
                : "Enroll in Class"}
            </Button>
          </form>

          {codeFeedback ? (
            <div
              className={`${styles.codeFeedback} ${
                codeFeedback.type === "success" ? styles.codeFeedbackSuccess : styles.codeFeedbackError
              }`}
              role="status"
            >
              {codeFeedback.message}
            </div>
          ) : null}
        </div>
      </section>

      {/* Assignments Callout Card */}
      {school ? <SchoolOverview open={setSelectedClassForModal} /> :
      <section className={styles.assignmentsCard} aria-label={isFa ? "بخش تکالیف کلاسی" : "Class assignments section"}>
        <div className={styles.assignmentsInfo}>
          <div className={styles.assignmentsHeaderRow}>
            <span className={styles.assignmentsIcon} aria-hidden="true">
              📝
            </span>
            <div className={styles.assignmentsTitleCol}>
              <div className={styles.assignmentsTitleWithBadge}>
                  <h2 className={styles.assignmentsTitle}>
                    {isFa ? "تکالیف من" : "My Class Assignments & Tasks"}
                </h2>
                {!loadingAssignments && pendingAssignmentsCount !== null && (
                  <span
                    className={
                      pendingAssignmentsCount > 0
                        ? styles.assignmentsBadgeAlert
                        : styles.assignmentsBadgeSuccess
                    }
                  >
                    {pendingAssignmentsCount > 0
                      ? isFa
                        ? `${pendingAssignmentsCount.toLocaleString("fa-IR")} تکلیف در انتظار انجام`
                        : `${pendingAssignmentsCount} Pending Assignment${pendingAssignmentsCount > 1 ? "s" : ""}`
                      : isFa
                      ? "تکلیف در انتظار انجام نداری"
                      : "All caught up ✨"}
                  </span>
                )}
              </div>
              <p className={styles.assignmentsDesc}>
                {isFa
                  ? "مشاهده، انجام و پیگیری تکالیف محول‌شده توسط مدرسان، مهلت ارسال پاسخ‌ها و ارزیابی‌های خودکار."
                  : "Track, complete, and submit assignments assigned by your instructors and review automated feedback."}
              </p>
            </div>
          </div>
        </div>

        <div className={styles.assignmentsActions}>
          <Link href="/assignments" className={styles.assignmentsPrimaryBtn}>
            <span>📝</span>
                  <span>{isFa ? "دیدن تکالیف" : "View Assignments"}</span>
          </Link>
          <Link href="/grades" className={styles.assignmentsSecondaryBtn}>
            <span>📊</span>
            <span>{isFa ? "نمره‌ها" : "Grades & Reports"}</span>
          </Link>
        </div>
      </section>}

      {isFa && <ClassWeek classes={activeList} open={setSelectedClassForModal} />}
      {/* 2. Tabs Navigation */}
      <div className={styles.tabsContainer} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "active"}
          className={`${styles.tabBtn} ${activeTab === "active" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("active")}
        >
          {!isFa && <span>🟢</span>}
          <span>{isFa ? "کلاس‌های فعال" : "Active Classes"}</span>
          <span className={styles.tabCount}>{isFa ? activeList.length.toLocaleString("fa-IR") : activeList.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "past"}
          className={`${styles.tabBtn} ${activeTab === "past" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("past")}
        >
          {!isFa && <span>📂</span>}
          <span>{isFa ? "کلاس‌های گذشته" : "Past Classes"}</span>
          <span className={styles.tabCount}>{isFa ? pastList.length.toLocaleString("fa-IR") : pastList.length}</span>
        </button>
      </div>

      {/* 3. Search Bar */}
      {(isFa ? currentTabList.length > 1 : currentTabList.length > 0) && (
        <div className={styles.searchBar}>
          <Input
            type="text"
            aria-label={isFa ? "جست‌وجوی کلاس" : undefined}
            placeholder={
              isFa
                ? "جست‌وجوی کلاس، مدرس یا کد کلاس"
                : "🔍 Search classes by title, instructor, subject, or code..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      )}

      {/* 4. Classes Grid */}
      {loading ? (
        <div className={styles.emptyState}>
          <p>{isFa ? "در حال دریافت اطلاعات کلاس‌ها…" : "Loading classes…"}</p>
        </div>
      ) : isFa && classError ? (
        <div className={styles.emptyState} role="alert">
          <p>کلاس‌ها بارگیری نشدند.</p>
          <Button type="button" onClick={() => void loadClasses()}>تلاش دوباره</Button>
        </div>
      ) : filteredList.length === 0 ? (
        <div className={styles.emptyState}>
          <p>
            {isFa && searchQuery.trim() ? "کلاسی با این مشخصات پیدا نشد." : activeTab === "active"
              ? isFa
                ? "هنوز کلاس فعالی نداری. با کدی که مدرس به تو داده عضو کلاس شو."
                : "No active classes found."
              : isFa
              ? "هنوز کلاسی را به پایان نرسانده‌ای."
              : "No past classes found."}
          </p>
        </div>
      ) : (
        <div className={styles.classesGrid}>
          {filteredList.map((item) => {
            const isPast = activeTab === "past";
            const scheduleDays =
              item.schedule_days && item.schedule_days.length > 0
                ? item.schedule_days
                : ["شنبه", "دوشنبه"];
            const startTime = item.schedule_time_start || "18:00";
            const endTime = item.schedule_time_end || "19:30";

            const accessStatus = checkClassroomAccess({
              scheduleDays,
              startTime,
              endTime,
              meetingUrl: item.meeting_url,
              adobeConnectUrl: item.adobe_connect_url,
              adobeConnectAppUrl: item.adobe_connect_app_url,
            });

            return (
              <article
                key={item.link_id}
                className={`${styles.classCard} ${isPast ? styles.classCardPast : ""}`}
              >
                {/* Header */}
                <div className={styles.cardHeader}>
                  <h3 className={styles.classTitle}>{item.class_title}</h3>
                  <span className={`${styles.badge} ${isPast ? styles.badgePast : ""}`}>
                    {isPast ? (isFa ? "پایان‌یافته" : "Completed") : item.level || (isFa ? "فعال" : "B1")}
                  </span>
                </div>

                <p className={styles.teacherInfo}>
                  {isFa ? "مدرس" : "Instructor:"}{" "}
                  <strong>{item.teacher_name || item.teacher_email}</strong>
                </p>

                {/* 7-digit code box */}
                {(item.code || item.class_code) && (
                  <div className={`${styles.codeBox} ${isPast ? styles.codeBoxPast : ""}`}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span className={`${styles.codeLabel} ${isPast ? styles.codeLabelPast : ""}`}>
                        {isFa ? "کد کلاس" : "🏷️ Code:"}
                      </span>
                      <span className={`${styles.codeDigits} ${isPast ? styles.codeDigitsPast : ""}`}>
                        {item.code || item.class_code}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.copyCodeBtn}
                      onClick={() => handleCopyCode(item.code || item.class_code || "", item.link_id)}
                      title={isFa ? "کپی کد کلاس" : "Copy Code"}
                    >
                      {copiedLinkId === item.link_id
                        ? isFa
                          ? <><PanelIcon name="check" /> کپی شد</>
                          : "✓ Copied"
                        : isFa
                        ? <><PanelIcon name="copy" /> کپی</>
                        : "📋 Copy"}
                    </button>
                  </div>
                )}

                {/* Schedule box */}
                {isFa && !hasSchedule(item) ? <p>زمان کلاس هنوز مشخص نشده است.</p> : (
                <div className={`${styles.scheduleBox} ${isPast ? styles.scheduleBoxPast : ""}`}>
                  <div className={isPast ? styles.scheduleRowPast : styles.scheduleRow}>
                    <span>{isFa ? <><PanelIcon name="classes" />روزهای کلاس</> : "📅 Days:"}</span>
                    <strong>{isFa ? accessStatus.formattedScheduleFa : scheduleDays.join(" و ")}</strong>
                  </div>
                  <div className={isPast ? styles.scheduleRowPast : styles.scheduleRow}>
                    <span>{isFa ? <><PanelIcon name="clock" />ساعت کلاس</> : "⏰ Time:"}</span>
                    <strong>
                      {isFa ? `${startTime} تا ${endTime}`.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]) : `${startTime} الی ${endTime}`}
                    </strong>
                  </div>
                </div>

                )}
                {/* Active Class Only: Live Gate & Join Button */}
                {!isPast && isFa && cancelledOn(item, new Date()) ? <strong>جلسهٔ امروز لغو شده است.</strong> :
                 !isPast && isFa && !hasSchedule(item) ? null : !isPast ? (
                  <>
                    <div
                      className={`${styles.liveGatePill} ${
                        accessStatus.canEnter ? styles.liveGatePillActive : styles.liveGatePillLocked
                      }`}
                    >
                      {!isFa && <span>{accessStatus.canEnter ? "🟢" : "⏳"}</span>}
                      <span>
                        {accessStatus.canEnter
                          ? isFa
                            ? "الان می‌توانی وارد کلاس شوی."
                            : "Class is open right now"
                          : isFa
                          ? "از ۱۵ دقیقه قبل از شروع کلاس می‌توانی وارد شوی."
                          : "Room unlocks 15 mins prior to start"}
                      </span>
                    </div>

                    <button
                      type="button"
                      className={styles.joinOnlineBtn}
                      data-open={isFa && accessStatus.canEnter ? "true" : undefined}
                      onClick={() => setSelectedClassForModal(item)}
                    >
                      {isFa ? <PanelIcon name={accessStatus.canEnter ? "video" : "classes"} /> : <span>🎥</span>}
                      <span>{isFa ? (accessStatus.canEnter ? "ورود به کلاس" : "جزئیات کلاس") : "Join Online Classroom"}</span>
                    </button>
                  </>
                ) : (
                  <div
                    style={{
                      fontSize: "0.8125rem",
                      color: "var(--color-muted, #64748b)",
                      paddingTop: "0.5rem",
                      borderTop: "1px solid #e2e8f0",
                    }}
                  >
                    <span>
                      {item.consent_given_at
                        ? isFa
                          ? `تاریخ عضویت: ${new Date(item.consent_given_at).toLocaleDateString("fa-IR")}`
                          : `Enrolled: ${new Date(item.consent_given_at).toLocaleDateString("en-US")}`
                        : isFa
                        ? "دوره با موفقیت به پایان رسیده است."
                        : "Course completed."}
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* 5. Join Classroom Modal */}
      {selectedClassForModal ? (
        <JoinClassroomModal
          isOpen={Boolean(selectedClassForModal)}
          onClose={() => setSelectedClassForModal(null)}
          classId={selectedClassForModal.class_id}
          classTitle={selectedClassForModal.class_title}
          teacherName={selectedClassForModal.teacher_name}
          scheduleDays={isFa ? selectedClassForModal.schedule_days?.map((d) => normalizeDayName(d) ?? d) : selectedClassForModal.schedule_days}
          scheduleTimeStart={selectedClassForModal.schedule_time_start}
          scheduleTimeEnd={selectedClassForModal.schedule_time_end}
          classroomProvider={selectedClassForModal.classroom_provider}
          bbbRecordEnabled={selectedClassForModal.bbb_record_enabled}
          meetingUrl={selectedClassForModal.meeting_url}
          adobeConnectUrl={selectedClassForModal.adobe_connect_url}
          adobeConnectAppUrl={selectedClassForModal.adobe_connect_app_url}
          locale={locale === "en" ? "en" : "fa"}
        />
      ) : null}
    </div>
  );
}
