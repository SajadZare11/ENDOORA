"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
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
import { useSkillsClub } from "./useSkillsClub";

export const skillLabels = {
  grammar: ["دستور زبان", "/skills/grammar"],
  vocabulary: ["واژگان", "/skills/vocabulary"],
  reading: ["درک مطلب", "/skills/reading"],
  listening: ["شنیداری", "/skills/listening"],
  speaking: ["مکالمه", "/skills/speaking"],
  writing: ["نوشتن", "/skills/writing"],
};

type GamificationView = {
  current_level: number;
  level_title_fa: string;
  current_threshold: number;
  next_threshold: number;
  xp_to_next_level: number;
  progress_percent: number;
  longest_streak: number;
  freeze_credits_remaining: number;
  is_streak_active_today: boolean;
};

type Props = {
  skills: { id: keyof typeof skillLabels; percent: number; evidenceCount: number; cefr: string }[];
  transactions: { id: number | string; amount: number; reason: string; created_at: string }[];
  xp: number;
  streak: number;
  gamification?: GamificationView;
  forecast?: { overall: { band: number }; predictedCEFR: string } | null;
  radar?: ReactNode;
};

export function PersianProgress({ skills, transactions, xp, streak, gamification, forecast, radar }: Props) {
  const { data } = useLearnerHome();
  const { progress, study, assessments = [] } = useStudy();
  const course = useCourseTask(data.active_course);
  const {week,current,previous} = recentStudy(study.days, new Date());
  const measured = skills.filter(skill => skill.evidenceCount > 0 && Number.isFinite(skill.percent))
    .sort((a,b) => b.percent - a.percent);
  const weakest = measured.at(-1);
  const path = pathSummary(progress);
  const skillsClub = useSkillsClub(path.tier);
  const placed = data.path_steps.some((step) => step.id === "placement" && step.state === "complete");
  const activities = recentActivities(study, data.recent_activities ?? [], skillsClub.recentActivities);
  const anyMeasured = skills.some((skill) => skill.evidenceCount > 0 && Number.isFinite(skill.percent));
  const [all, showAll] = useState(false);
  return (
    <div className={s.page}>
      <div className={s.heading}>
        <h1>پیشرفت من</h1>
        <Link href={placed ? "/placement/report" : "/placement"}>{placed ? "نتیجه تعیین سطح" : "شروع تعیین سطح"}</Link>
      </div>
      {course ? (
        <div className={s.learnSplitGrid}>
          <section className={`${s.learnSplitCard} ${s.learnSplitSelf}`} aria-label="ادامهٔ دوره">
            <div className={s.learnSplitBody}>
              <div className={s.learnSplitMeta}>
                <span className={s.learnSplitBadge}>ادامهٔ دوره</span>
              </div>
              <h2>{course.title}</h2>
              <p>{course.detail}</p>
            </div>
            <div className={s.learnSplitFoot}>
              <Link className={s.learnSplitSecondary} href={course.href}>
                {course.button}
                <PanelIcon name="next" />
              </Link>
            </div>
          </section>

          <section className={`${s.learnSplitCard} ${s.learnSplitCourse}`} aria-label="مسیر خودآموز">
            <div className={s.learnSplitBody}>
              <div className={s.learnSplitMeta}>
                <strong className={s.learnSplitTag}>مسیر خودآموز</strong>
                <SaveStatus />
              </div>
              <h2>{digits(path.passed)} از {digits(path.total)} مرحله</h2>
              <progress value={path.passed} max={path.total} aria-label="مراحل گذرانده شده" />
              <PathCredit />
              <p>{path.next ? `درس بعدی · ${path.next.node.titleFa}` : "همه بخش‌ها را گذرانده‌ای."}</p>
            </div>
            <div className={s.learnSplitFoot}>
              <Link className={s.primary} href="/learn">
                {path.passed ? "ادامه مسیر" : "شروع یادگیری"}
                <PanelIcon name="arrow" />
              </Link>
            </div>
          </section>
        </div>
      ) : (
        <section className={s.hero}>
          <div>
            <strong>مسیر یادگیری من</strong>
            <SaveStatus />
            <h2>{digits(path.passed)} از {digits(path.total)} مرحله</h2>
            <progress value={path.passed} max={path.total} aria-label="مراحل گذرانده شده" />
            <PathCredit />
            <p>{path.next ? `درس بعدی · ${path.next.node.titleFa}` : "همه بخش‌ها را گذرانده‌ای."}</p>
          </div>
          <Link className={s.primary} href="/learn">{path.passed ? "ادامه مسیر" : "شروع یادگیری"}<PanelIcon name="arrow" /></Link>
        </section>
      )}
      <section className={s.gamifyGrid} aria-label="سطح، امتیاز و پیوستگی تمرین">
        <div className={s.gamifyCard} data-card="level">
          <div className={s.gamifyCardTop}>
            <span className={s.gamifyPill}>
              <span aria-hidden="true">🎖️</span>
              سطح {digits(gamification?.current_level ?? 1)}
            </span>
            <strong className={s.gamifyXp}>{digits(xp)} <bdi dir="ltr">XP</bdi></strong>
          </div>
          <div className={s.gamifyBody}>
            <h2>{gamification?.level_title_fa || "کاوشگر نوآموز"}</h2>
            <p className={s.hint}>
              {digits(gamification?.xp_to_next_level ?? 100)} امتیاز تا سطح بعدی ({digits(gamification?.next_threshold ?? 100)} <bdi dir="ltr">XP</bdi>)
            </p>
            <div className={s.gamifyMeter}>
              <div className={s.gamifyMeterTrack} role="progressbar" aria-label="پیشرفت تا سطح بعدی"
                aria-valuenow={gamification?.progress_percent ?? 0} aria-valuemin={0} aria-valuemax={100}>
                <span className={s.gamifyMeterFill} style={{ width: `${Math.max(0, Math.min(100, gamification?.progress_percent ?? 0))}%` }} />
              </div>
              <div className={s.gamifyMeterMeta}>
                <span>{digits(gamification?.current_threshold ?? 0)} <bdi dir="ltr">XP</bdi></span>
                <strong>{digits(gamification?.progress_percent ?? 0)}٪</strong>
                <span>{digits(gamification?.next_threshold ?? 100)} <bdi dir="ltr">XP</bdi></span>
              </div>
            </div>
          </div>
          <Link href="/badges" className={s.gamifyFootLink}>
            <span><span aria-hidden="true">🏆</span> تالار نشان‌ها و دستاوردها</span>
            <PanelIcon name="next" />
          </Link>
        </div>

        <div className={s.gamifyCard} data-card="streak">
          <div className={s.gamifyCardTop}>
            <span className={s.gamifyLabel}>تمرین پیاپی</span>
            <span className={s.gamifyShield} title="سپر انجماد برای جلوگیری از قطع شدن استریک">
              <span aria-hidden="true">🛡️</span>
              {digits(gamification?.freeze_credits_remaining ?? 1)} سپر فرصت
            </span>
          </div>
          <div className={s.gamifyBody}>
            <div className={s.gamifyStreakRow}>
              <span className={s.gamifyFlame} aria-hidden="true">🔥</span>
              <strong className={s.gamifyStreakCount}>{digits(streak)}</strong>
              <span className={s.hint}>روز متوالی</span>
            </div>
            <div className={s.gamifyMetaRow}>
              <span>بهترین رکورد: <strong>{digits(gamification?.longest_streak ?? streak)} روز</strong></span>
              <span aria-hidden="true">·</span>
              <span className={gamification?.is_streak_active_today ? s.gamifyActiveToday : s.hint}>
                {gamification?.is_streak_active_today ? "✓ امروز ثبت شده" : "امروز هنوز ثبت نشده"}
              </span>
            </div>
          </div>
          <Link href="/review" className={s.gamifyFootLink}>
            <span>مرور واژه‌های امروز · <strong>{digits(data.srs_due_count)}</strong> واژه</span>
            <PanelIcon name="next" />
          </Link>
        </div>
      </section>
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
          <Link href={skillsClub.bySkill[weakest.id]?.gameHref ?? skillLabels[weakest.id][1]}>تقویت {skillLabels[weakest.id][0]} ←</Link>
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
      {radar}
      <div className={s.heading}>
        <h2>مهارت‌های من</h2>
        <div className={s.headingActions}>
          <Link href={`/learn?tab=skills&cefr=${path.tier}`}>باشگاه مهارت‌ها</Link>
          <Link href="/twin">وضعیت یادگیری من</Link>
        </div>
      </div>
      <p className={s.hint}>{anyMeasured
        ? `درصدها برآوردی از تمرین‌های ثبت‌شده هستند و پیشرفت آرکید سطح ${path.tier} کنار هر مهارت نمایش داده می‌شود.`
        : `برای شروع ارزیابی و تثبیت هر مهارت در سطح ${path.tier}، بازی مهارتی یا درس‌نامه آن را باز کن.`}</p>
      <section className={s.progressSkillsGrid} aria-label="مهارت‌های من">
        {skills.map((skill) => {
          const [name] = skillLabels[skill.id];
          const clubItem = skillsClub.bySkill[skill.id];
          const measured = skill.evidenceCount > 0 && Number.isFinite(skill.percent);
          const score = Math.max(0, Math.min(100, skill.percent));
          return (
            <article className={s.progressSkillCard} key={skill.id} data-skill-tone={skill.id}>
              <div className={s.progressSkillHead}>
                <span className={s.progressSkillName}>
                  <span aria-hidden="true">{clubItem.meta.icon}</span>
                  <strong>{name}</strong>
                </span>
                {measured ? (
                  <span className={s.progressSkillCefr}>
                    {digits(score)}٪ · <bdi>{skill.cefr}</bdi>
                  </span>
                ) : (
                  <small className={s.hint}>سطح <bdi>{path.tier}</bdi></small>
                )}
              </div>

              {measured ? (
                <progress value={score} max={100} aria-label={name} />
              ) : (
                <progress value={clubItem.percent} max={100} aria-label={name} />
              )}

              <div className={s.progressSkillArcadeRow}>
                <span>
                  آرکید <bdi>{path.tier}</bdi>:{" "}
                  {skill.id === "reading"
                    ? `${digits(clubItem.completedStages)}/${digits(clubItem.totalStages)} داستان`
                    : `مرحله ${digits(clubItem.unlockedLevel)}/${digits(clubItem.totalStages)}`}
                </span>
                <strong>{digits(clubItem.starsEarned)} ⭐</strong>
              </div>

              <div className={s.progressSkillLinks}>
                <Link href={clubItem.gameHref} className={s.progressSkillPlayLink}>
                  بازی مهارتی
                </Link>
                <Link href={clubItem.studioHref} className={s.progressSkillStudioLink}>
                  درس‌نامه
                </Link>
              </div>
            </article>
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
