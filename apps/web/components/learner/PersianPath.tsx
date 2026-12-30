"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CURRICULUM_UNITS, completePathNode, getNodeStatus,
  passBossGate, type CEFRTier, type PathUnit, type PathNode,
} from "@/lib/learning-path-storage";
import { BossGateModal, InteractiveLessonModal } from "./path";
import { PanelIcon } from "./PersianPanel";
import { useLearnerHome } from "./LearnerShell";
import { useCourseTask } from "./useCourseTask";
import { useStudy, SaveStatus } from "./PersianStudy";
import { pathSummary, digits } from "@/lib/student-learning";
import s from "./persian-learning.module.css";
import fg from "@/components/friendly-grammar/friendly-grammar-studio.module.css";

const tiers = { A1: "مقدماتی", A2: "پیش‌متوسط", B1: "متوسط", B2: "بالاتر از متوسط", C1: "پیشرفته" };
type Activity = { unit: PathUnit; node: PathNode } | { unit: PathUnit; testOut: true };

export function PersianPath() {
  const {data} = useLearnerHome();
  const course = useCourseTask(data.active_course);
  const { progress, change } = useStudy();
  const { next, tier, passed, total } = pathSummary(progress);
  const [selected, select] = useState<CEFRTier | null>(null);
  const [expanded, expand] = useState<string | null>(null);
  const [activity, open] = useState<Activity | null>(null);
  const current = selected ?? tier;
  const units = CURRICULUM_UNITS.filter((unit) => unit.tier === current);
  const active = expanded ?? (current === tier ? next?.unit.id : units[0]?.id);
  const close = () => open(null);

  function advance(updated: typeof progress) {
    change({ path: updated, completed: "lesson" });
    select(null);
    expand(null);
  }

  return (
    <div className={s.page}>
      <div className={s.heading}>
        <div><h1>مسیر یادگیری من</h1><SaveStatus /></div>
        <Link href="/path?view=plan&locale=fa">برنامه و کتاب پیشنهادی</Link>
      </div>
      {course && <section className={s.hero}>
        <div><strong>{course.label}</strong><h2>{course.title}</h2><p>{course.detail}</p></div>
        <Link className={s.primary} href={course.href}>{course.button}<PanelIcon name="arrow" /></Link>
      </section>}
      {course && <h2>مسیر خودآموز · جدا از پیشرفت دوره</h2>}
      <section className={course ? s.box : s.hero} aria-label="درس بعدی">
        <div>
          <strong>{next ? `سطح ${tier} · بخش ${digits(next.unit.unitNumber)} · ${digits(next.node.estimatedMinutes)} دقیقه` : "پایان مسیر"}</strong>
          <h2>{next ? next.node.titleFa : "همه بخش‌ها را گذرانده‌ای"}</h2>
          <p>{next ? next.node.summaryFa : "برای تمرین بیشتر، یکی از درس‌های قبلی را انتخاب کن."}</p>
        </div>
        {next ? <button className={s.primary} onClick={() => open(next)}>
          {next.node.type === "boss" ? "شروع آزمون بخش" : passed ? "ادامه یادگیری" : "شروع اولین درس"}
          <PanelIcon name="arrow" />
        </button> : <Link className={s.primary} href="/review">مرور آموخته‌ها</Link>}
      </section>
      <section className={fg.grammarSpotlight} aria-label="گرامر خودمونی">
        <div className={fg.spotlightInfo}>
          <span className={fg.emblem} aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="14" stroke="#f43f5e" strokeWidth="1.8" strokeOpacity="0.65" />
              <circle cx="16" cy="16" r="10.5" stroke="#6366f1" strokeWidth="1.9" strokeOpacity="0.8" />
              <circle cx="16" cy="16" r="7" stroke="#0ea5e9" strokeWidth="2" />
              <circle cx="16" cy="16" r="3.4" fill="#10b981" />
            </svg>
          </span>
          <div className={fg.spotlightText}>
            <span className={fg.spotlightBadge}>۶ لایه · <bdi dir="ltr">A1–C2</bdi></span>
            <h2 className={fg.spotlightHeading}>گرامر خودمونی</h2>
            <p className={fg.spotlightDesc}>۱۱۵ نکته گرامری به زبان خیلی ساده؛ هر دایره رو باز کن و با مثال، تمرین ریز و حرف زدن یاد بگیر.</p>
          </div>
        </div>
        <Link className={fg.spotlightAction} href="/learn/grammar">
          ورود به دایره گرامر
          <PanelIcon name="arrow" />
        </Link>
      </section>
      <div className={s.heading}>
        <h2>درس‌ها</h2>
        <span className={s.hint}>{digits(passed)} از {digits(total)} مرحله</span>
      </div>
      <div className={s.tiers} role="group" aria-label="انتخاب سطح">
        {(Object.keys(tiers) as CEFRTier[]).map((id) =>
          <button key={id} aria-pressed={id === current} onClick={() => { select(id); expand(null); }}>
            <bdi>{id}</bdi><span>{tiers[id]}</span>
          </button>)}
      </div>
      {current !== tier && <p className={s.hint}>در حال دیدن درس‌های سطح {current} هستی. <button className={s.link} onClick={() => { select(null); expand(null); }}>بازگشت به سطح من</button></p>}
      {units.map((unit) => {
        const unlocked = progress.unlockedUnitIds.includes(unit.id);
        const count = unit.nodes.filter((node) => progress.completedNodeIds.includes(node.id)).length;
        const done = count === unit.nodes.length;
        const visible = active === unit.id;
        return (
          <section className={s.box} key={unit.id}>
            <button className={s.unit} aria-expanded={visible} aria-controls={unit.id}
              onClick={() => expand(visible ? "" : unit.id)}>
              <strong>{unit.titleFa.replace("یونیت", "بخش")}</strong>
              <span>{done ? "گذرانده شده" : unlocked ? `${digits(count)} از ${digits(unit.nodes.length)}` : "قفل است"}</span>
              <PanelIcon name={visible ? "down" : "next"} />
            </button>
            <div id={unit.id} hidden={!visible}>
              <p className={s.hint}>{unlocked ? unit.descriptionFa : "برای باز کردن این بخش، آزمون بخش قبلی را بگذران."}</p>
              {unit.nodes.map((node) => {
                const state = getNodeStatus(node.id, unit.id, progress);
                return (
                  <button key={node.id} className={s.lesson} disabled={state === "locked"} data-state={state}
                    onClick={() => open({ unit, node })}>
                    <span className={s.number}>{state === "completed" ? <PanelIcon name="check" /> : digits(node.order)}</span>
                    <span>{node.titleFa}<small>{digits(node.estimatedMinutes)} دقیقه</small></span>
                    <strong>{state === "completed" ? "مرور" : state === "available" ? "شروع" : "قفل"}</strong>
                  </button>
                );
              })}
              {unlocked && <div className={s.links}>
                {unit.sideQuest && <Link href={unit.sideQuest.deepLinkHref}>تمرین بیشتر · {unit.sideQuest.titleFa}</Link>}
                {!done && <button className={s.link} onClick={() => open({ unit, testOut: true })}>این درس‌ها را بلدم، آزمون بدهم</button>}
              </div>}
            </div>
          </section>
        );
      })}
      <div className={s.links}>
        <Link href="/learn/grammar">گرامر خودمونی</Link>
        <Link href="/learn/video">درس‌های ویدیویی</Link>
        <Link href="/courses">دوره‌ها</Link>
        <Link href="/placement">تعیین سطح</Link>
        <Link href="/progress">گزارش پیشرفت</Link>
      </div>
      {activity && ("testOut" in activity || activity.node.type === "boss" ? (
        <BossGateModal persianPanel unit={activity.unit} isTestOut={"testOut" in activity} onClose={close}
          onPass={(score) => {
            if (activity.unit.nodes.some((node) => !progress.completedNodeIds.includes(node.id))) {
              advance(passBossGate(activity.unit.id, score));
            }
          }} />
      ) : (
        <InteractiveLessonModal persianPanel replay={progress.completedNodeIds.includes(activity.node.id)}
          node={activity.node} unit={activity.unit} onClose={close}
          onComplete={(stars) => {
            if (!progress.completedNodeIds.includes(activity.node.id)) advance(completePathNode(activity.node.id, stars));
            close();
          }} />
      ))}
    </div>
  );
}
