"use client";

import Link from "next/link";
import { useState } from "react";
import { useStudy, SaveStatus, PathCredit } from "./PersianStudy";
import { recentActivities } from "@/lib/student-study";
import { digits, pathSummary } from "@/lib/student-learning";
import { useLearnerHome } from "./LearnerShell";
import { PanelIcon } from "./PersianPanel";
import { PersianSuggestion } from "./PersianSuggestion";
import { Tamrin20ProgressWidget } from "@/components/highschool/tamrin20";
import s from "./persian-learning.module.css";
import ui from "./school.module.css";
import { recentStudy } from "@/lib/student-school";
import { useCourseTask } from "./useCourseTask";

export const skillLabels = {
  grammar: ["دستور زبان", "/practice-ai"],
  vocabulary: ["واژگان", "/review"],
  reading: ["درک مطلب", "/practice?skill=reading"],
  listening: ["شنیداری", "/listening"],
  speaking: ["مکالمه", "/pronunciation"],
  writing: ["نوشتن", "/writing"],
};

type Props = {
  skills: { id: keyof typeof skillLabels; percent: number; evidenceCount: number; cefr: string }[];
  transactions: { id: number | string; amount: number; reason: string; created_at: string }[];
  xp: number;
  streak: number;
  forecast?: { overall: { band: number }; predictedCEFR: string } | null;
};

export function PersianProgress({ skills, transactions, xp, streak, forecast }: Props) {
  const { data } = useLearnerHome();
  const { progress, study, assessments = [] } = useStudy();
  const course = useCourseTask(data.active_course);
  const {week,current,previous} = recentStudy(study.days, new Date());
  const measured = skills.filter(skill => skill.evidenceCount > 0 && Number.isFinite(skill.percent))
    .sort((a,b) => b.percent - a.percent);
  const weakest = measured.at(-1);
  const path = pathSummary(progress);
  const placed = data.path_steps.some((step) => step.id === "placement" && step.state === "complete");
  const activities = recentActivities(study, data.recent_activities ?? []);
  const anyMeasured = skills.some((skill) => skill.evidenceCount > 0 && Number.isFinite(skill.percent));
  const [all, showAll] = useState(false);
  return (
    <div className={s.page}>
      <div className={s.heading}>
        <h1>پیشرفت من</h1>
        <Link href={placed ? "/placement/report" : "/placement"}>{placed ? "نتیجه تعیین سطح" : "شروع تعیین سطح"}</Link>
      </div>
      {course && <section className={s.suggestion}>
        <div><h2>ادامهٔ دوره · {course.title}</h2><p>{course.detail}</p></div>
        <Link href={course.href}>{course.button}<PanelIcon name="next"/></Link>
      </section>}
      <section className={s.hero}>
        <div>
          <strong>{course ? "مسیر خودآموز" : "مسیر یادگیری من"}</strong>
          <SaveStatus />
          <h2>{digits(path.passed)} از {digits(path.total)} مرحله</h2>
          <progress value={path.passed} max={path.total} aria-label="مراحل گذرانده شده" />
          <PathCredit />
          <p>{path.next ? `درس بعدی · ${path.next.node.titleFa}` : "همه بخش‌ها را گذرانده‌ای."}</p>
        </div>
        <Link className={s.primary} href="/learn">{path.passed ? "ادامه مسیر" : "شروع یادگیری"}<PanelIcon name="arrow" /></Link>
      </section>
      <div className={s.metrics}>
        <span><b>{digits(streak)}</b>روز تمرین پیاپی</span>
        <span><b>{digits(xp)}</b>امتیاز حساب</span>
        <Link href="/review"><b>{digits(data.srs_due_count)}</b>واژه برای مرور</Link>
      </div>
      <section className={s.box}>
        <div className={s.heading}><h2>هفت روز گذشته</h2><strong>{digits(current)} روز فعال</strong></div>
        <p className={s.hint}>تعداد فعالیت‌های متفاوت هر روز · در هفت روز قبل از آن، {digits(previous)} روز تمرین کردی.</p>
        <div className={ui.chart}>
          {week.map(({date,count}) => <div key={date.getTime()}>
            <b>{digits(count)}</b><span style={{height:count * 16 + 3}} data-active={!!count}/>
            <small>{date.toLocaleDateString("fa-IR",{weekday:"narrow"})}</small>
            <small>{date.toLocaleDateString("fa-IR",{day:"numeric"})}</small>
          </div>)}
        </div>
        {weakest && measured[0].percent !== weakest.percent && <div className={s.links}>
          <strong>قوی‌ترین مهارت · {skillLabels[measured[0].id][0]}</strong>
          <Link href={skillLabels[weakest.id][1]}>تقویت {skillLabels[weakest.id][0]} ←</Link>
        </div>}
      </section>
      {assessments.length > 1 && <section className={s.box}>
        <h2>دو نتیجهٔ آخر تعیین سطح</h2>
        {assessments.map((entry,i) => <div key={entry.created_at} className={s.record}>
          <span>{i === 0 ? "آخرین آزمون" : "آزمون قبلی"} · {new Date(entry.created_at).toLocaleDateString("fa-IR")}</span>
          <bdi>{entry.cefr_level}</bdi>
        </div>)}
      </section>}
      <PersianSuggestion />
      <div className={s.heading}>
        <h2>مهارت‌های من</h2>
        <Link href="/twin">وضعیت یادگیری من</Link>
      </div>
      <p className={s.hint}>{anyMeasured
        ? "درصدها برآوردی از تمرین‌های ثبت‌شده هستند. برای تمرین، یک مهارت را انتخاب کن."
        : "هنوز تمرین کافی برای برآورد مهارت‌ها ثبت نشده است. برای شروع، یک مهارت را انتخاب کن."}</p>
      <section className={s.skills} aria-label="مهارت‌های من">
        {skills.map((skill) => {
          const [name, href] = skillLabels[skill.id];
          const measured = skill.evidenceCount > 0 && Number.isFinite(skill.percent);
          const score = Math.max(0, Math.min(100, skill.percent));
          return (
            <Link href={href} key={skill.id}>
              <span><strong>{name}</strong><PanelIcon name="next" /></span>
              {measured ? <>
                <span>{digits(score)}٪ <bdi>{skill.cefr}</bdi></span>
                <progress value={score} max={100} aria-label={name} />
              </> : anyMeasured && <small>نیاز به تمرین بیشتر</small>}
            </Link>
          );
        })}
      </section>
      {forecast && Number.isFinite(forecast.overall.band) &&
        <p>برآورد تمرینی آیلتس · <bdi>{digits(forecast.overall.band)} · {forecast.predictedCEFR}</bdi></p>}
      <section className={s.box}>
        <div className={s.heading}>
          <h2>فعالیت‌های اخیر</h2>
          {activities.length > 3 && <button className={s.link} onClick={() => showAll(!all)}>{all ? "نمایش کمتر" : "نمایش همه"}</button>}
        </div>
        {!activities.length && <p className={s.hint}>هنوز فعالیتی در حساب ثبت نشده است.</p>}
        {activities.slice(0, all ? activities.length : 3).map((activity) =>
          <div className={s.record} key={activity.id}>
            <bdi>{activity.title_fa || activity.title_en}</bdi>
            <small>{activity.time_ago_fa || new Date(activity.created_at).toLocaleDateString("fa-IR")}</small>
          </div>)}
        {transactions.length > 0 && <details className={s.disclosure}>
          <summary>ریز امتیازها</summary>
          {transactions.map((entry) => <div key={entry.id} className={s.record}>
            <span>{entry.reason} · {new Date(entry.created_at).toLocaleDateString("fa-IR")}</span>
            <strong>{digits(entry.amount)} امتیاز</strong>
          </div>)}
        </details>}
      </section>
      <div className={s.links}>
        <Link href="/grades">نمره‌های کلاس</Link>
        <Link href="/achievements">دستاوردها</Link>
        <Link href="/badges">نشان‌ها</Link>
        <Link href="/today">تمرین امروز</Link>
      </div>
      <details className={s.disclosure}>
        <summary>گزارش امتحان نهایی</summary>
        <Tamrin20ProgressWidget />
      </details>
    </div>
  );
}
