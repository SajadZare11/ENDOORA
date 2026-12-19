"use client";

import { useEffect, useState, type FormEvent } from "react";
import { endooraApi, EndooraApiError } from "@/lib/endoora-api";

const reasons = [
  ["spam_or_solicitation", "تبلیغات یا هرزنامه"],
  ["privacy_or_pii_leak", "افشای اطلاعات شخصی"],
  ["harassment_or_abuse", "توهین یا مزاحمت"],
  ["copyright_infringement", "نقض حق نشر"],
  ["inappropriate_for_minors", "محتوای نامناسب برای افراد زیر سن قانونی"],
  ["misinformation", "اطلاعات نادرست"],
  ["other", "سایر موارد"],
];

function failure(error: unknown) {
  if (error instanceof EndooraApiError) {
    if (error.status === 403 || error.status === 401) return "اجازه انجام این کار را ندارید. وضعیت ورود خود را بررسی کنید.";
    if (error.status === 400) return "درخواست پذیرفته نشد. متن و وضعیت محتوا را دوباره بررسی کنید.";
  }
  return "نتیجه تأیید نشد. پیش از تلاش دوباره صفحه را تازه کنید.";
}

type Target = { id: string; author: string; author_name: string };

export function ReportControls({ target, kind, changed }: {
  target: Target; kind: "post" | "comment"; changed: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reported, setReported] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await endooraApi("/moderation/reports/", { method: "POST", json: {
        target_type: kind, target_id: target.id, reason: data.get("reason"), description: data.get("description"),
      } });
      setReported(true);
      setMessage("گزارش برای بررسی ثبت شد.");
    } catch (error) { setMessage(failure(error)); }
    finally { setBusy(false); }
  }
  async function block() {
    setBusy(true);
    try {
      await endooraApi("/community/users/block/", { method: "POST", json: { target_user_id: target.author } });
      changed();
    } catch (error) { setMessage(failure(error)); }
    finally { setBusy(false); }
  }
  return <details style={{ width: "100%", paddingBlock: ".4rem" }}>
    <summary style={{ cursor: "pointer" }}>گزارش یا مسدودسازی {kind === "post" ? "نویسنده نوشته" : "نویسنده دیدگاه"}</summary>
    {!reported && <form onSubmit={submit} style={{ display: "grid", gap: ".75rem", marginBlock: "1rem" }}>
      <label>دلیل گزارش <select name="reason" required defaultValue="">
        <option value="" disabled>انتخاب کنید</option>
        {reasons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>توضیح اختیاری <textarea name="description" maxLength={2000} rows={2}/></label>
      <button disabled={busy}>ثبت گزارش</button>
    </form>}
    <p role="status">{message}</p>
    <p>با مسدودسازی، نوشته‌ها و دیدگاه‌های شما و این کاربر در حساب یکدیگر پنهان می‌شوند. محتوای عمومی همچنان برای مهمانان قابل مشاهده است.</p>
    <button type="button" disabled={busy} onClick={block}>مسدود کردن {target.author_name}</button>
  </details>;
}

type Block = { id: string; blocked_user: string; display_name: string };
type Decision = {
  id: string; preview: string; resolved_at: string; reason_label: string; appealed_at: string | null;
  appeal_text: string; appeal_decision: string; appeal_explanation: string;
};

export function MyCommunityControls({ closed, changed }: { closed: boolean; changed?: () => void }) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [decisions, setDecisions] = useState<Decision[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([
      endooraApi<Decision[]>("/moderation/decisions/", options),
      closed ? Promise.resolve([]) : endooraApi<Block[]>("/community/users/block/", options),
    ]).then(([items, hidden]) => {
      if (!controller.signal.aborted) { setDecisions(items); setBlocks(hidden); }
    }).catch(error => {
      if (!controller.signal.aborted && !(closed && error instanceof EndooraApiError && [401,403].includes(error.status))) {
        setMessage(failure(error));
      }
    });
    return () => controller.abort();
  }, [closed]);
  async function unblock(block: Block) {
    setBusy(true);
    try {
      await endooraApi("/community/users/unblock/" + block.blocked_user + "/", { method: "POST", json: {} });
      setBlocks(items => items.filter(b => b.id !== block.id));
      changed?.();
    } catch (error) { setMessage(failure(error)); }
    finally { setBusy(false); }
  }
  async function appeal(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("text");
    setBusy(true);
    setMessage("");
    try {
      const updated = await endooraApi<Decision>("/moderation/reports/" + id + "/appeal/", {
        method: "POST", json: { text },
      });
      setDecisions(items => items && items.map(d => d.id === id ? updated : d));
      setMessage("اعتراض برای بررسی ناظر دیگری ثبت شد.");
    } catch (error) { setMessage(failure(error)); }
    finally { setBusy(false); }
  }
  if (!decisions) return message ? <p role="alert">{message}</p> : null;
  return <details className="account-panel" style={{ margin: 0, width: "100%", overflowWrap: "anywhere" }}>
    <summary style={{ cursor: "pointer" }}>تصمیم‌های نظارت و اعتراض ({decisions.length}){!closed && ` · کاربران مسدودشده (${blocks.length})`}</summary>
    <p role="status">{message}</p>
    {blocks.map(b => <button key={b.id} disabled={busy} onClick={() => unblock(b)}>رفع مسدودیت {b.display_name}</button>)}
    {!decisions.length && <p>تصمیمی برای نوشته‌ها و دیدگاه‌های شما ثبت نشده است.</p>}
    {decisions.map(d => <article key={d.id}>
      <h3><bdi>{d.preview || "محتوای حذف‌شده"}</bdi></h3>
      <p>دلیل حذف · {d.reason_label} · {new Date(d.resolved_at).toLocaleString("fa-IR")}</p>
      {!d.appealed_at ? <form onSubmit={e => appeal(e, d.id)}>
        <label>توضیح اعتراض<textarea required name="text" maxLength={2000} rows={3}/></label>
        <button disabled={busy}>ثبت اعتراض</button>
      </form> : <>
        <p>اعتراض شما · <bdi>{d.appeal_text}</bdi></p>
        <strong>{d.appeal_decision === "restored" ? "حذف لغو شد" : d.appeal_decision === "upheld" ? "حذف تأیید شد" : "در انتظار بررسی اعتراض"}</strong>
        <p><bdi>{d.appeal_explanation}</bdi></p>
      </>}
    </article>)}
  </details>;
}
