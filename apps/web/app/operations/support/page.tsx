"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { endooraApi, EndooraApiError } from "@/lib/endoora-api";

type Ticket = {
  id: string;
  title: string;
  category_display: string;
  status_display: string;
  assignment: "free" | "mine" | "other";
};
type Queue = { results: Ticket[]; count: number; next: string | null };
type RecordStatus = { status: string; updated_at: string; version?: number };
type Detail = { id: string; can_check_record: boolean; description: string; messages: {
  id: string; sender_type: string; body: string; is_internal: boolean; created_at: string;
}[] };
const endpoint = "/support/queue/";
const path = (id: string) => "/support/tickets/" + id + "/";
const assignments = { free: "بدون کارشناس", mine: "در اختیار من", other: "کارشناس دیگر" };
const labels: Record<string, string> = { user: "کاربر", staff: "کارشناس", ai_agent: "دستیار هوشمند" };
const queuePage = (n: number) => endooraApi<Queue>(endpoint + "?page=" + n);

function problem(error: unknown) {
  if (error instanceof EndooraApiError) {
    if (error.status === 403) return "دسترسی کارشناس پشتیبانی لازم است.";
    if (error.status === 404) return "درخواست در دسترس نیست. صف را به‌روز کنید.";
    if (error.status === 409) return "وضعیت درخواست را بررسی کنید. پیش از بستن به آخرین پیام کاربر پاسخ دهید.";
  }
  return "نتیجه تأیید نشد. پیش از تلاش دوباره صف را به‌روز کنید.";
}

export default function SupportQueue() {
  const [queue, setQueue] = useState<Queue | null>(null);
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [record, setRecord] = useState<RecordStatus | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const current = queue?.results.find(t => t.id === detail?.id);
  useEffect(() => {
    let live = true;
    queuePage(1).then(q => { if (live) setQueue(q); }).catch(e => { if (live) setError(problem(e)); });
    return () => { live = false; };
  }, []);

  async function act(work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setRecord(null);
    setError("");
    setNotice("");
    try { await work(); }
    catch (e) {
      if (e instanceof EndooraApiError && [401, 403, 404].includes(e.status)) {
        setDetail(null);
        setQueue(null);
      }
      setError(problem(e));
    } finally { setBusy(false); lock.current = false; }
  }

  async function load(n: number) {
    setDetail(null);
    setQueue(await queuePage(n));
    setPage(n);
  }

  function change(ticket: Ticket, action: "claim" | "release" | "close") {
    void act(async () => {
      await endooraApi(endpoint + ticket.id + "/", { method: "POST", json: { action } });
      if (action === "claim") {
        setQueue(q => q && ({ ...q, results: q.results.map(t => t.id === ticket.id ? { ...t, assignment: "mine" } : t) }));
        setDetail(await endooraApi<Detail>(path(ticket.id)));
        setNotice("درخواست به شما واگذار شد.");
      } else {
        await load(1);
        setNotice(action === "close" ? "درخواست بسته شد." : "درخواست به صف بازگشت.");
      }
    });
  }

  function send(event: FormEvent<HTMLFormElement>, ticket: Ticket, internal: boolean) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("body") ?? "").trim();
    if (!body) { setError("متن پیام را وارد کنید."); return; }
    void act(async () => {
      await endooraApi(path(ticket.id) + "messages/", { method: "POST", json: { body, is_internal: internal } });
      form.reset();
      setDetail(await endooraApi<Detail>(path(ticket.id)));
      setNotice(internal ? "یادداشت خصوصی ثبت شد." : "پاسخ برای کاربر ثبت شد.");
    });
  }

  return <main dir="rtl" lang="fa" className="account-panel" style={{ overflowWrap: "anywhere" }}>
    <h1>صف پشتیبانی</h1>
    <p>برای پاسخ درخواست را بپذیرید. فقط پیام‌های عمومی و نتیجه نهایی برای کاربر نمایش داده می‌شوند.</p>
    <button disabled={busy || (!queue && !error)} onClick={() => act(() => load(1))}>به‌روزرسانی صف</button>
    <p role="status">{busy || (!queue && !error) ? "در حال بررسی…" : notice}</p>
    {error && <p role="alert">{error}</p>}
    {queue && <section>
      <h2>درخواست‌های باز ({queue.count})</h2>
      {queue.results.map(t => <div key={t.id}>
        <button disabled={busy} aria-pressed={t.id === current?.id}
          onClick={() => act(async () => setDetail(await endooraApi<Detail>(path(t.id))))}>
          <bdi>{t.title}</bdi> · {t.category_display} · {assignments[t.assignment]}
        </button>
      </div>)}
      {page > 1 && <button disabled={busy} onClick={() => act(() => load(page - 1))}>صفحه قبل</button>}
      {queue.next && <button disabled={busy} onClick={() => act(() => load(page + 1))}>صفحه بعد</button>}
    </section>}
    {detail && current && <article key={current.id}>
      <h2><bdi>{current.title}</bdi></h2>
      <p>شناسه پیگیری <bdi>{current.id}</bdi></p>
      {!detail.messages.length && <p>{detail.description}</p>}
      {detail.messages.map(m => <section key={m.id}>
        <strong>{m.is_internal ? "خصوصی · " : ""}{labels[m.sender_type]}</strong>{" "}
        <time dateTime={m.created_at}>{new Date(m.created_at).toLocaleString("fa-IR")}</time>
        <p dir="auto" style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
      </section>)}
      {current.assignment === "free" ? <button disabled={busy} onClick={() => change(current, "claim")}>پذیرش درخواست</button>
        : <button disabled={busy} onClick={() => change(current, "release")}>بازگرداندن به صف</button>}
      {current.assignment === "mine" && <>
        {detail.can_check_record && <section>
          <h3>پیگیری مورد انتخابی کاربر</h3>
          <p>این بررسی در تاریخچه خصوصی ثبت می‌شود.</p>
          <button disabled={busy} onClick={() => act(async () => {
            const result = await endooraApi<RecordStatus | null>(endpoint + current.id + "/record/", { method: "POST", json: {} });
            if (!result) setNotice("مورد انتخابی دیگر در دسترس نیست.");
            setRecord(result);
            setDetail(await endooraApi<Detail>(path(current.id)));
          })}>بررسی وضعیت</button>
          {record && <p role="status">
            {record.status} · آخرین تغییر <time dateTime={record.updated_at}>{new Date(record.updated_at).toLocaleString("fa-IR")}</time>
            {record.version !== undefined && <> · نسخه {record.version}</>}
          </p>}
        </section>}
        <form onSubmit={e => send(e, current, false)}>
          <label>پاسخ برای کاربر<textarea name="body" required maxLength={10000} rows={4}/></label>
          <button disabled={busy}>ارسال پاسخ به کاربر</button>
        </form>
        <details><summary>یادداشت خصوصی کارشناسان</summary>
          <form onSubmit={e => send(e, current, true)}>
            <label>متن یادداشت خصوصی<textarea name="body" required maxLength={10000}/></label>
            <button disabled={busy}>ثبت یادداشت خصوصی</button>
          </form>
        </details>
        <details><summary>پایان پیگیری</summary>
          <p>پس از بستن درخواست، کاربر برای ادامه باید درخواست تازه‌ای ثبت کند.</p>
          <button disabled={busy} onClick={() => change(current, "close")}>تأیید بستن درخواست</button>
        </details>
      </>}
    </article>}
  </main>;
}
