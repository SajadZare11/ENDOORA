"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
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
import type { CefrLevel } from "@/data/skills/games/types";
import { BossGateModal, InteractiveLessonModal } from "./path";
import { PanelIcon } from "./PersianPanel";
import { PersianSkillsClub } from "./PersianSkillsClub";
import {
  SKILLS_CLUB_MAP,
  skillGameHref,
  unitCompanionSkills,
  useSkillsClub,
} from "./useSkillsClub";
import { deferSetup } from "@/lib/defer-setup";

const VisualSkillTree = dynamic(
  () => import("./path/VisualSkillTree").then((mod) => mod.VisualSkillTree),
);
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
  const [selected, select] = useState<CEFRTier | null>(null);
  const [expanded, expand] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "tree">("list");
  const [activeTab, setActiveTab] = useState<"path" | "skills">("path");
  const [clubTierOverride, setClubTierOverride] = useState<CefrLevel | null>(null);
  const [activity, open] = useState<Activity | null>(null);
  const clubPreview = useSkillsClub(tier);
  const current = selected ?? tier;
  const units = CURRICULUM_UNITS.filter((unit) => unit.tier === current);
  const active = expanded ?? (current === tier ? next?.unit.id : units[0]?.id);
  const close = () => open(null);

  useEffect(() => deferSetup(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      const cefrParam = params.get("cefr")?.toUpperCase();
      setActiveTab(tab === "skills" ? "skills" : "path");
      if (cefrParam && ["A1", "A2", "B1", "B2", "C1", "C2"].includes(cefrParam)) {
        setClubTierOverride(cefrParam as CefrLevel);
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }), []);

  function switchTab(nextTab: "path" | "skills", targetCefr?: CefrLevel) {
    setActiveTab(nextTab);
    if (targetCefr) {
      setClubTierOverride(targetCefr);
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextTab === "skills") {
        url.searchParams.set("tab", "skills");
        if (targetCefr) url.searchParams.set("cefr", targetCefr);
      } else {
        url.searchParams.delete("tab");
        url.searchParams.delete("cefr");
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }

  function advance(updated: typeof progress, lessonId: string) {
    change({ path: updated, completed: "lesson", lessonId });
    select(null);
    expand(null);
  }

  return (
    <div className={s.page}>
      <div className={s.heading}>
        <div><h1>{activeTab === "skills" ? "باشگاه مهارت‌ها" : "مسیر یادگیری من"}</h1><SaveStatus /></div>
        <Link href="/path">برنامه و کتاب پیشنهادی</Link>
      </div>

      {/* Prominent Dual Switcher: Learning Path | Skills Club */}
      <div className={s.learnTabSwitcher} role="tablist" aria-label="بخش‌های صفحه یادگیری">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "path"}
          className={s.learnTabBtn}
          onClick={() => switchTab("path")}
        >
          <PanelIcon name="learn" />
          <span>مسیر درس‌ها</span>
          <span className={s.learnTabCount}>{digits(passed)}/{digits(total)}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "skills"}
          className={s.learnTabBtn}
          onClick={() => switchTab("skills")}
        >
          <PanelIcon name="tools" />
          <span>باشگاه مهارت‌ها</span>
          <span className={s.learnTabCount}>
            {clubPreview.totalStars > 0
              ? `${digits(clubPreview.totalStars)} ⭐`
              : `۶ مهارت · ${tier}`}
          </span>
        </button>
      </div>

      {activeTab === "skills" ? (
        <PersianSkillsClub
          defaultTier={tier}
          forcedTier={clubTierOverride}
          onTierChange={(nextLevel) => setClubTierOverride(nextLevel)}
        />
      ) : (
        <>
      {course ? (
        <div className={s.learnSplitGrid}>
          <section className={`${s.learnSplitCard} ${s.learnSplitCourse}`} aria-label={course.label}>
            <div className={s.learnSplitBody}>
              <div className={s.learnSplitMeta}>
                <strong className={s.learnSplitTag}>{course.label}</strong>
              </div>
              <h2>{course.title}</h2>
              <p>{course.detail}</p>
            </div>
            <div className={s.learnSplitFoot}>
              <Link className={s.primary} href={course.href}>
                {course.button}
                <PanelIcon name="arrow" />
              </Link>
            </div>
          </section>

          <section className={`${s.learnSplitCard} ${s.learnSplitSelf}`} aria-label="مسیر خودآموز">
            <div className={s.learnSplitBody}>
              <div className={s.learnSplitMeta}>
                <span className={s.learnSplitBadge}>مسیر خودآموز · جدا از پیشرفت دوره</span>
                <strong className={s.learnSplitSubMeta}>
                  {next ? `سطح ${tier} · بخش ${digits(next.unit.unitNumber)} · ${digits(next.node.estimatedMinutes)} دقیقه` : "پایان مسیر"}
                </strong>
              </div>
              <h2>{next ? next.node.titleFa : "همه بخش‌ها را گذرانده‌ای"}</h2>
              <p>{next ? next.node.summaryFa : "برای تمرین بیشتر، یکی از درس‌های قبلی را انتخاب کن."}</p>
            </div>
            <div className={s.learnSplitFoot}>
              {next ? (
                <button type="button" className={s.primary} onClick={() => open(next)}>
                  {next.node.type === "boss" ? "شروع آزمون بخش" : passed ? "ادامه یادگیری" : "شروع اولین درس"}
                  <PanelIcon name="arrow" />
                </button>
              ) : (
                <Link className={s.primary} href="/review">مرور آموخته‌ها</Link>
              )}
            </div>
          </section>
        </div>
      ) : (
        <section className={s.hero} aria-label="درس بعدی">
          <div>
            <strong>{next ? `سطح ${tier} · بخش ${digits(next.unit.unitNumber)} · ${digits(next.node.estimatedMinutes)} دقیقه` : "پایان مسیر"}</strong>
            <h2>{next ? next.node.titleFa : "همه بخش‌ها را گذرانده‌ای"}</h2>
            <p>{next ? next.node.summaryFa : "برای تمرین بیشتر، یکی از درس‌های قبلی را انتخاب کن."}</p>
          </div>
          {next ? <button type="button" className={s.primary} onClick={() => open(next)}>
            {next.node.type === "boss" ? "شروع آزمون بخش" : passed ? "ادامه یادگیری" : "شروع اولین درس"}
            <PanelIcon name="arrow" />
          </button> : <Link className={s.primary} href="/review">مرور آموخته‌ها</Link>}
        </section>
      )}
      <div className={s.heading}>
        <div className={s.lessonsHeadingMeta}>
          <h2>درس‌ها</h2>
          <span className={s.hint}>{digits(passed)} از {digits(total)} مرحله</span>
        </div>
        <div className={s.viewToggle} role="group" aria-label="نحوه نمایش مسیر درس‌ها">
          <button
            type="button"
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
            </svg>
            نمای فهرست
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "tree"}
            onClick={() => setViewMode("tree")}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="5" r="2.5" />
              <circle cx="6" cy="18" r="2.5" />
              <circle cx="18" cy="18" r="2.5" />
              <path d="M12 7.5v4m0 0-4.5 4.2M12 11.5l4.5 4.2" />
            </svg>
            نمای درختی
          </button>
        </div>
      </div>
      <PathCredit />
      {viewMode === "tree" ? (
        <div className={s.treeWrap}>
          <VisualSkillTree onProgressChange={(updated, lessonId) => advance(updated, lessonId)} />
        </div>
      ) : (
        <>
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
                  {unlocked && (
                    <div className={s.unitCompanion}>
                      <div className={s.unitCompanionHead}>
                        <strong>تثبیت مهارت‌های سطح <bdi>{unit.tier}</bdi></strong>
                        <button
                          type="button"
                          className={s.link}
                          onClick={() => switchTab("skills", unit.tier)}
                        >
                          همه ۶ مهارت ←
                        </button>
                      </div>
                      <div className={s.unitCompanionChips}>
                        {unitCompanionSkills(unit.unitNumber).map((skillKey) => {
                          const meta = SKILLS_CLUB_MAP[skillKey];
                          return (
                            <Link
                              key={skillKey}
                              href={skillGameHref(skillKey, unit.tier)}
                              className={s.unitCompanionChip}
                            >
                              <span aria-hidden="true">{meta.icon}</span>
                              <span>بازی {meta.titleFa}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {unlocked && !done && (
                    <div className={s.links}>
                      <button className={s.link} onClick={() => open({ unit, testOut: true })}>
                        این درس‌ها را بلدم، آزمون بدهم
                      </button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </>
      )}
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
          <p className={s.hint}>در کنار مسیر خودآموز، با گرامر خودمونی، درس‌های ویدیویی و دوره‌ها مهارت‌هایت را عمیق‌تر کن.</p>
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
        </div>
      </section>
        </>
      )}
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
