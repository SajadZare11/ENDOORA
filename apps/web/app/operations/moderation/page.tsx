"use client";

import { useEffect, useState, type FormEvent } from "react";
import { endooraApi, EndooraApiError } from "@/lib/endoora-api";

interface Case {
  id: string;
  target_type: "post" | "comment";
  reason_label: string;
  target_content_snapshot: string;
  description: string;
  sla_deadline: string;
  is_sla_breached: boolean;
  resolution_notes: string;
  appeal_text: string;
  appealed_at: string | null;
}

function errorText(error: unknown) {
  if (error instanceof EndooraApiError) {
    if ([401, 403].includes(error.status)) return "برای این کار دسترسی ناظر مستقل لازم است.";
    if (error.status === 400) return "متن یا وضعیت پرونده را بررسی کنید. ممکن است تصمیم دیگری ثبت شده باشد.";
  }
  return "ارتباط با سرور تأیید نشد. پیش از اقدام دوباره، صف را تازه کنید.";
}

export default function ModerationQueue() {
  const [query, setQuery] = useState({ appeals: false });
  const [items, setItems] = useState<Case[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const { appeals } = query;

  useEffect(() => {
    const controller = new AbortController();
    const path = "/moderation/queue/?status=" + (query.appeals ? "appeals" : "pending");
    endooraApi<Case[]>(path, { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setItems(result);
    }).catch(err => {
      if (!controller.signal.aborted) setError(errorText(err));
    });
    return () => controller.abort();
  }, [query]);

  function load(next: boolean, message = "") {
    setNotice(message);
    setItems(null);
    setError("");
    setQuery({ appeals: next });
  }

  async function decide(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    const action = fields.get("action");
    const notes = String(fields.get("notes") ?? "").trim();
    if (!notes) { setError("دلیل تصمیم را بنویسید."); return; }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await endooraApi(`/moderation/reports/${id}/${appeals ? "review" : "resolve"}/`, {
        method: "POST", json: appeals ? { decision: action, message: notes } : { action, notes },
      });
      load(appeals, appeals ? "نتیجه اعتراض برای نویسنده ثبت شد." : "تصمیم نظارت ثبت شد.");
    } catch (err) { setError(errorText(err)); }
    finally { setSaving(false); }
  }

  return <main dir="rtl" lang="fa" className="account-panel" style={{ overflowWrap: "anywhere" }}>
    <h1>بررسی گزارش‌ها و اعتراض‌ها</h1>
    <p>حداکثر ۵۰ پرونده در صف نمایش داده می‌شود. اعتراض را ناظری غیر از تصمیم‌گیرنده نخست بررسی می‌کند.</p>
    <nav aria-label="صف نظارت">
      <button disabled={saving} aria-pressed={!appeals} onClick={() => load(false)}>گزارش‌ها</button>
      <button disabled={saving} aria-pressed={appeals} onClick={() => load(true)}>اعتراض‌ها</button>
      <button disabled={saving} onClick={() => load(appeals)}>به‌روزرسانی صف</button>
    </nav>
    {error && <p role="alert">{error}</p>}
    <p role="status">{saving ? "در حال ثبت…" : notice || (!items && !error ? "در حال دریافت…" : "")}</p>
    {items?.length === 0 && <p>پرونده‌ای در انتظار بررسی شما نیست.</p>}
    {items?.map(item => <article key={item.id}>
      <h2>{item.target_type === "post" ? "نوشته" : "دیدگاه"} · {item.reason_label}</h2>
      <p>{appeals ? "زمان اعتراض" : item.is_sla_breached ? "مهلت گذشته" : "مهلت بررسی"} · {" "}
        {new Date(appeals && item.appealed_at || item.sla_deadline).toLocaleString("fa-IR")}</p>
      <details>
        <summary>مشاهده محتوای گزارش‌شده و توضیحات خصوصی</summary>
        <p dir="auto" style={{ whiteSpace: "pre-wrap" }}>{item.target_content_snapshot}</p>
        <p>شرح گزارش · <bdi>{item.description || "بدون توضیح"}</bdi></p>
        {appeals && <p>دلیل تصمیم نخست · <bdi>{item.resolution_notes}</bdi></p>}
      </details>
      {appeals && <p>درخواست نویسنده · <bdi>{item.appeal_text}</bdi></p>}
      <form onSubmit={event => decide(event, item.id)}>
        <label>تصمیم
          <select name="action" defaultValue="" required>
            <option value="" disabled>انتخاب کنید</option>
            {appeals ? <>
              <option value="restored">لغو حذف و بازگردانی</option>
              <option value="upheld">تأیید حذف</option>
            </> : <>
              <option value="none">رد گزارش و حفظ محتوا</option>
              <option value="content_removed">حذف از دید عمومی</option>
            </>}
          </select>
        </label>
        <label>{appeals ? "توضیح برای نویسنده" : "یادداشت خصوصی ناظر"}
          <textarea name="notes" required maxLength={2000} rows={3}/>
        </label>
        {appeals && <p>این متن به نویسنده نمایش داده می‌شود. نام گزارش‌دهنده و یادداشت‌های خصوصی را ذکر نکنید.</p>}
        <button disabled={saving}>{appeals ? "ثبت نتیجه اعتراض" : "ثبت تصمیم"}</button>
      </form>
    </article>)}
  </main>;
}
