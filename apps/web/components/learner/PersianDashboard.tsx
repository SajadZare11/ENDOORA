"use client";

import Link from "next/link";
import { useState } from "react";
import { useSchool } from "./PersianSchool";
import { useCourseTask } from "./useCourseTask";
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
import styles from "./persian-panel.module.css";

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
  const meeting = nextClass(classes ?? [], now);
  const homework = nextAssignment(assignments ?? [], now);
  const [skipPlacement, setSkipPlacement] = useState(() => scopedLocalStorage.getItem(welcomeKey, data.user_id) === "self");
  const { progress, study } = useStudy();
  const path = pathSummary(progress);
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

  const failed = [classes === null && "کلاس‌ها", assignments === null && "تکالیف"].filter(Boolean).join(" و ");
  return (
    <div className={styles.dashboard}>
      <div className={styles.heading}>
        <h1>سلام <bdi>{data.greeting_name}</bdi>، برنامه امروزت</h1>
        {data.streak_days > 0 && <Link href="/progress">{data.streak_days.toLocaleString("fa-IR")} روز تمرین پیاپی</Link>}
      </div>
      {welcome ? <PersianWelcome userId={data.user_id} /> : (
      <section className={styles.focus} data-slot="learner-today-card" aria-label="پیشنهاد امروز">
        <div>
          <strong>{primary.label}</strong>
          <h2><bdi>{primary.title}</bdi></h2>
          <p>{primary.detail}</p>
        </div>
        {action(primary, true)}
      </section>
      )}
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
      {!welcome && other.length > 0 && (
        <section>
          <h2 className={styles.title}>بقیه برنامه‌ات</h2>
          <div className={styles.list}>{other.map((task) => action(task))}</div>
        </section>
      )}
      {!welcome && !paused && suggestion?.href !== "/mistakes" && !completed.includes("practice") && <StudyTip tip={suggestion} />}
      {!welcome && <div className={styles.shortcuts}>
        <Link href="/assignments"><PanelIcon name="work" />همه تکالیف</Link>
        <Link href="/path"><PanelIcon name="learn" />مسیر یادگیری</Link>
        <Link href="/progress"><PanelIcon name="progress" />گزارش پیشرفت</Link>
        {skipPlacement && data.dashboard_state === "first_time" && !path.passed && (
          <button type="button" onClick={() => {
            scopedLocalStorage.removeItem(welcomeKey, data.user_id);
            setSkipPlacement(false);
          }}>راهنمای شروع</button>
        )}
      </div>}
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
