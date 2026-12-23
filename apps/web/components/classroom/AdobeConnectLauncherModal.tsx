"use client";

import React, { useState, useEffect } from "react";
import styles from "./AdobeConnectLauncherModal.module.css";
import {
  checkClassroomAccess,
  buildAdobeConnectLinks,
  normalizeDayName,
  getTodayPersianDay,
  type ClassScheduleInfo,
  type ScheduleAccessStatus,
  type DayOfWeek,
} from "../../lib/classroom-schedule";
import { updateTeacherClass } from "../../lib/teacher-classes";
import {
  endBigBlueButtonRoom,
  fetchBigBlueButtonRecordings,
  fetchClassroomProvidersStatus,
  joinBigBlueButtonRoom,
  type BigBlueButtonRecordingItem,
  type ClassroomProviderType,
} from "../../lib/bbb-classroom";
import { EndooraApiError } from "../../lib/endoora-api";

export interface AdobeConnectLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  classTitle: string;
  scheduleDays?: string[];
  scheduleTimeStart?: string;
  scheduleTimeEnd?: string;
  classroomProvider?: ClassroomProviderType;
  bbbRecordEnabled?: boolean;
  meetingUrl?: string;
  adobeConnectUrl?: string;
  adobeConnectAppUrl?: string;
  isTeacher?: boolean;
  locale?: "fa" | "en";
  onMeetingUrlUpdated?: (newUrl: string) => void;
  onProviderUpdated?: (provider: ClassroomProviderType, recordEnabled: boolean) => void;
}

export type ClassroomLauncherModalProps = AdobeConnectLauncherModalProps;

export function ClassroomLauncherModal(props: AdobeConnectLauncherModalProps) {
  return props.isOpen ? (
    <OpenLauncher
      key={JSON.stringify([
        props.classId,
        props.meetingUrl,
        props.classroomProvider ?? "livekit",
        props.bbbRecordEnabled ?? true,
      ])}
      {...props}
    />
  ) : null;
}

// Backward-compatible export name for existing imports across the app.
export const AdobeConnectLauncherModal = ClassroomLauncherModal;

function OpenLauncher({
  isOpen,
  onClose,
  classId,
  classTitle,
  scheduleDays = ["شنبه", "دوشنبه"],
  scheduleTimeStart = "18:00",
  scheduleTimeEnd = "19:30",
  classroomProvider = "livekit",
  bbbRecordEnabled = true,
  meetingUrl,
  adobeConnectUrl,
  adobeConnectAppUrl,
  isTeacher = false,
  locale = "fa",
  onMeetingUrlUpdated,
  onProviderUpdated,
}: AdobeConnectLauncherModalProps) {
  const isFa = locale === "fa";

  const [selectedProvider, setSelectedProvider] = useState<ClassroomProviderType>(classroomProvider);
  const [recordEnabled, setRecordEnabled] = useState<boolean>(bbbRecordEnabled);
  const [savingProvider, setSavingProvider] = useState(false);

  const [bbbConfigured, setBbbConfigured] = useState<boolean | null>(null);
  const [joiningBbb, setJoiningBbb] = useState(false);
  const [endingBbb, setEndingBbb] = useState(false);
  const [recordings, setRecordings] = useState<BigBlueButtonRecordingItem[]>([]);
  const [loadingRecordings, setLoadingRecordings] = useState(true);

  const [currentMeetingUrl, setCurrentMeetingUrl] = useState<string>(meetingUrl || "");
  const [urlInputValue, setUrlInputValue] = useState<string>(
    meetingUrl && !meetingUrl.includes("live.endoora.com") && !meetingUrl.startsWith("/classroom/")
      ? meetingUrl
      : ""
  );
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copiedManual, setCopiedManual] = useState(false);

  const scheduleInfo: ClassScheduleInfo = {
    scheduleDays,
    startTime: scheduleTimeStart,
    endTime: scheduleTimeEnd,
    meetingUrl: currentMeetingUrl || meetingUrl,
    adobeConnectUrl: currentMeetingUrl || adobeConnectUrl,
    adobeConnectAppUrl,
  };

  const [now, setNow] = useState(() => new Date());
  const accessStatus: ScheduleAccessStatus = checkClassroomAccess(scheduleInfo, now);

  const [promptNotice, setPromptNotice] = useState<string | null>(null);
  const [teacherPreviewActive, setTeacherPreviewActive] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void fetchClassroomProvidersStatus()
      .then((res) => {
        if (active) setBbbConfigured(res.bbb_configured);
      })
      .catch(() => {
        if (active) setBbbConfigured(null);
      });

    void fetchBigBlueButtonRecordings(classId)
      .then((res) => {
        if (active) {
          setRecordings(res.recordings || []);
          if (typeof res.configured === "boolean") setBbbConfigured(res.configured);
        }
      })
      .catch(() => {
        if (active) setRecordings([]);
      })
      .finally(() => {
        if (active) setLoadingRecordings(false);
      });

    return () => {
      active = false;
    };
  }, [classId, isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const links = buildAdobeConnectLinks(classId, currentMeetingUrl || meetingUrl || adobeConnectUrl);
  const effectiveWebUrl = links.webUrl;

  const todayFa = getTodayPersianDay();
  const normalizedClassDays = scheduleDays
    .map(normalizeDayName)
    .filter((d): d is DayOfWeek => d !== null);

  const canLaunch = accessStatus.canEnter || teacherPreviewActive;

  const handleSaveProvider = async (nextProvider: ClassroomProviderType, nextRecord: boolean) => {
    setSelectedProvider(nextProvider);
    setRecordEnabled(nextRecord);
    if (!isTeacher) return;
    try {
      setSavingProvider(true);
      await updateTeacherClass(classId, {
        classroom_provider: nextProvider,
        bbb_record_enabled: nextRecord,
      });
      onProviderUpdated?.(nextProvider, nextRecord);
      setSaveFeedback({
        type: "success",
        message: isFa
          ? `بستر پیش‌فرض کلاس روی ${nextProvider === "bigbluebutton" ? "BigBlueButton اختصاصی" : "استودیوی داخلی LiveKit"} ذخیره شد.`
          : `Default classroom provider updated to ${nextProvider === "bigbluebutton" ? "BigBlueButton" : "LiveKit Studio"}.`,
      });
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch {
      setSaveFeedback({
        type: "error",
        message: isFa ? "ذخیره تنظیم بستر کلاس انجام نشد." : "Failed to save classroom provider setting.",
      });
    } finally {
      setSavingProvider(false);
    }
  };

  const handleSaveMeetingUrl = async () => {
    let clean = urlInputValue.trim();
    if (!clean) return;
    if (!clean.startsWith("http://") && !clean.startsWith("https://")) {
      clean = `https://${clean}`;
    }

    try {
      setSavingUrl(true);
      setSaveFeedback(null);
      await updateTeacherClass(classId, { meeting_url: clean });
      setCurrentMeetingUrl(clean);
      setUrlInputValue(clean);
      setIsEditingUrl(false);
      onMeetingUrlUpdated?.(clean);
      setSaveFeedback({
        type: "success",
        message: isFa ? "لینک اتاق خارجی با موفقیت ذخیره شد." : "External room URL successfully saved.",
      });
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch {
      setSaveFeedback({
        type: "error",
        message: isFa ? "خطا در ذخیره لینک اتاق خارجی." : "Failed to save external room URL.",
      });
    } finally {
      setSavingUrl(false);
    }
  };

  const handleCopyManualUrl = async () => {
    try {
      await navigator.clipboard.writeText(links.webUrl);
      setCopiedManual(true);
      setTimeout(() => setCopiedManual(false), 2500);
    } catch {
      // fallback
    }
  };

  const handleLaunchLiveKit = () => {
    setPromptNotice(null);
    const nativeRoute = `/classroom/${encodeURIComponent(classId)}?role=${isTeacher ? "teacher" : "student"}`;
    window.open(nativeRoute, "_blank", "noopener,noreferrer");
  };

  const handleLaunchBigBlueButton = async () => {
    if (!canLaunch || joiningBbb) return;
    setPromptNotice(null);
    setJoiningBbb(true);
    try {
      const response = await joinBigBlueButtonRoom(classId, isTeacher ? { record: recordEnabled } : undefined);
      window.open(response.join_url, "_blank", "noopener,noreferrer");
    } catch (error) {
      if (error instanceof EndooraApiError && error.status === 503) {
        setPromptNotice(
          isFa
            ? "سرور BigBlueButton اختصاصی هنوز در تنظیمات سرور (BBB_SERVER_URL و BBB_SHARED_SECRET) پیکربندی نشده است. فعلاً می‌توانید از استودیوی داخلی LiveKit استفاده کنید."
            : "Dedicated BigBlueButton server is not configured yet (BBB_SERVER_URL / BBB_SHARED_SECRET). You can use LiveKit Studio in the meantime."
        );
      } else if (error instanceof EndooraApiError && error.message) {
        setPromptNotice(error.message);
      } else {
        setPromptNotice(
          isFa
            ? "اتصال به سرور BigBlueButton انجام نشد. لطفاً وضعیت سرور BBB را بررسی کنید یا با استودیوی داخلی وارد شوید."
            : "Failed to connect to BigBlueButton server. Please retry or use LiveKit Studio."
        );
      }
    } finally {
      setJoiningBbb(false);
    }
  };

  const handleEndBigBlueButton = async () => {
    if (!isTeacher || endingBbb) return;
    setEndingBbb(true);
    setPromptNotice(null);
    try {
      await endBigBlueButtonRoom(classId);
      setPromptNotice(
        isFa
          ? "جلسه BigBlueButton بسته شد و حضور و غیاب زبان‌آموزان نهایی گردید."
          : "BigBlueButton session ended and learner attendance finalized."
      );
    } catch {
      setPromptNotice(
        isFa
          ? "بستن جلسه در سرور BigBlueButton انجام نشد."
          : "Could not end BigBlueButton session."
      );
    } finally {
      setEndingBbb(false);
    }
  };

  const handleLaunchCustomExternal = () => {
    setPromptNotice(null);
    if (links.isConfigured) {
      window.open(effectiveWebUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="classroom-launcher-title"
      dir={isFa ? "rtl" : "ltr"}
    >
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h2 id="classroom-launcher-title" className={styles.headerTitle}>
              <span>🎓</span>
              <span>{isFa ? "مدیریت و ورود به اتاق کلاس آنلاین" : "Online Classroom Launcher"}</span>
            </h2>
            <p style={{ margin: "var(--space-1) 0 0 0", color: "var(--color-muted)", fontSize: "0.875rem" }}>
              {classTitle}
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label={isFa ? "بستن پنجره" : "Close"}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Schedule Banner */}
          <div className={styles.scheduleBanner}>
            <div className={styles.scheduleRow}>
              <span className={styles.scheduleLabel}>
                {isFa ? "روزهای برگزاری کلاس:" : "Scheduled Days:"}
              </span>
              <div className={styles.dayBadges}>
                {normalizedClassDays.map((day) => {
                  const isToday = day === todayFa;
                  return (
                    <span
                      key={day}
                      className={`${styles.dayBadge} ${isToday ? styles.dayBadgeActiveToday : ""}`}
                    >
                      {day} {isToday ? (isFa ? "(امروز)" : "(Today)") : ""}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className={styles.scheduleRow}>
              <span className={styles.scheduleLabel}>
                {isFa ? "ساعت برگزاری:" : "Class Time:"}
              </span>
              <span className={styles.scheduleValue}>{accessStatus.formattedTimeFa}</span>
            </div>
          </div>

          {/* Access Status Card (15-min Gate) */}
          <div
            className={`${styles.statusCard} ${
              canLaunch
                ? styles.statusCardActive
                : accessStatus.statusKey === "today_later"
                ? styles.statusCardWarning
                : styles.statusCardMuted
            }`}
          >
            <div className={styles.statusHeader}>
              {canLaunch ? (
                <>
                  <span className={styles.statusPulse} />
                  <span>
                    {isFa
                      ? accessStatus.isInProgress
                        ? "کلاس هم‌اکنون در حال برگزاری است"
                        : "کلاس آماده ورود است (پنجره ۱۵ دقیقه قبل از کلاس)"
                      : accessStatus.isInProgress
                      ? "Class is live in session"
                      : "Classroom is ready for entry"}
                  </span>
                </>
              ) : (
                <>
                  <span>⏳</span>
                  <span>
                    {isFa
                      ? accessStatus.statusKey === "today_later"
                        ? "ورود از ۱۵ دقیقه قبل از شروع کلاس فعال می‌شود"
                        : "کلاس در این زمان فعال نیست"
                      : "Classroom is currently locked"}
                  </span>
                </>
              )}
            </div>
            <p className={styles.statusDesc}>
              {teacherPreviewActive
                ? isFa
                  ? "حالت پیش‌نمایش و آزمایش مدرس فعال است. می‌توانید محیط کلاس را بررسی کنید."
                  : "Teacher preview mode active. You can enter and inspect the room."
                : isFa
                ? accessStatus.messageFa
                : accessStatus.messageEn}
            </p>
          </div>

          {/* Teacher Preview Override */}
          {isTeacher && !accessStatus.canEnter && (
            <div className={styles.teacherOverrideRow}>
              <span>
                {isFa
                  ? "👩‍🏫 دسترسی تست مدرس: برای آماده‌سازی اسلایدها و تست صدا می‌توانید از قبل وارد شوید."
                  : "Teacher Prep Mode: Enter early to upload materials and check microphone."}
              </span>
              <button
                type="button"
                className={styles.teacherOverrideButton}
                onClick={() => setTeacherPreviewActive(!teacherPreviewActive)}
              >
                {teacherPreviewActive
                  ? isFa
                    ? "غیرفعال‌سازی تست"
                    : "Disable Preview"
                  : isFa
                  ? "ورود آزمایشی مدرس"
                  : "Test Room as Teacher"}
              </button>
            </div>
          )}

          {/* Teacher Provider Selector (LiveKit vs BigBlueButton) */}
          {isTeacher && (
            <div className={styles.configuredUrlBox}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                <strong style={{ fontSize: "0.875rem", color: "#0f172a" }}>
                  ⚙️ {isFa ? "بستر پیش‌فرض برگزاری این کلاس:" : "Default Classroom Platform:"}
                </strong>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    disabled={savingProvider}
                    onClick={() => void handleSaveProvider("livekit", recordEnabled)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: selectedProvider === "livekit" ? "2px solid #4f46e5" : "1px solid #cbd5e1",
                      background: selectedProvider === "livekit" ? "#eef2ff" : "#ffffff",
                      color: selectedProvider === "livekit" ? "#3730a3" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.8125rem",
                      cursor: "pointer",
                    }}
                  >
                    🎥 {isFa ? "استودیوی داخلی (LiveKit)" : "LiveKit Studio"}
                  </button>
                  <button
                    type="button"
                    disabled={savingProvider}
                    onClick={() => void handleSaveProvider("bigbluebutton", recordEnabled)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: selectedProvider === "bigbluebutton" ? "2px solid #0284c7" : "1px solid #cbd5e1",
                      background: selectedProvider === "bigbluebutton" ? "#e0f2fe" : "#ffffff",
                      color: selectedProvider === "bigbluebutton" ? "#0369a1" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.8125rem",
                      cursor: "pointer",
                    }}
                  >
                    📘 {isFa ? "BigBlueButton اختصاصی" : "Dedicated BigBlueButton"}
                  </button>
                </div>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "0.8125rem",
                  color: "#334155",
                  cursor: "pointer",
                  marginTop: "4px",
                }}
              >
                <input
                  type="checkbox"
                  checked={recordEnabled}
                  disabled={savingProvider}
                  onChange={(e) => void handleSaveProvider(selectedProvider, e.target.checked)}
                />
                <span>
                  {isFa
                    ? "فعال بودن قابلیت ضبط جلسات در BigBlueButton (نمایش در پنل کلاس پس از پایان جلسه)"
                    : "Allow session recording in BigBlueButton (published inside Endoora)"}
                </span>
              </label>

              {bbbConfigured === false && (
                <span style={{ fontSize: "0.75rem", color: "#b45309" }}>
                  ℹ️ {isFa
                    ? "سرور BBB هنوز در متغیرهای محیطی سرور ست نشده است؛ پس از تنظیم BBB_SERVER_URL و BBB_SHARED_SECRET خودکار فعال می‌شود."
                    : "BBB server credentials are not configured yet; set BBB_SERVER_URL and BBB_SHARED_SECRET to activate."}
                </span>
              )}
            </div>
          )}

          {/* Action Launchers */}
          <div className={styles.actionSection}>
            {selectedProvider === "bigbluebutton" ? (
              <>
                <button
                  type="button"
                  className={styles.primaryLaunchButton}
                  onClick={() => void handleLaunchBigBlueButton()}
                  disabled={!canLaunch || joiningBbb}
                >
                  <span>📘</span>
                  <span>
                    {joiningBbb
                      ? isFa
                        ? "در حال اتصال امن به BigBlueButton..."
                        : "Connecting to BigBlueButton..."
                      : isFa
                      ? "ورود به کلاس BigBlueButton اختصاصی (تب جدید)"
                      : "Enter BigBlueButton Classroom (New Tab)"}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.appLaunchButton}
                  onClick={handleLaunchLiveKit}
                  disabled={!canLaunch}
                >
                  <span>🎓</span>
                  <span>
                    {isFa
                      ? "ورود جایگزین به استودیوی داخلی اندورا (LiveKit)"
                      : "Fallback: Enter Endoora LiveKit Studio"}
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={styles.primaryLaunchButton}
                  onClick={handleLaunchLiveKit}
                  disabled={!canLaunch}
                >
                  <span>🎓</span>
                  <span>
                    {isFa
                      ? "ورود به استودیوی زنده داخلی اندورا (LiveKit)"
                      : "Enter Endoora LiveKit Studio"}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.appLaunchButton}
                  onClick={() => void handleLaunchBigBlueButton()}
                  disabled={!canLaunch || joiningBbb}
                >
                  <span>📘</span>
                  <span>
                    {joiningBbb
                      ? isFa
                        ? "در حال اتصال امن به BigBlueButton..."
                        : "Connecting to BigBlueButton..."
                      : isFa
                      ? "ورود با BigBlueButton اختصاصی (پشتیبان / اسلاید)"
                      : "Enter Dedicated BigBlueButton (New Tab)"}
                  </span>
                </button>
              </>
            )}

            {isTeacher && bbbConfigured !== false && (
              <button
                type="button"
                className={styles.appLaunchButton}
                onClick={() => void handleEndBigBlueButton()}
                disabled={endingBbb}
                style={{ borderColor: "#fecaca", color: "#b91c1c", background: "#fef2f2" }}
              >
                <span>🏁</span>
                <span>
                  {endingBbb
                    ? isFa
                      ? "در حال پایان جلسه BBB..."
                      : "Ending BBB session..."
                    : isFa
                    ? "پایان دستی جلسه BigBlueButton و نهایی‌سازی حضورغیاب"
                    : "End BigBlueButton Room & Finalize Attendance"}
                </span>
              </button>
            )}

            {links.isConfigured && (
              <button
                type="button"
                className={styles.appLaunchButton}
                onClick={handleLaunchCustomExternal}
                disabled={!canLaunch}
              >
                <span>🌐</span>
                <span>
                  {isFa ? "ورود به لینک اتاق خارجی ثبت‌شده" : "Open External Room URL"}
                </span>
              </button>
            )}

            {promptNotice && (
              <div className={styles.appPromptNotice} role="status">
                ℹ️ {promptNotice}
              </div>
            )}
          </div>

          {/* Recorded BBB Sessions List */}
          {(loadingRecordings || recordings.length > 0) && (
            <div className={styles.downloadsSection}>
              <div className={styles.downloadsTitle}>
                <span>🎬</span>
                <span>
                  {isFa
                    ? `جلسات ضبط‌شده BigBlueButton (${recordings.length})`
                    : `BigBlueButton Recordings (${recordings.length})`}
                </span>
              </div>
              {loadingRecordings ? (
                <span style={{ fontSize: "0.8125rem", color: "#64748b" }}>
                  {isFa ? "در حال بررسی ضبط‌های کلاس..." : "Loading class recordings..."}
                </span>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {recordings.map((rec) => (
                    <div
                      key={rec.record_id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        fontSize: "0.8125rem",
                      }}
                    >
                      <div>
                        <strong style={{ color: "#0f172a" }}>{rec.name || classTitle}</strong>
                        <div style={{ color: "#64748b", fontSize: "0.75rem" }}>
                          {rec.start_time
                            ? new Date(rec.start_time).toLocaleString(isFa ? "fa-IR" : "en-US")
                            : ""}{" "}
                          {rec.duration_seconds > 0
                            ? `• ${Math.max(1, Math.round(rec.duration_seconds / 60))} ${isFa ? "دقیقه" : "min"}`
                            : ""}
                        </div>
                      </div>
                      {rec.primary_playback_url && (
                        <a
                          href={rec.primary_playback_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.downloadLink}
                        >
                          ▶️ {isFa ? "مشاهده ضبط جلسه" : "Watch Recording"}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Optional Custom External Room URL Configuration */}
          {!links.isConfigured ? (
            isTeacher ? (
              <div className={styles.unconfiguredBox}>
                <div className={styles.unconfiguredHeader}>
                  <span>🔗</span>
                  <strong>
                    {isFa
                      ? "لینک اتاق خارجی دلخواه (اختیاری)"
                      : "Optional External Room URL"}
                  </strong>
                </div>
                <p className={styles.unconfiguredText}>
                  {isFa
                    ? "این کلاس روی استودیوی داخلی اندورا (LiveKit) و BigBlueButton اختصاصی آماده است. در صورت نیاز می‌توانید یک لینک اتاق خارجی دلخواه هم اضافه کنید:"
                    : "This class runs on Endoora LiveKit Studio and dedicated BigBlueButton. Optionally save a custom external meeting link:"}
                </p>
                <div className={styles.urlInputRow}>
                  <input
                    type="url"
                    className={styles.urlInput}
                    placeholder={
                      isFa
                        ? "اختیاری: https://..."
                        : "Optional: https://..."
                    }
                    value={urlInputValue}
                    onChange={(e) => setUrlInputValue(e.target.value)}
                  />
                  <button
                    type="button"
                    className={styles.saveUrlButton}
                    onClick={handleSaveMeetingUrl}
                    disabled={savingUrl || !urlInputValue.trim()}
                  >
                    {savingUrl
                      ? isFa
                        ? "در حال ذخیره..."
                        : "Saving..."
                      : isFa
                      ? "💾 ذخیره لینک"
                      : "Save URL"}
                  </button>
                </div>
                {saveFeedback && (
                  <span
                    className={
                      saveFeedback.type === "success" ? styles.successMsg : styles.errorMsg
                    }
                  >
                    {saveFeedback.message}
                  </span>
                )}
              </div>
            ) : saveFeedback ? (
              <span
                className={
                  saveFeedback.type === "success" ? styles.successMsg : styles.errorMsg
                }
              >
                {saveFeedback.message}
              </span>
            ) : null
          ) : (
            <div className={styles.configuredUrlBox}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "6px",
                }}
              >
                <span style={{ fontSize: "0.8125rem", color: "#0369a1" }}>
                  🔗 {isFa ? "لینک اتاق خارجی:" : "External Room URL:"}{" "}
                  <strong style={{ direction: "ltr", display: "inline-block" }}>
                    {links.webUrl}
                  </strong>
                </span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    className={styles.copySmallBtn}
                    onClick={handleCopyManualUrl}
                    title={isFa ? "کپی آدرس لینک اتاق" : "Copy URL"}
                  >
                    {copiedManual ? (isFa ? "✓ کپی شد" : "✓ Copied") : isFa ? "📋 کپی آدرس" : "📋 Copy"}
                  </button>
                  {isTeacher && (
                    <button
                      type="button"
                      className={styles.editSmallBtn}
                      onClick={() => setIsEditingUrl(!isEditingUrl)}
                    >
                      ✏️ {isEditingUrl ? (isFa ? "انصراف" : "Cancel") : isFa ? "ویرایش لینک" : "Edit"}
                    </button>
                  )}
                </div>
              </div>

              {isEditingUrl && (
                <div className={styles.urlInputRow}>
                  <input
                    type="url"
                    className={styles.urlInput}
                    placeholder="https://..."
                    value={urlInputValue}
                    onChange={(e) => setUrlInputValue(e.target.value)}
                  />
                  <button
                    type="button"
                    className={styles.saveUrlButton}
                    onClick={handleSaveMeetingUrl}
                    disabled={savingUrl || !urlInputValue.trim()}
                  >
                    {savingUrl
                      ? isFa
                        ? "در حال ذخیره..."
                        : "Saving..."
                      : isFa
                      ? "💾 ذخیره تغییرات"
                      : "Save"}
                  </button>
                </div>
              )}
              {saveFeedback && (
                <span
                  className={
                    saveFeedback.type === "success" ? styles.successMsg : styles.errorMsg
                  }
                >
                  {saveFeedback.message}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
