"use client";

import React, { useCallback, useEffect, useState } from "react";
import { deferSetup } from "@/lib/defer-setup";
import styles from "./teacher-verification.module.css";
import { endooraWithCsrf } from "@/lib/endoora-api";
import { OFFICIAL_BADGE_CATALOG } from "@/lib/teacher-verifications-content";
import type {
  AgeGroupCode,
  CefrLevelCode,
  TeacherOnboardingApplication,
  TeacherScopeUpgradeRequest,
  TeacherVerificationQueueStats,
  VerificationStageStatus,
} from "@/lib/marketplace";

type QueueTab =
  | "all"
  | "stage_1"
  | "stage_2"
  | "stage_3"
  | "approved"
  | "upgrades"
  | "revision_requested"
  | "rejected"
  | "suspended";

const ALL_CEFR_LEVELS: CefrLevelCode[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const ALL_AGE_GROUPS: { code: AgeGroupCode; label: string }[] = [
  { code: "kids", label: "کودکان" },
  { code: "teens", label: "نوجوانان" },
  { code: "adults", label: "بزرگسالان" },
];

function ageLabel(code: string): string {
  return ALL_AGE_GROUPS.find((a) => a.code === code)?.label || code;
}

function stagePillClass(status: VerificationStageStatus): string {
  switch (status) {
    case "approved":
      return `${styles.stagePill} ${styles.stagePillApproved}`;
    case "submitted":
      return `${styles.stagePill} ${styles.stagePillSubmitted}`;
    case "revision_requested":
      return `${styles.stagePill} ${styles.stagePillRevision}`;
    case "rejected":
      return `${styles.stagePill} ${styles.stagePillRejected}`;
    default:
      return styles.stagePill;
  }
}

function stageStatusShortFa(status: VerificationStageStatus): string {
  switch (status) {
    case "approved":
      return "تأیید ✓";
    case "submitted":
      return "در صف بررسی";
    case "revision_requested":
      return "نیازمند اصلاح";
    case "rejected":
      return "رد شده";
    case "locked":
      return "قفل";
    default:
      return "منتظر ارسال";
  }
}

function formatDateFa(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function toDateTimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

export function TeacherVerificationHub() {
  const [applications, setApplications] = useState<TeacherOnboardingApplication[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<TeacherScopeUpgradeRequest[]>([]);
  const [stats, setStats] = useState<TeacherVerificationQueueStats | null>(null);
  const [queueTab, setQueueTab] = useState<QueueTab>("stage_1");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Selected application modal
  const [selectedApp, setSelectedApp] = useState<TeacherOnboardingApplication | null>(null);
  const [modalTab, setModalTab] = useState<1 | 2 | 3 | 4>(1);

  // Review form state inside modal
  const [feedback, setFeedback] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [interviewNotes, setInterviewNotes] = useState("");
  const [cooldownDays, setCooldownDays] = useState(30);
  const [interviewDateTime, setInterviewDateTime] = useState("");
  const [interviewUrl, setInterviewUrl] = useState("");
  const [approvedLevels, setApprovedLevels] = useState<CefrLevelCode[]>([]);
  const [approvedAges, setApprovedAges] = useState<AgeGroupCode[]>([]);
  const [assignedBadges, setAssignedBadges] = useState<string[]>([]);
  const [commissionRate, setCommissionRate] = useState(20);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 5000);
  };

  const loadData = useCallback(async (tab: QueueTab, search: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (tab !== "all" && tab !== "upgrades") params.set("queue", tab);
      if (search.trim()) params.set("q", search.trim());
      const qs = params.toString();
      const res = await fetch(`/api/admin/teachers/verifications${qs ? `?${qs}` : ""}`, {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setApplications(json.applications || []);
        setStats(json.stats || null);
        setUpgradeRequests(json.upgrade_requests || []);
      } else {
        showToast(json.error || "خطا در بارگیری صف تأیید معلم‌ها", "error");
      }
    } catch {
      showToast("خطا در برقراری ارتباط با سرور", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(
    () =>
      deferSetup(() => {
        void loadData(queueTab, appliedSearch);
      }),
    [queueTab, appliedSearch, loadData],
  );

  const openDossier = (app: TeacherOnboardingApplication) => {
    setSelectedApp(app);
    const defaultTab = (
      app.stage_1_status !== "approved"
        ? 1
        : app.stage_2_status !== "approved"
          ? 2
          : 3
    ) as 1 | 2 | 3;
    setModalTab(defaultTab);
    setFeedback("");
    setAdminNotes(app.admin_notes || "");
    setInterviewNotes(app.interview_notes || "");
    setCooldownDays(30);
    setInterviewDateTime(toDateTimeLocalValue(app.interview_scheduled_at));
    setInterviewUrl(app.interview_meeting_url || "");
    setApprovedLevels((app.approved_levels as CefrLevelCode[]) || []);
    setApprovedAges((app.approved_age_groups as AgeGroupCode[]) || []);
    setAssignedBadges(app.assigned_badges || []);
    setCommissionRate(app.commission_rate_percent ?? 20);
  };

  const postAdminAction = async (
    action: string,
    ids: { applicationId?: string; upgradeId?: string },
    payload: Record<string, unknown>,
  ) => {
    setSubmitting(true);
    try {
      const res = await endooraWithCsrf("/api/admin/teachers/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...ids,
          payload,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || "خطا در ثبت تصمیم مدیر", "error");
        return null;
      }
      if (json.stats) setStats(json.stats);
      if (json.application) {
        setSelectedApp(json.application);
        setApplications((prev) =>
          prev.map((item) => (item.id === json.application.id ? json.application : item)),
        );
      }
      showToast(json.message || "عملیات با موفقیت ثبت شد.");
      void loadData(queueTab, searchQuery);
      return json;
    } catch {
      showToast("خطای شبکه در ارسال درخواست", "error");
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewStage1 = async (decision: "approve" | "request_revision" | "reject") => {
    if (!selectedApp) return;
    const res = await postAdminAction(
      "review_stage_1",
      { applicationId: selectedApp.id },
      { decision, feedback, admin_notes: adminNotes, cooldown_days: cooldownDays },
    );
    if (res && decision === "approve") setModalTab(2);
  };

  const handleReviewStage2 = async (decision: "approve" | "request_revision" | "reject") => {
    if (!selectedApp) return;
    const res = await postAdminAction(
      "review_stage_2",
      { applicationId: selectedApp.id },
      { decision, feedback, admin_notes: adminNotes, cooldown_days: cooldownDays },
    );
    if (res && decision === "approve") setModalTab(3);
  };

  const handleScheduleInterview = async () => {
    if (!selectedApp) return;
    if (!interviewDateTime || !interviewUrl.trim()) {
      showToast("تاریخ/ساعت و لینک جلسه آنلاین مصاحبه را وارد کنید.", "error");
      return;
    }
    await postAdminAction(
      "schedule_interview",
      { applicationId: selectedApp.id },
      {
        interview_scheduled_at: new Date(interviewDateTime).toISOString(),
        interview_meeting_url: interviewUrl.trim(),
        admin_notes: adminNotes,
      },
    );
  };

  const handleReviewStage3 = async (decision: "approve" | "request_revision" | "reject") => {
    if (!selectedApp) return;
    if (decision === "approve" && (approvedLevels.length === 0 || approvedAges.length === 0)) {
      showToast("برای تأیید نهایی، انتخاب حداقل یک سطح (A1–C2) و یک رده سنی الزامی است.", "error");
      return;
    }
    const res = await postAdminAction(
      "review_stage_3",
      { applicationId: selectedApp.id },
      {
        decision,
        approved_levels: approvedLevels,
        approved_age_groups: approvedAges,
        feedback,
        interview_notes: interviewNotes,
        admin_notes: adminNotes,
        assigned_badges: assignedBadges,
        commission_rate_percent: commissionRate,
        cooldown_days: cooldownDays,
      },
    );
    if (res) setSelectedApp(null);
  };

  const handleUpdatePrivileges = async (suspend?: boolean) => {
    if (!selectedApp) return;
    await postAdminAction(
      "update_privileges",
      { applicationId: selectedApp.id },
      {
        approved_levels: approvedLevels.length > 0 ? approvedLevels : undefined,
        approved_age_groups: approvedAges.length > 0 ? approvedAges : undefined,
        assigned_badges: assignedBadges,
        commission_rate_percent: commissionRate,
        suspend,
        admin_notes: adminNotes,
        reason: feedback,
      },
    );
  };

  const handleReviewUpgrade = async (
    upgrade: TeacherScopeUpgradeRequest,
    decision: "approve" | "reject",
  ) => {
    await postAdminAction(
      "review_upgrade",
      { upgradeId: upgrade.id },
      {
        decision,
        approved_levels: upgrade.requested_levels,
        approved_age_groups: upgrade.requested_age_groups,
        admin_notes: decision === "approve" ? "تأیید و اضافه شدن مجوز درخواستی" : "درخواست ارتقا رد شد",
      },
    );
  };

  const toggleLevel = (lvl: CefrLevelCode) => {
    setApprovedLevels((prev) => (prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl]));
  };

  const toggleAge = (age: AgeGroupCode) => {
    setApprovedAges((prev) => (prev.includes(age) ? prev.filter((x) => x !== age) : [...prev, age]));
  };

  const toggleBadge = (key: string) => {
    setAssignedBadges((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  };

  return (
    <div className={styles.container} dir="rtl">
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerInfo}>
          <h2 className={styles.headerTitle}>🛡️ مرکز ارزیابی و تأیید ۳ مرحله‌ای معلم‌ها</h2>
          <p className={styles.headerDesc}>
            مرحله ۱: بررسی ویدیوی انگلیسی ← مرحله ۲: احراز کارت ملی ← مرحله ۳: مصاحبه آنلاین زنده و صدور مجوز
            سطح (A1–C2) و رده سنی (کودکان، نوجوانان، بزرگسالان).
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.btnResetSeed}
            onClick={() => void loadData(queueTab, searchQuery)}
            disabled={loading}
          >
            🔄 بروزرسانی صف
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`${styles.toastBanner} ${toast.type === "success" ? styles.toastSuccess : styles.toastError}`}
          role="status"
        >
          {toast.text}
        </div>
      )}

      {/* Live Queue KPIs */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard} onClick={() => setQueueTab("stage_1")} style={{ cursor: "pointer" }}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiTitle}>صف مرحله ۱ (ویدیو انگلیسی)</span>
            <span className={styles.kpiIcon}>🎬</span>
          </div>
          <div className={styles.kpiValue}>{stats?.stage_1_pending ?? 0}</div>
          <div className={styles.kpiSub}>منتظر بررسی ویدیو و باز کردن مرحله ۲</div>
        </div>

        <div className={styles.kpiCard} onClick={() => setQueueTab("stage_2")} style={{ cursor: "pointer" }}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiTitle}>صف مرحله ۲ (کارت ملی)</span>
            <span className={styles.kpiIcon}>🪪</span>
          </div>
          <div className={styles.kpiValue}>{stats?.stage_2_pending ?? 0}</div>
          <div className={styles.kpiSub}>منتظر احراز هویت امن</div>
        </div>

        <div className={styles.kpiCard} onClick={() => setQueueTab("stage_3")} style={{ cursor: "pointer" }}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiTitle}>صف مرحله ۳ (مصاحبه آنلاین)</span>
            <span className={styles.kpiIcon}>🎥</span>
          </div>
          <div className={styles.kpiValue}>{stats?.stage_3_pending ?? 0}</div>
          <div className={styles.kpiSub}>زمان‌بندی و تعیین سطوح/سنین مجاز</div>
        </div>

        <div className={styles.kpiCard} onClick={() => setQueueTab("approved")} style={{ cursor: "pointer" }}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiTitle}>تأییدشده ۳ مرحله‌ای</span>
            <span className={styles.kpiIcon}>✅</span>
          </div>
          <div className={styles.kpiValue}>{stats?.approved ?? 0}</div>
          <div className={styles.kpiSub}>مجاز به ساخت کلاس و دسترسی به یادگیری</div>
        </div>

        <div className={styles.kpiCard} onClick={() => setQueueTab("upgrades")} style={{ cursor: "pointer" }}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiTitle}>درخواست‌های ارتقای مجوز</span>
            <span className={styles.kpiIcon}>📈</span>
          </div>
          <div className={styles.kpiValue}>{stats?.upgrade_pending ?? 0}</div>
          <div className={styles.kpiSub}>افزودن سطح یا رده سنی جدید</div>
        </div>
      </div>

      {/* Toolbar & Queue Tabs */}
      <div className={styles.toolbarCard}>
        <div className={styles.queueTabsRow}>
          {(
            [
              ["stage_1", "مرحله ۱: ویدیو", stats?.stage_1_pending],
              ["stage_2", "مرحله ۲: کارت ملی", stats?.stage_2_pending],
              ["stage_3", "مرحله ۳: مصاحبه آنلاین", stats?.stage_3_pending],
              ["approved", "تأییدشدگان", stats?.approved],
              ["upgrades", "درخواست‌های ارتقا", stats?.upgrade_pending],
              ["revision_requested", "نیازمند اصلاح", stats?.revision_requested],
              ["rejected", "رد شده", stats?.rejected],
              ["suspended", "تعلیق", stats?.suspended],
              ["all", "همه پرونده‌ها", stats?.total],
            ] as [QueueTab, string, number | undefined][]
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setQueueTab(key)}
              className={`${styles.queueTabBtn} ${queueTab === key ? styles.queueTabBtnActive : ""}`}
            >
              <span>{label}</span>
              {count !== undefined && <span className={styles.queueCountPill}>{count}</span>}
            </button>
          ))}
        </div>

        <div className={styles.searchRow}>
          <input
            type="text"
            className={styles.textInput}
            style={{ flex: 1 }}
            placeholder="جستجو بر اساس نام معلم، ایمیل، موبایل یا کد ملی..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setAppliedSearch(searchQuery);
            }}
          />
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => setAppliedSearch(searchQuery)}
          >
            جستجو
          </button>
        </div>
      </div>

      {/* Content: Upgrade Requests Tab OR Applications List */}
      {queueTab === "upgrades" ? (
        <div className={styles.appsList}>
          {upgradeRequests.length === 0 ? (
            <div className={styles.appRowCard}>هیچ درخواست ارتقای سطح یا رده سنی ثبت نشده است.</div>
          ) : (
            upgradeRequests.map((req) => (
              <div key={req.id} className={styles.appRowCard}>
                <div className={styles.appMetaCol}>
                  <div className={styles.appTitleRow}>
                    <span className={styles.appName}>{req.teacher_name}</span>
                    <span className={styles.stagePill}>{req.status_display}</span>
                  </div>
                  <span className={styles.appSub}>{req.teacher_email}</span>
                  <div className={styles.stagePillsRow}>
                    <span className={styles.stagePill}>
                      مجوز فعلی: {req.current_approved_levels.join("، ")} |{" "}
                      {req.current_approved_age_groups.map(ageLabel).join("، ")}
                    </span>
                    <span className={`${styles.stagePill} ${styles.stagePillSubmitted}`}>
                      درخواست جدید: {req.requested_levels.join("، ") || "—"} |{" "}
                      {req.requested_age_groups.map(ageLabel).join("، ") || "—"}
                    </span>
                  </div>
                  {req.reason && <span className={styles.appSub}>توضیح مدرس: {req.reason}</span>}
                </div>
                {req.status === "pending" || req.status === "scheduled" ? (
                  <div className={styles.actionRow}>
                    <button
                      type="button"
                      className={styles.btnApprove}
                      disabled={submitting}
                      onClick={() => void handleReviewUpgrade(req, "approve")}
                    >
                      ✓ تأیید و اعمال مجوزها
                    </button>
                    <button
                      type="button"
                      className={styles.btnDanger}
                      disabled={submitting}
                      onClick={() => void handleReviewUpgrade(req, "reject")}
                    >
                      ✕ رد درخواست
                    </button>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className={styles.appsList}>
          {loading ? (
            <div className={styles.appRowCard}>در حال دریافت پرونده‌های معلم‌ها از سرور...</div>
          ) : applications.length === 0 ? (
            <div className={styles.appRowCard}>پرونده‌ای در این صف وجود ندارد.</div>
          ) : (
            applications.map((app) => (
              <div key={app.id} className={styles.appRowCard}>
                <div className={styles.appMetaCol}>
                  <div className={styles.appTitleRow}>
                    <span className={styles.appName}>{app.teacher_name}</span>
                    <span className={styles.stagePill}>{app.status_display}</span>
                    {app.is_teacher_verified && (
                      <span className={`${styles.stagePill} ${styles.stagePillApproved}`}>
                        ✓ تأیید ۳ مرحله‌ای فعال
                      </span>
                    )}
                  </div>
                  <span className={styles.appSub}>
                    {app.teacher_email}
                    {app.teacher_phone ? ` · ${app.teacher_phone}` : ""}
                    {app.teacher_city ? ` · ${app.teacher_city}` : ""}
                  </span>

                  <div className={styles.stagePillsRow}>
                    <span className={stagePillClass(app.stage_1_status)}>
                      ۱. ویدیو: {stageStatusShortFa(app.stage_1_status)}
                    </span>
                    <span className={stagePillClass(app.stage_2_status)}>
                      ۲. کارت ملی: {stageStatusShortFa(app.stage_2_status)}
                    </span>
                    <span className={stagePillClass(app.stage_3_status)}>
                      ۳. مصاحبه آنلاین: {stageStatusShortFa(app.stage_3_status)}
                    </span>
                  </div>

                  {app.approved_levels && app.approved_levels.length > 0 && (
                    <div className={styles.stagePillsRow}>
                      <span className={`${styles.stagePill} ${styles.stagePillApproved}`}>
                        سطوح مجاز: {app.approved_levels.join("، ")}
                      </span>
                      <span className={`${styles.stagePill} ${styles.stagePillApproved}`}>
                        سنین مجاز: {(app.approved_age_groups || []).map(ageLabel).join("، ")}
                      </span>
                    </div>
                  )}

                  {app.interview_scheduled_at && app.stage_3_status !== "approved" && (
                    <span className={styles.appSub}>
                      🎥 زمان مصاحبه آنلاین: {formatDateFa(app.interview_scheduled_at)}
                    </span>
                  )}
                </div>

                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => openDossier(app)}
                  >
                    بررسی پرونده ←
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3-STAGE DOSSIER MODAL */}
      {selectedApp && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true">
          <div className={styles.modalDialog}>
            <div className={styles.modalTopBar}>
              <div>
                <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800 }}>
                  پرونده تأیید ۳ مرحله‌ای: {selectedApp.teacher_name}
                </h3>
                <span className={styles.appSub}>
                  {selectedApp.teacher_email}
                  {selectedApp.national_id_number ? ` · کدملی: ${selectedApp.national_id_number}` : ""}
                </span>
              </div>
              <button
                type="button"
                className={styles.btnGhost}
                onClick={() => setSelectedApp(null)}
              >
                بستن ×
              </button>
            </div>

            <div className={styles.stageTabs}>
              {(
                [
                  [1, `مرحله ۱: ویدیو (${stageStatusShortFa(selectedApp.stage_1_status)})`],
                  [2, `مرحله ۲: کارت ملی (${stageStatusShortFa(selectedApp.stage_2_status)})`],
                  [3, `مرحله ۳: مصاحبه و مجوز (${stageStatusShortFa(selectedApp.stage_3_status)})`],
                  [4, "تاریخچه پرونده"],
                ] as [1 | 2 | 3 | 4, string][]
              ).map(([tabNum, title]) => (
                <button
                  key={tabNum}
                  type="button"
                  onClick={() => setModalTab(tabNum)}
                  className={`${styles.queueTabBtn} ${modalTab === tabNum ? styles.queueTabBtnActive : ""}`}
                >
                  {title}
                </button>
              ))}
            </div>

            {/* MODAL TAB 1: ENGLISH VIDEO */}
            {modalTab === 1 && (
              <div className={styles.stageSection}>
                <h4 style={{ margin: 0 }}>🎬 مرحله ۱: بررسی ویدیوی انگلیسی مدرس</h4>

                {selectedApp.intro_video_media_url ? (
                  <div className={styles.mediaBox}>
                    <video
                      src={selectedApp.intro_video_media_url}
                      controls
                      className={styles.mediaVideo}
                    />
                  </div>
                ) : selectedApp.sample_teaching_url ? (
                  <a
                    href={selectedApp.sample_teaching_url}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.btnPrimary}
                    style={{ alignSelf: "flex-start", textDecoration: "none" }}
                  >
                    مشاهده لینک ویدیوی انگلیسی ↗
                  </a>
                ) : (
                  <span className={styles.appSub}>هنوز ویدیویی توسط این معلم ارسال نشده است.</span>
                )}

                {selectedApp.video_notes && (
                  <div className={styles.appSub}>
                    <strong>توضیحات مدرس:</strong> {selectedApp.video_notes}
                  </div>
                )}

                <div className={styles.stagePillsRow}>
                  {selectedApp.degree_document_url && (
                    <a
                      href={selectedApp.degree_document_url}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.btnGhost}
                      style={{ textDecoration: "none" }}
                    >
                      لینک مدرک دانشگاهی ↗
                    </a>
                  )}
                  {selectedApp.celta_tesol_document_url && (
                    <a
                      href={selectedApp.celta_tesol_document_url}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.btnGhost}
                      style={{ textDecoration: "none" }}
                    >
                      لینک مدرک CELTA/TTC ↗
                    </a>
                  )}
                </div>

                <div className={styles.fieldGrid}>
                  <label className={styles.fieldLabel}>
                    بازخورد به مدرس (در صورت اصلاح یا رد ضروری):
                    <textarea
                      className={styles.textArea}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="نظر شما درباره تلفظ، روانی صحبت و کیفیت تدریس..."
                    />
                  </label>
                  <label className={styles.fieldLabel}>
                    یادداشت داخلی ادمین:
                    <textarea
                      className={styles.textArea}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="یادداشت محرمانه برای سوابق مدیریتی..."
                    />
                  </label>
                </div>

                <label className={styles.fieldLabel} style={{ maxWidth: "240px" }}>
                  بازه انتظار در صورت رد (روز):
                  <input
                    type="number"
                    min={0}
                    max={365}
                    className={styles.textInput}
                    value={cooldownDays}
                    onChange={(e) => setCooldownDays(Number(e.target.value))}
                  />
                </label>

                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.btnApprove}
                    disabled={submitting}
                    onClick={() => void handleReviewStage1("approve")}
                  >
                    ✓ تأیید ویدیو و باز کردن مرحله کارت ملی
                  </button>
                  <button
                    type="button"
                    className={styles.btnWarn}
                    disabled={submitting}
                    onClick={() => void handleReviewStage1("request_revision")}
                  >
                    ⚠️ درخواست اصلاح ویدیو
                  </button>
                  <button
                    type="button"
                    className={styles.btnDanger}
                    disabled={submitting}
                    onClick={() => void handleReviewStage1("reject")}
                  >
                    ✕ رد مرحله ۱
                  </button>
                </div>
              </div>
            )}

            {/* MODAL TAB 2: NATIONAL ID */}
            {modalTab === 2 && (
              <div className={styles.stageSection}>
                <h4 style={{ margin: 0 }}>🪪 مرحله ۲: بررسی احراز هویت و کارت ملی</h4>

                <div className={styles.appSub}>
                  <strong>کد ملی ثبت‌شده:</strong>{" "}
                  <bdi style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a" }}>
                    {selectedApp.national_id_number || "ثبت نشده"}
                  </bdi>
                </div>

                {selectedApp.id_card_media_url ? (
                  <div className={styles.mediaBox}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedApp.id_card_media_url}
                      alt="تصویر کارت ملی مدرس"
                      className={styles.mediaImage}
                    />
                    <a
                      href={selectedApp.id_card_media_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#93c5fd", fontSize: "0.8rem" }}
                    >
                      باز کردن فایل کارت ملی در تب جدید ↗
                    </a>
                  </div>
                ) : selectedApp.id_document_url ? (
                  <a
                    href={selectedApp.id_document_url}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.btnPrimary}
                    style={{ alignSelf: "flex-start", textDecoration: "none" }}
                  >
                    مشاهده لینک کارت ملی ↗
                  </a>
                ) : (
                  <span className={styles.appSub}>هنوز تصویر کارت ملی توسط معلم ارسال نشده است.</span>
                )}

                <label className={styles.fieldLabel}>
                  بازخورد مرحله دوم:
                  <textarea
                    className={styles.textArea}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="در صورت نیاز به تصویر خواناتر یا عدم تطابق بنویسید..."
                  />
                </label>

                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.btnApprove}
                    disabled={submitting || selectedApp.stage_1_status !== "approved"}
                    onClick={() => void handleReviewStage2("approve")}
                  >
                    ✓ تأیید کارت ملی و باز کردن مصاحبه آنلاین
                  </button>
                  <button
                    type="button"
                    className={styles.btnWarn}
                    disabled={submitting || selectedApp.stage_1_status !== "approved"}
                    onClick={() => void handleReviewStage2("request_revision")}
                  >
                    ⚠️ درخواست عکس خواناتر
                  </button>
                  <button
                    type="button"
                    className={styles.btnDanger}
                    disabled={submitting || selectedApp.stage_1_status !== "approved"}
                    onClick={() => void handleReviewStage2("reject")}
                  >
                    ✕ رد هویتی
                  </button>
                </div>
              </div>
            )}

            {/* MODAL TAB 3: ONLINE INTERVIEW & CEFR/AGE SCOPE */}
            {modalTab === 3 && (
              <div className={styles.stageSection}>
                <h4 style={{ margin: 0 }}>🎥 مرحله ۳: مصاحبه آنلاین و صدور مجوز سطوح و رده‌های سنی</h4>

                {selectedApp.preferred_interview_slots && selectedApp.preferred_interview_slots.length > 0 && (
                  <div>
                    <strong style={{ fontSize: "0.82rem" }}>زمان‌های پیشنهادی مدرس:</strong>
                    <div className={styles.stagePillsRow} style={{ marginTop: "0.35rem" }}>
                      {selectedApp.preferred_interview_slots.map((slot, idx) => (
                        <span key={idx} className={`${styles.stagePill} ${styles.stagePillSubmitted}`}>
                          🕒 {slot}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Schedule Online Interview */}
                <div className={styles.fieldGrid}>
                  <label className={styles.fieldLabel}>
                    تاریخ و ساعت مصاحبه آنلاین:
                    <input
                      type="datetime-local"
                      className={styles.textInput}
                      value={interviewDateTime}
                      onChange={(e) => setInterviewDateTime(e.target.value)}
                    />
                  </label>
                  <label className={styles.fieldLabel}>
                    لینک جلسه مصاحبه آنلاین (BigBlueButton / LiveKit / Google Meet):
                    <input
                      type="url"
                      className={styles.textInput}
                      placeholder="https://meet.google.com/..."
                      value={interviewUrl}
                      onChange={(e) => setInterviewUrl(e.target.value)}
                    />
                  </label>
                </div>
                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    disabled={submitting || selectedApp.stage_2_status !== "approved"}
                    onClick={() => void handleScheduleInterview()}
                  >
                    📅 ثبت زمان و لینک مصاحبه آنلاین
                  </button>
                  {selectedApp.interview_meeting_url && (
                    <a
                      href={selectedApp.interview_meeting_url}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.btnGhost}
                      style={{ textDecoration: "none" }}
                    >
                      ورود به لینک جلسه ↗
                    </a>
                  )}
                </div>

                <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "0.25rem 0" }} />

                {/* Approved CEFR Levels */}
                <div>
                  <strong style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.45rem" }}>
                    ۱. سطوح زبانی مجاز برای تدریس (CEFR — حداقل یک مورد):
                  </strong>
                  <div className={styles.scopeChipGrid}>
                    {ALL_CEFR_LEVELS.map((lvl) => {
                      const active = approvedLevels.includes(lvl);
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => toggleLevel(lvl)}
                          className={`${styles.scopeToggleBtn} ${active ? styles.scopeToggleBtnActive : ""}`}
                        >
                          {active ? `✓ ${lvl}` : lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Approved Age Groups */}
                <div>
                  <strong style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.45rem" }}>
                    ۲. رده‌های سنی مجاز برای تدریس (حداقل یک مورد):
                  </strong>
                  <div className={styles.scopeChipGrid}>
                    {ALL_AGE_GROUPS.map(({ code, label }) => {
                      const active = approvedAges.includes(code);
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => toggleAge(code)}
                          className={`${styles.scopeToggleBtn} ${active ? styles.scopeToggleBtnActive : ""}`}
                        >
                          {active ? `✓ ${label}` : label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Badges & Commission */}
                <div>
                  <strong style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.45rem" }}>
                    ۳. نشان‌های رسمی (اختیاری):
                  </strong>
                  <div className={styles.scopeChipGrid}>
                    {OFFICIAL_BADGE_CATALOG.map((badge) => {
                      const active = assignedBadges.includes(badge.key);
                      return (
                        <button
                          key={badge.key}
                          type="button"
                          onClick={() => toggleBadge(badge.key)}
                          className={`${styles.scopeToggleBtn} ${active ? styles.scopeToggleBtnActive : ""}`}
                        >
                          {badge.icon} {badge.titleFa}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  <label className={styles.fieldLabel}>
                    یادداشت محرمانه مصاحبه:
                    <textarea
                      className={styles.textArea}
                      value={interviewNotes}
                      onChange={(e) => setInterviewNotes(e.target.value)}
                      placeholder="ارزیابی مدیریت کلاس، تعامل با رده سنی و سطح زبان..."
                    />
                  </label>
                  <label className={styles.fieldLabel}>
                    پیام نتیجه برای مدرس:
                    <textarea
                      className={styles.textArea}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="پیامی که در پنل معلم نمایش داده می‌شود..."
                    />
                  </label>
                </div>

                <div className={styles.fieldGrid}>
                  <label className={styles.fieldLabel}>
                    درصد کارمزد پلتفرم (%):
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className={styles.textInput}
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(Number(e.target.value))}
                    />
                  </label>
                  <label className={styles.fieldLabel}>
                    بازه انتظار در صورت رد مصاحبه (روز):
                    <input
                      type="number"
                      min={0}
                      max={365}
                      className={styles.textInput}
                      value={cooldownDays}
                      onChange={(e) => setCooldownDays(Number(e.target.value))}
                    />
                  </label>
                </div>

                <div className={styles.actionRow}>
                  {selectedApp.stage_3_status !== "approved" ? (
                    <>
                      <button
                        type="button"
                        className={styles.btnApprove}
                        disabled={submitting || selectedApp.stage_2_status !== "approved"}
                        onClick={() => void handleReviewStage3("approve")}
                      >
                        ✓ تأیید نهایی ۳ مرحله‌ای (باز شدن ساخت کلاس و بخش یادگیری)
                      </button>
                      <button
                        type="button"
                        className={styles.btnWarn}
                        disabled={submitting || selectedApp.stage_2_status !== "approved"}
                        onClick={() => void handleReviewStage3("request_revision")}
                      >
                        ⚠️ نیاز به مصاحبه تکمیلی
                      </button>
                      <button
                        type="button"
                        className={styles.btnDanger}
                        disabled={submitting || selectedApp.stage_2_status !== "approved"}
                        onClick={() => void handleReviewStage3("reject")}
                      >
                        ✕ رد مصاحبه
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={styles.btnApprove}
                        disabled={submitting}
                        onClick={() => void handleUpdatePrivileges(undefined)}
                      >
                        💾 ذخیره تغییرات سطوح و رده‌های سنی
                      </button>
                      {selectedApp.status === "suspended" ? (
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          disabled={submitting}
                          onClick={() => void handleUpdatePrivileges(false)}
                        >
                          ✓ رفع تعلیق و فعال‌سازی مجدد
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={styles.btnDanger}
                          disabled={submitting}
                          onClick={() => void handleUpdatePrivileges(true)}
                        >
                          ⛔ تعلیق موقت معلم
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* MODAL TAB 4: HISTORY */}
            {modalTab === 4 && (
              <div className={styles.stageSection}>
                <h4 style={{ margin: 0 }}>📜 تاریخچه کامل بررسی مراحل</h4>
                {selectedApp.review_history && selectedApp.review_history.length > 0 ? (
                  selectedApp.review_history.map((entry) => (
                    <div key={entry.id} className={styles.appRowCard}>
                      <div className={styles.appMetaCol}>
                        <strong>
                          مرحله {entry.stage} · {entry.actor} ({formatDateFa(entry.timestamp)})
                        </strong>
                        <span className={styles.appSub}>{entry.notes || entry.action}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <span className={styles.appSub}>هنوز رویدادی در تاریخچه این پرونده ثبت نشده است.</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
