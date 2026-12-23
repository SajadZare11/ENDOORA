"use client";

import React, { useCallback, useEffect, useState } from "react";
import { endooraApi } from "@/lib/endoora-api";
import { AdminPinModal } from "./AdminPinModal";
import { AdminDangerConfirmModal } from "./AdminDangerConfirmModal";
import styles from "./live-classroom-dispatcher.module.css";

interface LiveParticipant {
  identity: string;
  name: string;
  role: string;
  hidden: boolean;
  audio_track_sid?: string | null;
  audio_muted: boolean;
  video_muted: boolean;
}

interface LiveRoomItem {
  room_name: string;
  session_id: string;
  title: string;
  teacher_name: string;
  source: string;
  is_live: boolean;
  status: string;
  num_participants: number;
  participants: LiveParticipant[];
  active_recording: boolean;
  latest_recording_id: string | null;
  latest_recording_status: string;
  open_disputes_count: number;
  scheduled_start: string | null;
  duration_minutes: number;
}

interface RecordingItem {
  id: string;
  session_id: string;
  room_name: string;
  egress_id: string;
  status: string;
  status_display: string;
  storage_path: string;
  duration_seconds: number;
  file_size_bytes: number;
  consent_verified: boolean;
  retention_until: string | null;
  started_by: string | null;
  stopped_by: string | null;
  error_message: string;
  started_at: string;
  ended_at: string | null;
}

interface AttendanceItem {
  id: string;
  session_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  total_connected_minutes: number;
  attendance_percentage: number;
  status: string;
  status_display: string;
  is_auto_verified: boolean;
  teacher_override: boolean;
  teacher_override_reason: string;
}

interface DisputeItem {
  id: string;
  session_id: string;
  dispute_type: string;
  dispute_type_display: string;
  status: string;
  status_display: string;
  summary: string;
  resolution_notes: string;
  ledger_adjustment_minutes: number;
  makeup_credit_granted: boolean;
  reported_by: string | null;
  resolved_by: string | null;
  created_at: string;
  resolved_at: string | null;
}

interface DispatcherOverview {
  livekit: {
    connected: boolean;
    ws_url: string;
    http_url: string;
    error: string;
  };
  kpis: {
    livekit_connected: boolean;
    live_rooms_count: number;
    total_tracked_rooms: number;
    active_recordings_count: number;
    open_disputes_count: number;
    attendance_overrides_count: number;
  };
  rooms: LiveRoomItem[];
  recordings: RecordingItem[];
  attendance_records: AttendanceItem[];
  disputes: DisputeItem[];
}

const EMPTY_OVERVIEW: DispatcherOverview = {
  livekit: { connected: false, ws_url: "not_configured", http_url: "not_configured", error: "" },
  kpis: {
    livekit_connected: false,
    live_rooms_count: 0,
    total_tracked_rooms: 0,
    active_recordings_count: 0,
    open_disputes_count: 0,
    attendance_overrides_count: 0,
  },
  rooms: [],
  recordings: [],
  attendance_records: [],
  disputes: [],
};

export function LiveClassroomDispatcherConsole() {
  const [activeTab, setActiveTab] = useState<"rooms" | "recordings" | "attendance" | "disputes">("rooms");
  const [overview, setOverview] = useState<DispatcherOverview>(EMPTY_OVERVIEW);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  // Modals
  const [overrideTarget, setOverrideTarget] = useState<AttendanceItem | null>(null);
  const [overrideStatus, setOverrideStatus] = useState("present");
  const [overridePct, setOverridePct] = useState("100");
  const [overrideReason, setOverrideReason] = useState("");

  const [newDisputeOpen, setNewDisputeOpen] = useState(false);
  const [newDisputeSessionId, setNewDisputeSessionId] = useState("");
  const [newDisputeType, setNewDisputeType] = useState("tech_outage");
  const [newDisputeSummary, setNewDisputeSummary] = useState("");

  const [resolveTarget, setResolveTarget] = useState<DisputeItem | null>(null);
  const [resolveStatus, setResolveStatus] = useState("resolved_makeup_credit");
  const [resolveNotes, setResolveNotes] = useState("");
  const [resolveLedgerMins, setResolveLedgerMins] = useState("0");
  const [resolveMakeupCredit, setResolveMakeupCredit] = useState(true);

  // Danger + PIN flow
  const [dangerConfig, setDangerConfig] = useState<{
    title: string;
    actionName: string;
    consequences: string[];
    requireTypingConfirm?: boolean;
    onConfirmed: () => void;
  } | null>(null);
  const [pinConfig, setPinConfig] = useState<{
    title: string;
    description: string;
    onVerified: (pin: string) => void;
  } | null>(null);

  const showToast = (msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const res = await endooraApi<{ success: boolean; data: DispatcherOverview }>(
        "/admin/live-dispatcher/overview/"
      );
      if (res?.success && res.data) {
        setOverview(res.data);
      }
    } catch (err) {
      console.warn("LiveKit Dispatcher overview error:", err);
      showToast("خطا در اتصال به سرویس دیسپچر کلاس‌های زنده.", true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    endooraApi<{ success: boolean; data: DispatcherOverview }>("/admin/live-dispatcher/overview/")
      .then((res) => {
        if (!cancelled && res?.success && res.data) {
          setOverview(res.data);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn("LiveKit Dispatcher overview error:", err);
        showToast("خطا در اتصال به سرویس دیسپچر کلاس‌های زنده.", true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSilentJoin = async (room: LiveRoomItem) => {
    try {
      const res = await endooraApi<{ success: boolean; data: { classroom_url: string } }>(
        `/admin/live-dispatcher/rooms/${encodeURIComponent(room.room_name)}/supervisor-token/`,
        {
          method: "POST",
          json: { mode: "silent", reason: `Silent quality observation on ${room.title}` },
        }
      );
      if (res.success && res.data?.classroom_url) {
        window.open(res.data.classroom_url, "_blank", "noopener,noreferrer");
        showToast(`توکن ناظر نامرئی صادر شد؛ اتاق ${room.title} در تب جدید باز شد.`);
      }
    } catch {
      showToast("صدور توکن ناظر نامرئی با خطا مواجه شد.", true);
    }
  };

  const requestTakeoverJoin = (room: LiveRoomItem) => {
    setDangerConfig({
      title: "ورود مستقیم و مداخله ناظر (Active Takeover)",
      actionName: `مداخله زنده در اتاق ${room.title}`,
      consequences: [
        "شما با نام و نقش «ناظر ارشد» در لیست شرکت‌کنندگان کلاس دیده خواهید شد.",
        "دسترسی میکروفون، دوربین و مدیریت اتاق برای شما فعال می‌شود.",
        "رویداد مداخله به صورت تغییرناپذیر در AuditEvent ثبت می‌گردد.",
      ],
      onConfirmed: () => {
        setDangerConfig(null);
        setPinConfig({
          title: "تایید پین مدیر ارشد جهت مداخله در کلاس زنده",
          description: "برای صدور توکن Active Takeover ورود پین ۶ رقمی مدیر ارشد الزامی است.",
          onVerified: async (verifiedPin) => {
            setPinConfig(null);
            try {
              const res = await endooraApi<{ success: boolean; data: { classroom_url: string } }>(
                `/admin/live-dispatcher/rooms/${encodeURIComponent(room.room_name)}/supervisor-token/`,
                {
                  method: "POST",
                  json: {
                    mode: "takeover",
                    pin: verifiedPin,
                    reason: `Active supervisor takeover on ${room.title}`,
                  },
                }
              );
              if (res.success && res.data?.classroom_url) {
                window.open(res.data.classroom_url, "_blank", "noopener,noreferrer");
                showToast("توکن مداخله مستقیم صادر و اتاق باز شد.");
              }
            } catch {
              showToast("خطا در صدور توکن مداخله مستقیم.", true);
            }
          },
        });
      },
    });
  };

  const handleRoomParticipantAction = async (
    roomName: string,
    action: "mute" | "kick",
    participant: LiveParticipant
  ) => {
    try {
      await endooraApi(`/admin/live-dispatcher/rooms/${encodeURIComponent(roomName)}/action/`, {
        method: "POST",
        json: {
          action,
          identity: participant.identity,
          track_sid: participant.audio_track_sid || "",
          muted: !participant.audio_muted,
          reason: `Admin ${action} on ${participant.name}`,
        },
      });
      showToast(
        action === "kick"
          ? `کاربر ${participant.name} از اتاق اخراج شد.`
          : `وضعیت میکروفون ${participant.name} تغییر یافت.`
      );
      void fetchOverview();
    } catch {
      showToast("خطا در ارسال فرمان به اتاق لایوکیت.", true);
    }
  };

  const requestForceCloseRoom = (room: LiveRoomItem) => {
    setDangerConfig({
      title: "بستن اضطراری اتاق کلاس زنده (Force-Close Room)",
      actionName: `خاتمه فوری اتاق ${room.title}`,
      requireTypingConfirm: true,
      consequences: [
        "اتصال تمامی شرکت‌کنندگان (مدرس و زبان‌آموزان) بلافاصله قطع می‌شود.",
        "ضبط‌های فعال اتاق متوقف و وضعیت حضوروغیاب نهایی (Finalize) خواهد شد.",
        "این عملیات غیرقابل بازگشت است و در لاگ حسابرسی ثبت می‌شود.",
      ],
      onConfirmed: () => {
        setDangerConfig(null);
        setPinConfig({
          title: "پین امنیتی جهت بستن اضطراری اتاق زنده",
          description: "برای اجرای دستور DeleteRoom روی سرور لایوکیت پین امنیتی را وارد کنید.",
          onVerified: async (verifiedPin) => {
            setPinConfig(null);
            try {
              await endooraApi(
                `/admin/live-dispatcher/rooms/${encodeURIComponent(room.room_name)}/action/`,
                {
                  method: "POST",
                  json: {
                    action: "force_close",
                    pin: verifiedPin,
                    reason: "بستن اضطراری از کنسول دیسپچر مدیر ارشد",
                  },
                }
              );
              showToast(`اتاق ${room.title} با موفقیت بسته شد و حضوروغیاب نهایی گردید.`);
              void fetchOverview();
            } catch {
              showToast("خطا در بستن اضطراری اتاق.", true);
            }
          },
        });
      },
    });
  };

  const handleStartRecording = async (room: LiveRoomItem) => {
    try {
      await endooraApi("/admin/live-dispatcher/recordings/start/", {
        method: "POST",
        json: {
          session_id: room.session_id,
          room_name: room.room_name,
          consent_verified: true,
          retention_days: 90,
        },
      });
      showToast(`درخواست شروع ضبط ابری (Egress) برای ${room.title} ثبت شد.`);
      void fetchOverview();
    } catch {
      showToast("خطا در شروع ضبط کلاس.", true);
    }
  };

  const handleStopRecording = async (recordingId: string) => {
    try {
      await endooraApi(`/admin/live-dispatcher/recordings/${recordingId}/stop/`, {
        method: "POST",
        json: {},
      });
      showToast("ضبط ابری متوقف و آماده بازپخش شد.");
      void fetchOverview();
    } catch {
      showToast("خطا در توقف ضبط ابری.", true);
    }
  };

  const handleSubmitAttendanceOverride = async () => {
    if (!overrideTarget || !overrideReason.trim()) {
      showToast("وارد کردن دلیل تغییر حضوروغیاب الزامی است.", true);
      return;
    }
    try {
      await endooraApi("/admin/live-dispatcher/attendance/override/", {
        method: "POST",
        json: {
          session_id: overrideTarget.session_id,
          student_id: overrideTarget.student_id,
          status: overrideStatus,
          attendance_percentage: Number(overridePct),
          reason: overrideReason.trim(),
        },
      });
      showToast(`وضعیت حضور ${overrideTarget.student_name} با موفقیت بازنویسی شد.`);
      setOverrideTarget(null);
      setOverrideReason("");
      void fetchOverview();
    } catch {
      showToast("خطا در ذخیره بازنویسی حضوروغیاب.", true);
    }
  };

  const handleCreateDispute = async () => {
    if (!newDisputeSessionId.trim() || !newDisputeSummary.trim()) {
      showToast("شناسه جلسه و شرح اختلاف الزامی است.", true);
      return;
    }
    try {
      await endooraApi("/admin/live-dispatcher/disputes/", {
        method: "POST",
        json: {
          session_id: newDisputeSessionId.trim(),
          dispute_type: newDisputeType,
          summary: newDisputeSummary.trim(),
        },
      });
      showToast("پرونده اختلاف جلسه زنده با موفقیت ثبت شد.");
      setNewDisputeOpen(false);
      setNewDisputeSessionId("");
      setNewDisputeSummary("");
      void fetchOverview();
    } catch {
      showToast("خطا در ثبت پرونده اختلاف.", true);
    }
  };

  const handleResolveDispute = async () => {
    if (!resolveTarget || !resolveNotes.trim()) {
      showToast("ثبت توضیحات رای داوری الزامی است.", true);
      return;
    }
    try {
      await endooraApi(`/admin/live-dispatcher/disputes/${resolveTarget.id}/resolve/`, {
        method: "POST",
        json: {
          status: resolveStatus,
          resolution_notes: resolveNotes.trim(),
          ledger_adjustment_minutes: Number(resolveLedgerMins || 0),
          makeup_credit_granted: resolveMakeupCredit,
        },
      });
      showToast("پرونده اختلاف تعیین تکلیف و در دفتر ساعات تدریس اعمال شد.");
      setResolveTarget(null);
      setResolveNotes("");
      void fetchOverview();
    } catch {
      showToast("خطا در ثبت رای داوری اختلاف.", true);
    }
  };

  const filteredRooms = overview.rooms.filter(
    (r) =>
      !searchQuery ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.teacher_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.room_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.container} dir="rtl">
      {toast && (
        <div className={`${styles.toast} ${toast.isError ? styles.toastError : ""}`}>
          {toast.isError ? "⚠️ " : "✅ "}
          {toast.msg}
        </div>
      )}

      {/* Master Header */}
      <div className={styles.headerCard}>
        <div className={styles.headerInfo}>
          <h2 className={styles.headerTitle}>
            <span>🎥</span>
            <span>مرکز فرماندهی کلاس‌های زنده و لایوکیت (LiveKit Dispatcher)</span>
          </h2>
          <p className={styles.headerDesc}>
            پایش بلادرنگ اتاق‌های LiveKit، ورود ناظر نامرئی (Silent Observer)، کنترل ضبط ابری Egress، بازنویسی
            حضوروغیاب و داوری اختلافات جلسات.
          </p>
        </div>

        <div className={styles.headerActions}>
          <span
            className={`${styles.livekitStatusPill} ${
              overview.livekit.connected ? styles.livekitOnline : styles.livekitOffline
            }`}
            title={overview.livekit.error || overview.livekit.ws_url}
          >
            <span>●</span>
            <span>
              {overview.livekit.connected ? "سرور LiveKit متصل (Live)" : "LiveKit آفلاین / حالت دیتابیس"}
            </span>
          </span>

          <button type="button" className={styles.btn} onClick={() => void fetchOverview()} disabled={loading}>
            <span>🔄</span>
            <span>{loading ? "در حال همگام‌سازی..." : "به‌روزرسانی زنده"}</span>
          </button>
        </div>
      </div>

      {/* KPIs Row */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>📡 اتاق‌های در حال برگزاری</div>
          <div className={styles.statVal}>{overview.kpis.live_rooms_count}</div>
          <div className={styles.statSub}>کل اتاق‌ها و جلسات رصدشده: {overview.kpis.total_tracked_rooms}</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>⏺️ ضبط‌های ابری فعال (Egress)</div>
          <div className={styles.statVal}>{overview.kpis.active_recordings_count}</div>
          <div className={styles.statSub}>کل آرشیو ضبط‌شده: {overview.recordings.length}</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>📋 بازنویسی‌های حضوروغیاب</div>
          <div className={styles.statVal}>{overview.kpis.attendance_overrides_count}</div>
          <div className={styles.statSub}>تایید خودکار حضور بر مبنای آستانه ۷۰٪</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>⚖️ اختلافات باز جلسات</div>
          <div className={styles.statVal}>{overview.kpis.open_disputes_count}</div>
          <div className={styles.statSub}>متصل به دفتر ساعات تدریس (TeachingHourLedger)</div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className={styles.tabNav}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "rooms" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("rooms")}
        >
          <span>📡</span>
          <span>اتاق‌های زنده و نظارت نامرئی</span>
          <span className={`${styles.tabBadge} ${overview.kpis.live_rooms_count > 0 ? styles.tabBadgeSuccess : ""}`}>
            {overview.rooms.length}
          </span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "recordings" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("recordings")}
        >
          <span>⏺️</span>
          <span>ضبط ابری و Egress</span>
          <span className={styles.tabBadge}>{overview.recordings.length}</span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "attendance" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("attendance")}
        >
          <span>📋</span>
          <span>میز بازنویسی حضوروغیاب</span>
          <span className={styles.tabBadge}>{overview.attendance_records.length}</span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "disputes" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("disputes")}
        >
          <span>⚖️</span>
          <span>داوری اختلافات و ساعات تدریس</span>
          <span className={`${styles.tabBadge} ${overview.kpis.open_disputes_count > 0 ? styles.tabBadgeDanger : ""}`}>
            {overview.kpis.open_disputes_count}
          </span>
        </button>
      </div>

      {/* TAB 1: Live Rooms */}
      {activeTab === "rooms" && (
        <div>
          <div className={styles.filterBar}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="جستجو بر اساس عنوان کلاس، نام مدرس یا شناسه اتاق LiveKit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {filteredRooms.length === 0 ? (
            <div className={styles.tableCard}>
              <div className={styles.emptyState}>
                در حال حاضر هیچ اتاق زنده یا جلسه کلاسی فعالی در سیستم ثبت نشده است.
              </div>
            </div>
          ) : (
            <div className={styles.roomsGrid}>
              {filteredRooms.map((room) => (
                <div
                  key={room.room_name}
                  className={`${styles.roomCard} ${room.is_live ? styles.roomCardLive : ""}`}
                >
                  <div className={styles.roomCardHeader}>
                    <div>
                      <h3 className={styles.roomTitle}>{room.title}</h3>
                      <div className={styles.roomSubtitle}>
                        مدرس: {room.teacher_name} • اتاق: {room.room_name.slice(0, 14)}
                      </div>
                    </div>
                    <span className={`${styles.badge} ${room.is_live ? styles.badgeSuccess : styles.badgeInfo}`}>
                      {room.is_live ? "● زنده (LIVE)" : room.status}
                    </span>
                  </div>

                  <div className={styles.telemetryGrid}>
                    <div>
                      👥 شرکت‌کنندگان: <span className={styles.telemetryVal}>{room.num_participants} نفر</span>
                    </div>
                    <div>
                      ⏺️ ضبط ابری:{" "}
                      <span className={styles.telemetryVal}>
                        {room.active_recording ? "در حال ضبط" : room.latest_recording_status}
                      </span>
                    </div>
                    <div>
                      ⏱️ مدت جلسه: <span className={styles.telemetryVal}>{room.duration_minutes} دقیقه</span>
                    </div>
                    <div>
                      ⚖️ اختلاف باز: <span className={styles.telemetryVal}>{room.open_disputes_count} مورد</span>
                    </div>
                  </div>

                  {room.participants.length > 0 && (
                    <div className={styles.participantsBox}>
                      {room.participants.map((p) => (
                        <div key={p.identity} className={styles.participantRow}>
                          <div>
                            <strong>{p.name}</strong>{" "}
                            <span className={`${styles.badge} ${styles.badgeMuted}`}>{p.role}</span>
                            {p.hidden && <span className={`${styles.badge} ${styles.badgeInfo}`}>ناظر مخفی</span>}
                          </div>
                          <div style={{ display: "flex", gap: "0.35rem" }}>
                            <button
                              type="button"
                              className={`${styles.btn} ${styles.btnSm}`}
                              onClick={() => void handleRoomParticipantAction(room.room_name, "mute", p)}
                            >
                              {p.audio_muted ? "🔊 آن‌میوت" : "🔇 میوت"}
                            </button>
                            <button
                              type="button"
                              className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}
                              onClick={() => void handleRoomParticipantAction(room.room_name, "kick", p)}
                            >
                              اخراج
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`}
                      onClick={() => void handleSilentJoin(room)}
                    >
                      👁️ ورود ناظر نامرئی (Silent)
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnWarning} ${styles.btnSm}`}
                      onClick={() => requestTakeoverJoin(room)}
                    >
                      🎙️ مداخله مستقیم (Takeover • PIN)
                    </button>
                    {room.active_recording && room.latest_recording_id ? (
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnSm}`}
                        onClick={() => void handleStopRecording(room.latest_recording_id!)}
                      >
                        ⏹️ توقف ضبط
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnSuccess} ${styles.btnSm}`}
                        onClick={() => void handleStartRecording(room)}
                      >
                        ⏺️ شروع ضبط Egress
                      </button>
                    )}
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}
                      onClick={() => requestForceCloseRoom(room)}
                    >
                      ⛔ بستن اضطراری اتاق (PIN)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Recordings */}
      {activeTab === "recordings" && (
        <div className={styles.tableCard}>
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>اتاق / جلسه</th>
                  <th className={styles.th}>وضعیت Egress</th>
                  <th className={styles.th}>مسیر ذخیره S3</th>
                  <th className={styles.th}>مدت</th>
                  <th className={styles.th}>رضایت ضبط</th>
                  <th className={styles.th}>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {overview.recordings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles.emptyState}>
                      هنوز ضبط ابری در سامانه ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  overview.recordings.map((rec) => (
                    <tr key={rec.id} className={styles.tr}>
                      <td className={styles.td}>
                        <div style={{ fontWeight: 700 }}>{rec.room_name}</div>
                        <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{rec.egress_id || "ثبت محلی"}</div>
                      </td>
                      <td className={styles.td}>
                        <span
                          className={`${styles.badge} ${
                            rec.status === "recording"
                              ? styles.badgeDanger
                              : rec.status === "ready"
                              ? styles.badgeSuccess
                              : styles.badgeWarning
                          }`}
                        >
                          {rec.status_display}
                        </span>
                        {rec.error_message && (
                          <div style={{ fontSize: "0.72rem", color: "#fbbf24", marginTop: "0.2rem" }}>
                            {rec.error_message}
                          </div>
                        )}
                      </td>
                      <td className={styles.td} style={{ direction: "ltr", fontFamily: "monospace", fontSize: "0.76rem" }}>
                        {rec.storage_path}
                      </td>
                      <td className={styles.td}>{rec.duration_seconds} ثانیه</td>
                      <td className={styles.td}>
                        {rec.consent_verified ? (
                          <span className={`${styles.badge} ${styles.badgeSuccess}`}>تایید شده</span>
                        ) : (
                          <span className={`${styles.badge} ${styles.badgeWarning}`}>نامشخص</span>
                        )}
                      </td>
                      <td className={styles.td}>
                        {rec.status === "recording" || rec.status === "starting" ? (
                          <button
                            type="button"
                            className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}
                            onClick={() => void handleStopRecording(rec.id)}
                          >
                            ⏹️ توقف ضبط
                          </button>
                        ) : (
                          <span style={{ fontSize: "0.76rem", color: "#94a3b8" }}>خاتمه‌یافته</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Attendance Overrides */}
      {activeTab === "attendance" && (
        <div className={styles.tableCard}>
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>زبان‌آموز</th>
                  <th className={styles.th}>شناسه جلسه</th>
                  <th className={styles.th}>مدت اتصال</th>
                  <th className={styles.th}>درصد حضور (آستانه ۷۰٪)</th>
                  <th className={styles.th}>وضعیت</th>
                  <th className={styles.th}>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {overview.attendance_records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles.emptyState}>
                      رکورد حضوروغیاب WebRTC ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  overview.attendance_records.map((att) => (
                    <tr key={att.id} className={styles.tr}>
                      <td className={styles.td}>
                        <div style={{ fontWeight: 700 }}>{att.student_name}</div>
                        <div style={{ fontSize: "0.74rem", color: "#94a3b8" }}>{att.student_email}</div>
                      </td>
                      <td className={styles.td} style={{ fontFamily: "monospace", fontSize: "0.76rem" }}>
                        {att.session_id.slice(0, 14)}
                      </td>
                      <td className={styles.td}>{att.total_connected_minutes} دقیقه</td>
                      <td className={styles.td}>
                        <strong style={{ color: att.attendance_percentage >= 70 ? "#34d399" : "#fbbf24" }}>
                          {att.attendance_percentage}٪
                        </strong>
                      </td>
                      <td className={styles.td}>
                        <span
                          className={`${styles.badge} ${
                            att.status === "present"
                              ? styles.badgeSuccess
                              : att.status === "absent"
                              ? styles.badgeDanger
                              : styles.badgeWarning
                          }`}
                        >
                          {att.status_display}
                        </span>
                        {att.teacher_override && (
                          <div style={{ fontSize: "0.72rem", color: "#a5b4fc", marginTop: "0.2rem" }}>
                            بازنویسی دستی: {att.teacher_override_reason}
                          </div>
                        )}
                      </td>
                      <td className={styles.td}>
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`}
                          onClick={() => {
                            setOverrideTarget(att);
                            setOverrideStatus(att.status);
                            setOverridePct(String(att.attendance_percentage));
                            setOverrideReason("");
                          }}
                        >
                          ✍️ بازنویسی وضعیت
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Disputes */}
      {activeTab === "disputes" && (
        <div>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.sectionTitle}>⚖️ پرونده‌های اختلاف جلسات و تعدیل دفتر ساعات تدریس</h3>
              <p className={styles.sectionDesc}>
                رسیدگی به عدم حضور مدرس، قطعی اینترنت یا مغایرت مالی همراه با تعدیل خودکار TeachingHourLedger.
              </p>
            </div>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => setNewDisputeOpen(true)}
            >
              ➕ ثبت پرونده اختلاف جدید
            </button>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>شناسه جلسه</th>
                    <th className={styles.th}>نوع اختلاف</th>
                    <th className={styles.th}>شرح پرونده</th>
                    <th className={styles.th}>وضعیت</th>
                    <th className={styles.th}>تعدیل دفتر / جبرانی</th>
                    <th className={styles.th}>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.disputes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        هیچ پرونده اختلافی برای کلاس‌های زنده ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    overview.disputes.map((d) => (
                      <tr key={d.id} className={styles.tr}>
                        <td className={styles.td} style={{ fontFamily: "monospace", fontSize: "0.76rem" }}>
                          {d.session_id.slice(0, 14)}
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.badge} ${styles.badgeInfo}`}>{d.dispute_type_display}</span>
                        </td>
                        <td className={styles.td} style={{ maxWidth: "280px" }}>
                          <div>{d.summary}</div>
                          {d.resolution_notes && (
                            <div style={{ fontSize: "0.74rem", color: "#34d399", marginTop: "0.25rem" }}>
                              رای ناظر: {d.resolution_notes}
                            </div>
                          )}
                        </td>
                        <td className={styles.td}>
                          <span
                            className={`${styles.badge} ${
                              d.status === "open" || d.status === "investigating"
                                ? styles.badgeWarning
                                : styles.badgeSuccess
                            }`}
                          >
                            {d.status_display}
                          </span>
                        </td>
                        <td className={styles.td}>
                          <div>تعدیل: {d.ledger_adjustment_minutes} دقیقه</div>
                          {d.makeup_credit_granted && (
                            <span className={`${styles.badge} ${styles.badgeSuccess}`}>+ اعتبار جلسه جبرانی</span>
                          )}
                        </td>
                        <td className={styles.td}>
                          {d.status === "open" || d.status === "investigating" ? (
                            <button
                              type="button"
                              className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`}
                              onClick={() => {
                                setResolveTarget(d);
                                setResolveStatus("resolved_makeup_credit");
                                setResolveNotes("");
                                setResolveLedgerMins("-60");
                                setResolveMakeupCredit(true);
                              }}
                            >
                              ⚖️ صدور رای داوری
                            </button>
                          ) : (
                            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>مختومه</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Override Modal */}
      {overrideTarget && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalHeader}>
              <h4 className={styles.modalTitle}>✍️ بازنویسی حضوروغیاب ({overrideTarget.student_name})</h4>
              <button type="button" className={styles.closeBtn} onClick={() => setOverrideTarget(null)}>
                ×
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>وضعیت جدید حضوروغیاب:</label>
                <select
                  className={styles.formSelect}
                  value={overrideStatus}
                  onChange={(e) => setOverrideStatus(e.target.value)}
                >
                  <option value="present">حاضر (Present)</option>
                  <option value="tardy">حضور ناقص / تاخیر (Tardy)</option>
                  <option value="excused">مرخصی موجه (Excused)</option>
                  <option value="absent">غایب (Absent)</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>درصد حضور محاسبه‌شده (۰ تا ۱۰۰):</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className={styles.formInput}
                  value={overridePct}
                  onChange={(e) => setOverridePct(e.target.value)}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>علت و مستندات بازنویسی (الزامی برای لاگ ممیزی):</label>
                <textarea
                  className={styles.formTextarea}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="مثلاً: قطعی موقت اینترنت زبان‌آموز در ۱۵ دقیقه پایانی با تایید مدرس..."
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btn} onClick={() => setOverrideTarget(null)}>
                انصراف
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => void handleSubmitAttendanceOverride()}
              >
                ذخیره و ثبت در AuditEvent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Dispute Modal */}
      {newDisputeOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalHeader}>
              <h4 className={styles.modalTitle}>➕ ثبت پرونده اختلاف جلسه زنده</h4>
              <button type="button" className={styles.closeBtn} onClick={() => setNewDisputeOpen(false)}>
                ×
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>شناسه جلسه / اتاق (Session UUID):</label>
                <input
                  type="text"
                  className={styles.formInput}
                  value={newDisputeSessionId}
                  onChange={(e) => setNewDisputeSessionId(e.target.value)}
                  placeholder="UUID جلسه کلاسی یا اتاق لایوکیت"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>نوع اختلاف:</label>
                <select
                  className={styles.formSelect}
                  value={newDisputeType}
                  onChange={(e) => setNewDisputeType(e.target.value)}
                >
                  <option value="teacher_no_show">عدم حضور مدرس</option>
                  <option value="student_no_show">عدم حضور زبان‌آموز</option>
                  <option value="tech_outage">اختلال فنی یا قطعی سرور/اینترنت</option>
                  <option value="quality_complaint">گزارش کیفیت تدریس یا انضباطی</option>
                  <option value="billing_discrepancy">مغایرت ساعات یا تسویه جلسه</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>شرح دقیق اختلاف:</label>
                <textarea
                  className={styles.formTextarea}
                  value={newDisputeSummary}
                  onChange={(e) => setNewDisputeSummary(e.target.value)}
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btn} onClick={() => setNewDisputeOpen(false)}>
                انصراف
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => void handleCreateDispute()}
              >
                ثبت پرونده
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Dispute Modal */}
      {resolveTarget && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalBox}>
            <div className={styles.modalHeader}>
              <h4 className={styles.modalTitle}>⚖️ صدور رای نهایی پرونده اختلاف</h4>
              <button type="button" className={styles.closeBtn} onClick={() => setResolveTarget(null)}>
                ×
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>تصمیم نهایی:</label>
                <select
                  className={styles.formSelect}
                  value={resolveStatus}
                  onChange={(e) => setResolveStatus(e.target.value)}
                >
                  <option value="resolved_makeup_credit">مختومه با اعتبار جلسه جبرانی</option>
                  <option value="resolved_refund">مختومه با بازگشت وجه</option>
                  <option value="resolved_upheld">مختومه با تایید برگزاری جلسه</option>
                  <option value="dismissed">رد شده</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>تعدیل دفتر ساعت تدریس (دقیقه، مثلاً -60 برای کسر ۱ ساعت):</label>
                <input
                  type="number"
                  className={styles.formInput}
                  value={resolveLedgerMins}
                  onChange={(e) => setResolveLedgerMins(e.target.value)}
                />
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", color: "#e2e8f0" }}>
                <input
                  type="checkbox"
                  checked={resolveMakeupCredit}
                  onChange={(e) => setResolveMakeupCredit(e.target.checked)}
                />
                <span>اعطای خودکار اعتبار جلسه جبرانی به زبان‌آموز</span>
              </label>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>مستندات و رای داور:</label>
                <textarea
                  className={styles.formTextarea}
                  value={resolveNotes}
                  onChange={(e) => setResolveNotes(e.target.value)}
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btn} onClick={() => setResolveTarget(null)}>
                انصراف
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSuccess}`}
                onClick={() => void handleResolveDispute()}
              >
                ثبت رای و اعمال در دفتر ساعات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safety Modals */}
      {dangerConfig && (
        <AdminDangerConfirmModal
          isOpen={true}
          title={dangerConfig.title}
          actionName={dangerConfig.actionName}
          consequences={dangerConfig.consequences}
          requireTypingConfirm={dangerConfig.requireTypingConfirm}
          onConfirm={dangerConfig.onConfirmed}
          onCancel={() => setDangerConfig(null)}
        />
      )}

      {pinConfig && (
        <AdminPinModal
          isOpen={true}
          title={pinConfig.title}
          description={pinConfig.description}
          onSuccess={pinConfig.onVerified}
          onCancel={() => setPinConfig(null)}
        />
      )}
    </div>
  );
}
