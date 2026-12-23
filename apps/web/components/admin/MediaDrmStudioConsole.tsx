"use client";

import React, { useCallback, useEffect, useState } from "react";
import { endooraApi } from "@/lib/endoora-api";
import {
  DEFAULT_MEDIA_DRM_POLICY,
  invalidateCachedMediaDrmPolicy,
  type MediaDrmPolicy,
  type WatermarkField,
  type WatermarkMode,
} from "@/lib/media-drm-client";
import { DynamicLearnerWatermark } from "@/components/media/DynamicLearnerWatermark";
import { AdminPinModal } from "./AdminPinModal";
import { AdminDangerConfirmModal } from "./AdminDangerConfirmModal";
import styles from "./media-drm-studio.module.css";

interface S3ConfigStatus {
  configured: boolean;
  endpoint: string;
  endpoint_host: string;
  bucket: string;
  region: string;
  access_key_masked: string;
  cdn_url: string;
  x_accel_enabled: boolean;
  internal_root: string;
  video_storage_path: string;
  sync_script_exists: boolean;
  node_available: boolean;
}

interface MediaPresetSummary {
  key: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  source_path: string;
  default_prefix: string;
  default_acl: string;
  exists: boolean;
  total_files: number;
  total_bytes: number;
  extensions: Record<string, number>;
}

interface MediaSyncJobItem {
  id: string;
  preset: string;
  s3_prefix: string;
  acl: string;
  dry_run: boolean;
  status: string;
  total_files: number;
  processed_files: number;
  failed_files: number;
  total_bytes: number;
  bucket_name: string;
  log_lines: string[];
  error_message: string;
  triggered_by: string | null;
  started_at: string;
  finished_at: string | null;
}

interface StreamingTierProbe {
  tier: string;
  label_fa: string;
  status: "healthy" | "degraded" | "standby" | "not_configured";
  configured: boolean;
  target: string;
  latency_ms: number;
  status_code: number;
  detail: string;
}

interface StreamingHealthReport {
  probed_at: string;
  health_score: number;
  tiers: StreamingTierProbe[];
  broken_assets: Array<{ preset: string; path: string; reason: string }>;
  asset_totals: {
    audio_files: number;
    ielts_practice_files: number;
    speakout_videos: number;
    aef_videos: number;
  };
}

interface MediaDrmOverview {
  s3_config: S3ConfigStatus;
  presets: MediaPresetSummary[];
  jobs: MediaSyncJobItem[];
  policy: MediaDrmPolicy;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function MediaDrmStudioConsole() {
  const [activeTab, setActiveTab] = useState<"sync" | "health" | "watermark" | "security">("sync");
  const [overview, setOverview] = useState<MediaDrmOverview | null>(null);
  const [policyDraft, setPolicyDraft] = useState<MediaDrmPolicy>(DEFAULT_MEDIA_DRM_POLICY);
  const [referersText, setReferersText] = useState("endoora.ir, localhost, 127.0.0.1");
  const [healthReport, setHealthReport] = useState<StreamingHealthReport | null>(null);
  const [dryRunLogs, setDryRunLogs] = useState<string[]>([]);
  const [selectedJobLogs, setSelectedJobLogs] = useState<string[]>([]);

  // Signed URL tester
  const [signSeries, setSignSeries] = useState("speakout");
  const [signLevel, setSignLevel] = useState("a1");
  const [signFile, setSignFile] = useState("SO3_A1_U1_BBC_Street_Interviews.mp4");
  const [signedResult, setSignedResult] = useState<{ signed_url: string; exp: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [probing, setProbing] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  // Safety Modals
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
      const res = await endooraApi<{ success: boolean; data: MediaDrmOverview }>("/admin/media-drm/overview/");
      if (res?.success && res.data) {
        setOverview(res.data);
        setPolicyDraft(res.data.policy);
        setReferersText((res.data.policy.allowed_referers || []).join(", "));
      }
    } catch {
      showToast("خطا در بارگذاری اطلاعات استودیو رسانه و DRM.", true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    endooraApi<{ success: boolean; data: MediaDrmOverview }>("/admin/media-drm/overview/")
      .then((res) => {
        if (!cancelled && res?.success && res.data) {
          setOverview(res.data);
          setPolicyDraft(res.data.policy);
          setReferersText((res.data.policy.allowed_referers || []).join(", "));
        }
      })
      .catch(() => {
        if (!cancelled) {
          showToast("خطا در بارگذاری اطلاعات استودیو رسانه و DRM.", true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDryRun = async (preset: MediaPresetSummary) => {
    try {
      const res = await endooraApi<{ success: boolean; data: { log_lines: string[]; scan: { total_files: number } } }>(
        "/admin/media-drm/sync/dry-run/",
        {
          method: "POST",
          json: { preset: preset.key, prefix: preset.default_prefix, acl: preset.default_acl },
        }
      );
      if (res.success && res.data) {
        setDryRunLogs(res.data.log_lines || []);
        showToast(`اسکن Dry-Run برای «${preset.title_fa}» انجام شد (${res.data.scan.total_files} فایل).`);
        void fetchOverview();
      }
    } catch {
      showToast("خطا در اجرای اسکن آزمایشی Dry-Run.", true);
    }
  };

  const requestLiveSync = (preset: MediaPresetSummary) => {
    setDangerConfig({
      title: "همگام‌سازی زنده فایل‌ها به استوریج S3 داخلی",
      actionName: `آپلود ${preset.total_files} فایل از ${preset.title_fa} به S3`,
      requireTypingConfirm: true,
      consequences: [
        `تمامی ${preset.total_files} فایل (${formatBytes(preset.total_bytes)}) با امضای SigV4 روی باکت S3 آپلود و در صورت وجود بازنویسی می‌شوند.`,
        `دسترسی ACL تنظیم‌شده: ${preset.default_acl} | پیشوند S3: ${preset.default_prefix}`,
        "عملیات در پس‌زمینه اجرا و تمام گزارش آن در تاریخچه Sync Jobs ذخیره می‌شود.",
      ],
      onConfirmed: () => {
        setDangerConfig(null);
        setPinConfig({
          title: "تایید پین مدیر ارشد جهت آپلود زنده S3",
          description: "برای اجرای اسکریپت sync-media-to-s3.mjs در حالت واقعی، پین ۶ رقمی را وارد کنید.",
          onVerified: async (verifiedPin) => {
            setPinConfig(null);
            try {
              const res = await endooraApi<{
                success: boolean;
                data: { status: string; error_message?: string; log_lines?: string[] };
              }>("/admin/media-drm/sync/execute/", {
                method: "POST",
                json: {
                  preset: preset.key,
                  prefix: preset.default_prefix,
                  acl: preset.default_acl,
                  pin: verifiedPin,
                },
              });
              setDryRunLogs(res.data?.log_lines || []);
              if (res.data?.status === "failed") {
                showToast(res.data.error_message || "همگام‌سازی S3 متوقف شد.", true);
              } else {
                showToast(`جاب همگام‌سازی زنده S3 برای ${preset.title_fa} در صف اجرا قرار گرفت.`);
              }
              void fetchOverview();
            } catch {
              showToast("خطا در اجرای جاب همگام‌سازی S3.", true);
            }
          },
        });
      },
    });
  };

  const handleRunHealthProbe = async () => {
    try {
      setProbing(true);
      const res = await endooraApi<{ success: boolean; data: StreamingHealthReport }>(
        "/admin/media-drm/health-probe/",
        { method: "POST", json: {} }
      );
      if (res.success && res.data) {
        setHealthReport(res.data);
        showToast(`پایش ۳ لایه استریم تکمیل شد (امتیاز سلامت: ${res.data.health_score}٪).`);
      }
    } catch {
      showToast("خطا در اجرای تست سلامت استریم.", true);
    } finally {
      setProbing(false);
    }
  };

  const persistPolicy = async (nextPolicy: MediaDrmPolicy, pin?: string, reason?: string) => {
    try {
      setSavingPolicy(true);
      const res = await endooraApi<{ success: boolean; data: MediaDrmPolicy }>("/admin/media-drm/policy/", {
        method: "POST",
        json: {
          ...nextPolicy,
          allowed_referers: referersText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          ...(pin ? { pin } : {}),
          reason: reason || "به‌روزرسانی تنظیمات واترمارک پویا و ضدسرقت DRM",
        },
      });
      if (res.success && res.data) {
        setPolicyDraft(res.data);
        invalidateCachedMediaDrmPolicy();
        showToast("سیاست ضدسرقت DRM و واترمارک با موفقیت در دیتابیس ذخیره و فعال شد.");
        void fetchOverview();
      }
    } catch {
      showToast("خطا در ذخیره سیاست DRM (در صورت تغییر کلیدهای حساس، پین معتبر الزامی است).", true);
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleSaveWatermarkPolicy = () => {
    const serverPolicy = overview?.policy;
    const requiresPin =
      serverPolicy &&
      (policyDraft.drm_kill_switch !== serverPolicy.drm_kill_switch ||
        policyDraft.signed_urls_required !== serverPolicy.signed_urls_required);

    if (!requiresPin) {
      void persistPolicy(policyDraft);
      return;
    }

    setDangerConfig({
      title: "تغییر کلیدهای حیاتی ضدسرقت (DRM Kill-Switch / Signed URLs)",
      actionName: policyDraft.drm_kill_switch
        ? "فعال‌سازی کلید اضطراری توقف پخش (DRM Kill-Switch)"
        : "تغییر سیاست اجباری بودن لینک‌های امضاشده (Signed URLs)",
      requireTypingConfirm: policyDraft.drm_kill_switch,
      consequences: [
        "این تغییر بلافاصله روی مسیر /api/videos/stream و تمام پخش‌کننده‌های ویدیوی سایت اعمال می‌شود.",
        policyDraft.drm_kill_switch
          ? "تا زمان غیرفعال‌سازی مجدد، پخش تمامی ویدیوهای آموزشی برای کاربران متوقف (503) خواهد شد."
          : "در صورت فعال‌سازی لینک‌های امضاشده، درخواست‌های بدون توکن معتبر HMAC-SHA256 مسدود (403) می‌شوند.",
      ],
      onConfirmed: () => {
        setDangerConfig(null);
        setPinConfig({
          title: "پین امنیتی مدیر ارشد جهت اعمال سیاست DRM",
          description: "تغییر وضعیت کلید اضطراری DRM یا اجبار امضای HMAC نیازمند پین ۶ رقمی است.",
          onVerified: (verifiedPin) => {
            setPinConfig(null);
            void persistPolicy(policyDraft, verifiedPin, "تغییر سیاست حیاتی DRM با تایید پین امنیتی");
          },
        });
      },
    });
  };

  const handleTestSignUrl = async () => {
    try {
      const res = await endooraApi<{ success: boolean; data: { signed_url: string; exp: number } }>(
        "/admin/media-drm/sign-url/",
        {
          method: "POST",
          json: {
            series: signSeries,
            level: signLevel,
            file: signFile,
            ttl_seconds: policyDraft.signed_url_ttl_seconds,
          },
        }
      );
      if (res.success && res.data) {
        setSignedResult(res.data);
        showToast("لینک موقت امضاشده HMAC-SHA256 با موفقیت تولید شد.");
      }
    } catch {
      showToast("خطا در تولید لینک امضاشده.", true);
    }
  };

  const toggleWatermarkField = (field: WatermarkField) => {
    const exists = policyDraft.watermark_fields.includes(field);
    if (exists && policyDraft.watermark_fields.length <= 1) return;
    setPolicyDraft({
      ...policyDraft,
      watermark_fields: exists
        ? policyDraft.watermark_fields.filter((f) => f !== field)
        : [...policyDraft.watermark_fields, field],
    });
  };

  const totalLocalFiles = (overview?.presets || []).reduce((acc, p) => acc + p.total_files, 0);
  const totalLocalBytes = (overview?.presets || []).reduce((acc, p) => acc + p.total_bytes, 0);

  return (
    <div className={styles.container} dir="rtl">
      {toast && (
        <div className={`${styles.toast} ${toast.isError ? styles.toastError : ""}`}>
          {toast.isError ? "⚠️ " : "✅ "}
          {toast.msg}
        </div>
      )}

      {policyDraft.drm_kill_switch && (
        <div className={styles.killSwitchBanner}>
          <span>🚨 کلید اضطراری DRM Kill-Switch هم‌اکنون فعال است — تحویل استریم ویدیو در سایت مسدود شده است!</span>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}
            onClick={() => setActiveTab("security")}
          >
            مدیریت Kill-Switch
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className={styles.headerCard}>
        <div className={styles.headerInfo}>
          <h2 className={styles.headerTitle}>
            <span>🔐</span>
            <span>استودیو رسانه، همگام‌سازی S3 و ضدسرقت DRM (Media & Anti-Piracy Studio)</span>
          </h2>
          <p className={styles.headerDesc}>
            مدیریت همگام‌سازی دارایی‌های ویدیویی و صوتی با S3 داخلی، پایش سلامت ۳ لایه استریم، واترمارک پویای
            هویت زبان‌آموز و امضای موقت HMAC-SHA256.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btn} onClick={() => void fetchOverview()} disabled={loading}>
            🔄 {loading ? "در حال واکشی..." : "به‌روزرسانی وضعیت"}
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => {
              setActiveTab("health");
              void handleRunHealthProbe();
            }}
            disabled={probing}
          >
            🩺 {probing ? "در حال پایش..." : "تست زنده سلامت استریم"}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>☁️ وضعیت استوریج S3 داخلی</div>
          <div className={styles.statVal}>{overview?.s3_config.configured ? "متصل و آماده" : "پیکربندی نشده"}</div>
          <div className={styles.statSub}>
            {overview?.s3_config.bucket ? `Bucket: ${overview.s3_config.bucket}` : "حالت دیسک محلی / پیش‌نمایش"}
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>🎞️ دارایی‌های رسانه‌ای رصدشده</div>
          <div className={styles.statVal}>{totalLocalFiles.toLocaleString("fa-IR")} فایل</div>
          <div className={styles.statSub}>حجم کل: {formatBytes(totalLocalBytes)}</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>🔏 واترمارک پویای ضدسرقت</div>
          <div className={styles.statVal}>{policyDraft.watermark_enabled ? "فعال (Live)" : "غیرفعال"}</div>
          <div className={styles.statSub}>
            حالت: {policyDraft.watermark_mode} • شفافیت {Math.round(policyDraft.watermark_opacity * 100)}٪
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>🛡️ امضای موقت HMAC</div>
          <div className={styles.statVal}>{policyDraft.signed_urls_required ? "اجباری (Strict)" : "اختیاری"}</div>
          <div className={styles.statSub}>اعتبار لینک: {policyDraft.signed_url_ttl_seconds} ثانیه</div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className={styles.tabNav}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "sync" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("sync")}
        >
          ☁️ همگام‌سازی S3 و پریست‌ها
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "health" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("health")}
        >
          🩺 سلامت استریم (۳ لایه)
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "watermark" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("watermark")}
        >
          🔏 واترمارک پویا و پیش‌نمایش زنده
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "security" ? styles.tabBtnActive : ""}`}
          onClick={() => setActiveTab("security")}
        >
          🔐 لینک‌های امضاشده و Kill-Switch
        </button>
      </div>

      {/* TAB 1: S3 Sync & Presets */}
      {activeTab === "sync" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className={styles.presetsGrid}>
            {(overview?.presets || []).map((preset) => (
              <div key={preset.key} className={styles.presetCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 className={styles.presetTitle}>{preset.title_fa}</h3>
                  <span className={`${styles.badge} ${preset.exists ? styles.badgeSuccess : styles.badgeWarning}`}>
                    {preset.exists ? `${preset.total_files} فایل` : "مسیر یافت نشد"}
                  </span>
                </div>
                <div className={styles.presetMeta}>
                  {preset.description_fa} • حجم: <strong>{formatBytes(preset.total_bytes)}</strong> • ACL:{" "}
                  <code>{preset.default_acl}</code>
                </div>
                <div className={styles.presetPath} title={preset.source_path}>
                  {preset.source_path}
                </div>
                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnSm}`}
                    onClick={() => void handleDryRun(preset)}
                  >
                    🔍 اسکن Dry-Run
                  </button>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`}
                    disabled={!preset.exists || preset.total_files === 0}
                    onClick={() => requestLiveSync(preset)}
                  >
                    ☁️ آپلود زنده S3 (PIN)
                  </button>
                </div>
              </div>
            ))}
          </div>

          {(dryRunLogs.length > 0 || selectedJobLogs.length > 0) && (
            <div className={styles.panelCard}>
              <h4 className={styles.panelTitle}>🖥️ خروجی کنسول همگام‌سازی SigV4</h4>
              <div className={styles.logConsole}>
                {(dryRunLogs.length > 0 ? dryRunLogs : selectedJobLogs).join("\n")}
              </div>
            </div>
          )}

          <div className={styles.tableCard}>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>پریست / پیشوند</th>
                    <th className={styles.th}>نوع اجرا</th>
                    <th className={styles.th}>وضعیت</th>
                    <th className={styles.th}>فایل‌ها / حجم</th>
                    <th className={styles.th}>مجری</th>
                    <th className={styles.th}>لاگ</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.jobs || []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.td} style={{ textAlign: "center", color: "#64748b" }}>
                        هنوز هیچ جاب همگام‌سازی S3 اجرا نشده است.
                      </td>
                    </tr>
                  ) : (
                    (overview?.jobs || []).map((job) => (
                      <tr key={job.id}>
                        <td className={styles.td}>
                          <strong>{job.preset}</strong>
                          <div style={{ fontSize: "0.74rem", color: "#94a3b8" }}>{job.s3_prefix}</div>
                        </td>
                        <td className={styles.td}>
                          <span className={`${styles.badge} ${job.dry_run ? styles.badgeInfo : styles.badgeWarning}`}>
                            {job.dry_run ? "Dry-Run" : "آپلود زنده"}
                          </span>
                        </td>
                        <td className={styles.td}>
                          <span
                            className={`${styles.badge} ${
                              job.status === "completed"
                                ? styles.badgeSuccess
                                : job.status === "failed"
                                ? styles.badgeDanger
                                : styles.badgeWarning
                            }`}
                          >
                            {job.status}
                          </span>
                        </td>
                        <td className={styles.td}>
                          {job.processed_files}/{job.total_files} ({formatBytes(job.total_bytes)})
                        </td>
                        <td className={styles.td}>{job.triggered_by || "سیستم"}</td>
                        <td className={styles.td}>
                          <button
                            type="button"
                            className={`${styles.btn} ${styles.btnSm}`}
                            onClick={() => {
                              setDryRunLogs([]);
                              setSelectedJobLogs(job.log_lines || [job.error_message || "بدون لاگ"]);
                            }}
                          >
                            مشاهده لاگ
                          </button>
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

      {/* TAB 2: Multi-Tier Streaming Health */}
      {activeTab === "health" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className={styles.panelCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <h3 className={styles.panelTitle}>🩺 پایش سلامت تحویل رسانه در ۳ لایه (S3/CDN → Nginx X-Accel → Range 206)</h3>
                <div style={{ fontSize: "0.82rem", color: "#94a3b8", marginTop: "0.2rem" }}>
                  بررسی زمان پاسخگویی HEAD، خوانایی فایل‌های صوتی/ویدیویی و هشدار دارایی‌های ناقص.
                </div>
              </div>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => void handleRunHealthProbe()}
                disabled={probing}
              >
                {probing ? "در حال بررسی..." : "▶️ اجرای پایش زنده"}
              </button>
            </div>

            {healthReport ? (
              <>
                <div className={styles.tiersGrid}>
                  {healthReport.tiers.map((t) => (
                    <div
                      key={t.tier}
                      className={`${styles.tierCard} ${
                        t.status === "healthy"
                          ? styles.tierHealthy
                          : t.status === "degraded"
                          ? styles.tierDegraded
                          : styles.tierStandby
                      }`}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong>{t.label_fa}</strong>
                        <span
                          className={`${styles.badge} ${
                            t.status === "healthy"
                              ? styles.badgeSuccess
                              : t.status === "degraded"
                              ? styles.badgeDanger
                              : styles.badgeWarning
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>{t.detail}</div>
                      <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                        تأخیر: <strong>{t.latency_ms} ms</strong> • کد وضعیت: <strong>{t.status_code || "—"}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                {healthReport.broken_assets.length > 0 && (
                  <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid #d97706", borderRadius: "10px", padding: "0.9rem" }}>
                    <strong style={{ color: "#fbbf24" }}>⚠️ هشدار مسیرها یا دارایی‌های یافت‌نشده ({healthReport.broken_assets.length} مورد):</strong>
                    <ul style={{ margin: "0.5rem 0 0", paddingRight: "1.2rem", fontSize: "0.8rem", color: "#fde68a" }}>
                      {healthReport.broken_assets.map((b, i) => (
                        <li key={i}>
                          <code>{b.preset}</code>: {b.path} — {b.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <div style={{ padding: "2rem", textAlign: "center", color: "#94a3b8" }}>
                برای بررسی سلامت واقعی استریم و تاخیر لایه‌ها روی دکمه «اجرای پایش زنده» کلیک کنید.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Dynamic Watermark & Live Preview */}
      {activeTab === "watermark" && (
        <div className={styles.splitGrid}>
          <div className={styles.panelCard}>
            <h3 className={styles.panelTitle}>⚙️ تنظیمات واترمارک پویا و محافظت پخش‌کننده</h3>

            <label className={styles.checkboxPill}>
              <input
                type="checkbox"
                checked={policyDraft.watermark_enabled}
                onChange={(e) => setPolicyDraft({ ...policyDraft, watermark_enabled: e.target.checked })}
              />
              <span>فعال‌سازی واترمارک پویا با هویت زبان‌آموز روی محتوای آموزشی</span>
            </label>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>حالت نمایش واترمارک:</label>
              <select
                className={styles.formSelect}
                value={policyDraft.watermark_mode}
                onChange={(e) =>
                  setPolicyDraft({ ...policyDraft, watermark_mode: e.target.value as WatermarkMode })
                }
              >
                <option value="hybrid">ترکیبی (مورب پس‌زمینه + برچسب شناور جهنده)</option>
                <option value="floating_jump">فقط شناور متغیر (Floating Jump)</option>
                <option value="diagonal_tiled">فقط مورب تمام‌صفحه (Diagonal Tiled)</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>فیلدهای هویتی حک‌شده در واترمارک:</label>
              <div className={styles.checkboxGrid}>
                {(
                  [
                    ["name", "نام کامل کاربر"],
                    ["phone", "شماره موبایل (ماسک‌شده)"],
                    ["user_id", "شناسه کاربری (ID)"],
                    ["timestamp", "ساعت زنده"],
                    ["ip", "برچسب IP تاییدشده"],
                  ] as Array<[WatermarkField, string]>
                ).map(([key, label]) => (
                  <label key={key} className={styles.checkboxPill}>
                    <input
                      type="checkbox"
                      checked={policyDraft.watermark_fields.includes(key)}
                      onChange={() => toggleWatermarkField(key)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>
                میزان شفافیت (Opacity): {Math.round(policyDraft.watermark_opacity * 100)}٪
              </label>
              <input
                type="range"
                min={0.05}
                max={0.5}
                step={0.01}
                value={policyDraft.watermark_opacity}
                onChange={(e) =>
                  setPolicyDraft({ ...policyDraft, watermark_opacity: Number(e.target.value) })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>
                بازه جابجایی واترمارک شناور (ثانیه): هر {policyDraft.watermark_jump_interval_sec} ثانیه
              </label>
              <input
                type="range"
                min={4}
                max={60}
                step={1}
                value={policyDraft.watermark_jump_interval_sec}
                onChange={(e) =>
                  setPolicyDraft({ ...policyDraft, watermark_jump_interval_sec: Number(e.target.value) })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>محدودیت‌های پخش‌کننده و سطوح هدف:</label>
              <div className={styles.checkboxGrid}>
                <label className={styles.checkboxPill}>
                  <input
                    type="checkbox"
                    checked={policyDraft.block_context_menu}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, block_context_menu: e.target.checked })}
                  />
                  <span>مسدودسازی کلیک راست</span>
                </label>
                <label className={styles.checkboxPill}>
                  <input
                    type="checkbox"
                    checked={policyDraft.block_download_controls}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, block_download_controls: e.target.checked })}
                  />
                  <span>حذف دکمه دانلود (nodownload)</span>
                </label>
                <label className={styles.checkboxPill}>
                  <input
                    type="checkbox"
                    checked={policyDraft.block_pip}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, block_pip: e.target.checked })}
                  />
                  <span>غیرفعال‌سازی Picture-in-Picture</span>
                </label>
                <label className={styles.checkboxPill}>
                  <input
                    type="checkbox"
                    checked={policyDraft.apply_to_video_player}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, apply_to_video_player: e.target.checked })}
                  />
                  <span>اعمال روی VideoLessonPlayer</span>
                </label>
                <label className={styles.checkboxPill}>
                  <input
                    type="checkbox"
                    checked={policyDraft.apply_to_book_reader}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, apply_to_book_reader: e.target.checked })}
                  />
                  <span>اعمال روی BookReader</span>
                </label>
                <label className={styles.checkboxPill}>
                  <input
                    type="checkbox"
                    checked={policyDraft.apply_to_exams}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, apply_to_exams: e.target.checked })}
                  />
                  <span>اعمال روی اتاق آزمون</span>
                </label>
              </div>
            </div>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnSuccess}`}
              onClick={handleSaveWatermarkPolicy}
              disabled={savingPolicy}
            >
              💾 {savingPolicy ? "در حال ذخیره..." : "ذخیره و اعمال زنده روی کل سایت"}
            </button>
          </div>

          {/* Interactive Live Preview */}
          <div className={styles.panelCard}>
            <h3 className={styles.panelTitle}>👁️ پیش‌نمایش زنده پخش‌کننده با واترمارک</h3>
            <div
              className={styles.previewFrame}
              onContextMenu={(e) => {
                if (policyDraft.block_context_menu) e.preventDefault();
              }}
            >
              <DynamicLearnerWatermark
                surface="preview"
                overridePolicy={policyDraft}
                identityOverride={{
                  name: "آرش کاظمی (نمونه)",
                  phone: "0912•••8841",
                  userId: "END-9402",
                  ip: "5.127.84.19",
                }}
                assetLabel="AEF-B1-U3"
              />
              <div style={{ fontSize: "2.4rem", marginBottom: "0.4rem" }}>🎬</div>
              <div style={{ fontWeight: 800, fontSize: "1rem" }}>پیش‌نمایش زنده درس ویدیویی اندورا</div>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.3rem" }}>
                واترمارک هر {policyDraft.watermark_jump_interval_sec} ثانیه به مختصات امن جدید جابجا می‌شود.
              </div>
            </div>
            <div style={{ fontSize: "0.78rem", color: "#94a3b8", lineHeight: 1.6 }}>
              • کلیک راست روی کادر بالا{" "}
              <strong>{policyDraft.block_context_menu ? "مسدود است" : "آزاد است"}</strong>.
              <br />• تغییرات پس از ذخیره حداکثر ظرف ۳۰ ثانیه در تمامی صفحات ویدیو و کتاب‌خوان اعمال می‌شود.
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Signed URLs, Referers & Emergency Kill-Switch */}
      {activeTab === "security" && (
        <div className={styles.splitGrid}>
          <div className={styles.panelCard}>
            <h3 className={styles.panelTitle}>🔐 امنیت استریم، Referer و کلید اضطراری Kill-Switch</h3>

            <label className={styles.checkboxPill} style={{ borderColor: "#ef4444" }}>
              <input
                type="checkbox"
                checked={policyDraft.drm_kill_switch}
                onChange={(e) => setPolicyDraft({ ...policyDraft, drm_kill_switch: e.target.checked })}
              />
              <span style={{ color: "#fca5a5", fontWeight: 700 }}>
                🚨 فعال‌سازی کلید اضطراری DRM Kill-Switch (قطع فوری تمام پخش‌های ویدیویی • نیازمند PIN)
              </span>
            </label>

            <label className={styles.checkboxPill}>
              <input
                type="checkbox"
                checked={policyDraft.signed_urls_required}
                onChange={(e) => setPolicyDraft({ ...policyDraft, signed_urls_required: e.target.checked })}
              />
              <span>اجباری کردن امضای موقت HMAC-SHA256 روی /api/videos/stream (نیازمند PIN)</span>
            </label>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>مدت اعتبار لینک امضاشده (ثانیه):</label>
              <input
                type="number"
                min={60}
                max={86400}
                className={styles.formInput}
                value={policyDraft.signed_url_ttl_seconds}
                onChange={(e) =>
                  setPolicyDraft({ ...policyDraft, signed_url_ttl_seconds: Number(e.target.value) })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>دامنه‌های مجاز Referer (ضد Hotlink، جداشده با کاما):</label>
              <input
                type="text"
                className={styles.formInput}
                style={{ direction: "ltr" }}
                value={referersText}
                onChange={(e) => setReferersText(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`${styles.btn} ${styles.btnDanger}`}
              onClick={handleSaveWatermarkPolicy}
              disabled={savingPolicy}
            >
              🛡️ ذخیره سیاست‌های امنیتی استریم
            </button>
          </div>

          {/* Signed URL Tester */}
          <div className={styles.panelCard}>
            <h3 className={styles.panelTitle}>🧪 ابزار تولید و تست لینک امضاشده HMAC-SHA256</h3>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>سری آموزشی:</label>
              <select className={styles.formSelect} value={signSeries} onChange={(e) => setSignSeries(e.target.value)}>
                <option value="speakout">Speakout</option>
                <option value="aef">American English File (AEF)</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>سطح (Level):</label>
              <input
                type="text"
                className={styles.formInput}
                style={{ direction: "ltr" }}
                value={signLevel}
                onChange={(e) => setSignLevel(e.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>نام فایل ویدیو:</label>
              <input
                type="text"
                className={styles.formInput}
                style={{ direction: "ltr" }}
                value={signFile}
                onChange={(e) => setSignFile(e.target.value)}
              />
            </div>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => void handleTestSignUrl()}>
              🔑 تولید لینک امضاشده موقت
            </button>

            {signedResult && (
              <div className={styles.logConsole}>
                {`SIGNED URL:\n${signedResult.signed_url}\n\nEXPIRES AT (UNIX): ${signedResult.exp}`}
              </div>
            )}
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
