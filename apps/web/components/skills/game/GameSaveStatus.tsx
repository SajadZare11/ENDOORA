import type { SyncState } from "@/lib/skills/game-sync";

const messages: Record<SyncState, string> = {
  guest: "", loading: "در حال دریافت پیشرفت…", saving: "در حال ذخیرهٔ نتیجه…",
  practice: "پیشرفت ذخیره شد. این دور به‌دلیل شروع آفلاین یا پایان مهلت هفت‌روزه، امتیاز رقابتی و XP ندارد.",
  conflict: "تغییر هم‌زمان در دو دستگاه شناسایی شد. نسخهٔ حساب حفظ شد. متن جایگزین را در همان تمرین Writing می‌توانی بازیابی کنی.",
  synced: "پیشرفت با حساب شما همگام است.",
  offline: "ارتباط با حساب برقرار نشد. تغییرات ذخیره‌شده روی این دستگاه، با اتصال مجدد ارسال می‌شوند.",
  rejected: "سرور یک نتیجه را نپذیرفت. پیشرفت تأییدشده نمایش داده می‌شود.",
  storage: "ذخیرهٔ نتیجه در این مرورگر ممکن نشد. فضای ذخیره‌سازی را بررسی کنید.",
};

export function GameSaveStatus({ status }: {status: SyncState}) {
  if (status === "guest") return null;
  return <div role="status" style={{fontSize:"0.85rem", paddingBlock:"0.35rem"}}>
    {messages[status]}{" "}
    {status === "offline" && <button type="button" onClick={() => window.dispatchEvent(new Event("endoora:retry-games"))}>
      تلاش دوباره
    </button>}
  </div>;
}
