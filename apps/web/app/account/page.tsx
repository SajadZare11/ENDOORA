"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { FormDialog as AccountDialog } from "@/components/FormDialog";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./account.module.css";
import CartoonAvatar from "../../components/avatar/CartoonAvatar";
import AvatarStudioWizard from "../../components/avatar/AvatarStudioWizard";
import {
  type CartoonAvatarConfig,
  CARTOON_AVATAR_CHANGE_EVENT,
  getDefaultAvatarConfig,
  getStoredCartoonAvatar,
  setStoredCartoonAvatar,
} from "../../lib/cartoon-avatar";
import {
  STUDENT_AVATARS,
  type StudentAvatar,
  getAvatarById,
  getStoredAvatarId,
  setStoredAvatarId,
} from "../../lib/student-avatars";
import {
  apiErrorMessages,
  endooraApi,
  endooraFetch,
  type EndooraLocale,
} from "../../lib/endoora-api";
import { triggerDataExport, updatePrivacyPreferences } from "@/lib/privacy-ops";
import { clearActiveUser, setActiveUserId } from "../../lib/client-storage";

export type AccountTab =
  | "avatar"
  | "profile"
  | "plan"
  | "usage"
  | "wallet"
  | "security"
  | "notifications"
  | "data";

const ACCOUNT_LABELS: Record<AccountTab, string> = {
  avatar: "ساخت آواتار",
  profile: "پروفایل",
  plan: "اشتراک و پلن",
  usage: "آمار و کارنامه",
  wallet: "کیف پول و تراکنش",
  security: "امنیت و نشست",
  notifications: "اعلان‌ها",
  data: "داده‌های من",
};

const WEEKDAYS = [
  { id: "saturday", label: "شنبه" },
  { id: "sunday", label: "یکشنبه" },
  { id: "monday", label: "دوشنبه" },
  { id: "tuesday", label: "سه‌شنبه" },
  { id: "wednesday", label: "چهارشنبه" },
  { id: "thursday", label: "پنج‌شنبه" },
  { id: "friday", label: "جمعه" },
];

interface AccountSummaryResponse {
  account: {
    id: number | string;
    email: string;
    phone?: string;
    phone_verified?: boolean;
    role: string;
    preferred_locale: EndooraLocale;
    capabilities?: Record<string, boolean>;
    is_premium?: boolean;
  };
  profile?: {
    id?: number | string;
    goal?: string;
    age_band?: string;
    current_estimate?: string;
    preferred_daily_minutes?: number;
    preferred_days?: string[];
    timezone?: string;
    public_name?: string;
    bio?: string;
    city?: string;
    completeness_percent?: number;
  } | null;
  profile_completeness?: number;
  session?: {
    current: boolean;
    session_fingerprint: string | null;
    expires_at: string | null;
  };
  data_controls?: {
    latest_export?: {
      id: string;
      status: string;
      requested_at: string;
    } | null;
    latest_deletion_request?: {
      id: number | string;
      status: string;
      requested_at: string;
      scheduled_for: string;
    } | null;
  };
}

interface PlanRecord {
  id: string;
  code: string;
  name_fa: string;
  name_en: string;
  price_toman: number;
  duration_days: number;
  description_fa?: string;
  features_fa?: string[];
}

interface InvoiceRecord {
  id: string;
  title?: string;
  description?: string;
  amount_toman: number;
  ref_id?: string;
  authority?: string;
  gateway?: string;
  status: string;
  created_at: string;
}

interface NotificationRecord {
  id: string;
  category?: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

interface SupportTicketRecord {
  id: string;
  category: string;
  category_display?: string;
  title: string;
  status: string;
  status_display?: string;
  created_at: string;
}

function formatToman(amount: number): string {
  return `${Math.round(amount).toLocaleString("fa-IR")} تومان`;
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("fa-IR");
  } catch {
    return iso;
  }
}

export default function AccountPage() {
  return <Suspense fallback={<p role="status">در حال دریافت اطلاعات حساب…</p>}><AccountContent /></Suspense>;
}

function AccountContent() {
  const router = useRouter();
  const requestedTab = useSearchParams().get("tab");
  const activeTab = requestedTab && Object.hasOwn(ACCOUNT_LABELS, requestedTab) ? requestedTab as AccountTab : "profile";
  const [reload, setReload] = useState(0);
  const [billingIncomplete, setBillingIncomplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [summary, setSummary] = useState<AccountSummaryResponse | null>(null);
  const [locale, setLocale] = useState<EndooraLocale>("fa");

  // Editable learner/teacher profile fields (backed by /profiles/learner/ or /profiles/teacher/)
  const [goalInput, setGoalInput] = useState("");
  const [dailyMinutesInput, setDailyMinutesInput] = useState(20);
  const [studyDaysInput, setStudyDaysInput] = useState<string[]>([]);
  const [estimateInput, setEstimateInput] = useState("");
  const [teacherPublicName, setTeacherPublicName] = useState("");
  const [teacherCity, setTeacherCity] = useState("");
  const [teacherBio, setTeacherBio] = useState("");

  // Avatars
  const [cartoonAvatar, setCartoonAvatar] = useState<CartoonAvatarConfig>(getDefaultAvatarConfig());
  const [selectedAvatar, setSelectedAvatar] = useState<StudentAvatar>(STUDENT_AVATARS[0]);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  // Plans, Wallet, Notifications, Support
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  const [subscriptionSalesOpen, setSubscriptionSalesOpen] = useState(false);
  const [walletBalanceToman, setWalletBalanceToman] = useState<number | null>(null);
  const [topupsOpen, setTopupsOpen] = useState(false);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [activeReceipt, setActiveReceipt] = useState<InvoiceRecord | null>(null);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [notifFilter, setNotifFilter] = useState<string>("all");
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);

  // Forms & Feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: "", next: "", confirm: "" });
  const [pwdFeedback, setPwdFeedback] = useState<string | null>(null);
  const [customTopup, setCustomTopup] = useState("200000");

  const [ticketCategory, setTicketCategory] = useState("technical");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");

  const [exporting, setExporting] = useState(false);
  const [savingDeletion, setSavingDeletion] = useState(false);
  const [refusing, setRefusing] = useState(false);
  const [privacyNotice, setPrivacyNotice] = useState("");
  const [deletePhrase, setDeletePhrase] = useState("");
  const [deleteReason, setDeleteReason] = useState("privacy");
  const [loggingOut, setLoggingOut] = useState(false);

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  }

  function applySummary(data: AccountSummaryResponse) {
    setSummary(data);
    setActiveUserId(String(data.account.id));
    setLocale(data.account.preferred_locale || "fa");
    if (data.profile) {
      setGoalInput(data.profile.goal || "");
      setDailyMinutesInput(data.profile.preferred_daily_minutes ?? 20);
      setStudyDaysInput(data.profile.preferred_days || []);
      setEstimateInput(data.profile.current_estimate || "");
      setTeacherPublicName(data.profile.public_name || "");
      setTeacherCity(data.profile.city || "");
      setTeacherBio(data.profile.bio || "");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const sum = await endooraApi<AccountSummaryResponse>("/profiles/account-summary/", { signal });
        if (signal.aborted) return;
        applySummary(sum);
        setSelectedAvatar(getAvatarById(getStoredAvatarId()));
        setCartoonAvatar(getStoredCartoonAvatar());
        setUnauthenticated(false);

        const [plansRes, walletRes, invRes, notifRes, ticketRes] = await Promise.allSettled([
          endooraApi<{ plans?: PlanRecord[]; subscription_sales_open?: boolean }>("/marketplace/plans/", { signal }),
          endooraApi<{ wallet_topups_open: boolean; wallet?: { balance_toman?: number } }>("/marketplace/wallet/", { signal }),
          endooraApi<{ invoices?: InvoiceRecord[] }>("/marketplace/billing/invoices/", { signal }),
          endooraApi<{ results?: NotificationRecord[] } | NotificationRecord[]>("/notifications/", { signal }),
          endooraApi<{ results?: SupportTicketRecord[] } | SupportTicketRecord[]>("/support/tickets/", { signal }),
        ]);
        if (signal.aborted) return;
        setBillingIncomplete([plansRes, walletRes, invRes].some(r => r.status === "rejected"));
        setWalletBalanceToman(null);
        setTopupsOpen(walletRes.status === "fulfilled" && walletRes.value.wallet_topups_open === true);
        setPlans([]);
        setSubscriptionSalesOpen(false);
        setInvoices([]);
        setNotifications([]);
        setTickets([]);
        if (plansRes.status === "fulfilled") {
          setPlans(plansRes.value.plans || []);
          setSubscriptionSalesOpen(Boolean(plansRes.value.subscription_sales_open));
        }
        if (walletRes.status === "fulfilled" && walletRes.value.wallet) {
          setWalletBalanceToman(Number(walletRes.value.wallet.balance_toman || 0));
        }
        if (invRes.status === "fulfilled") {
          setInvoices(invRes.value.invoices || []);
        }
        if (notifRes.status === "fulfilled") {
          const raw = notifRes.value;
          setNotifications(Array.isArray(raw) ? raw : raw.results || []);
        }
        if (ticketRes.status === "fulfilled") {
          const raw = ticketRes.value;
          setTickets(Array.isArray(raw) ? raw : raw.results || []);
        }
      } catch (err: unknown) {
        if (signal.aborted) return;
        const status = (err as { status?: number })?.status;
        if (status === 401 || status === 403) {
          setUnauthenticated(true);
        } else {
          setLoadError(apiErrorMessages(err, "fa").join(" "));
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    if (requestedTab === "library" || requestedTab === "downloads") router.replace("/books");
  }, [requestedTab, router]);

  useEffect(() => {
    function handleCartoonChange(e: Event) {
      const detail = (e as CustomEvent<{ config?: CartoonAvatarConfig }>).detail;
      setCartoonAvatar(detail?.config || getStoredCartoonAvatar());
    }
    window.addEventListener(CARTOON_AVATAR_CHANGE_EVENT, handleCartoonChange);
    return () => window.removeEventListener(CARTOON_AVATAR_CHANGE_EVENT, handleCartoonChange);
  }, []);

  function refreshAccountData() {
    setLoadError(null);
    setLoading(true);
    setReload(value => value + 1);
  }

  function handleTabChange(tab: AccountTab) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url.toString());
  }

  function handleSelectAvatar(avatar: StudentAvatar) {
    setSelectedAvatar(avatar);
    setStoredAvatarId(avatar.id);
    setShowAvatarModal(false);
    showToast(`نماد پروفایل شما به «${avatar.name_fa} ${avatar.symbol}» تغییر یافت.`);
  }

  function handleToggleDay(dayId: string) {
    setStudyDaysInput((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId],
    );
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!summary) return;
    setSaving(true);
    try {
      await endooraApi("/auth/me/", {
        method: "PATCH",
        json: { preferred_locale: locale },
      });

      if (summary.account.role === "learner") {
        await endooraApi("/profiles/learner/", {
          method: "PATCH",
          json: {
            goal: goalInput.trim(),
            current_estimate: estimateInput.trim(),
            preferred_daily_minutes: Number(dailyMinutesInput) || 20,
            preferred_days: studyDaysInput,
          },
        });
      } else if (summary.account.role === "teacher") {
        await endooraApi("/profiles/teacher/", {
          method: "PATCH",
          json: {
            public_name: teacherPublicName.trim(),
            city: teacherCity.trim(),
            bio: teacherBio.trim(),
          },
        });
      }

      const fresh = await endooraApi<AccountSummaryResponse>("/profiles/account-summary/");
      applySummary(fresh);
      showToast("اطلاعات پروفایل و تنظیمات حساب با موفقیت در سرور ذخیره شد.");
    } catch (err) {
      showToast(apiErrorMessages(err, locale).join(" "));
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPwdFeedback(null);
    if (!pwdForm.current || !pwdForm.next || !pwdForm.confirm) {
      setPwdFeedback("لطفاً تمام فیلدهای رمز عبور را تکمیل کنید.");
      return;
    }
    if (pwdForm.next !== pwdForm.confirm) {
      setPwdFeedback("رمز عبور جدید با تکرار آن مطابقت ندارد.");
      return;
    }
    if (pwdForm.next.length < 8) {
      setPwdFeedback("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    try {
      await endooraApi("/auth/password/change/", {
        method: "POST",
        json: {
          current_password: pwdForm.current,
          new_password: pwdForm.next,
        },
      });
      setPwdForm({ current: "", next: "", confirm: "" });
      showToast("کلمه عبور حساب شما با موفقیت در سرور تغییر یافت.");
    } catch (err) {
      setPwdFeedback(apiErrorMessages(err, locale).join(" "));
    }
  }

  async function handleLogoutCurrentSession() {
    setLoggingOut(true);
    try {
      await endooraApi("/auth/logout/", { method: "POST" });
      clearActiveUser();
      router.replace("/auth/login");
    } catch {
      setLoggingOut(false);
      showToast("خروج تأیید نشد. دوباره تلاش کنید.");
    }
  }

  function handleInitiateTopup() {
    const amount = Number(customTopup);
    if (!Number.isSafeInteger(amount * 10) || !Number.isInteger(amount) || amount < 10000) {
      showToast("مبلغ شارژ باید عدد صحیح و حداقل ۱۰٬۰۰۰ تومان باشد.");
      return;
    }
    router.push(`/checkout?order_type=wallet_topup&amount=${amount}`);
  }

  async function handleMarkAllRead() {
    try {
      await endooraApi("/notifications/read-all/", { method: "POST" });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      showToast("همه اعلان‌ها به عنوان خوانده‌شده علامت‌گذاری شدند.");
    } catch (err) {
      showToast(apiErrorMessages(err, locale).join(" "));
    }
  }

  async function handleRequestDataExport() {
    if (exporting) return;
    setExporting(true);
    try {
      const req = await triggerDataExport();
      if (!req.id || req.status !== "completed") throw new Error("Export unavailable");
      const response = await endooraFetch(`/privacy/export/${req.id}/download/`);
      if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
        throw new Error("Download unavailable");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `endoora-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("دانلود خروجی داده‌ها آغاز شد.");
      const fresh = await endooraApi<AccountSummaryResponse>("/profiles/account-summary/");
      setSummary(fresh);
    } catch {
      showToast("دانلود یا به‌روزرسانی وضعیت تأیید نشد. پوشه دانلود را بررسی کنید.");
    } finally {
      setExporting(false);
    }
  }

  async function refuseOptionalProcessing() {
    setRefusing(true);
    setPrivacyNotice("");
    try {
      const saved = await updatePrivacyPreferences({
        analytics_processing: false,
        ai_model_training_telemetry: false,
        marketing_communications: false,
      });
      if (saved.analytics_processing !== false || saved.ai_model_training_telemetry !== false ||
          saved.marketing_communications !== false) throw new Error("Preference not confirmed");
      setPrivacyNotice("مخالفت شما با هر سه مورد ثبت شد.");
    } catch {
      setPrivacyNotice("ثبت انتخاب تأیید نشد. دوباره تلاش کنید.");
    } finally {
      setRefusing(false);
    }
  }

  async function handleSendTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    try {
      const created = await endooraApi<SupportTicketRecord>("/support/tickets/", {
        method: "POST",
        json: {
          category: ticketCategory,
          title: ticketSubject.trim(),
          description: ticketMessage.trim(),
        },
      });
      setTickets((prev) => [created, ...prev]);
      setTicketSubject("");
      setTicketMessage("");
      showToast("تیکت پشتیبانی با موفقیت در سامانه ثبت شد.");
    } catch (err) {
      showToast(apiErrorMessages(err, locale).join(" "));
    }
  }

  const pendingDelete = Boolean(
    summary?.data_controls?.latest_deletion_request &&
      summary.data_controls.latest_deletion_request.status === "pending",
  );

  async function handleDeletionAction(e: React.FormEvent) {
    e.preventDefault();
    if (savingDeletion) return;
    setSavingDeletion(true);
    try {
      if (pendingDelete) {
        await endooraApi("/auth/deletion-request/cancel/", {
          method: "POST",
          json: { confirm: deletePhrase },
        });
        showToast("درخواست حذف حساب لغو شد و حساب شما فعال باقی ماند.");
      } else {
        await endooraApi("/auth/deletion-request/", {
          method: "POST",
          json: {
            confirm: deletePhrase,
            reason_code: deleteReason,
          },
        });
        showToast("درخواست زمان‌بندی‌شده حذف حساب ثبت شد.");
      }
      setDeletePhrase("");
      const fresh = await endooraApi<AccountSummaryResponse>("/profiles/account-summary/");
      applySummary(fresh);
    } catch (err) {
      showToast(apiErrorMessages(err, locale).join(" "));
    } finally {
      setSavingDeletion(false);
    }
  }

  const completenessPercent = useMemo(() => {
    return summary?.profile_completeness ?? 0;
  }, [summary]);

  if (loading) {
    return (
      <div className={styles.container} dir="rtl">
        <div className={styles.cardSection}>
          <p role="status">در حال دریافت اطلاعات واقعی حساب کاربری...</p>
        </div>
      </div>
    );
  }

  if (unauthenticated) {
    return (
      <div className={styles.container} dir="rtl">
        <section className={styles.cardSection}>
          <h1 className={styles.sectionTitle}>ورود به حساب کاربری</h1>
          <p className={styles.sectionSubtitle}>
            برای مشاهده و مدیریت پروفایل، نشست‌های امنیتی، کیف پول و کنترل داده‌ها ابتدا وارد حساب خود شوید.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", flexWrap: "wrap" }}>
            <Link href="/auth/login" className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}>
              ورود به حساب کاربری
            </Link>
            <Link href="/auth/register" className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}>
              ثبت‌نام حساب جدید
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (loadError || !summary) {
    return (
      <div className={styles.container} dir="rtl">
        <section className={styles.cardSection}>
          <h1 className={styles.sectionTitle}>خطا در بارگذاری حساب کاربری</h1>
          <p className={styles.sectionSubtitle}>{loadError || "اطلاعات حساب در دسترس نیست."}</p>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
            onClick={() => void refreshAccountData()}
          >
            تلاش مجدد
          </button>
        </section>
      </div>
    );
  }

  const displayName =
    summary.profile?.public_name || summary.account.email.split("@")[0] || "کاربر ایندورا";

  return (
    <div className={styles.container} dir="rtl">
      {/* Hero Header */}
      <section className={styles.heroCard} aria-label="مشخصات حساب کاربری">
        <div className={styles.heroLeft}>
          <div className={styles.avatarContainer}>
            <div
              className={styles.avatarCircle}
              style={{ background: "transparent", boxShadow: "none", cursor: "pointer", padding: 0 }}
              onClick={() => handleTabChange("avatar")}
              title="ویرایش آواتار"
            >
              <CartoonAvatar config={cartoonAvatar} size={88} rounded bordered />
              <span className={styles.avatarBadgeOverlay}>
                <span>★</span> آواتار
              </span>
            </div>
            <button
              type="button"
              className={styles.changeAvatarBtn}
              onClick={() => handleTabChange("avatar")}
            >
              🎨 ویرایش آواتار
            </button>
          </div>

          <div className={styles.heroInfo}>
            <div className={styles.heroNameRow}>
              <h1 className={styles.studentName}>{displayName}</h1>
              {summary.account.is_premium && (
                <span className={styles.vipBadge}>⭐ اشتراک ویژه فعال</span>
              )}
            </div>
            <div className={styles.heroMetaRow}>
              <span className={styles.metaItem} dir="ltr">
                ✉️ {summary.account.email}
              </span>
              {summary.account.phone && (
                <>
                  <span>•</span>
                  <span className={styles.metaItem}>
                    📱 {summary.account.phone}
                    {summary.account.phone_verified && " (تأییدشده ✓)"}
                  </span>
                </>
              )}
              <span>•</span>
              <span className={styles.metaItem}>نقش: {summary.account.role}</span>
            </div>
          </div>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.completenessBox}>
            <div className={styles.completenessHeader}>
              <span>تکمیل پروفایل</span>
              <strong>{completenessPercent}٪</strong>
            </div>
            <div className={styles.completenessTrack}>
              <div className={styles.completenessFill} style={{ width: `${completenessPercent}%` }} />
            </div>
          </div>
        </div>
      </section>

      {toastMessage && (
        <div className={styles.toastBanner} role="alert">
          <span>🔔</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className={styles.tabsBar} aria-label="بخش‌های حساب کاربری">
        {(Object.keys(ACCOUNT_LABELS) as AccountTab[]).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            className={`${styles.tabBtn} ${activeTab === tabKey ? styles.tabBtnActive : ""}`}
            aria-current={activeTab === tabKey ? "page" : undefined}
            onClick={() => handleTabChange(tabKey)}
          >
            <span>{ACCOUNT_LABELS[tabKey]}</span>
          </button>
        ))}
      </nav>

      {billingIncomplete && (activeTab === "wallet" || activeTab === "plan") && (
        <p role="alert">اطلاعات مالی کامل دریافت نشد.
          <button type="button" onClick={refreshAccountData}>تلاش دوباره</button>
        </p>
      )}

      {activeTab === "avatar" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>استودیوی آواتار اختصاصی</h2>
                <p className={styles.sectionSubtitle}>
                  آواتار فعلی شما: {selectedAvatar.symbol} {selectedAvatar.name_fa}
                </p>
              </div>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                onClick={() => setShowAvatarModal(true)}
              >
                تغییر نماد پروفایل
              </button>
            </div>
            <AvatarStudioWizard
              studentName={summary?.profile?.public_name || summary?.account?.email || "زبان‌آموز"}
              onSaveSuccess={(cfg: CartoonAvatarConfig) => {
                setCartoonAvatar(cfg);
                setStoredCartoonAvatar(cfg);
                showToast("طراحی آواتار با موفقیت ذخیره شد.");
              }}
            />
          </div>
        </div>
      )}

      {/* Tab: Profile */}
      {activeTab === "profile" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>{ACCOUNT_LABELS.profile}</h2>
                <p className={styles.sectionSubtitle}>
                  اطلاعات هویتی و برنامه مطالعه خود را مستقیماً در سرور ذخیره کنید.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div style={{ display: "grid", gap: "1rem", maxWidth: "38rem" }}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>زبان رابط کاربری</label>
                  <select
                    className={styles.formInput}
                    value={locale}
                    onChange={(e) => setLocale(e.target.value as EndooraLocale)}
                  >
                    <option value="fa">فارسی (FA)</option>
                    <option value="en">English (EN)</option>
                  </select>
                </div>

                {summary.account.role === "teacher" ? (
                  <>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>نام نمایشی مدرس</label>
                      <input
                        className={styles.formInput}
                        value={teacherPublicName}
                        onChange={(e) => setTeacherPublicName(e.target.value)}
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>شهر</label>
                      <input
                        className={styles.formInput}
                        value={teacherCity}
                        onChange={(e) => setTeacherCity(e.target.value)}
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>معرفی تخصصی</label>
                      <textarea
                        rows={4}
                        className={styles.formTextarea}
                        value={teacherBio}
                        onChange={(e) => setTeacherBio(e.target.value)}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>هدف یادگیری</label>
                      <input
                        className={styles.formInput}
                        value={goalInput}
                        onChange={(e) => setGoalInput(e.target.value)}
                        placeholder="مثال: ielts، final_exam_20، general_english"
                      />
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>تخمین سطح فعلی</label>
                      <input
                        className={styles.formInput}
                        value={estimateInput}
                        onChange={(e) => setEstimateInput(e.target.value)}
                        placeholder="A1 / A2 / B1 / B2"
                      />
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>مدت مطالعه روزانه (دقیقه)</label>
                      <input
                        type="number"
                        min={5}
                        max={240}
                        className={styles.formInput}
                        value={dailyMinutesInput}
                        onChange={(e) => setDailyMinutesInput(Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>روزهای فعال مطالعه</label>
                      <div className={styles.pillsRow}>
                        {WEEKDAYS.map((day) => (
                          <button
                            key={day.id}
                            type="button"
                            className={`${styles.pillBtn} ${
                              studyDaysInput.includes(day.id) ? styles.pillBtnActive : ""
                            }`}
                            onClick={() => handleToggleDay(day.id)}
                          >
                            {day.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                  disabled={saving}
                  style={{ alignSelf: "flex-start" }}
                >
                  {saving ? "در حال ذخیره..." : "ذخیره تنظیمات در سرور"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tab: Plan */}
      {activeTab === "plan" && (
        <div className={styles.tabContent}>
          <div className={styles.planActiveBanner}>
            <div>
              <h2 style={{ margin: "0 0 0.25rem 0" }}>
                {summary.account.is_premium ? "⭐ اشتراک ویژه فعال" : "حساب استاندارد رایگان"}
              </h2>
              <p style={{ margin: 0, opacity: 0.92 }}>
                وضعیت فروش اشتراک درگاه زرین‌پال: {subscriptionSalesOpen ? "باز و فعال" : "موقتا بسته"}
              </p>
            </div>
          </div>

          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>پلن‌های رسمی موجود در سرور</h2>
            {billingIncomplete && plans.length === 0 ? <p>اطلاعات پلن‌ها کامل نیست.</p> : plans.length === 0 ? (
              <p className={styles.sectionSubtitle}>در حال حاضر پلن فعالی در سرور تعریف نشده است.</p>
            ) : (
              <div className={styles.planTierCards}>
                {plans.map((p) => (
                  <div key={p.id} className={styles.tierCard}>
                    <h3 className={styles.tierTitle}>{p.name_fa || p.name_en}</h3>
                    <div className={styles.tierPrice}>
                      {p.price_toman > 0 ? formatToman(p.price_toman) : "رایگان"} · {p.duration_days} روز
                    </div>
                    {p.description_fa && <p>{p.description_fa}</p>}
                    <button
                      type="button"
                      className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                      onClick={() => router.push(`/checkout?order_type=subscription_plan&plan_id=${encodeURIComponent(p.id)}`)}
                      disabled={!subscriptionSalesOpen || !(p.price_toman > 0)}
                    >
                      {p.price_toman > 0 ? "بررسی و پرداخت اشتراک" : "بدون نیاز به پرداخت"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Usage */}
      {activeTab === "usage" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>وضعیت پیشرفت و کارنامه واقعی</h2>
            <p className={styles.sectionSubtitle}>
              برای مشاهده دقیق شاخص‌های مهارتی، پرونده‌های آیلتس و گزارش مرور واژگان به داشبورد یادگیری مراجعه کنید.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem" }}>
              <Link href="/dashboard" className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}>
                داشبورد یادگیری
              </Link>
              <Link href="/progress" className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}>
                کارنامه جامع مهارت‌ها
              </Link>
              <Link href="/mistakes" className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}>
                ژنوم اشتباهات
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Wallet & Billing */}
      {activeTab === "wallet" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>موجودی کیف پول: {walletBalanceToman === null ? "در دسترس نیست" : formatToman(walletBalanceToman)}</h2>
            {topupsOpen ? (
              <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", maxWidth: "26rem", flexWrap: "wrap" }}>
                <input
                  type="number"
                  aria-label="مبلغ شارژ به تومان" min={10000} step={1}
                  className={styles.formInput}
                  value={customTopup}
                  onChange={(e) => setCustomTopup(e.target.value)}
                  placeholder="مبلغ به تومان"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                  disabled={walletBalanceToman === null}
                  onClick={handleInitiateTopup}
                >
                  شارژ از طریق زرین‌پال
                </button>
              </div>
            ) : walletBalanceToman !== null && <p role="status">شارژ کیف پول فعلاً فعال نیست.</p>}
          </div>

          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>تاریخچه فاکتورها و تراکنش‌های ثبت‌شده</h2>
            {billingIncomplete && invoices.length === 0 ? <p>تاریخچه کامل در دسترس نیست.</p> : invoices.length === 0 ? (
              <p className={styles.sectionSubtitle}>هنوز تراکنش مالی برای این حساب ثبت نشده است.</p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.customTable}>
                  <thead>
                    <tr>
                      <th>شرح</th>
                      <th>تاریخ</th>
                      <th>مبلغ</th>
                      <th>کد مرجع</th>
                      <th>وضعیت</th>
                      <th>رسید</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td>{inv.title || inv.description || "تراکنش ایندورا"}</td>
                        <td>{formatDate(inv.created_at)}</td>
                        <td>{formatToman(inv.amount_toman)}</td>
                        <td dir="ltr">{inv.ref_id || inv.authority || inv.id.slice(0, 8)}</td>
                        <td>{inv.status}</td>
                        <td>
                          <button
                            type="button"
                            className={styles.pillBtn}
                            onClick={() => setActiveReceipt(inv)}
                          >
                            مشاهده رسید
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Security & Active Session */}
      {activeTab === "security" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>{ACCOUNT_LABELS.security}</h2>
                <p className={styles.sectionSubtitle}>
                  شناسه اثر نشست فعلی:{" "}
                  <strong dir="ltr">{summary.session?.session_fingerprint || "نامشخص"}</strong> · انقضا:{" "}
                  {formatDate(summary.session?.expires_at)}
                </p>
              </div>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                onClick={() => void handleLogoutCurrentSession()}
                disabled={loggingOut}
              >
                {loggingOut ? "در حال خروج..." : "خروج از نشست فعلی"}
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} style={{ maxWidth: "30rem", marginTop: "1.25rem" }}>
              <div style={{ display: "grid", gap: "0.85rem" }}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>کلمه عبور فعلی</label>
                  <input
                    type="password"
                    dir="ltr"
                    className={styles.formInput}
                    value={pwdForm.current}
                    onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>کلمه عبور جدید</label>
                  <input
                    type="password"
                    dir="ltr"
                    className={styles.formInput}
                    value={pwdForm.next}
                    onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>تکرار کلمه عبور جدید</label>
                  <input
                    type="password"
                    dir="ltr"
                    className={styles.formInput}
                    value={pwdForm.confirm}
                    onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                    required
                  />
                </div>
                {pwdFeedback && (
                  <p style={{ margin: 0, color: "#dc2626", fontWeight: 600 }}>{pwdFeedback}</p>
                )}
                <button
                  type="submit"
                  className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                  style={{ alignSelf: "flex-start" }}
                >
                  به‌روزرسانی رمز عبور
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tab: Notifications */}
      {activeTab === "notifications" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>اعلان‌های حساب</h2>
                <p className={styles.sectionSubtitle}>پیام‌های سیستم و رویدادهای واقعی حساب شما.</p>
              </div>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                onClick={() => void handleMarkAllRead()}
              >
                علامت‌گذاری همه به عنوان خوانده‌شده
              </button>
            </div>

            <div className={styles.pillsRow} style={{ marginBottom: "1rem" }}>
              {[
                { key: "all", label: "همه" },
                { key: "learning", label: "آموزشی" },
                { key: "finance", label: "مالی" },
                { key: "system", label: "سیستم" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`${styles.pillBtn} ${notifFilter === item.key ? styles.pillBtnActive : ""}`}
                  onClick={() => setNotifFilter(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className={styles.notifList}>
              {notifications.filter((n) => notifFilter === "all" || n.category === notifFilter).length === 0 ? (
                <p className={styles.sectionSubtitle}>هیچ اعلان جدیدی وجود ندارد.</p>
              ) : (
                notifications
                  .filter((n) => notifFilter === "all" || n.category === notifFilter)
                  .map((n) => (
                    <div
                      key={n.id}
                      className={`${styles.notifItem} ${!n.is_read ? styles.notifUnread : ""}`}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
                          <strong>{n.title}</strong>
                          <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                            {formatDate(n.created_at)}
                          </span>
                        </div>
                        <p style={{ margin: "0.35rem 0 0" }}>{n.body}</p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: My Data, Export, Support & Guarded Account Deletion */}
      {activeTab === "data" && (
        <div className={styles.tabContent}>
          <div className={styles.cardSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>{ACCOUNT_LABELS.data}</h2>
                <p className={styles.sectionSubtitle}>
                  خروجی رسمی داده‌های حساب از پایگاه داده و مدیریت درخواست حذف حساب.
                </p>
              </div>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                disabled={exporting}
                onClick={() => void handleRequestDataExport()}
              >
                دریافت خروجی داده‌ها (JSON)
              </button>
            </div>
            {summary.data_controls?.latest_export && (
              <p className={styles.sectionSubtitle}>
                آخرین درخواست خروجی: {summary.data_controls.latest_export.status} (
                {formatDate(summary.data_controls.latest_export.requested_at)})
              </p>
            )}
          </div>

          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>حریم خصوصی</h2>
            <p className={styles.sectionSubtitle}>می‌توانید با تحلیل اختیاری فعالیت، استفاده از داده‌ها برای آموزش هوش مصنوعی و پیام‌های تبلیغاتی مخالفت کنید. ذخیره‌سازی ضروری برای کارکرد حساب فعال می‌ماند.</p>
            <button type="button" className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
              disabled={refusing} onClick={() => void refuseOptionalProcessing()}>رد همه موارد اختیاری</button>
            <p role="status">{privacyNotice}</p>
          </div>
          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>پشتیبانی و تیکت‌های من</h2>
            <Link href="/support">پیگیری پیام‌ها، تراکنش‌ها و پیش‌نویس‌های گمشده</Link>
            <form onSubmit={handleSendTicket} style={{ maxWidth: "36rem", display: "grid", gap: "0.85rem" }}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>دسته‌بندی</label>
                <select
                  className={styles.formInput}
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                >
                  <option value="technical">فنی و کاربری</option>
                  <option value="payments">مالی و پرداخت</option>
                  <option value="courses">کلاس و رزرو</option>
                  <option value="other">حقوقی / گزارش محتوا</option>
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>موضوع تیکت</label>
                <input
                  className={styles.formInput}
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  required
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>شرح درخواست</label>
                <textarea
                  rows={4}
                  className={styles.formTextarea}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                style={{ alignSelf: "flex-start" }}
              >
                ثبت تیکت پشتیبانی
              </button>
            </form>

            {tickets.length > 0 && (
              <div className={styles.tableWrap} style={{ marginTop: "1.25rem" }}>
                <table className={styles.customTable}>
                  <thead>
                    <tr>
                      <th>عنوان</th>
                      <th>دسته</th>
                      <th>وضعیت</th>
                      <th>تاریخ ثبت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((t) => (
                      <tr key={t.id}>
                        <td>{t.title}</td>
                        <td>{t.category_display || t.category}</td>
                        <td>{t.status_display || t.status}</td>
                        <td>{formatDate(t.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className={styles.cardSection}>
            <h2 className={styles.sectionTitle}>درخواست حذف حساب کاربری</h2>
            <p className={styles.sectionSubtitle}>
              {pendingDelete
                ? `حساب شما در صف حذف است (${formatDate(summary.data_controls?.latest_deletion_request?.scheduled_for)}). برای لغو، عبارت KEEP را تایپ کنید.`
                : "برای ثبت درخواست زمان‌بندی‌شده حذف حساب، عبارت DELETE را تایپ کرده و تأیید نمایید."}
            </p>
            <form onSubmit={handleDeletionAction} style={{ maxWidth: "28rem", display: "grid", gap: "0.75rem" }}>
              {!pendingDelete && (
                <div className={styles.formField}>
                  <label className={styles.formLabel}>علت درخواست</label>
                  <select
                    className={styles.formInput}
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                  >
                    <option value="privacy">ملاحظات حریم خصوصی</option>
                    <option value="no_longer_needed">عدم نیاز به ادامه استفاده</option>
                    <option value="duplicate_account">حساب تکراری</option>
                  </select>
                </div>
              )}
              <div className={styles.formField}>
                <label className={styles.formLabel}>
                  عبارت تأیید ({pendingDelete ? "KEEP" : "DELETE"})
                </label>
                <input
                  type="text"
                  dir="ltr"
                  className={styles.formInput}
                  pattern={pendingDelete ? "KEEP" : "DELETE"}
                  value={deletePhrase}
                  onChange={(e) => setDeletePhrase(e.target.value)}
                  placeholder={pendingDelete ? "KEEP" : "DELETE"}
                  required
                />
              </div>
              <button
                type="submit"
                className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                disabled={savingDeletion}
                style={{ alignSelf: "flex-start" }}
              >
                {pendingDelete ? "لغو درخواست حذف حساب" : "ثبت درخواست حذف حساب"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Avatar Symbol Picker Modal */}
      {showAvatarModal && (
        <AccountDialog close={() => setShowAvatarModal(false)} title="انتخاب نماد پروفایل">
          <div className={styles.avatarModalCard} dir="rtl">
            <h3 style={{ marginTop: 0 }}>انتخاب نماد پروفایل</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: "0.65rem" }}>
              {STUDENT_AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  className={styles.pillBtn}
                  onClick={() => handleSelectAvatar(av)}
                >
                  <span>{av.symbol}</span> <span>{av.name_fa}</span>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                onClick={() => setShowAvatarModal(false)}
              >
                بستن
              </button>
            </div>
          </div>
        </AccountDialog>
      )}

      {/* Invoice Receipt Modal */}
      {activeReceipt && (
        <AccountDialog close={() => setActiveReceipt(null)} title="رسید رسمی تراکنش">
          <div
            className={`${styles.avatarModalCard} ${styles.receiptModal}`}

            dir="rtl"
          >
            <h3 style={{ marginTop: 0 }}>رسید رسمی تراکنش</h3>
            <div className={styles.receiptRow}>
              <span>عنوان:</span>
              <strong>{activeReceipt.title || activeReceipt.description || "تراکنش"}</strong>
            </div>
            <div className={styles.receiptRow}>
              <span>مبلغ:</span>
              <strong>{formatToman(activeReceipt.amount_toman)}</strong>
            </div>
            <div className={styles.receiptRow}>
              <span>کد مرجع:</span>
              <strong dir="ltr">{activeReceipt.ref_id || activeReceipt.authority || activeReceipt.id}</strong>
            </div>
            <div className={styles.receiptRow}>
              <span>تاریخ:</span>
              <span>{formatDate(activeReceipt.created_at)}</span>
            </div>
            <div className={styles.receiptRow}>
              <span>وضعیت:</span>
              <span>{activeReceipt.status}</span>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", justifyContent: "flex-end" }}>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnSecondary}`}
                onClick={() => window.print()}
              >
                چاپ رسید
              </button>
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                onClick={() => setActiveReceipt(null)}
              >
                بستن
              </button>
            </div>
          </div>
        </AccountDialog>
      )}
    </div>
  );
}
