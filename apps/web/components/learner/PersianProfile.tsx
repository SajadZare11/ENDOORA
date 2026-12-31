"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useSkillMetrics } from "./useSkillMetrics";
import { skillLabels } from "./PersianProgress";
import { digits } from "@/lib/student-learning";
import { PersianSuggestion } from "./PersianSuggestion";
import { PanelIcon } from "./PersianPanel";
import { useStudy } from "./PersianStudy";
import s from "./persian-learning.module.css";
import p from "./persian-study.module.css";

type ProfileTab = "overview" | "future" | "constellation" | "tools";

const TABS: ReadonlyArray<{ id: ProfileTab; label: string }> = [
  { id: "overview", label: "نمای کلی" },
  { id: "future", label: "ماشین زمان (پیش‌بینی رشد)" },
  { id: "constellation", label: "نقشه ارتباط مهارت‌ها" },
  { id: "tools", label: "شبیه‌ساز و تنظیمات" },
];

export function PersianProfile({
  radar,
  forecastCard,
  future,
  constellation,
  simulator,
  controls,
}: {
  radar?: ReactNode;
  forecastCard?: ReactNode;
  future?: ReactNode;
  constellation?: ReactNode;
  simulator?: ReactNode;
  controls?: ReactNode;
}) {
  const { dynamicSkills, placementCompleted } = useSkillMetrics();
  const { study } = useStudy();
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const measured = dynamicSkills.filter(skill => skill.evidenceCount > 0 && Number.isFinite(skill.percent))
    .sort((a, b) => b.percent - a.percent);
  const high = measured[0];
  const low = measured[measured.length - 1];
  const comparable = high && low && high.percent !== low.percent;
  return (
    <div className={s.page}>
      <div className={s.heading}>
        <h1>وضعیت یادگیری من</h1>
        <Link href="/progress">گزارش پیشرفت</Link>
      </div>
      <section className={s.hero}>
        <div>
          <strong>دوقلوی هوشمند یادگیری</strong>
          <h2>{measured.length ? `برای ${digits(measured.length)} مهارت شواهد تمرینی داری` : "دوقلوی هوشمند آماده تحلیل مسیر توست"}</h2>
          <p>{measured.length ? "این برآوردها از فعالیت‌های ثبت‌شده در این مرورگر به دست آمده‌اند و با هر تمرین دقیق‌تر می‌شوند." : "با یک تمرین کوتاه شروع کن تا تحلیل مهارت‌ها، ماشین زمان و نقشه پیشرفتت دقیق‌تر شود."}</p>
        </div>
        <Link href="/practice" className={s.primary}>شروع تمرین<PanelIcon name="arrow" /></Link>
      </section>

      <nav className={s.profileTabs} role="tablist" aria-label="بخش‌های وضعیت یادگیری">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={s.profileTabBtn}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <>
          {radar}
          {forecastCard}
          <div className={s.heading}>
            <h2>هدف روزانه · {digits(study.goal)} دقیقه</h2>
            <Link href={placementCompleted ? "/placement/report" : "/placement"}>{placementCompleted ? "نتیجه تعیین سطح" : "تعیین سطح"}</Link>
          </div>
          {comparable && (
            <div className={p.pair}>
              {[high, low].map((skill, i) => (
                <section key={skill.id} className={s.box}>
                  <p className={s.hint}>{i === 0 ? "نقطه قوت نسبی" : "نیاز به تمرین بیشتر"}</p>
                  <h2>{skillLabels[skill.id][0]} · {digits(skill.percent)}٪</h2>
                  <Link className={p.action} href={skillLabels[skill.id][1]}>تمرین {skillLabels[skill.id][0]}<PanelIcon name="next" /></Link>
                </section>
              ))}
            </div>
          )}
          <PersianSuggestion />
          <section className={s.box}>
            <h2>تمرین مهارت‌ها</h2>
            {dynamicSkills.map(skill => (
              <Link key={skill.id} className={s.record} href={skillLabels[skill.id][1]}>
                <span>{skillLabels[skill.id][0]}</span>
                <small>{skill.evidenceCount && Number.isFinite(skill.percent) ? `برآورد تمرینی · ${digits(skill.percent)}٪` : "شروع تمرین"}</small>
                <PanelIcon name="next" />
              </Link>
            ))}
          </section>
        </>
      )}

      {activeTab === "future" && (
        future ?? (
          <section className={s.box}>
            <p className={s.hint}>در حال آماده‌سازی مدل پیش‌بینی رشد…</p>
          </section>
        )
      )}

      {activeTab === "constellation" && (
        constellation ?? (
          <section className={s.box}>
            <p className={s.hint}>در حال بارگذاری نقشه ارتباط مهارت‌ها…</p>
          </section>
        )
      )}

      {activeTab === "tools" && (
        <div className={s.profileToolsStack}>
          {simulator}
          {controls && (
            <section className={s.box}>
              <h2>مدیریت داده‌های دوقلوی یادگیری</h2>
              <p className={s.hint}>داده‌های مدل یادگیری به‌صورت امن در مرورگر خودت ذخیره می‌شوند.</p>
              <div className={p.extra}>{controls}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
