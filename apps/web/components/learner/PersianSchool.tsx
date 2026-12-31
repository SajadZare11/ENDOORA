"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { fetchLearnerGradebook, type LearnerGradebookSummary } from "@/lib/teacher-gradebook";
import { fetchLearnerLinkedTeachers, type LinkedTeacher } from "@/lib/teacher-classes";
import { fetchLearnerAssignments, type LearnerAssignmentItem } from "@/lib/teacher-assignments";
import { scopedLocalStorage } from "@/lib/client-storage";
import { schoolUpdates, type Update } from "@/lib/student-school";
import { digits } from "@/lib/student-learning";
import { nextAssignment, nextClass, needsSubmission, persianDateTime, deadline } from "@/lib/student-plan";
import learning from "./persian-learning.module.css";
import ui from "./school.module.css";
import controls from "./student-header-controls.module.css";

function useSchedule(owner:string) {
  const [now, setNow] = useState(() => new Date());
  const [classes, setClasses] = useState<LinkedTeacher[] | null>();
  const [assignments, setAssignments] = useState<LearnerAssignmentItem[] | null>();
  const [grades, setGrades] = useState<LearnerGradebookSummary | null>();
  const [retry, setRetry] = useState(0);
  const [changed, setChanged] = useState<string[]>([]);

  useEffect(() => {
    let generation = 0;
    function refresh() {
      const current = ++generation;
      setNow(new Date());
      void fetchLearnerLinkedTeachers({schedule:"fa"}).catch(() => null).then((rows) => {
        if (generation !== current) return;
        setClasses(rows);
        if (!rows) return;
        const key = "class_schedule_v1";
        const previous = readIds(key, owner);
        const schedules = rows.filter(c => !c.is_past).map(scheduleKey);
        const different = schedules.filter(value => !previous.includes(value) &&
          previous.some(old => old.startsWith(value.split("|")[0] + "|")));
        setChanged(values => [...new Set([...values, ...different])].filter(value => schedules.includes(value)));
        scopedLocalStorage.setItem(key, JSON.stringify(schedules), owner);
      });
      void fetchLearnerGradebook().catch(() => null).then(rows => {
        if (generation === current) setGrades(rows);
      });
      void fetchLearnerAssignments().catch(() => null).then((rows) => {
        if (generation === current) setAssignments(Array.isArray(rows) ? rows : null);
      });
    }
    function onVisible() {
      if (!document.hidden) refresh();
    }
    refresh();
    window.addEventListener("endoora:school-change", refresh);
    window.addEventListener("online", refresh);
    const clock = window.setInterval(() => setNow(new Date()), 30000);
    const poll = window.setInterval(onVisible, 120000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      generation++;
      window.removeEventListener("endoora:school-change", refresh);
      window.removeEventListener("online", refresh);
      window.clearInterval(clock);
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [retry, owner]);

  return { classes, assignments, grades, now, changed, retry: () => setRetry((n) => n + 1) };
}

function scheduleKey(item:LinkedTeacher) {
  return [item.class_id, [...(item.schedule_days || [])].sort().join(","), item.schedule_time_start, item.schedule_time_end].join("|");
}

type School = ReturnType<typeof useSchedule> & {updates:Update[]; owner:string};
const SchoolContext = createContext<School | null>(null);
export const useOptionalSchool = () => useContext(SchoolContext);
export function useSchool() {
  const value = useOptionalSchool();
  if (!value) throw new Error("Missing student schedule");
  return value;
}

function readIds(key: string, owner: string): string[] {
  try {
    const ids = JSON.parse(scopedLocalStorage.getItem(key, owner) || "[]");
    return Array.isArray(ids) ? ids.filter(id => typeof id === "string") : [];
  } catch {return [];}
}

export function SchoolProvider({owner, children}: {owner:string; children:ReactNode}) {
  const state = useSchedule(owner);
  const updates = schoolUpdates(state.classes || [], state.assignments || [], state.grades, state.now);
  for (const item of state.classes || []) {
    const signature = scheduleKey(item);
    if (state.changed.includes(signature)) updates.unshift({id:"changed:"+signature,
      label:"زمان کلاس تغییر کرد", title:item.class_title, href:"/dashboard/classes",
      detail:"برنامهٔ جدید را بررسی کن", priority:0});
  }
  return <SchoolContext.Provider value={{...state, owner, updates}}>{children}</SchoolContext.Provider>;
}

export function SchoolBell() {
  const {owner, updates, classes, assignments, grades, retry} = useSchool();
  const [seen, setSeen] = useState(() => readIds("school_seen", owner));
  const unread = updates.filter(entry => !seen.includes(entry.id));
  function mark(ids:string[]) {
    const next = [...new Set([...ids, ...seen])].slice(0,500);
    setSeen(next);
    scopedLocalStorage.setItem("school_seen", JSON.stringify(next), owner);
  }
  return <details className={ui.bell}>
    <summary aria-label={"اعلان‌ها، " + digits(unread.length) + " خوانده‌نشده"} title="اعلان‌ها">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 10a7 7 0 1 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7M9 20a4 4 0 0 0 6 0"/>
      </svg>
      {!!unread.length && <b>{unread.length > 9 ? "۹+" : digits(unread.length)}</b>}
    </summary>
    <div className={controls.noticesMenu + " " + ui.notices}>
      <div className={ui.noticesHead}>
        <strong>اعلان‌های من</strong>
        {!!unread.length && <span className={ui.unreadCount}>{digits(unread.length)} جدید</span>}
      </div>
      {!!unread.length && <button type="button" onClick={() => mark(updates.map(u => u.id))}>علامت‌گذاری همه به‌عنوان خوانده‌شده</button>}
      {[classes, assignments, grades].includes(null) ? <button type="button" onClick={retry}>بخشی از اعلان‌ها دریافت نشد · تلاش دوباره</button> :
        !updates.length && <span className={ui.emptyNotices}>{[classes, assignments, grades].includes(undefined) ? "در حال دریافت…" : "اعلان تازه‌ای نداری."}</span>}
      {updates.map(item => <Link key={item.id} href={item.href} prefetch={false} data-unread={!seen.includes(item.id)}
        onClick={e => {mark([item.id]); e.currentTarget.closest("details")?.removeAttribute("open");}}>
        <small>{item.label} · {item.detail}</small><bdi>{item.title}</bdi>
      </Link>)}
    </div>
  </details>;
}

export function SchoolOverview({open}: {open: (item:LinkedTeacher) => void}) {
  const {now, classes, assignments, updates, retry} = useSchool();
  const meeting = nextClass(classes || [], now);
  const minutes = meeting ? Math.ceil((meeting.start.getTime()-now.getTime()) / 60000) : 0;
  const task = nextAssignment(assignments || [], now);
  const feedback = updates.find(u => u.label === "بازخورد تازه");
  return <section className={learning.page}>
    {updates.filter(u => u.id.startsWith("changed:")).map(u =>
      <p className={ui.time} key={u.id}>برنامهٔ کلاس «{u.title}» تغییر کرده است. ساعت جدید را در تقویم ببین.</p>)}
    {updates.filter(u => u.id.startsWith("cancel:")).map(u =>
      <p className={ui.warning} key={u.id}>جلسهٔ «{u.title}» در {u.detail} لغو شد.</p>)}
    <div className={ui.overview}>
      {meeting && <div className={learning.hero}>
        <div><strong>{minutes <= 0 ? "کلاس در حال برگزاری" : minutes < 120 ? digits(minutes)+" دقیقه تا شروع" : "کلاس بعدی"}</strong>
          <h2>{meeting.item.class_title}</h2><p>{persianDateTime(meeting.start, now)} · {meeting.item.teacher_name}</p>
          {!meeting.canEnter && <small>از ۱۵ دقیقه پیش از شروع می‌توانی وارد شوی.</small>}
        </div>
        <button className={learning.primary} onClick={() => open(meeting.item)}>{meeting.canEnter ? "ورود به کلاس" : "جزئیات کلاس"}</button>
      </div>}
      <div className={learning.box}>
        <div className={learning.heading}><h2>تکالیف من</h2>
          {assignments && <small>{digits(assignments.filter(needsSubmission).length)} تکلیف در انتظار انجام</small>}</div>
        {assignments === null ? <button className={learning.link} onClick={retry}>دریافت دوبارهٔ تکالیف</button> :
          task ? <Link className={ui.task} href={"/assignments/"+encodeURIComponent(task.id)}>
            <span>{task.title}</span><small>{task.in_progress_attempt_id ? "ادامه تکلیف" :
              Number.isFinite(deadline(task)) ? "مهلت · "+persianDateTime(new Date(deadline(task)),now) : "مشاهده تکلیف"}</small>
          </Link> : <p>{assignments ? "تکلیف انجام‌نشده‌ای نداری." : "در حال بررسی…"}</p>}
        {feedback && <Link className={ui.task} href={feedback.href}>بازخورد تازه · {feedback.title}</Link>}
        <div className={learning.links}><Link href="/assignments">همهٔ تکالیف</Link><Link href="/grades">نمره‌های من</Link></div>
      </div>
    </div>
  </section>;
}

