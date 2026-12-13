"use client";

import Link from "next/link";

import { useEffect, useState } from "react";

export default function MaintenancePage() {
  const [state, setState] = useState<"loading" | "paused" | "open" | "unknown">("loading");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    async function update() {
      try {
        const response = await fetch("/api/public/maintenance", { cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok || typeof data.isEnabled !== "boolean") throw new Error();
        if (!stopped) setState(data.isEnabled ? "paused" : "open");
      } catch {
        if (!stopped) setState("unknown");
      } finally {
        if (!stopped) timer = setTimeout(update, 30000);
      }
    }
    void update();
    return () => { stopped = true; clearTimeout(timer); controller.abort(); };
  }, [revision]);

  const messages = {
    loading: ["در حال بررسی وضعیت…", "Checking service status…"],
    open: ["تعمیرات فعال نیست", "Maintenance is off"],
    paused: ["ایندورا در حال به‌روزرسانی است", "Endoora is undergoing maintenance"],
    unknown: ["وضعیت سرویس مشخص نیست", "Service status is unavailable"],
  };
  return (
    <main dir="rtl" lang="fa" style={{ minHeight: "85vh", display: "grid", placeItems: "center",
      background: "#0b1f33", color: "#f1f5f9", padding: "1.5rem" }}>
      <section style={{ maxWidth: "40rem", lineHeight: 1.9 }}>
        <p lang="en" dir="ltr" style={{ letterSpacing: "0.16em", color: "#5eead4" }}>ENDOORA</p>
        <div role="status">
          <h1>{messages[state][0]}</h1>
          <h2 lang="en" dir="ltr">{messages[state][1]}</h2>
          {state === "paused" && <>
            <p>ثبت‌نام، رزرو، پرداخت و شروع آزمون کامل آیلتس موقتاً متوقف شده است. اگر آزمون را شروع کرده‌اید، زمان آن همچنان در حال گذر است. برای ادامه به آزمون برگردید.</p>
            <p lang="en" dir="ltr">New registrations, bookings, payments and full IELTS mock starts are paused. If you started a mock, the timer is still running. Return to your exam to continue.</p>
          </>}
        </div>
        <nav aria-label="دسترسی‌های ایندورا" style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBlock: "1.5rem" }}>
          {state === "open" && <Link prefetch={false} style={{ color: "#99f6e4" }} href="/">خانه / Home</Link>}
          <Link prefetch={false} style={{ color: "#99f6e4" }} href="/ielts/mock">ادامه آزمون / Resume mock</Link>
          <Link prefetch={false} style={{ color: "#99f6e4" }} href="/auth/login">ورود / Sign in</Link>
          <Link prefetch={false} style={{ color: "#99f6e4" }} href="/support">پشتیبانی / Support</Link>
        </nav>
        <button type="button" onClick={() => { setState("loading"); setRevision(n => n + 1); }}
          style={{ padding: "0.7rem 1rem", background: "#99f6e4", color: "#10263b", borderRadius: "0.5rem" }}>
          بررسی دوباره / Check again
        </button>
      </section>
    </main>
  );
}
