"use client";

import React, { useState, useEffect } from "react";
import styles from "./JoinClassroomModal.module.css";
import {
  checkClassroomAccess,
  buildAdobeConnectLinks,
  type ClassScheduleInfo,
  type ScheduleAccessStatus,
} from "../../lib/classroom-schedule";
import {
  fetchBigBlueButtonRecordings,
  joinBigBlueButtonRoom,
  type BigBlueButtonRecordingItem,
  type ClassroomProviderType,
} from "../../lib/bbb-classroom";
import { EndooraApiError } from "../../lib/endoora-api";

export interface JoinClassroomModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  classTitle: string;
  teacherName?: string;
  scheduleDays?: string[];
  scheduleTimeStart?: string;
  scheduleTimeEnd?: string;
  classroomProvider?: ClassroomProviderType;
  bbbRecordEnabled?: boolean;
  meetingUrl?: string;
  adobeConnectUrl?: string;
  adobeConnectAppUrl?: string;
  locale?: "fa" | "en";
}

export function JoinClassroomModal(props: JoinClassroomModalProps) {
  return props.isOpen ? <OpenClassroom key={props.classId} {...props} /> : null;
}

function OpenClassroom({
  isOpen,
  onClose,
  classId,
  classTitle,
  teacherName,
  scheduleDays = ["شنبه", "دوشنبه"],
  scheduleTimeStart = "18:00",
  scheduleTimeEnd = "19:30",
  classroomProvider = "livekit",
  meetingUrl,
  adobeConnectUrl,
  adobeConnectAppUrl,
  locale = "fa",
}: JoinClassroomModalProps) {
  const isFa = locale === "fa";
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [promptNotice, setPromptNotice] = useState<string | null>(null);
  const [joiningBbb, setJoiningBbb] = useState(false);
  const [recordings, setRecordings] = useState<BigBlueButtonRecordingItem[]>([]);

  const scheduleInfo: ClassScheduleInfo = {
    scheduleDays,
    startTime: scheduleTimeStart,
    endTime: scheduleTimeEnd,
    meetingUrl,
    adobeConnectUrl: meetingUrl || adobeConnectUrl,
    adobeConnectAppUrl,
  };

  const [now, setNow] = useState(() => new Date());
  const accessStatus: ScheduleAccessStatus = checkClassroomAccess(scheduleInfo, now);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void fetchBigBlueButtonRecordings(classId)
      .then((res) => {
        if (active) setRecordings(res.recordings || []);
      })
      .catch(() => {
        if (active) setRecordings([]);
      });
    return () => {
      active = false;
    };
  }, [classId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const links = buildAdobeConnectLinks(classId, meetingUrl || adobeConnectUrl);
  const canLaunch = accessStatus.canEnter;
  const isBbbPrimary = classroomProvider === "bigbluebutton";

  const handleLaunchInternalStudio = () => {
    if (!canLaunch) return;
    setPromptNotice(null);
    const classroomUrl = `/classroom/${encodeURIComponent(classId)}?role=student`;
    window.open(classroomUrl, "_blank", "noopener,noreferrer");
  };

  const handleLaunchBigBlueButton = async () => {
    if (!canLaunch || joiningBbb) return;
    setPromptNotice(null);
    setJoiningBbb(true);
    try {
      const response = await joinBigBlueButtonRoom(classId);
      window.open(response.join_url, "_blank", "noopener,noreferrer");
    } catch (error) {
      if (error instanceof EndooraApiError && error.status === 503) {
        setPromptNotice(
          isFa
            ? "سرور BigBlueButton هنوز فعال نشده است. لطفاً از طریق استودیوی زنده داخلی اندورا وارد کلاس شوید."
            : "BigBlueButton server is not configured yet. Please join using Endoora LiveKit Studio."
        );
      } else if (error instanceof EndooraApiError && error.message) {
        setPromptNotice(error.message);
      } else {
        setPromptNotice(
          isFa
            ? "امکان اتصال به اتاق BigBlueButton برقرار نشد. لطفاً دوباره تلاش کنید یا وارد استودیوی داخلی شوید."
            : "Could not join BigBlueButton room. Please retry or use LiveKit Studio."
        );
      }
    } finally {
      setJoiningBbb(false);
    }
  };

  const handleLaunchExternalWeb = () => {
    if (!canLaunch || !links.isConfigured) return;
    window.open(links.webUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyMeetingUrl = async () => {
    try {
      await navigator.clipboard.writeText(links.webUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // fallback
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
      aria-labelledby="join-modal-title"
      dir={isFa ? "rtl" : "ltr"}
    >
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h2 id="join-modal-title" className={styles.headerTitle}>
              <span>🎥</span>
              <span>{isFa ? "ورود به کلاس آنلاین" : "Join Online Classroom"}</span>
            </h2>
            <p className={styles.headerSubtitle}>
              {classTitle} {teacherName ? `• ${isFa ? "مدرس:" : "Teacher:"} ${teacherName}` : ""}
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label={isFa ? "بستن" : "Close"}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Status & 15-Minute Gate Card */}
          <div className={`${styles.statusCard} ${canLaunch ? styles.statusActive : styles.statusLocked}`}>
            <div className={styles.statusHeader}>
              <span>{canLaunch ? "🟢" : "⏳"}</span>
              <span>
                {canLaunch
                  ? isFa
                    ? accessStatus.isInProgress
                      ? "جلسه هم‌اکنون در حال برگزاری است"
                      : "کلاس آماده ورود است (پنجره ۱۵ دقیقه قبل از کلاس)"
                    : "Classroom is live and ready for entry"
                  : isFa
                  ? "ورود به کلاس از ۱۵ دقیقه قبل از زمان جلسه فعال می‌شود"
                  : "Room unlocks 15 minutes prior to scheduled start"}
              </span>
            </div>
            <p className={styles.statusDesc}>
              {isFa
                ? `برنامه هفتگی: ${scheduleDays.join(" و ")} • ساعت: ${accessStatus.formattedTimeFa || `${scheduleTimeStart} الی ${scheduleTimeEnd}`}`
                : `Schedule: ${scheduleDays.join(", ")} at ${scheduleTimeStart} - ${scheduleTimeEnd}`}
            </p>
          </div>

          {/* Platform Selection Cards */}
          <div className={styles.platformGrid}>
            {/* Option 1: In-Site Internal LiveKit Classroom Studio */}
            <div className={`${styles.platformCard} ${!isBbbPrimary ? styles.platformCardFeatured : ""}`}>
              {!isBbbPrimary && (
                <span className={styles.platformBadge}>
                  {isFa ? "بستر اصلی این کلاس ✨" : "Primary for Class ✨"}
                </span>
              )}
              <div className={styles.platformHeader}>
                <span className={styles.platformIcon}>💻</span>
                <div>
                  <h3 className={styles.platformTitle}>
                    {isFa ? "استودیوی زنده داخلی (LiveKit)" : "In-Site LiveKit Studio"}
                  </h3>
                  <p className={styles.platformSubtitle}>
                    {isFa
                      ? "محیط اختصاصی کلاس آنلاین در مرورگر روی شبکه ملی بدون نیاز به نصب هیچ نرم‌افزاری"
                      : "Native web classroom with interactive studio, LiveKit video, and whiteboard"}
                  </p>
                </div>
              </div>

              <ul className={styles.platformFeatures}>
                <li>✓ {isFa ? "تخته وایت‌برد هوشمند تعاملی" : "Interactive Smart Whiteboard"}</li>
                <li>✓ {isFa ? "ارتباط صوتی و تصویری پرسرعت تحت وب" : "Low-Latency Web Video & Audio"}</li>
                <li>✓ {isFa ? "کوئیز کلاسی و چت زنده متنی" : "Live Quizzes & Real-time Chat"}</li>
                <li>✓ {isFa ? "ثبت حضور و غیاب و خلاصه جلسه" : "Automatic Attendance & Recap"}</li>
              </ul>

              <button
                type="button"
                className={!isBbbPrimary ? styles.primaryLaunchBtn : styles.adobeLaunchBtn}
                onClick={handleLaunchInternalStudio}
                disabled={!canLaunch}
              >
                <span>🌐</span>
                <span>
                  {isFa ? "ورود به استودیوی داخلی اندورا" : "Enter LiveKit Classroom"}
                </span>
              </button>
            </div>

            {/* Option 2: Dedicated Self-Hosted BigBlueButton */}
            <div className={`${styles.platformCard} ${isBbbPrimary ? styles.platformCardFeatured : ""}`}>
              {isBbbPrimary && (
                <span className={styles.platformBadge}>
                  {isFa ? "بستر اصلی این کلاس ✨" : "Primary for Class ✨"}
                </span>
              )}
              <div className={styles.platformHeader}>
                <span className={styles.platformIcon}>📘</span>
                <div>
                  <h3 className={styles.platformTitle}>
                    {isFa ? "کلاس BigBlueButton اختصاصی" : "Dedicated BigBlueButton"}
                  </h3>
                  <p className={styles.platformSubtitle}>
                    {isFa
                      ? "محیط آموزشی استاندارد تحت وب با اسلاید، گروه‌بندی و ضبط جلسه (باز شدن در تب جدید)"
                      : "Full-screen web classroom with slides, breakout rooms, and recordings (new tab)"}
                  </p>
                </div>
              </div>

              <ul className={styles.platformFeatures}>
                <li>✓ {isFa ? "نمایش اسلاید PDF و تخته چندنفره" : "PDF Slides & Multi-User Whiteboard"}</li>
                <li>✓ {isFa ? "اتاق‌های کار گروهی و نظرسنجی زنده" : "Breakout Rooms & Live Polls"}</li>
                <li>✓ {isFa ? "ثبت خودکار حضور و غیاب (۷۰٪)" : "Automatic 70% Attendance Sync"}</li>
                <li>✓ {isFa ? "دسترسی به ضبط جلسات در پنل" : "Access Session Recordings"}</li>
              </ul>

              <button
                type="button"
                className={isBbbPrimary ? styles.primaryLaunchBtn : styles.adobeLaunchBtn}
                onClick={() => void handleLaunchBigBlueButton()}
                disabled={!canLaunch || joiningBbb}
              >
                <span>📘</span>
                <span>
                  {joiningBbb
                    ? isFa
                      ? "در حال اتصال به BigBlueButton..."
                      : "Connecting to BigBlueButton..."
                    : isFa
                    ? "ورود به اتاق BigBlueButton"
                    : "Join BigBlueButton Room"}
                </span>
              </button>
            </div>
          </div>

          {/* Recorded Sessions */}
          {recordings.length > 0 && (
            <div className={styles.downloadsSection}>
              <div className={styles.downloadsTitle}>
                <span>🎬</span>
                <span>
                  {isFa
                    ? `جلسات ضبط‌شده قبلی (${recordings.length})`
                    : `Recorded Class Sessions (${recordings.length})`}
                </span>
              </div>
              <div className={styles.downloadsGrid}>
                {recordings.map((rec) =>
                  rec.primary_playback_url ? (
                    <a
                      key={rec.record_id}
                      href={rec.primary_playback_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.downloadLink}
                    >
                      ▶️ {rec.name || classTitle}
                      {rec.start_time
                        ? ` (${new Date(rec.start_time).toLocaleDateString(isFa ? "fa-IR" : "en-US")})`
                        : ""}
                    </a>
                  ) : null
                )}
              </div>
            </div>
          )}

          {/* Optional External Custom Link */}
          {links.isConfigured && links.webUrl ? (
            <div className={styles.copyRow}>
              <span>
                🔗 {isFa ? "لینک اتاق خارجی مدرس:" : "External Room URL:"}{" "}
                <bdi>{links.webUrl}</bdi>
              </span>
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className={styles.copySmallBtn}
                  onClick={handleLaunchExternalWeb}
                  disabled={!canLaunch}
                >
                  🌐 {isFa ? "باز کردن" : "Open"}
                </button>
                <button
                  type="button"
                  className={styles.copySmallBtn}
                  onClick={handleCopyMeetingUrl}
                >
                  {copiedUrl ? (isFa ? "✓ کپی شد" : "✓ Copied") : isFa ? "📋 کپی" : "📋 Copy"}
                </button>
              </div>
            </div>
          ) : null}

          {/* Notice */}
          {promptNotice && (
            <div className={styles.promptNotice} role="status">
              ℹ️ {promptNotice}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
