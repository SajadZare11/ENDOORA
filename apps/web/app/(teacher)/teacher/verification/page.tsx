"use client";

import { Button, Input } from "@endoora/ui";
import Link from "next/link";
import React, { useEffect, useState, useTransition } from "react";
import styles from "./verification.module.css";
import {
  fetchTeacherOnboardingApplication,
  submitTeacherScopeUpgradeRequest,
  submitTeacherVerificationStage1,
  submitTeacherVerificationStage2,
  submitTeacherVerificationStage3Slots,
  type AgeGroupCode,
  type CefrLevelCode,
  type TeacherOnboardingApplication,
  type VerificationStageStatus,
} from "@/lib/marketplace";
import { EndooraApiError } from "@/lib/endoora-api";

const ALL_CEFR_LEVELS: CefrLevelCode[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const ALL_AGE_GROUPS: { code: AgeGroupCode; label: string }[] = [
  { code: "kids", label: "کودکان" },
  { code: "teens", label: "نوجوانان" },
  { code: "adults", label: "بزرگسالان" },
];

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof EndooraApiError && err.data) {
    if (typeof err.data === "string") return err.data;
    if (Array.isArray(err.data) && typeof err.data[0] === "string") return err.data[0];
    if (typeof err.data === "object") {
      const obj = err.data as Record<string, unknown>;
      if (typeof obj.detail === "string") return obj.detail;
      if (typeof obj.error === "string") return obj.error;
      for (const val of Object.values(obj)) {
        if (typeof val === "string") return val;
        if (Array.isArray(val) && typeof val[0] === "string") return val[0];
      }
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function stageStatusBadge(status: VerificationStageStatus) {
  switch (status) {
    case "approved":
      return <span className={`${styles.statusBadge} ${styles.statusApproved}`}>✓ تأیید شده</span>;
    case "submitted":
      return <span className={`${styles.statusBadge} ${styles.statusPending}`}>⏳ در صف بررسی</span>;
    case "revision_requested":
      return <span className={`${styles.statusBadge} ${styles.statusRevision}`}>⚠️ نیازمند اصلاح</span>;
    case "rejected":
      return <span className={`${styles.statusBadge} ${styles.statusRejected}`}>✕ رد شده</span>;
    case "locked":
      return <span className={styles.statusBadge}>🔒 قفل</span>;
    default:
      return <span className={`${styles.statusBadge} ${styles.statusInReview}`}>آماده ارسال</span>;
  }
}

function formatDateTimeFa(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "full",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function TeacherVerificationPage() {
  const [app, setApp] = useState<TeacherOnboardingApplication | null>(null);
  const [isInCooldown, setIsInCooldown] = useState(false);
  const [activeStage, setActiveStage] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Stage 1: English Video
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [sampleTeachingUrl, setSampleTeachingUrl] = useState("");
  const [videoNotes, setVideoNotes] = useState("");
  const [degreeDocUrl, setDegreeDocUrl] = useState("");
  const [celtaDocUrl, setCeltaDocUrl] = useState("");

  // Stage 2: National ID
  const [nationalId, setNationalId] = useState("");
  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [idDocUrl, setIdDocUrl] = useState("");

  // Stage 3: Online Interview Preferred Slots
  const [slotInputs, setSlotInputs] = useState<string[]>([
    "شنبه ۱۸:۰۰ تا ۲۰:۰۰",
    "دوشنبه ۱۸:۰۰ تا ۲۰:۰۰",
  ]);

  // Scope Upgrade Request (for already 3-stage verified teachers)
  const [showUpgradeForm, setShowUpgradeForm] = useState(false);
  const [upgradeLevels, setUpgradeLevels] = useState<CefrLevelCode[]>([]);
  const [upgradeAges, setUpgradeAges] = useState<AgeGroupCode[]>([]);
  const [upgradeReason, setUpgradeReason] = useState("");

  const syncFromApp = (data: TeacherOnboardingApplication) => {
    setApp(data);
    setIsInCooldown(
      Boolean(data.reapply_available_at && new Date(data.reapply_available_at).getTime() > Date.now()),
    );
    setSampleTeachingUrl(data.sample_teaching_url || "");
    setVideoNotes(data.video_notes || "");
    setDegreeDocUrl(data.degree_document_url || "");
    setCeltaDocUrl(data.celta_tesol_document_url || "");
    setNationalId(data.national_id_number || "");
    setIdDocUrl(data.id_document_url || "");
    if (data.preferred_interview_slots && data.preferred_interview_slots.length > 0) {
      setSlotInputs(data.preferred_interview_slots);
    }
    const stage = Math.min(3, Math.max(1, data.current_stage || 1)) as 1 | 2 | 3;
    setActiveStage(stage);
  };

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchTeacherOnboardingApplication();
        syncFromApp(data);
      } catch (err) {
        setError(extractErrorMessage(err, "خطا در دریافت وضعیت تأیید ۳ مرحله‌ای."));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const isFullyVerified = Boolean(app?.is_teacher_verified && app?.stage_3_status === "approved");
  const stage1Approved = app?.stage_1_status === "approved";
  const stage2Approved = app?.stage_2_status === "approved";

  const handleStage1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    startTransition(async () => {
      try {
        const res = await submitTeacherVerificationStage1({
          videoFile,
          sample_teaching_url: sampleTeachingUrl.trim(),
          video_notes: videoNotes.trim(),
          degree_document_url: degreeDocUrl.trim(),
          celta_tesol_document_url: celtaDocUrl.trim(),
        });
        setVideoFile(null);
        syncFromApp(res.application);
        setSuccessMsg(res.message);
      } catch (err) {
        setError(extractErrorMessage(err, "خطا در ارسال ویدیوی انگلیسی مرحله اول."));
      }
    });
  };

  const handleStage2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    startTransition(async () => {
      try {
        const res = await submitTeacherVerificationStage2({
          national_id_number: nationalId.trim(),
          idCardFile,
          id_document_url: idDocUrl.trim(),
        });
        setIdCardFile(null);
        syncFromApp(res.application);
        setSuccessMsg(res.message);
      } catch (err) {
        setError(extractErrorMessage(err, "خطا در ثبت اطلاعات کارت ملی مرحله دوم."));
      }
    });
  };

  const handleStage3SlotsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const cleaned = slotInputs.map((s) => s.trim()).filter(Boolean);
    if (cleaned.length === 0) {
      setError("حداقل یک زمان پیشنهادی برای مصاحبه آنلاین وارد کنید.");
      return;
    }
    startTransition(async () => {
      try {
        const res = await submitTeacherVerificationStage3Slots(cleaned);
        syncFromApp(res.application);
        setSuccessMsg(res.message);
      } catch (err) {
        setError(extractErrorMessage(err, "خطا در ثبت زمان‌های پیشنهادی مصاحبه آنلاین."));
      }
    });
  };

  const handleUpgradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    startTransition(async () => {
      try {
        const res = await submitTeacherScopeUpgradeRequest({
          requested_levels: upgradeLevels,
          requested_age_groups: upgradeAges,
          reason: upgradeReason.trim(),
        });
        syncFromApp(res.application);
        setShowUpgradeForm(false);
        setUpgradeLevels([]);
        setUpgradeAges([]);
        setUpgradeReason("");
        setSuccessMsg(res.message);
      } catch (err) {
        setError(extractErrorMessage(err, "خطا در ثبت درخواست ارتقای مجوز."));
      }
    });
  };

  const toggleUpgradeLevel = (lvl: CefrLevelCode) => {
    setUpgradeLevels((prev) =>
      prev.includes(lvl) ? prev.filter((item) => item !== lvl) : [...prev, lvl]
    );
  };

  const toggleUpgradeAge = (age: AgeGroupCode) => {
    setUpgradeAges((prev) =>
      prev.includes(age) ? prev.filter((item) => item !== age) : [...prev, age]
    );
  };

  const ageGroupLabel = (code: AgeGroupCode) =>
    ALL_AGE_GROUPS.find((item) => item.code === code)?.label || code;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerTop}>
          <h1 className={styles.title}>فرآیند تأیید ۳ مرحله‌ای اساتید Endoora</h1>
          {isFullyVerified ? (
            <span className={`${styles.statusBadge} ${styles.statusApproved}`}>
              ✓ تأیید شده ۳ مرحله‌ای
            </span>
          ) : app?.status === "suspended" ? (
            <span className={`${styles.statusBadge} ${styles.statusRejected}`}>
              ⛔ حساب تدریس تعلیق شده
            </span>
          ) : (
            <span className={`${styles.statusBadge} ${styles.statusPending}`}>
              مرحله {Math.min(3, app?.current_stage || 1)} از ۳
            </span>
          )}
        </div>
        <p className={styles.description}>
          برای اطمینان از کیفیت آموزش، هر معلم ۳ مرحله را پشت سر می‌گذارد: ۱) ارسال ویدیوی کوتاه انگلیسی،
          ۲) احراز هویت امن با کارت ملی، و ۳) مصاحبه آنلاین زنده برای تعیین سطوح (A1 تا C2) و رده‌های سنی مجاز.
          پس از تأیید ۳ مرحله‌ای، امکان ساخت کلاس و دسترسی کامل به بخش «یادگیری» برای شما باز می‌شود.
        </p>
      </div>

      {/* Global alerts */}
      {error && (
        <div className={`${styles.bannerCard} ${styles.bannerRejected}`} role="alert">
          <p className={styles.bannerText}>{error}</p>
        </div>
      )}
      {successMsg && (
        <div className={`${styles.bannerCard} ${styles.bannerApproved}`} role="status">
          <p className={styles.bannerText}>{successMsg}</p>
        </div>
      )}

      {/* Fully Verified Certificate Banner */}
      {isFullyVerified && app && (
        <div className={`${styles.bannerCard} ${styles.bannerApproved}`}>
          <h2 className={styles.bannerTitle}>🎉 گواهی تأیید ۳ مرحله‌ای Endoora فعال است</h2>
          <p className={styles.bannerText}>
            صلاحیت تدریس شما در هر ۳ مرحله تأیید شده است. اکنون می‌توانید در سطوح و رده‌های سنی مجاز زیر کلاس
            برگزار کنید و از بخش «یادگیری» زبان‌آموزان به‌صورت کامل استفاده نمایید.
          </p>

          <div>
            <strong className={styles.label}>سطوح مجاز تدریس (CEFR):</strong>
            <div className={styles.scopeChips} style={{ marginTop: "0.4rem" }}>
              {(app.approved_levels || []).map((lvl) => (
                <span key={lvl} className={styles.scopeChip}>
                  ✓ سطح {lvl}
                </span>
              ))}
            </div>
          </div>

          <div>
            <strong className={styles.label}>رده‌های سنی مجاز:</strong>
            <div className={styles.scopeChips} style={{ marginTop: "0.4rem" }}>
              {(app.approved_age_groups || []).map((age) => (
                <span key={age} className={styles.scopeChip}>
                  ✓ {ageGroupLabel(age)}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.ctaRow}>
            <Link href="/teacher/classes" className={styles.linkButtonPrimary}>
              + رفتن به مدیریت و ساخت کلاس
            </Link>
            <Link href="/learn" className={styles.linkButtonSecondary}>
              ورود به بخش یادگیری ←
            </Link>
            <Button
              type="button"
              onClick={() => setShowUpgradeForm((v) => !v)}
              disabled={isPending}
            >
              {showUpgradeForm ? "بستن فرم ارتقا" : "درخواست ارتقای سطح یا رده سنی"}
            </Button>
          </div>
        </div>
      )}

      {/* Scope Upgrade Form for Verified Teachers */}
      {isFullyVerified && showUpgradeForm && app && (
        <form className={styles.formCard} onSubmit={handleUpgradeSubmit}>
          <h2 className={styles.formSectionTitle}>درخواست ارتقای سطوح یا رده‌های سنی مجاز</h2>
          <p className={styles.description}>
            بدون نیاز به تکرار مراحل ۱ و ۲، سطوح یا رده‌های سنی جدیدی که قصد تدریس آن‌ها را دارید انتخاب کنید تا
            مدیر برای ارزیابی تکمیلی بررسی کند.
          </p>

          <div className={styles.inputGroup}>
            <span className={styles.label}>سطوح جدید درخواستی:</span>
            <div className={styles.scopeChips}>
              {ALL_CEFR_LEVELS.map((lvl) => {
                const alreadyApproved = (app.approved_levels || []).includes(lvl);
                const selected = upgradeLevels.includes(lvl);
                return (
                  <button
                    key={lvl}
                    type="button"
                    disabled={alreadyApproved}
                    onClick={() => toggleUpgradeLevel(lvl)}
                    className={`${styles.toggleChip} ${selected ? styles.toggleChipSelected : ""}`}
                  >
                    {alreadyApproved ? `✓ ${lvl} (تأییدشده)` : selected ? `★ ${lvl}` : lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.inputGroup}>
            <span className={styles.label}>رده‌های سنی جدید درخواستی:</span>
            <div className={styles.scopeChips}>
              {ALL_AGE_GROUPS.map(({ code, label }) => {
                const alreadyApproved = (app.approved_age_groups || []).includes(code);
                const selected = upgradeAges.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    disabled={alreadyApproved}
                    onClick={() => toggleUpgradeAge(code)}
                    className={`${styles.toggleChip} ${selected ? styles.toggleChipSelected : ""}`}
                  >
                    {alreadyApproved ? `✓ ${label} (تأییدشده)` : selected ? `★ ${label}` : label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="upgrade-reason" className={styles.label}>
              توضیحات یا سوابق جدید (اختیاری):
            </label>
            <textarea
              id="upgrade-reason"
              className={styles.textarea}
              value={upgradeReason}
              onChange={(e) => setUpgradeReason(e.target.value)}
              placeholder="مثال: دریافت مدرک CELTA یا ۶ ماه تجربه تدریس سطوح B2..."
            />
          </div>

          <div className={styles.ctaRow}>
            <Button type="submit" disabled={isPending}>
              {isPending ? "در حال ثبت..." : "ثبت درخواست ارتقای مجوز"}
            </Button>
          </div>
        </form>
      )}

      {/* Existing Upgrade Requests */}
      {app?.upgrade_requests && app.upgrade_requests.length > 0 && (
        <div className={styles.formCard}>
          <h2 className={styles.formSectionTitle}>سوابق درخواست‌های ارتقای مجوز</h2>
          <ul className={styles.historyList}>
            {app.upgrade_requests.map((req) => (
              <li key={req.id} className={styles.historyItem}>
                <strong>
                  وضعیت: {req.status_display} | سطوح درخواستی:{" "}
                  {req.requested_levels.join("، ") || "—"} | رده سنی:{" "}
                  {req.requested_age_groups.map(ageGroupLabel).join("، ") || "—"}
                </strong>
                {req.interview_scheduled_at && (
                  <span>
                    زمان مصاحبه ارتقا: {formatDateTimeFa(req.interview_scheduled_at)}{" "}
                    {req.interview_meeting_url && (
                      <a href={req.interview_meeting_url} target="_blank" rel="noreferrer">
                        (ورود به جلسه)
                      </a>
                    )}
                  </span>
                )}
                {req.admin_notes && <span>توضیح مدیر: {req.admin_notes}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 3-Stage Stepper Overview */}
      <div className={styles.stepsGrid}>
        {/* Stage 1 Card */}
        <div
          className={`${styles.stepCard} ${activeStage === 1 ? styles.stepCardActive : ""} ${
            stage1Approved ? styles.stepCardApproved : ""
          }`}
        >
          <button type="button" className={styles.stepButton} onClick={() => setActiveStage(1)}>
            <div className={styles.stepHeaderRow}>
              <span className={styles.stepNumber}>۱</span>
              {stageStatusBadge(app?.stage_1_status || "not_started")}
            </div>
            <h3 className={styles.stepTitle}>مرحله ۱: ویدیوی کوتاه انگلیسی</h3>
            <p className={styles.stepDesc}>
              ارسال ویدیوی ۶۰ تا ۹۰ ثانیه‌ای به انگلیسی (معرفی + دمو کوتاه تدریس) جهت بررسی اولیه مهارت توسط مدیر.
            </p>
          </button>
        </div>

        {/* Stage 2 Card */}
        <div
          className={`${styles.stepCard} ${activeStage === 2 ? styles.stepCardActive : ""} ${
            stage2Approved ? styles.stepCardApproved : ""
          } ${!stage1Approved ? styles.stepCardLocked : ""}`}
        >
          <button
            type="button"
            className={styles.stepButton}
            onClick={() => setActiveStage(2)}
          >
            <div className={styles.stepHeaderRow}>
              <span className={styles.stepNumber}>۲</span>
              {stageStatusBadge(app?.stage_2_status || "locked")}
            </div>
            <h3 className={styles.stepTitle}>مرحله ۲: احراز هویت با کارت ملی</h3>
            <p className={styles.stepDesc}>
              پس از تأیید ویدیو، کد ملی و تصویر کارت ملی را در فضای کاملاً خصوصی بارگذاری می‌کنید.
            </p>
          </button>
        </div>

        {/* Stage 3 Card */}
        <div
          className={`${styles.stepCard} ${activeStage === 3 ? styles.stepCardActive : ""} ${
            isFullyVerified ? styles.stepCardApproved : ""
          } ${!stage2Approved ? styles.stepCardLocked : ""}`}
        >
          <button
            type="button"
            className={styles.stepButton}
            onClick={() => setActiveStage(3)}
          >
            <div className={styles.stepHeaderRow}>
              <span className={styles.stepNumber}>۳</span>
              {stageStatusBadge(app?.stage_3_status || "locked")}
            </div>
            <h3 className={styles.stepTitle}>مرحله ۳: مصاحبه آنلاین و سطح‌بندی</h3>
            <p className={styles.stepDesc}>
              مصاحبه آنلاین زنده با مدیر و تعیین سطوح مجاز (A1–C2) و رده‌های سنی (کودکان، نوجوانان، بزرگسالان).
            </p>
          </button>
        </div>
      </div>

      {/* Cooldown Notice */}
      {isInCooldown && app?.reapply_available_at && (
        <div className={`${styles.bannerCard} ${styles.bannerRevision}`}>
          <h2 className={styles.bannerTitle}>⏳ بازه انتظار برای ارسال مجدد</h2>
          <p className={styles.bannerText}>
            در این نوبت درخواست تأیید نشد؛ اما فرصت تلاش مجدد برای شما محفوظ است. از تاریخ{" "}
            <strong>{formatDateTimeFa(app.reapply_available_at)}</strong> می‌توانید مجدداً اقدام کنید.
          </p>
        </div>
      )}

      {/* STAGE 1 FORM */}
      {!loading && activeStage === 1 && (
        <form className={styles.formCard} onSubmit={handleStage1Submit}>
          <div className={styles.headerTop}>
            <h2 className={styles.formSectionTitle}>مرحله ۱: ارسال ویدیوی انگلیسی</h2>
            {stageStatusBadge(app?.stage_1_status || "not_started")}
          </div>

          {app?.stage_1_feedback && (
            <div
              className={`${styles.bannerCard} ${
                app.stage_1_status === "approved"
                  ? styles.bannerApproved
                  : app.stage_1_status === "rejected"
                    ? styles.bannerRejected
                    : styles.bannerRevision
              }`}
            >
              <p className={styles.bannerText}>
                <strong>بازخورد مدیر در مرحله ۱:</strong> {app.stage_1_feedback}
              </p>
            </div>
          )}

          <div className={styles.privacyNote}>
            <strong>راهنمای ویدیوی مرحله اول:</strong> یک ویدیوی کوتاه <strong>۶۰ تا ۹۰ ثانیه‌ای</strong> به زبان
            انگلیسی از خودتان ضبط کنید (۳۰ ثانیه معرفی و سوابق تدریس + ۶۰ ثانیه توضیح کوتاه یک نکته گرامری یا
            واژگانی). فرمت‌های مجاز: MP4، WebM، MOV (حداکثر ۵۰ مگابایت).
          </div>

          {app?.intro_video_media_url && (
            <div className={styles.inputGroup}>
              <span className={styles.label}>ویدیوی آپلودشده فعلی شما:</span>
              <video
                src={app.intro_video_media_url}
                controls
                className={styles.mediaPreview}
              />
            </div>
          )}

          {!stage1Approved ? (
            <>
              <div className={styles.fileDropzone}>
                <label htmlFor="stage1-video-file" className={styles.label}>
                  آپلود مستقیم فایل ویدیو (توصیه‌شده):
                </label>
                <input
                  id="stage1-video-file"
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
                  className={styles.fileInput}
                  disabled={isPending}
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                />
                {videoFile && (
                  <span className={styles.stepDesc}>
                    فایل انتخاب‌شده: {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)
                  </span>
                )}
              </div>

              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label htmlFor="stage1-video-url" className={styles.label}>
                    یا لینک ویدیوی انگلیسی (اختیاری):
                  </label>
                  <Input
                    id="stage1-video-url"
                    type="url"
                    placeholder="https://..."
                    value={sampleTeachingUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSampleTeachingUrl(e.target.value)}
                    className={styles.input}
                    disabled={isPending}
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="stage1-celta" className={styles.label}>
                    لینک مدرک TTC / CELTA / IELTS (اختیاری):
                  </label>
                  <Input
                    id="stage1-celta"
                    type="url"
                    placeholder="https://..."
                    value={celtaDocUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCeltaDocUrl(e.target.value)}
                    className={styles.input}
                    disabled={isPending}
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="stage1-degree" className={styles.label}>
                    لینک مدرک دانشگاهی (اختیاری):
                  </label>
                  <Input
                    id="stage1-degree"
                    type="url"
                    placeholder="https://..."
                    value={degreeDocUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDegreeDocUrl(e.target.value)}
                    className={styles.input}
                    disabled={isPending}
                  />
                </div>

                <div className={styles.inputGroupFull}>
                  <label htmlFor="stage1-notes" className={styles.label}>
                    توضیح کوتاه درباره تجربه تدریس و سطوح/سنین مورد علاقه شما:
                  </label>
                  <textarea
                    id="stage1-notes"
                    className={styles.textarea}
                    value={videoNotes}
                    onChange={(e) => setVideoNotes(e.target.value)}
                    placeholder="مثال: ۴ سال سابقه تدریس کودکان و نوجوانان، مسلط به کتاب‌های Family & Friends و American English File..."
                    disabled={isPending}
                  />
                </div>
              </div>

              <div className={styles.ctaRow}>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "در حال ارسال ویدیو..." : "ارسال مرحله اول برای بررسی مدیر"}
                </Button>
              </div>
            </>
          ) : (
            <div className={styles.ctaRow}>
              <Button type="button" onClick={() => setActiveStage(2)}>
                ادامه به مرحله ۲ (احراز هویت کارت ملی) ←
              </Button>
            </div>
          )}
        </form>
      )}

      {/* STAGE 2 FORM */}
      {!loading && activeStage === 2 && (
        <div className={styles.formCard}>
          <div className={styles.headerTop}>
            <h2 className={styles.formSectionTitle}>مرحله ۲: احراز هویت امن با کارت ملی</h2>
            {stageStatusBadge(app?.stage_2_status || "locked")}
          </div>

          {!stage1Approved ? (
            <div className={styles.lockedPanel}>
              <strong>🔒 مرحله دوم هنوز قفل است</strong>
              <p className={styles.stepDesc}>
                برای احترام به حریم خصوصی شما، ارسال کارت ملی فقط پس از تأیید ویدیوی انگلیسی مرحله اول فعال می‌شود.
              </p>
              <Button type="button" onClick={() => setActiveStage(1)}>
                بازگشت به مرحله ۱
              </Button>
            </div>
          ) : (
            <form onSubmit={handleStage2Submit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {app?.stage_2_feedback && (
                <div
                  className={`${styles.bannerCard} ${
                    app.stage_2_status === "approved"
                      ? styles.bannerApproved
                      : app.stage_2_status === "rejected"
                        ? styles.bannerRejected
                        : styles.bannerRevision
                  }`}
                >
                  <p className={styles.bannerText}>
                    <strong>بازخورد مدیر در مرحله ۲:</strong> {app.stage_2_feedback}
                  </p>
                </div>
              )}

              <div className={styles.privacyNote}>
                🔒 <strong>محرمانگی کامل:</strong> تصویر کارت ملی شما در فضای ذخیره‌سازی کاملاً خصوصی نگهداری می‌شود،
                هیچ لینک عمومی ندارد و فقط برای احراز هویت توسط مدیر سیستم قابل مشاهده است.
              </div>

              {app?.id_card_media_url && (
                <div className={styles.inputGroup}>
                  <span className={styles.label}>تصویر کارت ملی بارگذاری‌شده:</span>
                  <a
                    href={app.id_card_media_url}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.linkButtonSecondary}
                    style={{ alignSelf: "flex-start" }}
                  >
                    مشاهده تصویر ثبت‌شده کارت ملی
                  </a>
                </div>
              )}

              {!stage2Approved ? (
                <>
                  <div className={styles.formGrid}>
                    <div className={styles.inputGroup}>
                      <label htmlFor="stage2-national-id" className={styles.label}>
                        کد ملی (۱۰ رقم):
                      </label>
                      <Input
                        id="stage2-national-id"
                        type="text"
                        required
                        maxLength={10}
                        placeholder="مثال: 0012345678"
                        value={nationalId}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNationalId(e.target.value)}
                        className={styles.input}
                        disabled={isPending}
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label htmlFor="stage2-doc-url" className={styles.label}>
                        یا لینک امن تصویر کارت ملی (اختیاری):
                      </label>
                      <Input
                        id="stage2-doc-url"
                        type="url"
                        placeholder="https://..."
                        value={idDocUrl}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIdDocUrl(e.target.value)}
                        className={styles.input}
                        disabled={isPending}
                      />
                    </div>
                  </div>

                  <div className={styles.fileDropzone}>
                    <label htmlFor="stage2-id-file" className={styles.label}>
                      آپلود مستقیم تصویر واضح از روی کارت ملی (JPG، PNG، WebP یا PDF — حداکثر ۱۰ مگابایت):
                    </label>
                    <input
                      id="stage2-id-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
                      className={styles.fileInput}
                      disabled={isPending}
                      onChange={(e) => setIdCardFile(e.target.files?.[0] || null)}
                    />
                    {idCardFile && (
                      <span className={styles.stepDesc}>فایل انتخاب‌شده: {idCardFile.name}</span>
                    )}
                  </div>

                  <div className={styles.ctaRow}>
                    <Button type="submit" disabled={isPending}>
                      {isPending ? "در حال ثبت امن..." : "ارسال کارت ملی برای بررسی مدیر"}
                    </Button>
                  </div>
                </>
              ) : (
                <div className={styles.ctaRow}>
                  <Button type="button" onClick={() => setActiveStage(3)}>
                    ادامه به مرحله ۳ (مصاحبه آنلاین) ←
                  </Button>
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {/* STAGE 3 FORM / INTERVIEW CARD */}
      {!loading && activeStage === 3 && (
        <div className={styles.formCard}>
          <div className={styles.headerTop}>
            <h2 className={styles.formSectionTitle}>مرحله ۳: مصاحبه آنلاین زنده و تعیین سطح/رده سنی</h2>
            {stageStatusBadge(app?.stage_3_status || "locked")}
          </div>

          {!stage2Approved ? (
            <div className={styles.lockedPanel}>
              <strong>🔒 مرحله سوم هنوز قفل است</strong>
              <p className={styles.stepDesc}>
                پس از تأیید کارت ملی در مرحله دوم، امکان هماهنگی زمان مصاحبه آنلاین با مدیر فعال خواهد شد.
              </p>
              <Button type="button" onClick={() => setActiveStage(stage1Approved ? 2 : 1)}>
                رفتن به مرحله فعال
              </Button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {app?.stage_3_feedback && (
                <div
                  className={`${styles.bannerCard} ${
                    isFullyVerified
                      ? styles.bannerApproved
                      : app.stage_3_status === "rejected"
                        ? styles.bannerRejected
                        : styles.bannerRevision
                  }`}
                >
                  <p className={styles.bannerText}>
                    <strong>نتیجه و توضیح مدیر در مرحله ۳:</strong> {app.stage_3_feedback}
                  </p>
                </div>
              )}

              {app?.interview_scheduled_at && app?.interview_meeting_url && (
                <div className={styles.interviewCard}>
                  <h3 className={styles.bannerTitle}>🎥 جلسه مصاحبه آنلاین شما زمان‌بندی شد</h3>
                  <div className={styles.interviewMeta}>
                    <div>
                      <strong>زمان مصاحبه: </strong>
                      <span>{formatDateTimeFa(app.interview_scheduled_at)}</span>
                    </div>
                    <a
                      href={app.interview_meeting_url}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.linkButtonPrimary}
                    >
                      ورود به اتاق مصاحبه آنلاین ↗
                    </a>
                  </div>
                  <p className={styles.stepDesc}>
                    در این جلسه کوتاه آنلاین، مدیر تسلط تدریس شما را بررسی کرده و سطوح مجاز (A1 تا C2) و رده‌های سنی
                    مناسب (کودکان، نوجوانان یا بزرگسالان) را برای پروفایل شما فعال می‌کند.
                  </p>
                </div>
              )}

              {!isFullyVerified && (
                <form
                  onSubmit={handleStage3SlotsSubmit}
                  style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
                >
                  <span className={styles.label}>
                    بازه‌های زمانی پیشنهادی خود برای مصاحبه آنلاین ۱۵–۲۰ دقیقه‌ای را وارد کنید:
                  </span>
                  {slotInputs.map((slot, idx) => (
                    <div key={idx} className={styles.slotRow}>
                      <Input
                        type="text"
                        value={slot}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const next = [...slotInputs];
                          next[idx] = e.target.value;
                          setSlotInputs(next);
                        }}
                        placeholder="مثال: سه‌شنبه ۱۷:۰۰ تا ۱۹:۰۰"
                        className={styles.input}
                        style={{ flex: 1 }}
                        disabled={isPending}
                      />
                      {slotInputs.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => setSlotInputs(slotInputs.filter((_, i) => i !== idx))}
                          disabled={isPending}
                        >
                          حذف
                        </Button>
                      )}
                    </div>
                  ))}
                  <div className={styles.ctaRow}>
                    {slotInputs.length < 5 && (
                      <Button
                        type="button"
                        onClick={() => setSlotInputs([...slotInputs, ""])}
                        disabled={isPending}
                      >
                        + افزودن زمان پیشنهادی دیگر
                      </Button>
                    )}
                    <Button type="submit" disabled={isPending}>
                      {isPending ? "در حال ثبت..." : "ثبت زمان‌های پیشنهادی مصاحبه"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Review Timeline */}
      {app?.review_history && app.review_history.length > 0 && (
        <div className={styles.formCard}>
          <h2 className={styles.formSectionTitle}>تاریخچه مراحل پرونده</h2>
          <ul className={styles.historyList}>
            {app.review_history.slice(0, 8).map((item) => (
              <li key={item.id} className={styles.historyItem}>
                <strong>
                  مرحله {item.stage} · {item.actor} ({formatDateTimeFa(item.timestamp)})
                </strong>
                <span>{item.notes || item.action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
