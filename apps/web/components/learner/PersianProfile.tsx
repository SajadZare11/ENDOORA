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

export function PersianProfile({ children, advanced }: { children: ReactNode; advanced: ReactNode }) {
  const { dynamicSkills, placementCompleted } = useSkillMetrics();
  const { study } = useStudy();
  const [open, setOpen] = useState(false);
  const measured = dynamicSkills.filter(skill => skill.evidenceCount > 0 && Number.isFinite(skill.percent))
    .sort((a, b) => b.percent - a.percent);
  const high = measured[0];
  const low = measured[measured.length - 1];
  const comparable = high && low && high.percent !== low.percent;
  return <div className={s.page}>
    <div className={s.heading}><h1>وضعیت یادگیری من</h1><Link href="/progress">گزارش پیشرفت</Link></div>
    <section className={s.hero}>
      <div>
        <strong>وضعیت فعلی من</strong>
        <h2>{measured.length ? `برای ${digits(measured.length)} مهارت شواهد تمرینی داری` : "هنوز تمرین کافی برای برآورد مهارت‌ها ثبت نشده است"}</h2>
        <p>{measured.length ? "این برآوردها از فعالیت‌های ثبت‌شده در این مرورگر به دست آمده‌اند و نمره رسمی آزمون نیستند." : "با یک تمرین کوتاه شروع کن. نتیجه تعیین سطح از تمرین‌های روزانه جداست."}</p>
      </div>
      <Link href="/practice" className={s.primary}>شروع تمرین<PanelIcon name="arrow" /></Link>
    </section>
    <div className={s.heading}>
      <h2>هدف روزانه · {digits(study.goal)} دقیقه</h2>
      <Link href={placementCompleted ? "/placement/report" : "/placement"}>{placementCompleted ? "نتیجه تعیین سطح" : "تعیین سطح"}</Link>
    </div>
    {comparable && <div className={p.pair}>
      {[high,low].map((skill, i) => <section key={skill.id} className={s.box}>
        <p className={s.hint}>{i === 0 ? "نقطه قوت نسبی" : "نیاز به تمرین بیشتر"}</p>
        <h2>{skillLabels[skill.id][0]} · {digits(skill.percent)}٪</h2>
        <Link className={p.action} href={skillLabels[skill.id][1]}>تمرین {skillLabels[skill.id][0]}<PanelIcon name="next" /></Link>
      </section>)}
    </div>}
    <PersianSuggestion />
    <section className={s.box}>
      <h2>تمرین مهارت‌ها</h2>
      {dynamicSkills.map(skill => <Link key={skill.id} className={s.record} href={skillLabels[skill.id][1]}>
        <span>{skillLabels[skill.id][0]}</span>
        <small>{skill.evidenceCount && Number.isFinite(skill.percent) ? `برآورد تمرینی · ${digits(skill.percent)}٪` : "شروع تمرین"}</small>
        <PanelIcon name="next" />
      </Link>)}
    </section>
    <details className={s.disclosure} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>جزئیات بیشتر و مدیریت داده‌ها</summary>
      {open && <div className={p.extra}>{measured.length === dynamicSkills.length && advanced}{children}</div>}
    </details>
  </div>;
}
