"use client";

import React, { useEffect, useState } from "react";
import { Button, Input } from "@endoora/ui";
import {
  createAdminVoucherBatch,
  fetchAdminVoucherBatchCodes,
  fetchAdminVoucherBatches,
  type VoucherBatchRecord,
} from "@/lib/marketplace";

const PLAN_OPTIONS = [
  { code: "hs_grade12_1405", label: "پاس نهایی دوازدهم + تمرین تا ۲۰ (تا تیر ۱۴۰۶)" },
  { code: "hs_grade11_1405", label: "پاس کامل یازدهم (تا تیر ۱۴۰۶)" },
  { code: "hs_grade10_1405", label: "پاس کامل دهم (تا تیر ۱۴۰۶)" },
  { code: "plus_3m", label: "اشتراک خودخوان Plus (۳ ماهه)" },
  { code: "plus_12m", label: "اشتراک خودخوان Plus (۱۲ ماهه)" },
  { code: "ielts_pro_3m", label: "اشتراک IELTS Pro (۳ ماهه)" },
  { code: "ielts_mock_3", label: "پکیج ۳ ماک کامل آیلتس" },
  { code: "all_access_3m", label: "بسته جامع VIP (۳ ماهه)" },
];

export function B2BVoucherBatchPanel() {
  const [batches, setBatches] = useState<VoucherBatchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [planCode, setPlanCode] = useState("hs_grade12_1405");
  const [count, setCount] = useState("30");
  const [prefix, setPrefix] = useState("SCH");
  const [notes, setNotes] = useState("");

  const [latestCodes, setLatestCodes] = useState<{ title: string; codes: string[] } | null>(null);

  const loadBatches = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminVoucherBatches();
      setBatches(res.batches || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در دریافت لیست دسته‌های کد لایسنس.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchAdminVoucherBatches()
      .then((res) => {
        if (active) setBatches(res.batches || []);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "خطا در دریافت لیست دسته‌های کد لایسنس.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setCreating(true);
    try {
      const res = await createAdminVoucherBatch({
        name: name.trim() || `لایسنس ${organizationName.trim() || planCode}`,
        organization_name: organizationName.trim(),
        plan_code: planCode,
        count: Math.max(1, Math.min(500, Number.parseInt(count, 10) || 10)),
        prefix: prefix.trim() || "END",
        notes: notes.trim(),
      });
      setSuccessMsg(`${res.total_codes} کد لایسنس یک‌بارمصرف با موفقیت صادر شد.`);
      setLatestCodes({ title: res.name, codes: res.codes });
      setName("");
      setOrganizationName("");
      setNotes("");
      await loadBatches();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در صدور دسته‌ای کدها.");
    } finally {
      setCreating(false);
    }
  };

  const downloadCsv = (title: string, codes: string[]) => {
    const csvContent = ["code", ...codes].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `endoora-codes-${title.replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleInspectBatch = async (batch: VoucherBatchRecord) => {
    setError(null);
    try {
      const res = await fetchAdminVoucherBatchCodes(batch.id);
      setLatestCodes({
        title: res.name,
        codes: res.codes.map((c) => `${c.code}${c.is_redeemed ? " (مصرف‌شده)" : ""}`),
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در دریافت کدهای این دسته.");
    }
  };

  return (
    <section dir="rtl" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div
        style={{
          padding: "1.5rem",
          borderRadius: "16px",
          border: "1px solid var(--color-border)",
          background: "var(--color-surface)",
        }}
      >
        <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.2rem", fontWeight: 800 }}>
          🏫 صدور دسته‌ای کد لایسنس مدارس و دبیران (B2B Seat Codes)
        </h2>
        <p style={{ margin: "0 0 1.25rem", fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>
          کدهای یک‌بارمصرف اختصاصی برای مدارس غیرانتفاعی، همکاران یا کمپین‌ها تولید کنید و فایل CSV را یکجا تحویل دهید.
        </p>

        {error && (
          <div role="alert" style={{ padding: "0.75rem 1rem", borderRadius: "10px", background: "var(--color-error-bg)", color: "var(--color-error-text)", marginBottom: "1rem", fontWeight: 600 }}>
            {error}
          </div>
        )}
        {successMsg && (
          <div role="status" style={{ padding: "0.75rem 1rem", borderRadius: "10px", background: "var(--color-success-bg)", color: "var(--color-success-text)", marginBottom: "1rem", fontWeight: 600 }}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleCreate} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", alignItems: "end" }}>
          <div>
            <label htmlFor="b2b-org" style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              نام مدرسه / سازمان / دبیر
            </label>
            <Input
              id="b2b-org"
              value={organizationName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOrganizationName(e.target.value)}
              placeholder="مثلاً دبیرستان علامه حلی"
            />
          </div>

          <div>
            <label htmlFor="b2b-name" style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              عنوان دسته
            </label>
            <Input
              id="b2b-name"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              placeholder="مثلاً سفارش دی‌ماه دوازدهم"
            />
          </div>

          <div>
            <label htmlFor="b2b-plan" style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              محصول / پاس هدف
            </label>
            <select
              id="b2b-plan"
              value={planCode}
              onChange={(e) => setPlanCode(e.target.value)}
              style={{
                width: "100%",
                minBlockSize: "42px",
                paddingInline: "0.75rem",
                borderRadius: "10px",
                border: "1px solid var(--color-border)",
                background: "var(--color-surface)",
              }}
            >
              {PLAN_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="b2b-count" style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              تعداد کد (۱ تا ۵۰۰)
            </label>
            <Input
              id="b2b-count"
              type="number"
              min={1}
              max={500}
              value={count}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCount(e.target.value)}
              style={{ direction: "ltr" }}
            />
          </div>

          <div>
            <label htmlFor="b2b-prefix" style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              پیشوند کد (انگلیسی)
            </label>
            <Input
              id="b2b-prefix"
              maxLength={6}
              value={prefix}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrefix(e.target.value.toUpperCase())}
              style={{ direction: "ltr", fontFamily: "monospace" }}
            />
          </div>

          <div>
            <Button type="submit" variant="primary" loading={creating} disabled={creating}>
              تولید کدهای لایسنس
            </Button>
          </div>
        </form>
      </div>

      {latestCodes && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "16px",
            border: "1.5px solid var(--color-action)",
            background: "var(--color-surface)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <strong>کدهای صادرشده — {latestCodes.title} ({latestCodes.codes.length} کد)</strong>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => downloadCsv(latestCodes.title, latestCodes.codes)}
            >
              📥 دانلود فایل CSV
            </Button>
          </div>
          <pre
            dir="ltr"
            style={{
              maxHeight: "220px",
              overflow: "auto",
              padding: "0.85rem",
              borderRadius: "10px",
              background: "var(--color-canvas)",
              color: "var(--color-text)",
              fontSize: "0.85rem",
              margin: 0,
            }}
          >
            {latestCodes.codes.join("\n")}
          </pre>
        </div>
      )}

      <div
        style={{
          padding: "1.25rem",
          borderRadius: "16px",
          border: "1px solid var(--color-border)",
          background: "var(--color-surface)",
        }}
      >
        <h3 style={{ margin: "0 0 1rem", fontSize: "1.05rem", fontWeight: 800 }}>
          تاریخچه دسته‌های لایسنس صادرشده
        </h3>
        {loading ? (
          <p>در حال بارگذاری…</p>
        ) : batches.length === 0 ? (
          <p style={{ color: "var(--color-text-secondary)" }}>هنوز دسته کدی تولید نشده است.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-border)", textAlign: "start" }}>
                  <th style={{ padding: "0.6rem" }}>عنوان / سازمان</th>
                  <th style={{ padding: "0.6rem" }}>محصول</th>
                  <th style={{ padding: "0.6rem" }}>کل کدها</th>
                  <th style={{ padding: "0.6rem" }}>مصرف‌شده</th>
                  <th style={{ padding: "0.6rem" }}>باقیمانده</th>
                  <th style={{ padding: "0.6rem" }}>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                    <td style={{ padding: "0.6rem", fontWeight: 700 }}>
                      {b.name}
                      {b.organization_name ? <div style={{ fontSize: "0.8rem", fontWeight: 400, color: "var(--color-text-secondary)" }}>{b.organization_name}</div> : null}
                    </td>
                    <td style={{ padding: "0.6rem" }}>{b.plan_name_fa || b.plan_code}</td>
                    <td style={{ padding: "0.6rem" }}>{b.total_codes}</td>
                    <td style={{ padding: "0.6rem" }}>{b.used_codes}</td>
                    <td style={{ padding: "0.6rem" }}>{b.remaining_codes}</td>
                    <td style={{ padding: "0.6rem" }}>
                      <Button type="button" variant="secondary" size="sm" onClick={() => handleInspectBatch(b)}>
                        مشاهده و CSV
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
