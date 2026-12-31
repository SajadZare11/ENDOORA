"use client";

import Link from "next/link";
import { useState } from "react";
import { scopedLocalStorage } from "@/lib/client-storage";
import { welcomeKey } from "@/lib/student-learning";
import { trackPrimaryAction } from "@/lib/learner-dashboard";
import { PanelIcon } from "./PersianPanel";
import s from "./persian-learning.module.css";

const choices = [
  { id: "level", icon: "progress", label: "سطحم را نمی‌دانم", title: "سطح زبانت را پیدا کن",
    detail: "با تعیین سطح، نقطه شروع مناسب را پیدا می‌کنی. بعد از آزمون، نتیجه را در «پیشرفت» ببین.",
    href: "/placement", action: "شروع تعیین سطح" },
  { id: "class", icon: "classes", label: "کد کلاس دارم", title: "به کلاس معلمت بپیوند",
    detail: "کد کلاس یا کد دعوت را وارد کن. برنامه جلسات و تکالیفت در «کلاس‌ها» قرار می‌گیرند.",
    href: "/dashboard/classes#join-class", action: "وارد کردن کد کلاس" },
  { id: "self", icon: "learn", label: "خودم شروع می‌کنم", title: "اولین درس را امتحان کن",
    detail: "از درس‌های مقدماتی شروع کن. بعداً هم می‌توانی از صفحه «یادگیری» تعیین سطح بدهی.",
    href: "/learn", action: "رفتن به درس‌ها" },
] as const;

export function PersianWelcome({ userId, compact = false }: { userId: string; compact?: boolean }) {
  const [choice, choose] = useState<typeof choices[number]>(choices[0]);
  return (
    <section className={compact ? `${s.page} ${s.welcomeCompact}` : s.page} aria-label="راهنمای شروع">
      <h2>از کجا شروع کنیم؟</h2>
      <div className={s.choices} role="group" aria-label="انتخاب نقطه شروع">
        {choices.map((option) => (
          <button key={option.id} aria-pressed={option.id === choice.id} onClick={() => choose(option)}>
            <PanelIcon name={option.icon} />{option.label}
          </button>
        ))}
      </div>
      <div className={s.hero} aria-live="polite" data-slot="learner-today-card">
        <div><h2>{choice.title}</h2><p>{choice.detail}</p></div>
        <Link className={s.primary} href={choice.href} onClick={() => {
          if (choice.id === "self") scopedLocalStorage.setItem(welcomeKey, "self", userId);
          if (choice.id === "level") void trackPrimaryAction("start_placement");
        }}>{choice.action}<PanelIcon name="arrow" /></Link>
      </div>
      <p className={s.hint}>هر بار به «خانه» برگردی، قدم بعدی را می‌بینی. واژه‌ها و اشتباهاتت هم در «مرور» هستند.</p>
    </section>
  );
}
