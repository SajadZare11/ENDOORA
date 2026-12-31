"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useSchool } from "./PersianSchool";
import { useCourseTask } from "./useCourseTask";
import { useTwin } from "../twin/useTwin";
import { getLearnerTwin } from "@/lib/ai/learner-twin-store";
import { trackPrimaryAction, type LearnerHome, type PrimaryActionId } from "@/lib/learner-dashboard";
import { type LinkedTeacher } from "@/lib/teacher-classes";
import { deadline, needsSubmission, nextAssignment, nextClass, persianDateTime } from "@/lib/student-plan";
import { normalizeDayName } from "@/lib/classroom-schedule";
import { JoinClassroomModal } from "../classroom/JoinClassroomModal";
import { PanelIcon, type PanelIconName } from "./PersianPanel";
import { scopedLocalStorage } from "@/lib/client-storage";
import { digits, pathSummary, welcomeKey } from "@/lib/student-learning";
import { dayKey, sessionMinutes } from "@/lib/student-study";
import { useStudy } from "./PersianStudy";
import { PersianWelcome } from "./PersianWelcome";
import { PersianWeek } from "./PersianWeek";
import { StudyTip, useSuggestion } from "./PersianSuggestion";
import { useSkillsClub } from "./useSkillsClub";
import type { SkillKey } from "@/data/skills/games/types";
import styles from "./persian-panel.module.css";

const TwinRadarChart = dynamic(() => import("../twin/TwinRadarChart"));

type Task = {
  icon: PanelIconName;
  label: string;
  title: string;
  detail: string;
  button: string;
  event?: PrimaryActionId;
} & ({ href: string } | { classroom: LinkedTeacher });

function dailyTasks(data: LearnerHome, course: Task | null, skipPlacement: boolean, path: ReturnType<typeof pathSummary>): Task[] {
  const tasks: Task[] = [];
  const mission = data.today_mission;
  const first = !skipPlacement && (data.dashboard_state === "first_time" || data.primary_action.id === "start_placement");
  if (first) {
    tasks.push({
      icon: "progress", label: "قدم اول", title: "سطح زبانت را پیدا کن",
      detail: "با پاسخ به چند سؤال، درس مناسب خودت را پیدا کن.",
      button: "شروع تعیین سطح", href: "/placement", event: "start_placement",
    });
  }
  if (mission && mission.status !== "completed") {
    tasks.push({
      icon: "learn", label: "تمرین امروز", title: mission.title_fa || mission.title_en || "تمرین روزانه",
      detail: mission.status === "ready" ? "تمرین امروزت آماده است." : "از جایی که متوقف شدی ادامه بده.",
      button: mission.status === "ready" ? "شروع تمرین" : "ادامه تمرین", href: "/today", event: "continue_mission",
    });
  }
  if (course) tasks.splice(first ? 1 : 0, 0, course);
  if (data.srs_due_count > 0) {
    tasks.push({
      icon: "review", label: "مرور واژگان", title: `مرور ${data.srs_due_count.toLocaleString("fa-IR")} واژه`,
      detail: "وقت مرور این واژه‌ها رسیده است.", button: "شروع مرور", href: "/review", event: "review_vocabulary",
    });
  }
  if (!course && (!tasks.length || skipPlacement || path.passed > 0) && path.next) {
    const { unit, node } = path.next;
    tasks.push({
      icon: "learn", label: "مسیر یادگیری", title: node.titleFa,
      detail: `سطح ${unit.tier} · بخش ${digits(unit.unitNumber)} · ${digits(node.estimatedMinutes)} دقیقه`,
      href: "/learn", button: path.passed ? "ادامه مسیر" : "شروع یادگیری", event: "start_learning",
    });
  } else if (!tasks.length || (first && tasks.length === 1)) {
    tasks.push({
      icon: "learn", label: "یادگیری", title: "درس‌های انگلیسی", detail: "از مسیر یادگیری یک درس انتخاب کن.",
      href: "/learn", button: "دیدن درس‌ها", event: "start_learning",
    });
  }
  return tasks;
}


export function PersianDashboard({ data }: { data: LearnerHome }) {
  const { classes, assignments, now, retry } = useSchool();
  const [room, setRoom] = useState<LinkedTeacher | null>(null);
  const course = useCourseTask(data.active_course);
  const suggestion = useSuggestion();
  const snapshot = useTwin();
  const forecast = snapshot && (
    snapshot.modalityMastery.reading.evidenceCount > 0 &&
    snapshot.modalityMastery.writing.evidenceCount > 0 &&
    snapshot.modalityMastery.speaking.evidenceCount > 0 &&
    snapshot.modalityMastery.listening.evidenceCount > 0
  ) ? getLearnerTwin()?.getIELTSForecast() : null;
  const meeting = nextClass(classes ?? [], now);
  const homework = nextAssignment(assignments ?? [], now);
  const [skipPlacement, setSkipPlacement] = useState(() => scopedLocalStorage.getItem(welcomeKey, data.user_id) === "self");
  const { progress, study } = useStudy();
  const path = pathSummary(progress);
  const weakestModality = (() => {
    if (!snapshot) return null;
    const entries: [SkillKey, number, number][] = [
      ["reading", snapshot.modalityMastery.reading.mean, snapshot.modalityMastery.reading.evidenceCount],
      ["writing", snapshot.modalityMastery.writing.mean, snapshot.modalityMastery.writing.evidenceCount],
      ["speaking", snapshot.modalityMastery.speaking.mean, snapshot.modalityMastery.speaking.evidenceCount],
      ["listening", snapshot.modalityMastery.listening.mean, snapshot.modalityMastery.listening.evidenceCount],
    ];
    const measured = entries.filter(([, mean, count]) => count > 0 && Number.isFinite(mean));
    if (!measured.length) return null;
    measured.sort((a, b) => a[1] - b[1]);
    return measured[0][0];
  })();
  const skillsClub = useSkillsClub(path.tier, weakestModality);
  const completed = study.days[dayKey(now)] ?? [];
  const session = study.practice;
  const paused = session && session.answers.length < session.queue.length;
  const tasks = dailyTasks(data, course, skipPlacement || path.passed > 0, path);
  if (suggestion?.href === "/mistakes" && !completed.includes("practice") && data.dashboard_state !== "first_time") {
    tasks.unshift({icon:"review", label:"پیشنهاد امروز", title:suggestion.action + " · " + suggestion.label,
      detail:suggestion.reason, href:suggestion.href, button:"بررسی اشتباه‌ها"});
  }
  if (paused) {
    tasks.unshift({
      icon: "review", label: "تمرین ناتمام", title: "ادامه تمرین از سؤال " + digits(session.answers.length + 1),
      detail: digits(session.queue.length - session.answers.length) + " سؤال باقی مانده · حدود " +
        digits(sessionMinutes(session.skill, session.queue.length - session.answers.length)) + " دقیقه",
      button: "ادامه تمرین", href: "/practice",
    });
  }
  const upcoming: Task[] = [];
  const urgent: Task[] = [];

  if (meeting) {
    const { item, start, canEnter } = meeting;
    (canEnter ? urgent : upcoming).push({
      icon: "classes", label: canEnter ? "ورود به کلاس باز است" : "کلاس بعدی",
      title: item.class_title, detail: [persianDateTime(start, now), item.teacher_name].filter(Boolean).join(" · "),
      button: canEnter ? "ورود به کلاس" : "جزئیات کلاس", classroom: item,
      event: canEnter ? "join_next_class" : undefined,
    });
  }
  if (homework) {
    const due = deadline(homework);
    const remaining = due - now.getTime();
    const soon = remaining >= 0 && remaining <= 24 * 60 * 60 * 1000;
    const timing = Number.isFinite(due) ? persianDateTime(new Date(due), now) : "بدون مهلت مشخص";
    (soon || homework.in_progress_attempt_id ? urgent : upcoming).push({
      icon: "work", label: soon ? "مهلت تکلیف نزدیک است" : "تکلیف کلاس",
      title: homework.title,
      detail: [homework.class_title, !Number.isFinite(due) ? timing :
        remaining < 0 ? `مهلت گذشته · ${timing}` : `مهلت ارسال · ${timing}`].filter(Boolean).join(" · "),
      button: homework.in_progress_attempt_id ? "ادامه تکلیف" : "مشاهده تکلیف",
      href: `/assignments/${encodeURIComponent(homework.id)}`,
      event: soon ? "urgent_assignment" : undefined,
    });
  }

  const welcome = !paused && data.dashboard_state === "first_time" && !skipPlacement && !path.passed && classes?.length === 0 &&
    assignments?.length === 0 && !course && !data.today_mission && !data.srs_due_count && !data.recent_activities?.length;
  const [primary, ...other] = [...urgent, tasks[0], ...upcoming, ...tasks.slice(1)];
  if (!welcome && !skipPlacement && data.dashboard_state === "first_time" && classes?.length === 0) {
    other.unshift({
      icon: "classes", label: "کلاس‌ها", title: "کد کلاس داری؟", detail: "کدی را که معلمت داده وارد کن.",
      button: "وارد کردن کد", href: "/dashboard/classes#join-class",
    });
  }

  function action(task: Task, main = false) {
    const className = main ? styles.action : styles.row;
    const onClick = () => {
      if (main && task.event) void trackPrimaryAction(task.event);
      if ("classroom" in task) setRoom(task.classroom);
    };
    const content = main ? <>{task.button}<PanelIcon name="arrow" /></> : (
      <>
        <span className={styles.symbol}><PanelIcon name={task.icon} /></span>
        <span className={styles.info}>
          <strong><bdi>{task.title}</bdi></strong>
          <span>{task.detail}</span>
        </span>
        <span className={styles.more}><span>{task.button}</span><PanelIcon name="next" /></span>
      </>
    );
    return "href" in task
      ? <Link key={task.href} href={task.href} className={className} onClick={onClick}>{content}</Link>
      : <button key={task.icon} type="button" className={className} onClick={onClick}>{content}</button>;
  }

  const radarSlot = (
    <div className={styles.heroRadarCol}>
      {snapshot ? (
        <TwinRadarChart
          snapshot={snapshot}
          forecastBand={forecast?.overall.band}
          forecastCefr={forecast?.predictedCEFR}
          isFa
          variant="compact"
          detailsHref="/progress"
        />
      ) : (
        <div className={styles.radarSkeleton} aria-hidden="true" />
      )}
    </div>
  );

  const failed = [classes === null && "کلاس‌ها", assignments === null && "تکالیف"].filter(Boolean).join(" و ");
  return (
    <div className={styles.dashboard}>
      <div className={styles.heading}>
        <h1>سلام <bdi>{data.greeting_name}</bdi>، برنامه امروزت</h1>
        {data.streak_days > 0 && <Link href="/progress">{data.streak_days.toLocaleString("fa-IR")} روز تمرین پیاپی</Link>}
      </div>
      <div className={styles.heroGrid}>
        {welcome ? (
          <PersianWelcome userId={data.user_id} compact />
        ) : (
          <section className={`${styles.focus} ${styles.focusSplit}`} data-slot="learner-today-card" aria-label="پیشنهاد امروز">
            <div>
              <strong>{primary.label}</strong>
              <h2><bdi>{primary.title}</bdi></h2>
              <p>{primary.detail}</p>
            </div>
            {action(primary, true)}
          </section>
        )}
        {radarSlot}
      </div>
      {data.today_mission?.status === "completed" &&
        <p className={styles.done}><PanelIcon name="check" />تمرین امروز را انجام دادی.</p>}
      {failed ? (
        <div role="status" className={styles.notice}>
          برنامه {failed} بارگیری نشد.
          <button type="button" onClick={retry}>تلاش دوباره</button>
        </div>
      ) : (classes === undefined || assignments === undefined) &&
        <p role="status" className={styles.notice}>در حال بررسی کلاس‌ها و تکالیف…</p>}
      {!welcome && <PersianWeek now={now} due={data.srs_due_count} assignments={(assignments ?? []).filter(needsSubmission)} suggestion={suggestion} course={course} />}
      {!welcome && (
        <section className={styles.skillsDashSection} aria-label="باشگاه ۶ مهارت">
          <div className={styles.skillsDashHead}>
            <div>
              <h2 className={styles.skillsDashTitle}>
                باشگاه مهارت‌ها · سطح <bdi>{path.tier}</bdi>
              </h2>
              <p className={styles.skillsDashSub}>
                در کنار مسیر یادگیری، با بازی‌ها و استودیوهای تخصصی ۶ مهارت را تثبیت کن.
              </p>
            </div>
            <Link href={`/learn?tab=skills&cefr=${path.tier}`} className={styles.skillsDashAllLink}>
              <span>همه مهارت‌ها</span>
              <PanelIcon name="next" />
            </Link>
          </div>

          <div className={styles.skillsDashFeatured}>
            <div className={styles.skillsDashFeaturedInfo}>
              <span className={styles.skillsDashBadge}>
                <span aria-hidden="true">{skillsClub.recommended.meta.icon}</span>
                <span>
                  {weakestModality === skillsClub.recommended.meta.key
                    ? "تقویت اولویت رادار تو"
                    : "چالش مهارتی امروز"}
                </span>
              </span>
              <h3>
                {skillsClub.recommended.meta.titleFa} · {skillsClub.recommended.meta.gameTitleFa}
              </h3>
              <p>
                {skillsClub.recommended.completedStages > 0
                  ? `تا الان ${digits(skillsClub.recommended.completedStages)} از ${digits(skillsClub.recommended.totalStages)} مرحله و ${digits(skillsClub.recommended.starsEarned)} ستاره گرفته‌ای.`
                  : skillsClub.recommended.meta.shortDescFa}
              </p>
            </div>
            <div className={styles.skillsDashFeaturedActions}>
              <Link href={skillsClub.recommended.gameHref} className={styles.skillsDashPrimaryBtn}>
                <span>شروع بازی ({path.tier})</span>
                <PanelIcon name="arrow" />
              </Link>
              <Link href={skillsClub.recommended.studioHref} className={styles.skillsDashSecondaryBtn}>
                <span>درس‌نامه و استودیو</span>
              </Link>
            </div>
          </div>

          <div className={styles.skillsDashGrid}>
            {skillsClub.skills.map((item) => (
              <Link
                key={item.meta.key}
                href={item.gameHref}
                className={styles.skillsDashTile}
              >
                <div className={styles.skillsDashTileTop}>
                  <span className={styles.skillsDashTileIcon} aria-hidden="true">{item.meta.icon}</span>
                  <strong>{item.meta.titleFa}</strong>
                  <span className={styles.skillsDashTileMeta}>
                    {item.starsEarned > 0
                      ? `${digits(item.starsEarned)} ⭐`
                      : `مرحله ${digits(item.unlockedLevel)}`}
                  </span>
                </div>
                <div className={styles.skillsDashBar} aria-hidden="true">
                  <span style={{ width: `${Math.max(4, item.percent)}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {!welcome && other.length > 0 && (
        <section>
          <h2 className={styles.title}>بقیه برنامه‌ات</h2>
          <div className={styles.list}>{other.map((task) => action(task))}</div>
        </section>
      )}
      {!welcome && !paused && suggestion?.href !== "/mistakes" && !completed.includes("practice") && <StudyTip tip={suggestion} />}
      {!welcome && skipPlacement && data.dashboard_state === "first_time" && !path.passed && (
        <div className={styles.shortcuts}>
          <button type="button" onClick={() => {
            scopedLocalStorage.removeItem(welcomeKey, data.user_id);
            setSkipPlacement(false);
          }}>راهنمای شروع</button>
        </div>
      )}
      {room && (
        <JoinClassroomModal isOpen onClose={() => setRoom(null)} locale="fa"
          classId={room.class_id} classTitle={room.class_title} teacherName={room.teacher_name}
          scheduleDays={room.schedule_days?.map((d) => normalizeDayName(d) ?? d)} scheduleTimeStart={room.schedule_time_start}
          scheduleTimeEnd={room.schedule_time_end} classroomProvider={room.classroom_provider}
          bbbRecordEnabled={room.bbb_record_enabled} meetingUrl={room.meeting_url}
          adobeConnectUrl={room.adobe_connect_url} adobeConnectAppUrl={room.adobe_connect_app_url} />
      )}
    </div>
  );
}
