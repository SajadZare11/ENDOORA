"use client";

import React, { useCallback, useEffect, useState } from "react";
import styles from "./commission-panel.module.css";
import {
  createCommissionRule,
  createTeacherCommissionOverride,
  deleteCommissionRule,
  deleteTeacherCommissionOverride,
  fetchAdminCommissionConfig,
  fetchCommissionAuditLogs,
  fetchCommissionRules,
  fetchFirstSessionWaiverReport,
  fetchTeacherCommissionOverrides,
  formatTehranDateOnly,
  quickAdjustCommissionRate,
  searchAdminTeachers,
  updateAdminCommissionConfig,
  updateCommissionRule,
  updateTeacherCommissionOverride,
  type AdminTeacherLookupItem,
  type CommissionAuditLogItem,
  type CommissionRule,
  type FirstSessionWaiverReport,
  type PlatformCommissionConfig,
  type TeacherCommissionOverrideItem,
} from "@/lib/marketplace";

type PanelSubTab = "rules" | "overrides" | "waivers" | "audit";

export function CommissionManagementPanel() {
  const [subTab, setSubTab] = useState<PanelSubTab>("rules");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Live backend states
  const [config, setConfig] = useState<PlatformCommissionConfig | null>(null);
  const [rules, setRules] = useState<CommissionRule[]>([]);
  const [overrides, setOverrides] = useState<TeacherCommissionOverrideItem[]>([]);
  const [waiversReport, setWaiversReport] = useState<FirstSessionWaiverReport | null>(null);
  const [auditLogs, setAuditLogs] = useState<CommissionAuditLogItem[]>([]);
  const [waiverFilter, setWaiverFilter] = useState<string>("all");

  // Direct rate & simulator state
  const [directRateInput, setDirectRateInput] = useState<string>("5");
  const [adjustReason, setAdjustReason] = useState<string>("");
  const [simPriceToman, setSimPriceToman] = useState<number>(500000);

  // Policy form state
  const [waiverEnabled, setWaiverEnabled] = useState<boolean>(true);
  const [maxCancelReleases, setMaxCancelReleases] = useState<number>(1);
  const [disputeWindowHours, setDisputeWindowHours] = useState<number>(24);
  const [minPayoutToman, setMinPayoutToman] = useState<number>(50000);
  const [splitEnabled, setSplitEnabled] = useState<boolean>(false);
  const [splitProvider, setSplitProvider] =
    useState<PlatformCommissionConfig["split_payment_provider"]>("zarinpal");

  // Commission Rule Modal
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [editingRule, setEditingRule] = useState<CommissionRule | null>(null);
  const [ruleName, setRuleName] = useState("");
  const [ruleProductType, setRuleProductType] = useState("session_1on1");
  const [ruleRate, setRuleRate] = useState<number>(5);
  const [ruleFixedFee, setRuleFixedFee] = useState<number>(0);
  const [rulePriority, setRulePriority] = useState<number>(10);
  const [ruleEffectiveFrom, setRuleEffectiveFrom] = useState<string>("");
  const [ruleEffectiveTo, setRuleEffectiveTo] = useState<string>("");
  const [ruleDescription, setRuleDescription] = useState("");

  // Teacher Override Modal
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherOptions, setTeacherOptions] = useState<AdminTeacherLookupItem[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [overrideRate, setOverrideRate] = useState<number>(3);
  const [overrideFixedFee, setOverrideFixedFee] = useState<number>(0);
  const [overrideEffectiveTo, setOverrideEffectiveTo] = useState<string>("");
  const [overrideReason, setOverrideReason] = useState("");

  const applyLoadedData = useCallback(
    (
      cfgRes: PlatformCommissionConfig,
      rulesRes: CommissionRule[],
      ovRes: TeacherCommissionOverrideItem[],
      waiversRes: FirstSessionWaiverReport,
      logsRes: CommissionAuditLogItem[]
    ) => {
      setConfig(cfgRes);
      setDirectRateInput(String(Number(cfgRes.default_commission_rate_percent)));
      setWaiverEnabled(cfgRes.first_session_waiver_enabled);
      setMaxCancelReleases(cfgRes.max_teacher_cancel_waiver_releases);
      setDisputeWindowHours(cfgRes.dispute_window_hours);
      setMinPayoutToman(Number(cfgRes.minimum_payout_toman));
      setSplitEnabled(cfgRes.split_payment_enabled);
      setSplitProvider(cfgRes.split_payment_provider);

      setRules(rulesRes);
      setOverrides(ovRes);
      setWaiversReport(waiversRes);
      setAuditLogs(logsRes);
    },
    []
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cfgRes, rulesRes, ovRes, waiversRes, logsRes] = await Promise.all([
        fetchAdminCommissionConfig(),
        fetchCommissionRules(),
        fetchTeacherCommissionOverrides(),
        fetchFirstSessionWaiverReport(waiverFilter),
        fetchCommissionAuditLogs(),
      ]);
      applyLoadedData(cfgRes, rulesRes, ovRes, waiversRes, logsRes);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "خطا در دریافت تنظیمات کمیسیون از سرور. مطمئن شوید با حساب ادمین وارد شده‌اید."
      );
    } finally {
      setLoading(false);
    }
  }, [waiverFilter, applyLoadedData]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAdminCommissionConfig(),
      fetchCommissionRules(),
      fetchTeacherCommissionOverrides(),
      fetchFirstSessionWaiverReport(waiverFilter),
      fetchCommissionAuditLogs(),
    ])
      .then(([cfgRes, rulesRes, ovRes, waiversRes, logsRes]) => {
        if (cancelled) return;
        setError(null);
        applyLoadedData(cfgRes, rulesRes, ovRes, waiversRes, logsRes);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "خطا در دریافت تنظیمات کمیسیون از سرور. مطمئن شوید با حساب ادمین وارد شده‌اید."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [waiverFilter, applyLoadedData]);

  const handleQuickAdjust = async (delta: number) => {
    setSaving(true);
    setError(null);
    try {
      const updated = await quickAdjustCommissionRate({
        delta,
        reason: adjustReason.trim() || undefined,
      });
      setConfig(updated);
      setDirectRateInput(String(Number(updated.default_commission_rate_percent)));
      setAdjustReason("");
      setSuccessMsg(
        `نرخ پایه کمیسیون با موفقیت به ${Number(updated.default_commission_rate_percent)}٪ تغییر یافت.`
      );
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در تغییر سریع نرخ کارمزد.");
    } finally {
      setSaving(false);
    }
  };

  const handleSetDirectRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(directRateInput);
    if (Number.isNaN(numeric) || numeric < 0 || numeric > 100) {
      setError("درصد کمیسیون باید عددی بین ۰ تا ۱۰۰ باشد.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await quickAdjustCommissionRate({
        rate_percentage: numeric,
        reason: adjustReason.trim() || undefined,
      });
      setConfig(updated);
      setAdjustReason("");
      setSuccessMsg(`نرخ پایه کمیسیون روی ${numeric}٪ ثبت شد (فقط برای رزروهای جدید اعمال می‌شود).`);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره نرخ جدید.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await updateAdminCommissionConfig({
        first_session_waiver_enabled: waiverEnabled,
        max_teacher_cancel_waiver_releases: maxCancelReleases,
        dispute_window_hours: disputeWindowHours,
        minimum_payout_toman: minPayoutToman,
        split_payment_enabled: splitEnabled,
        split_payment_provider: splitProvider,
        reason: "به‌روزرسانی سیاست‌های تسویه و معافیت جلسه اول از پنل ادمین",
      });
      setConfig(updated);
      setSuccessMsg("تنظیمات معافیت ۰٪ جلسه اول، بازه انتظار و تسهیم درگاه ذخیره شد.");
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره تنظیمات.");
    } finally {
      setSaving(false);
    }
  };

  // Commission Rules Handlers
  const openNewRule = () => {
    setEditingRule(null);
    setRuleName("");
    setRuleProductType("session_1on1");
    setRuleRate(Number(config?.default_commission_rate_percent ?? 5));
    setRuleFixedFee(0);
    setRulePriority(10);
    setRuleEffectiveFrom("");
    setRuleEffectiveTo("");
    setRuleDescription("");
    setShowRuleModal(true);
  };

  const openEditRule = (rule: CommissionRule) => {
    setEditingRule(rule);
    setRuleName(rule.name);
    setRuleProductType(rule.product_type);
    setRuleRate(Number(rule.rate_percentage));
    setRuleFixedFee(rule.fixed_fee_toman);
    setRulePriority(rule.priority);
    setRuleEffectiveFrom(rule.effective_from ? rule.effective_from.slice(0, 16) : "");
    setRuleEffectiveTo(rule.effective_to ? rule.effective_to.slice(0, 16) : "");
    setRuleDescription(rule.description || "");
    setShowRuleModal(true);
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<CommissionRule> = {
        name: ruleName.trim(),
        product_type: ruleProductType,
        rate_percentage: ruleRate,
        fixed_fee_toman: ruleFixedFee,
        priority: rulePriority,
        description: ruleDescription.trim(),
        is_active: editingRule ? editingRule.is_active : true,
        effective_from: ruleEffectiveFrom ? new Date(ruleEffectiveFrom).toISOString() : undefined,
        effective_to: ruleEffectiveTo ? new Date(ruleEffectiveTo).toISOString() : null,
      };
      if (editingRule) {
        await updateCommissionRule(editingRule.id, payload);
        setSuccessMsg("تعرفه کارمزد نوع کلاس با موفقیت ویرایش شد.");
      } else {
        await createCommissionRule(payload);
        setSuccessMsg("تعرفه کارمزد جدید با موفقیت ایجاد شد.");
      }
      setShowRuleModal(false);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره قانون کارمزد.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRule = async (rule: CommissionRule) => {
    setSaving(true);
    setError(null);
    try {
      await updateCommissionRule(rule.id, { is_active: !rule.is_active });
      setSuccessMsg(`قانون «${rule.name}» ${!rule.is_active ? "فعال" : "غیرفعال"} شد.`);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در تغییر وضعیت قانون.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRule = async (rule: CommissionRule) => {
    if (!window.confirm(`آیا از حذف تعرفه «${rule.name}» اطمینان دارید؟`)) return;
    setSaving(true);
    setError(null);
    try {
      await deleteCommissionRule(rule.id);
      setSuccessMsg(`قانون «${rule.name}» حذف شد و در تاریخچه ممیزی ثبت گردید.`);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در حذف قانون.");
    } finally {
      setSaving(false);
    }
  };

  // Teacher Overrides Handlers
  const openNewOverride = async () => {
    setSelectedTeacherId("");
    setOverrideRate(3);
    setOverrideFixedFee(0);
    setOverrideEffectiveTo("");
    setOverrideReason("");
    setTeacherSearch("");
    setShowOverrideModal(true);
    try {
      const list = await searchAdminTeachers("");
      setTeacherOptions(list);
      if (list.length > 0) setSelectedTeacherId(list[0].id);
    } catch {
      setTeacherOptions([]);
    }
  };

  const handleSearchTeachers = async (q: string) => {
    setTeacherSearch(q);
    try {
      const list = await searchAdminTeachers(q);
      setTeacherOptions(list);
      if (list.length > 0 && !list.some((t) => t.id === selectedTeacherId)) {
        setSelectedTeacherId(list[0].id);
      }
    } catch {
      // ignore search error
    }
  };

  const handleCreateOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId) {
      setError("لطفاً یک مدرس انتخاب کنید.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createTeacherCommissionOverride({
        teacher: selectedTeacherId,
        rate_percentage: overrideRate,
        fixed_fee_toman: overrideFixedFee,
        effective_to: overrideEffectiveTo ? new Date(overrideEffectiveTo).toISOString() : null,
        is_active: true,
        reason: overrideReason.trim(),
      });
      setShowOverrideModal(false);
      setSuccessMsg("نرخ کمیسیون اختصاصی مدرس با موفقیت ثبت شد.");
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در ثبت نرخ اختصاصی مدرس.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOverride = async (ov: TeacherCommissionOverrideItem) => {
    setSaving(true);
    setError(null);
    try {
      await updateTeacherCommissionOverride(ov.id, { is_active: !ov.is_active });
      setSuccessMsg(`نرخ اختصاصی ${ov.teacher_name} ${!ov.is_active ? "فعال" : "غیرفعال"} شد.`);
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در به‌روزرسانی نرخ اختصاصی.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOverride = async (ov: TeacherCommissionOverrideItem) => {
    if (!window.confirm(`نرخ اختصاصی ${ov.teacher_name} حذف شود؟`)) return;
    setSaving(true);
    setError(null);
    try {
      await deleteTeacherCommissionOverride(ov.id);
      setSuccessMsg("نرخ اختصاصی مدرس حذف شد.");
      await loadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در حذف نرخ اختصاصی.");
    } finally {
      setSaving(false);
    }
  };

  const currentRateNum = Number(config?.default_commission_rate_percent ?? 5);
  const simCommission = Math.round((simPriceToman * currentRateNum) / 100);
  const simTeacherNet = Math.max(0, simPriceToman - simCommission);

  return (
    <div className={styles.wrapper}>
      {successMsg && (
        <div className={styles.alertSuccess}>
          <span>{successMsg}</span>
          <button type="button" className={styles.secondaryBtn} onClick={() => setSuccessMsg(null)}>
            بستن
          </button>
        </div>
      )}

      {error && (
        <div className={styles.alertError}>
          <span>{error}</span>
          <button type="button" className={styles.secondaryBtn} onClick={() => setError(null)}>
            بستن
          </button>
        </div>
      )}

      {/* Top Grid: Quick Commission Adjuster + Policy Settings */}
      <div className={styles.topGrid}>
        {/* Card 1: Quick Rate Controller */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>کنترل سریع درصد کمیسیون کلاس‌ها</h2>
              <p className={styles.cardSubtitle}>
                تغییر درصد فقط روی رزروهای جدید اعمال می‌شود (نرخ جلسات قبلی در لحظه پرداخت تثبیت شده است).
              </p>
            </div>
          </div>

          <div className={styles.rateHero}>
            <div className={styles.rateDisplay}>
              <span className={styles.rateLabel}>نرخ پایه فعلی پلتفرم</span>
              <span className={styles.rateBigValue}>{currentRateNum}٪</span>
            </div>

            <div className={styles.quickButtons}>
              <button
                type="button"
                className={styles.quickBtn}
                disabled={saving || loading || currentRateNum <= 0}
                onClick={() => handleQuickAdjust(-1)}
              >
                −۱٪
              </button>
              <button
                type="button"
                className={styles.quickBtn}
                disabled={saving || loading || currentRateNum <= 0}
                onClick={() => handleQuickAdjust(-0.5)}
              >
                −۰.۵٪
              </button>
              <button
                type="button"
                className={styles.quickBtn}
                disabled={saving || loading || currentRateNum >= 100}
                onClick={() => handleQuickAdjust(0.5)}
              >
                +۰.۵٪
              </button>
              <button
                type="button"
                className={styles.quickBtn}
                disabled={saving || loading || currentRateNum >= 100}
                onClick={() => handleQuickAdjust(1)}
              >
                +۱٪
              </button>
            </div>
          </div>

          <form onSubmit={handleSetDirectRate} className={styles.directRateForm}>
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={directRateInput}
              onChange={(e) => setDirectRateInput(e.target.value)}
              className={styles.input}
              style={{ width: 95 }}
              aria-label="درصد دقیق کمیسیون"
            />
            <input
              type="text"
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              placeholder="علت تغییر (اختیاری برای ثبت در تاریخچه)"
              className={styles.input}
              style={{ flex: 1, minWidth: 150 }}
            />
            <button type="submit" className={styles.primaryBtn} disabled={saving || loading}>
              {saving ? "در حال ثبت..." : "ثبت درصد"}
            </button>
          </form>

          {/* Live Simulator */}
          <div className={styles.simulatorBox}>
            <div className={styles.simHeader}>
              <span>شبیه‌ساز زنده درآمد روی قیمت کلاس:</span>
              <input
                type="number"
                min={0}
                step={50000}
                value={simPriceToman}
                onChange={(e) => setSimPriceToman(Math.max(0, Number(e.target.value) || 0))}
                className={styles.input}
                style={{ width: 140 }}
                aria-label="قیمت نمونه کلاس به تومان"
              />
            </div>
            <div className={styles.simMetrics}>
              <div className={styles.simMetric}>
                <span className={styles.simMetricLabel}>پرداختی زبان‌آموز</span>
                <span className={styles.simMetricValue}>{simPriceToman.toLocaleString("fa-IR")} ت</span>
              </div>
              <div className={styles.simMetric}>
                <span className={styles.simMetricLabel}>سهم پلتفرم ({currentRateNum}٪)</span>
                <span className={styles.simMetricValue} style={{ color: "#047857" }}>
                  {simCommission.toLocaleString("fa-IR")} ت
                </span>
              </div>
              <div className={styles.simMetric}>
                <span className={styles.simMetricLabel}>دریافتی خالص معلم</span>
                <span className={styles.simMetricValue} style={{ color: "#1d4ed8" }}>
                  {simTeacherNet.toLocaleString("fa-IR")} ت
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Card 2: Anti-Abuse First-Session Waiver, Dispute Window & Split Payment */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>قانون معافیت ۰٪ جلسه اول، بازه تسویه و تسهیم درگاه</h2>
              <p className={styles.cardSubtitle}>
                اولویت نرخ: ۱) معافیت ۰٪ اولین جلسه زوج معلم-زبان‌آموز ← ۲) نرخ اختصاصی معلم ← ۳) تعرفه نوع کلاس ← ۴) نرخ پایه.
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePolicies} className={styles.policyList}>
            <label className={styles.toggleRow}>
              <div className={styles.toggleInfo}>
                <span className={styles.toggleTitle}>معافیت ۰٪ برای اولین جلسه هر زوج (معلم، زبان‌آموز)</span>
                <span className={styles.toggleHint}>
                  با قفل یکتای دیتابیس روی شناسه معلم و زبان‌آموز؛ فقط یک‌بار اعمال می‌شود (لغو توسط زبان‌آموز سهمیه را مصرف می‌کند).
                </span>
              </div>
              <input
                type="checkbox"
                checked={waiverEnabled}
                onChange={(e) => setWaiverEnabled(e.target.checked)}
                style={{ width: 20, height: 20 }}
              />
            </label>

            <div className={styles.policyGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>بازه انتظار اعتراض (۰ تا ۷۲ ساعت)</label>
                <input
                  type="number"
                  min={0}
                  max={72}
                  value={disputeWindowHours}
                  onChange={(e) => setDisputeWindowHours(Math.max(0, Math.min(72, Number(e.target.value) || 0)))}
                  className={styles.input}
                />
                <span className={styles.subText}>عدد ۰ یعنی آزادسازی آنی پس از پایان کلاس</span>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>حداقل برداشت شبا (تومان)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={minPayoutToman}
                  onChange={(e) => setMinPayoutToman(Math.max(0, Number(e.target.value) || 0))}
                  className={styles.input}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>سقف بازگشت ۰٪ در لغو معلم</label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  value={maxCancelReleases}
                  onChange={(e) => setMaxCancelReleases(Math.max(0, Math.min(5, Number(e.target.value) || 0)))}
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.toggleRow}>
              <div className={styles.toggleInfo}>
                <span className={styles.toggleTitle}>آماده‌سازی تسهیم خودکار درگاه (Split Payment)</span>
                <span className={styles.toggleHint}>
                  ذخیره متادیتای شبا تأییدشده معلم و سهم تفکیکی روی هر اسکرو جهت اتصال به تسهیم زرین‌پال/زیبال.
                </span>
              </div>
              <input
                type="checkbox"
                checked={splitEnabled}
                onChange={(e) => setSplitEnabled(e.target.checked)}
                style={{ width: 20, height: 20 }}
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>درگاه هدف تسهیم</label>
                <select
                  value={splitProvider}
                  onChange={(e) =>
                    setSplitProvider(e.target.value as PlatformCommissionConfig["split_payment_provider"])
                  }
                  className={styles.input}
                >
                  <option value="zarinpal">زرین‌پال (تسهیم)</option>
                  <option value="zibal">زیبال (تسهیم)</option>
                  <option value="vandar">وندار (تسهیم)</option>
                  <option value="manual_paya">تسویه دستی پایا / شبا</option>
                </select>
              </div>
              <div className={styles.fieldGroup} style={{ justifyContent: "flex-end" }}>
                <button type="submit" className={styles.primaryBtn} disabled={saving || loading}>
                  {saving ? "در حال ذخیره..." : "ذخیره تنظیمات سیاست مالی"}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>

      {/* Bottom Card: Sub-tabs for Rules, Teacher Overrides, Waivers Monitor, Audit Logs */}
      <section className={styles.card}>
        <div className={styles.subTabBar}>
          <button
            type="button"
            className={`${styles.subTabBtn} ${subTab === "rules" ? styles.subTabBtnActive : ""}`}
            onClick={() => setSubTab("rules")}
          >
            تعرفه‌های نوع کلاس ({rules.length})
          </button>
          <button
            type="button"
            className={`${styles.subTabBtn} ${subTab === "overrides" ? styles.subTabBtnActive : ""}`}
            onClick={() => setSubTab("overrides")}
          >
            نرخ اختصاصی مدرسان ({overrides.length})
          </button>
          <button
            type="button"
            className={`${styles.subTabBtn} ${subTab === "waivers" ? styles.subTabBtnActive : ""}`}
            onClick={() => setSubTab("waivers")}
          >
            پایش معافیت ۰٪ جلسه اول ({waiversReport?.summary.total_count ?? 0})
          </button>
          <button
            type="button"
            className={`${styles.subTabBtn} ${subTab === "audit" ? styles.subTabBtnActive : ""}`}
            onClick={() => setSubTab("audit")}
          >
            تاریخچه ممیزی تغییرات ({auditLogs.length})
          </button>
        </div>

        {/* SUB-TAB 1: Product-type Commission Rules */}
        {subTab === "rules" && (
          <div style={{ marginTop: "1rem" }}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.cardTitle}>تعرفه‌های کمیسیون به تفکیک نوع کلاس و بازه کمپین</h3>
                <p className={styles.cardSubtitle}>
                  می‌توانید برای جلسه خصوصی، گروهی، ماک آیلتس یا کمپین‌های زمان‌دار نرخ متفاوت تعیین کنید.
                </p>
              </div>
              <button type="button" className={styles.primaryBtn} onClick={openNewRule}>
                + افزودن تعرفه جدید
              </button>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>عنوان تعرفه</th>
                    <th>نوع کلاس</th>
                    <th>درصد کارمزد</th>
                    <th>کارمزد ثابت</th>
                    <th>اولویت</th>
                    <th>بازه اعتبار</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", color: "#64748b", padding: "1.5rem" }}>
                        قانون اختصاصی تعریف نشده است؛ نرخ پایه سراسری ({currentRateNum}٪) اعمال می‌شود.
                      </td>
                    </tr>
                  ) : (
                    rules.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <strong>{r.name}</strong>
                          {r.description && <div className={styles.subText}>{r.description}</div>}
                        </td>
                        <td>{r.product_type_display}</td>
                        <td>
                          <strong>{Number(r.rate_percentage)}٪</strong>
                        </td>
                        <td>
                          {r.fixed_fee_toman > 0 ? `${r.fixed_fee_toman.toLocaleString("fa-IR")} ت` : "ندارد"}
                        </td>
                        <td>{r.priority}</td>
                        <td>
                          <div>از {formatTehranDateOnly(r.effective_from)}</div>
                          {r.effective_to && (
                            <div className={styles.subText}>تا {formatTehranDateOnly(r.effective_to)}</div>
                          )}
                        </td>
                        <td>
                          <span className={r.is_active ? styles.badgeActive : styles.badgeInactive}>
                            {r.is_active ? "فعال" : "غیرفعال"}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionRow}>
                            <button type="button" className={styles.secondaryBtn} onClick={() => openEditRule(r)}>
                              ویرایش
                            </button>
                            <button type="button" className={styles.secondaryBtn} onClick={() => handleToggleRule(r)}>
                              {r.is_active ? "غیرفعال" : "فعال"}
                            </button>
                            <button type="button" className={styles.dangerBtn} onClick={() => handleDeleteRule(r)}>
                              حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: Per-Teacher Overrides */}
        {subTab === "overrides" && (
          <div style={{ marginTop: "1rem" }}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.cardTitle}>درصد کمیسیون اختصاصی برای مدرسان خاص</h3>
                <p className={styles.cardSubtitle}>
                  برای اساتید ویژه، همکاران کلیدی یا قراردادهای خاص می‌توانید درصد متفاوتی (مثلاً ۳٪ یا ۰٪) ثبت کنید.
                </p>
              </div>
              <button type="button" className={styles.primaryBtn} onClick={openNewOverride}>
                + تعیین نرخ اختصاصی مدرس
              </button>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>مدرس</th>
                    <th>درصد اختصاصی</th>
                    <th>کارمزد ثابت</th>
                    <th>علت / قرارداد</th>
                    <th>انقضا</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {overrides.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", color: "#64748b", padding: "1.5rem" }}>
                        هنوز نرخ اختصاصی برای هیچ مدرسی ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    overrides.map((ov) => (
                      <tr key={ov.id}>
                        <td>
                          <strong>{ov.teacher_name}</strong>
                          <div className={styles.subText}>{ov.teacher_email}</div>
                        </td>
                        <td>
                          <strong>{Number(ov.rate_percentage)}٪</strong>
                        </td>
                        <td>
                          {ov.fixed_fee_toman > 0 ? `${ov.fixed_fee_toman.toLocaleString("fa-IR")} ت` : "ندارد"}
                        </td>
                        <td>{ov.reason || "—"}</td>
                        <td>{ov.effective_to ? formatTehranDateOnly(ov.effective_to) : "نامحدود"}</td>
                        <td>
                          <span className={ov.is_active ? styles.badgeActive : styles.badgeInactive}>
                            {ov.is_active ? "فعال" : "غیرفعال"}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionRow}>
                            <button
                              type="button"
                              className={styles.secondaryBtn}
                              onClick={() => handleToggleOverride(ov)}
                            >
                              {ov.is_active ? "غیرفعال" : "فعال"}
                            </button>
                            <button
                              type="button"
                              className={styles.dangerBtn}
                              onClick={() => handleDeleteOverride(ov)}
                            >
                              حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: Anti-Abuse First-Session Waivers Report */}
        {subTab === "waivers" && (
          <div style={{ marginTop: "1rem" }}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.cardTitle}>گزارش پایش و ضدسوءاستفاده معافیت ۰٪ جلسه اول</h3>
                <p className={styles.cardSubtitle}>
                  هر زوج `(معلم، زبان‌آموز)` تنها یک‌بار در سیستم مجاز به استفاده از کارمزد ۰٪ است.
                </p>
              </div>
              <select
                value={waiverFilter}
                onChange={(e) => setWaiverFilter(e.target.value)}
                className={styles.input}
                aria-label="فیلتر وضعیت معافیت"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="active">فعال (در انتظار برگزاری)</option>
                <option value="consumed">مصرف شده (قطعی)</option>
                <option value="released_by_teacher_cancel">آزادشده بابت لغو معلم</option>
              </select>
            </div>

            {waiversReport && (
              <div className={styles.kpiGrid}>
                <div className={styles.kpiBox}>
                  <span className={styles.kpiLabel}>کل معافیت‌های ثبت‌شده</span>
                  <span className={styles.kpiValue}>{waiversReport.summary.total_count}</span>
                </div>
                <div className={styles.kpiBox}>
                  <span className={styles.kpiLabel}>مصرف قطعی</span>
                  <span className={styles.kpiValue} style={{ color: "#047857" }}>
                    {waiversReport.summary.consumed_count}
                  </span>
                </div>
                <div className={styles.kpiBox}>
                  <span className={styles.kpiLabel}>رزرو فعال (جاری)</span>
                  <span className={styles.kpiValue} style={{ color: "#1d4ed8" }}>
                    {waiversReport.summary.active_count}
                  </span>
                </div>
                <div className={styles.kpiBox}>
                  <span className={styles.kpiLabel}>آزادشده (لغو معلم)</span>
                  <span className={styles.kpiValue} style={{ color: "#b45309" }}>
                    {waiversReport.summary.released_count}
                  </span>
                </div>
                <div className={styles.kpiBox}>
                  <span className={styles.kpiLabel}>مجموع کارمزد بخشیده‌شده</span>
                  <span className={styles.kpiValue}>
                    {waiversReport.summary.total_waived_toman.toLocaleString("fa-IR")} ت
                  </span>
                </div>
              </div>
            )}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>مدرس</th>
                    <th>زبان‌آموز</th>
                    <th>وضعیت سهمیه</th>
                    <th>کارمزد بخشیده‌شده</th>
                    <th>توضیحات سیستمی</th>
                    <th>تاریخ ثبت</th>
                  </tr>
                </thead>
                <tbody>
                  {!waiversReport || waiversReport.items.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#64748b", padding: "1.5rem" }}>
                        هنوز هیچ جلسه اول ۰٪ در سیستم ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    waiversReport.items.map((w) => (
                      <tr key={w.id}>
                        <td>
                          <strong>{w.teacher_name}</strong>
                          <div className={styles.subText}>{w.teacher_email}</div>
                        </td>
                        <td>
                          <strong>{w.learner_name}</strong>
                          <div className={styles.subText}>{w.learner_email}</div>
                        </td>
                        <td>
                          <span
                            className={
                              w.status === "consumed"
                                ? styles.badgeActive
                                : w.status === "released_by_teacher_cancel"
                                  ? styles.badgeWarning
                                  : styles.badgeInactive
                            }
                          >
                            {w.status_display}
                          </span>
                        </td>
                        <td>{w.waived_commission_toman.toLocaleString("fa-IR")} تومان</td>
                        <td>{w.notes || "—"}</td>
                        <td>{formatTehranDateOnly(w.created_at)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: Commission Audit Logs */}
        {subTab === "audit" && (
          <div style={{ marginTop: "1rem" }}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.cardTitle}>تاریخچه ممیزی تغییرات نرخ کمیسیون</h3>
                <p className={styles.cardSubtitle}>
                  ثبت غیرقابل‌ویرایش تمام تغییرات اعمال‌شده توسط ادمین‌ها برای شفافیت مالی.
                </p>
              </div>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>تاریخ</th>
                    <th>ادمین</th>
                    <th>بخش</th>
                    <th>عملیات</th>
                    <th>مقدار قبلی ← جدید</th>
                    <th>دلیل / یادداشت</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#64748b", padding: "1.5rem" }}>
                        هنوز تغییری در تاریخچه ممیزی ثبت نشده است.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{formatTehranDateOnly(log.created_at)}</td>
                        <td>{log.actor_name}</td>
                        <td>{log.target_type_display}</td>
                        <td>
                          <span className={styles.badgeActive}>{log.action_display}</span>
                        </td>
                        <td>
                          <span className={styles.codePill} title={JSON.stringify(log.new_value)}>
                            {Object.keys(log.previous_value || {}).length > 0
                              ? `${JSON.stringify(log.previous_value)} → ${JSON.stringify(log.new_value)}`
                              : JSON.stringify(log.new_value)}
                          </span>
                        </td>
                        <td>{log.reason || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Modal: Create/Edit Product Commission Rule */}
      {showRuleModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3 className={styles.cardTitle}>
                {editingRule ? "ویرایش تعرفه کمیسیون نوع کلاس" : "افزودن تعرفه کمیسیون جدید"}
              </h3>
              <button type="button" className={styles.secondaryBtn} onClick={() => setShowRuleModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveRule} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>عنوان تعرفه</label>
                <input
                  type="text"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="مثال: کارمزد جلسات خصوصی آنلاین"
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>نوع کلاس</label>
                  <select
                    value={ruleProductType}
                    onChange={(e) => setRuleProductType(e.target.value)}
                    className={styles.input}
                  >
                    <option value="session_1on1">جلسه خصوصی ۱ به ۱</option>
                    <option value="group_class">کلاس گروهی</option>
                    <option value="trial_session">جلسه آزمایشی / ارزیابی</option>
                    <option value="ielts_mock">شبیه‌ساز و ماک آیلتس</option>
                    <option value="course_package">بسته آموزشی / دوره</option>
                    <option value="general">عمومی مارکت‌پلیس</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>درصد کارمزد پلتفرم (٪)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={ruleRate}
                    onChange={(e) => setRuleRate(Number(e.target.value))}
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>کارمزد ثابت (تومان)</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={ruleFixedFee}
                    onChange={(e) => setRuleFixedFee(Number(e.target.value))}
                    className={styles.input}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>اولویت اعمال (عدد بزرگ‌تر)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={rulePriority}
                    onChange={(e) => setRulePriority(Number(e.target.value))}
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>تاریخ شروع (اختیاری - کمپین)</label>
                  <input
                    type="datetime-local"
                    value={ruleEffectiveFrom}
                    onChange={(e) => setRuleEffectiveFrom(e.target.value)}
                    className={styles.input}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>تاریخ پایان (اختیاری - کمپین)</label>
                  <input
                    type="datetime-local"
                    value={ruleEffectiveTo}
                    onChange={(e) => setRuleEffectiveTo(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>توضیحات</label>
                <textarea
                  rows={2}
                  value={ruleDescription}
                  onChange={(e) => setRuleDescription(e.target.value)}
                  className={styles.input}
                  placeholder="مصوبه یا یادداشت کمپین..."
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.secondaryBtn} onClick={() => setShowRuleModal(false)}>
                  انصراف
                </button>
                <button type="submit" className={styles.primaryBtn} disabled={saving}>
                  {saving ? "در حال ذخیره..." : "ذخیره تعرفه"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Teacher Override */}
      {showOverrideModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3 className={styles.cardTitle}>تعیین درصد کمیسیون اختصاصی برای مدرس</h3>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setShowOverrideModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateOverride} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>جستجوی مدرس (نام یا ایمیل)</label>
                <input
                  type="text"
                  value={teacherSearch}
                  onChange={(e) => handleSearchTeachers(e.target.value)}
                  placeholder="نام یا ایمیل مدرس را تایپ کنید..."
                  className={styles.input}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>انتخاب مدرس</label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className={styles.input}
                  required
                >
                  {teacherOptions.length === 0 ? (
                    <option value="">مدرسی یافت نشد</option>
                  ) : (
                    teacherOptions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.email})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className={styles.formRow}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>درصد کارمزد اختصاصی (٪)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={overrideRate}
                    onChange={(e) => setOverrideRate(Number(e.target.value))}
                    className={styles.input}
                    required
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>کارمزد ثابت (تومان)</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={overrideFixedFee}
                    onChange={(e) => setOverrideFixedFee(Number(e.target.value))}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>تاریخ پایان اعتبار (اختیاری)</label>
                <input
                  type="datetime-local"
                  value={overrideEffectiveTo}
                  onChange={(e) => setOverrideEffectiveTo(e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>دلیل اعمال نرخ اختصاصی</label>
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="مثال: استاد ویژه / تخفیف همکاری سه‌ماهه"
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setShowOverrideModal(false)}
                >
                  انصراف
                </button>
                <button type="submit" className={styles.primaryBtn} disabled={saving || !selectedTeacherId}>
                  {saving ? "در حال ذخیره..." : "ثبت نرخ اختصاصی"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
