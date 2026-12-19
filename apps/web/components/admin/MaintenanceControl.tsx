"use client";

import Link from "next/link";

import { FormEvent, useEffect, useState } from "react";
import { endooraWithCsrf } from "@/lib/endoora-api";

const endpoint = "/api/admin/server-ops/maintenance";

async function readResult(response: Response) {
  const data = await response.json();
  if (!response.ok || !data.success || typeof data.config?.isEnabled !== "boolean") {
    throw new Error(response.status === 403
      ? "دسترسی مدیر و رمز مدیریتی معتبر لازم است."
      : response.status === 428 ? "رمز مدیریتی هنوز تنظیم نشده است."
      : response.status === 423 ? "تأیید رمز مدیریتی موقتاً قفل شده است."
      : "وضعیت تعمیرات تأیید نشد. دوباره بررسی کنید.");
  }
  return data.config.isEnabled as boolean;
}

export function MaintenanceControl() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { cache: "no-store", signal: controller.signal })
      .then(readResult)
      .then(value => { if (!controller.signal.aborted) setEnabled(value); })
      .catch(() => {
        if (!controller.signal.aborted) setError("وضعیت تعمیرات دریافت نشد.");
      });
    return () => controller.abort();
  }, [refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enabled === null || saving) return;
    const form = event.currentTarget;
    const pin = new FormData(form).get("pin");
    form.reset();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const response = await endooraWithCsrf(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, isEnabled: !enabled }),
      });
      const confirmed = await readResult(response);
      setEnabled(confirmed);
      setSaved(true);
    } catch (err) {
      setEnabled(null);
      setError(err instanceof Error && /[آ-ی]/.test(err.message) ? err.message : "تغییر وضعیت تأیید نشد. وضعیت فعلی را دوباره بررسی کنید.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section dir="rtl" lang="fa" aria-labelledby="maintenance-title" style={{
      padding: "1.5rem", border: "1px solid #64748b", borderRadius: "1rem",
      maxWidth: "48rem", margin: "2rem auto", background: "#10263b", color: "#f8fafc", lineHeight: 1.9,
    }}>
      <h1 id="maintenance-title">کنترل تعمیرات ایندورا</h1>
      <p>با فعال‌سازی، ثبت‌نام، رزرو، پرداخت و شروع آزمون، تعیین سطح و تکلیف جدید متوقف می‌شود. زمان فعالیت‌های در حال انجام همچنان می‌گذرد.
        ورود، ادامه آزمون، ذخیره پاسخ‌ها، تأیید پرداخت‌های قبلی و پشتیبانی در دسترس می‌ماند.</p>
      <p role="status">{enabled === null ? (error ? "وضعیت نامشخص است" : "در حال بررسی…")
        : (saved ? "ذخیره شد. " : "") + (enabled ? "تعمیرات فعال است" : "تعمیرات غیرفعال است")}</p>
      {error && <p role="alert">{error}</p>}
      {enabled !== null && <form onSubmit={submit} style={{ display: "grid", gap: "0.75rem" }}>
        <label htmlFor="ops-pin">رمز مدیریتی</label>
        <input type="password" dir="ltr" name="pin" id="ops-pin" required autoComplete="off"
          disabled={saving} style={{ padding: "0.65rem", color: "#0f172a", background: "white" }} />
        <button type="submit" disabled={saving} style={{ background: "#99f6e4", color: "#10263b", padding: "0.7rem", borderRadius: "0.5rem" }}>
          {saving ? "در حال ثبت…" : enabled ? "پایان تعمیرات" : "شروع تعمیرات"}
        </button>
      </form>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.2rem", alignItems: "center", marginTop: "1.2rem" }}>
        <button type="button" disabled={saving} style={{ color: "#10263b", background: "#f8fafc", padding: "0.5rem" }}
          onClick={() => { setEnabled(null); setError(""); setSaved(false); setRefresh(n => n + 1); }}>
          بررسی دوباره
        </button>
        <Link prefetch={false} href="/maintenance" style={{ color: "#99f6e4" }}>وضعیت عمومی</Link>
        <Link prefetch={false} href="/operations/audit" style={{ color: "#99f6e4" }}>سوابق تغییرات</Link>
      </div>
    </section>
  );
}
