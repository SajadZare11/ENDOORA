"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { endooraApi } from "@/lib/endoora-api";
import type { SiteContentData } from "@/lib/site-cms-content";

type Snapshot = { draft: SiteContentData; liveVersion: number; canManageForms: boolean };
const endpoint = "/admin-ops/cms/";

export default function OperatorContentPage() {
  const [draft, setDraft] = useState<SiteContentData | null>(null);
  const [canManageForms, setCanManageForms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("در حال دریافت پیش‌نویس…");
  useEffect(() => {
    let current = true;
    endooraApi<Snapshot>(endpoint).then(snapshot => {
      if (current) { setDraft(snapshot.draft); setCanManageForms(snapshot.canManageForms); setMessage("نسخه منتشرشده " + snapshot.liveVersion); }
    }).catch(() => { if (current) setMessage("دسترسی به پیش‌نویس ممکن نیست. با حساب مدیر وارد شوید."); });
    return () => { current = false; };
  }, []);
  async function save(action: "save_draft" | "publish") {
    if (!draft || busy) return;
    setBusy(true);
    try {
      await endooraApi(endpoint, { method: "POST", json: { action, data: draft } });
      setMessage(action === "publish" ? "نسخه جدید منتشر شد." : "پیش‌نویس ذخیره شد.");
    } catch { setMessage("ذخیره تغییرات تأیید نشد. دوباره تلاش کنید."); }
    finally { setBusy(false); }
  }
  return <main dir="rtl" style={{maxWidth: 720, margin: "3rem auto", padding: "1rem"}}>
    <h1>ویرایش محتوای صفحه اصلی</h1><p role="status">{message}</p>
    {!draft && <Link href="/auth/login?next=/operator/content">ورود مدیر</Link>}
    {draft && <fieldset disabled={busy}><legend>عنوان و توضیح صفحه اصلی</legend>
      {([["titleFa","عنوان فارسی"],["subtitleFa","توضیح فارسی"],["titleEn","عنوان انگلیسی"],["subtitleEn","توضیح انگلیسی"]] as const).map(([field,label]) =>
        <p key={field}><label>{label}<br/><textarea value={draft.hero[field] || ""} onChange={e =>
          setDraft({...draft, hero: {...draft.hero,[field]: e.target.value}})} /></label></p>)}
      <h2>پیش‌نمایش پیش‌نویس</h2>
      <section lang="fa"><h3>{draft.hero.titleFa}</h3><p>{draft.hero.subtitleFa}</p></section>
      <section lang="en" dir="ltr"><h3>{draft.hero.titleEn}</h3><p>{draft.hero.subtitleEn}</p></section>
      <button onClick={() => save("save_draft")}>ذخیره پیش‌نویس</button>{" "}
      <button onClick={() => save("publish")}>انتشار در سایت</button>
    </fieldset>}
    {draft && canManageForms && <p><Link href="/operator/forms">مدیریت فرم‌ها و پاسخ‌های ثبت‌شده</Link></p>}
    <p><Link href="/">مشاهده سایت منتشرشده</Link></p>
  </main>;
}
