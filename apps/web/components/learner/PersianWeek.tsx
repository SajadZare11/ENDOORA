"use client";

import Link from "next/link";
import { useState } from "react";
import { PERSIAN_DAYS, normalizeDayName } from "@/lib/classroom-schedule";
import { hasSchedule, deadline, cancelledOn } from "@/lib/student-plan";
import type { LearnerAssignmentItem } from "@/lib/teacher-assignments";
import type { LinkedTeacher } from "@/lib/teacher-classes";
import { digits, pathSummary } from "@/lib/student-learning";
import { dayKey, studyWeek, sessionMinutes, planRound, type Activity } from "@/lib/student-study";
import { useStudy, SaveStatus } from "./PersianStudy";
import { PanelIcon } from "./PersianPanel";
import s from "./persian-study.module.css";

const dateLabel = (day: Date) => day.toLocaleDateString("fa-IR", { month: "long", day: "numeric" });
const timeLabel = (time: string) => time.slice(0,5).replace(/\d/g, d => digits(Number(d)));
const subjects = ["grammar","reading","vocabulary","listening","grammar","reading","vocabulary"];
const titles: Record<string,string> = { grammar:"دستور زبان", reading:"درک مطلب", vocabulary:"واژگان", listening:"شنیداری", all:"مهارت‌ها" };

export function PersianWeek({ now, due, assignments, suggestion, course }: {
  course?: { title:string; minutes?:number; href:string } | null;
  now: Date; due: number; assignments: LearnerAssignmentItem[];
  suggestion?: { label: string; href: string; action: string } | null;
}) {
  const { study, progress, change } = useStudy();
  const [selected, select] = useState<number>();
  const week = studyWeek(now);
  const today = (now.getDay()+1)%7;
  const index = selected ?? today;
  const day = week[index];
  const done = study.days[dayKey(day)] ?? [];
  const { next } = pathSummary(progress);
  const session = study.practice;
  const resume = session && session.answers.length < session.queue.length;
  const recommended = suggestion?.href.startsWith("/practice?") && index === today
    ? new URLSearchParams(suggestion.href.split("?")[1]).get("skill") : null;
  const skill = resume && index === today ? session.skill : recommended || subjects[index];
  const items: { id: Activity; title: string; minutes?: number; href: string }[] = [];
  let left = study.goal;
  function add(id: Activity, title: string, minutes: number | undefined, href: string) {
    if (items.some(item => item.id === id)) return;
    items.push({ id, title, minutes, href });
    left -= minutes ?? 0;
  }
  const scheduled = assignments.filter(item => Number.isFinite(deadline(item)) && dayKey(new Date(deadline(item))) === dayKey(day));
  if (scheduled.length) {
    const single = scheduled.length === 1 ? scheduled[0] : null;
    add("homework", single ? single.title : "تکالیف کلاس", single?.time_limit_minutes || undefined,
      single ? "/assignments/" + encodeURIComponent(single.id) : "/assignments");
  }
  if (resume && index === today) {
    add("practice", "ادامه تمرین " + titles[skill], sessionMinutes(skill, session.queue.length - session.answers.length), "/practice");
  }
  if (!done.includes("words") && index === today && due > 0) {
    add("words", "مرور " + digits(due) + " واژه", Math.ceil(due / 4), "/review");
  }
  if (course && !done.includes("lesson") && left > 0 && (!course.minutes || left >= course.minutes)) {
    add("lesson", course.title, course.minutes, course.href);
  }
  if (!course && next && !done.includes("lesson") && left >= next.node.estimatedMinutes) {
    add("lesson", next.node.titleFa, next.node.estimatedMinutes, "/learn");
  }
  const round = planRound(skill, left);
  if (round && !done.includes("practice")) add("practice", "تمرین " + titles[skill] + " · " + digits(round.size) + " سؤال", round.minutes, round.href);
  const activeDays = week.filter(date => study.days[dayKey(date)]?.length).length;
  const labels = { practice: "تمرین مهارت‌ها", lesson: "درس مسیر یادگیری", words: "مرور واژه‌ها", homework: "تکلیف کلاس" };
  return <details className={s.week}>
    <summary><PanelIcon name="classes" /><strong>برنامه این هفته</strong>
      <span>روزی {digits(study.goal)} دقیقه</span><PanelIcon name="down" /></summary>
    <div className={s.body}>
      <div className={s.row}><strong>هدف روزانه</strong><SaveStatus /></div>
      <small>این هفته {digits(activeDays)} روز تمرین کردی · امروز {digits(study.days[dayKey(now)]?.length ?? 0)} فعالیت متفاوت انجام دادی</small>
      <div className={s.levels} role="group" aria-label="هدف روزانه به دقیقه">
        {[5,10,15,30].map(minutes => <button key={minutes} aria-pressed={study.goal === minutes}
          onClick={() => change({ goal: minutes })}>{digits(minutes)} دقیقه</button>)}
      </div>
      <div className={s.days} role="group" aria-label="روزهای هفته">
        {week.map((date,i) => <button key={i} onClick={() => select(i)} aria-pressed={index === i}
          aria-label={PERSIAN_DAYS[i].fa + " " + dateLabel(date)} aria-current={i === today ? "date" : undefined}>
          {["ش","ی","د","س","چ","پ","ج"][i]}<b>{date.toLocaleDateString("fa-IR",{day:"numeric"})}</b>
          {study.days[dayKey(date)]?.length ? <PanelIcon name="check" /> : null}
        </button>)}
      </div>
      <strong>{index === today ? "امروز" : PERSIAN_DAYS[index].fa} · {dateLabel(day)}</strong>
      {done.map(id => <div className={s.row} key={"done-" + id}><span>{labels[id]}</span><span>انجام شد ✓</span></div>)}
      {index < today && !done.length && <p>فعالیتی ثبت نشده است.</p>}
      {index >= today && <>
        {items.map(item => <Link className={s.row} key={item.id} href={item.href}>
          <span>{item.title}</span><span>{item.minutes ? digits(item.minutes) + " دقیقه" : "مشاهده"}</span>
        </Link>)}
        {!items.length && <p>فعالیتی برای این زمان باقی نمانده است.</p>}
        {left < 0 && <small>زمان موردنیاز از هدف روزانه بیشتر است. اول مهلت تکلیف‌ها را بررسی کن.</small>}
        <small>زمان تمرین‌ها تقریبی است. زمان تکلیف، محدودیت تعیین‌شده توسط مدرس است.</small>
      </>}
    </div>
  </details>;
}

export function ClassWeek({ classes, open }: { classes: LinkedTeacher[]; open: (item: LinkedTeacher) => void }) {
  const now = new Date();
  const week = studyWeek(now);
  const meetings = classes.filter(item => item.link_status === "active" && item.class_status === "active" && hasSchedule(item))
    .sort((a,b) => a.schedule_time_start!.localeCompare(b.schedule_time_start!));
  if (!meetings.length) return null;
  return <details className={s.week} id="schedule">
    <summary><PanelIcon name="classes" /><strong>تقویم کلاس‌ها</strong>
      <span>{dateLabel(week[0])} تا {dateLabel(week[6])}</span><PanelIcon name="down" /></summary>
    <div className={s.body}>
      {week.map((date,index) => {
        const name = PERSIAN_DAYS[index].fa;
        const list = meetings.filter(item => item.schedule_days!.some(day => normalizeDayName(day) === name));
        return <div className={s.calendar} key={name} aria-current={dayKey(date) === dayKey(now) ? "date" : undefined}>
          <strong>{name}<small>{dateLabel(date)}</small></strong>
          <div>{list.length ? list.map(item => <button key={item.link_id} disabled={cancelledOn(item, date)} onClick={() => open(item)}>
            <bdi>{item.class_title}</bdi>{cancelledOn(item,date) && <strong>لغو شده</strong>}
            <span>{timeLabel(item.schedule_time_start!)} تا {timeLabel(item.schedule_time_end!)}</span>
          </button>) : <small>کلاسی نداری</small>}</div>
        </div>;
      })}
    </div>
  </details>;
}
