"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  CURRICULUM_UNITS, completePathNode, getNodeStatus,
  passBossGate, type CEFRTier, type PathUnit, type PathNode,
} from "@/lib/learning-path-storage";
import {
  getCompletedTopicIds,
  getFriendlyGrammarServerSnapshot,
  loadFriendlyGrammarProgress,
  subscribeFriendlyGrammarProgress,
} from "@/lib/friendly-grammar-storage";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import { BossGateModal, InteractiveLessonModal } from "./path";
import { PanelIcon } from "./PersianPanel";
import { useLearnerHome } from "./LearnerShell";
import { useCourseTask } from "./useCourseTask";
import { useStudy, SaveStatus, PathCredit } from "./PersianStudy";
import { stageSources } from "@/lib/student-study";
import { pathSummary, digits } from "@/lib/student-learning";
import s from "./persian-learning.module.css";

const tiers = { A1: "مقدماتی", A2: "پیش‌متوسط", B1: "متوسط", B2: "بالاتر از متوسط", C1: "پیشرفته" };
const FRIENDLY_GRAMMAR_TOTAL = 115;
const VIDEO_PROGRESS_KEYS = [
  "endoora_real_life_video_progress_v1",
  "endoora_aef_video_progress_v1",
] as const;

type Activity = { unit: PathUnit; node: PathNode } | { unit: PathUnit; testOut: true };

function subscribeVideoProgress(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", listener);
  window.addEventListener("real-life-progress-updated", listener);
  window.addEventListener("aef-progress-updated", listener);
  window.addEventListener("endoora:auth-user-changed", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("real-life-progress-updated", listener);
    window.removeEventListener("aef-progress-updated", listener);
    window.removeEventListener("endoora:auth-user-changed", listener);
  };
}

function getWatchedVideoCount(): number {
  if (typeof window === "undefined") return 0;
  let watched = 0;
  const activeUserId = getActiveUserId();
  for (const key of VIDEO_PROGRESS_KEYS) {
    try {
      const raw = scopedLocalStorage.getItem(key) ?? (activeUserId ? null : localStorage.getItem(key));
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, { isCompleted?: boolean; isWatched?: boolean; watchPercentage?: number }>;
      if (!parsed || typeof parsed !== "object") continue;
      for (const entry of Object.values(parsed)) {
        if (entry && (entry.isCompleted || entry.isWatched || (typeof entry.watchPercentage === "number" && entry.watchPercentage >= 80))) {
          watched += 1;
        }
      }
    } catch {
      // Ignore malformed local cache entries.
    }
  }
  return watched;
}

function getVideoCountServerSnapshot() {
  return 0;
}

export function PersianPath() {
  const {data} = useLearnerHome();
  const course = useCourseTask(data.active_course);
  const { progress, change, study } = useStudy();
  const { credited } = stageSources(study);
  const { next, tier, passed, total } = pathSummary(progress);
  const grammarProgress = useSyncExternalStore(
    subscribeFriendlyGrammarProgress,
    loadFriendlyGrammarProgress,
    getFriendlyGrammarServerSnapshot,
  );
  const grammarDone = getCompletedTopicIds(grammarProgress).size;
  const videoDone = useSyncExternalStore(
    subscribeVideoProgress,
    getWatchedVideoCount,
    getVideoCountServerSnapshot,
  );
  const placementDone = data.path_steps.some((step) => step.id === "placement" && step.state === "complete");
  const pathPercent = total > 0 ? Math.round((passed / total) * 100) : 0;
  const [selected, select] = useState<CEFRTier | null>(null);
  const [expanded, expand] = useState<string | null>(null);
  const [activity, open] = useState<Activity | null>(null);
  const current = selected ?? tier;
  const units = CURRICULUM_UNITS.filter((unit) => unit.tier === current);
  const active = expanded ?? (current === tier ? next?.unit.id : units[0]?.id);
  const close = () => open(null);

  function advance(updated: typeof progress, lessonId: string) {
    change({ path: updated, completed: "lesson", lessonId });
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
      <div className={s.heading}>
        <h2>درس‌ها</h2>
        <span className={s.hint}>{digits(passed)} از {digits(total)} مرحله</span>
      </div>
      <PathCredit />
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
                    <span>{node.titleFa}<small>{credited.has(node.id) ? "با تعیین سطح · " : ""}{digits(node.estimatedMinutes)} دقیقه</small></span>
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
      <section className={s.exploreSection} aria-labelledby="explore-learning-heading">
        <div className={s.exploreDivider} aria-hidden="true">
          <span className={s.exploreDividerMark}>
            <span className={s.exploreDividerDot} data-dot="indigo" />
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1.2 9.7 6.3 14.8 8 9.7 9.7 8 14.8 6.3 9.7 1.2 8 6.3 6.3Z" />
            </svg>
            <span className={s.exploreDividerDot} data-dot="emerald" />
          </span>
        </div>

        <div className={s.exploreHeader}>
          <h2 id="explore-learning-heading" className={s.exploreTitle}>
            <span>یادگیری پلاس</span>
            <span className={s.explorePlusMark} aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M8 3.2v9.6M3.2 8h9.6" />
              </svg>
            </span>
          </h2>
          <p className={s.hint}>در کنار مسیر خودآموز، با این بخش‌ها مهارت‌هایت را عمیق‌تر کن و پیشرفتت را بسنج.</p>
        </div>

        <div className={s.exploreRows}>
          <div className={s.exploreGridPrimary}>
            <Link href="/learn/grammar" className={s.exploreCard} data-tone="grammar">
              <div className={s.exploreCardTop}>
                <span className={s.exploreIcon} aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="16" r="13.5" stroke="#f43f5e" strokeWidth="1.9" strokeOpacity="0.72" />
                    <circle cx="16" cy="16" r="10" stroke="#6366f1" strokeWidth="2" strokeOpacity="0.88" />
                    <circle cx="16" cy="16" r="6.5" stroke="#0ea5e9" strokeWidth="2" />
                    <circle cx="16" cy="16" r="3" fill="#10b981" />
                  </svg>
                </span>
                <span className={s.exploreBadge}>
                  {grammarDone > 0
                    ? `${digits(grammarDone)} از ${digits(FRIENDLY_GRAMMAR_TOTAL)} نکته`
                    : <>۶ لایه · <bdi dir="ltr">A1–C2</bdi></>}
                </span>
              </div>
              <div className={s.exploreBody}>
                <h3>گرامر خودمونی</h3>
                <p>{digits(FRIENDLY_GRAMMAR_TOTAL)} نکته گرامری به زبان خیلی ساده؛ هر دایره را باز کن و با مثال، تمرین ریز و حرف زدن یاد بگیر.</p>
              </div>
              <span className={s.exploreCta}>
                <span>ورود به دایره گرامر</span>
                <PanelIcon name="arrow" />
              </span>
            </Link>

            <Link href="/learn/video" className={s.exploreCard} data-tone="video">
              <div className={s.exploreCardTop}>
                <span className={s.exploreIcon} aria-hidden="true">
                  <PanelIcon name="video" />
                </span>
                <span className={s.exploreBadge}>
                  {videoDone > 0
                    ? `${digits(videoDone)} ویدیو دیده‌شده`
                    : "ویدیویی و تعاملی"}
                </span>
              </div>
              <div className={s.exploreBody}>
                <h3>درس‌های ویدیویی</h3>
                <p>ویدیوهای کوتاه از مکالمه‌های واقعی همراه با زیرنویس دوزبانه و تمرین ۶ مهارت اصلی زبان.</p>
              </div>
              <span className={s.exploreCta}>
                <span>تماشای درس‌های ویدیویی</span>
                <PanelIcon name="arrow" />
              </span>
            </Link>

            <Link href="/courses" className={s.exploreCard} data-tone="courses">
              <div className={s.exploreCardTop}>
                <span className={s.exploreIcon} aria-hidden="true">
                  <PanelIcon name="learn" />
                </span>
                <span className={s.exploreBadge}>
                  {course ? "دوره فعال داری" : "مسیر ساختاریافته"}
                </span>
              </div>
              <div className={s.exploreBody}>
                <h3>دوره‌ها</h3>
                <p>
                  {course
                    ? "در کنار دوره فعلی‌ات می‌توانی سایر دوره‌های جامع را ببینی یا مسیر جدیدی انتخاب کنی."
                    : "دوره‌های جامع و مرحله‌به‌مرحله از مقدماتی تا پیشرفته برای یادگیری منظم و هدفمند."}
                </p>
              </div>
              <span className={s.exploreCta}>
                <span>{course ? "مشاهده همه دوره‌ها" : "مشاهده دوره‌ها"}</span>
                <PanelIcon name="arrow" />
              </span>
            </Link>
          </div>

          <div className={s.exploreGridSecondary}>
            <Link href="/placement" className={s.exploreCard} data-tone="placement">
              <div className={s.exploreCardTop}>
                <span className={s.exploreIcon} aria-hidden="true">
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="4.5" />
                    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <span className={s.exploreBadge}>
                  {placementDone ? <>سطح فعلی · <bdi dir="ltr">{tier}</bdi></> : "پیشنهادی · حدود ۵ دقیقه"}
                </span>
              </div>
              <div className={s.exploreBody}>
                <h3>تعیین سطح</h3>
                <p>
                  {placementDone
                    ? "سطح فعلی‌ات ثبت شده است؛ هر وقت حس کردی پیشرفت کرده‌ای می‌توانی دوباره سطح خودت را بسنجی."
                    : "با پاسخ به چند سؤال کوتاه، سطح دقیق زبانت را پیدا کن تا مسیر یادگیری دقیق‌تر چیده شود."}
                </p>
              </div>
              <span className={s.exploreCta}>
                <span>{placementDone ? "آزمون مجدد تعیین سطح" : "شروع تعیین سطح"}</span>
                <PanelIcon name="arrow" />
              </span>
            </Link>

            <Link href="/progress" className={s.exploreCard} data-tone="progress">
              <div className={s.exploreCardTop}>
                <span className={s.exploreIcon} aria-hidden="true">
                  <PanelIcon name="progress" />
                </span>
                <span className={s.exploreBadge}>
                  {data.streak_days > 0
                    ? `${digits(data.streak_days)} روز پیاپی`
                    : `${digits(pathPercent)}٪ مسیر خودآموز`}
                </span>
              </div>
              <div className={s.exploreBody}>
                <h3>گزارش پیشرفت</h3>
                <p>روند یادگیری، مهارت‌های قوی‌تر و بخش‌هایی که نیاز به تمرین بیشتر دارند را یکجا ببین.</p>
                <div className={s.exploreMeter} aria-label={`پیشرفت مسیر خودآموز: ${digits(passed)} از ${digits(total)} مرحله`}>
                  <div className={s.exploreMeterHead}>
                    <span>پیشرفت مسیر خودآموز</span>
                    <strong>{digits(passed)} از {digits(total)} مرحله</strong>
                  </div>
                  <div className={s.exploreMeterTrack} aria-hidden="true">
                    <span className={s.exploreMeterFill} style={{ width: `${pathPercent}%` }} />
                  </div>
                </div>
              </div>
              <span className={s.exploreCta}>
                <span>مشاهده گزارش پیشرفت</span>
                <PanelIcon name="arrow" />
              </span>
            </Link>
          </div>
        </div>
      </section>
      {activity && ("testOut" in activity || activity.node.type === "boss" ? (
        <BossGateModal persianPanel unit={activity.unit} isTestOut={"testOut" in activity} onClose={close}
          onPass={(score) => {
            if (activity.unit.nodes.some((node) => !progress.completedNodeIds.includes(node.id))) {
              const boss = activity.unit.nodes.find(node => node.type === "boss");
              if (boss) advance(passBossGate(activity.unit.id, score), boss.id);
            }
          }} />
      ) : (
        <InteractiveLessonModal persianPanel replay={progress.completedNodeIds.includes(activity.node.id)}
          node={activity.node} unit={activity.unit} onClose={close}
          onComplete={(stars) => {
            if (!progress.completedNodeIds.includes(activity.node.id)) advance(completePathNode(activity.node.id, stars), activity.node.id);
            close();
          }} />
      ))}
    </div>
  );
}
