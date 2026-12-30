"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { loadStaticQuestionBank } from "@/lib/ai/useAdaptiveQuestion";
import { digits } from "@/lib/student-learning";
import { useSearchParams } from "next/navigation";
import { practiceQueue, sessionMinutes, type Session } from "@/lib/student-study";
import { SaveStatus, useStudy } from "../learner/PersianStudy";
import { PanelIcon } from "../learner/PersianPanel";
import s from "../learner/persian-learning.module.css";
import p from "../learner/persian-study.module.css";

const labels = { all: "همه مهارت‌ها", grammar: "دستور زبان", vocabulary: "واژگان", reading: "درک مطلب", listening: "شنیداری" };
type Section = keyof typeof labels;
export type Round = {
  session: Session;
  record: (correct: boolean) => void;
  finish: () => void;
  pause: () => void;
};

export function PersianSession({ initial, children }: { initial: Section; children: (round: Round) => ReactNode }) {
  const { study, ready, change } = useStudy();
  const [skill, choose] = useState(initial);
  const [level, setLevel] = useState("adaptive");
  const requested = Number(useSearchParams().get("size"));
  const [size, setSize] = useState([5,10,15].includes(requested) ? requested : 5);
  const [running, setRunning] = useState<Session | null>(null);
  const [summary, setSummary] = useState(false);
  const saved = study.practice;
  const bank = useMemo(() => [...loadStaticQuestionBank().values()], []);
  const count = bank.filter(q => (skill === "all" || q.section === skill) &&
    (level === "adaptive" || (q.cefr_level || q.cefrLevel) === level)).length;
  const unfinished = saved && saved.answers.length < saved.queue.length;
  const missed = saved?.queue.filter((_, i) => saved.answers[i] === false) ?? [];
  const amount = Math.min(count, size);
  const offset = saved && saved.skill === skill && saved.level === level && !unfinished
    ? saved.queue[saved.queue.length - 1] + 1 : 0;
  function start(session: Session) {
    change({ practice: session });
    setSummary(false);
    setRunning(session);
    window.scrollTo(0,0);
  }

  if (running) return children({
    session: running,
    record(correct) {
      const answers = [...running.answers, correct];
      const next = { ...running, answers };
      setRunning(next);
      change({ practice: next, completed: answers.length === running.queue.length ? "practice" : undefined });
    },
    finish() { setRunning(null); setSummary(true); window.scrollTo(0,0); },
    pause() { setRunning(null); window.scrollTo(0,0); },
  });

  return <div className={s.page}>
    <div className={s.heading}><h1>تمرین مهارت‌ها</h1><Link href="/dashboard">بازگشت به خانه</Link></div>
    {saved && summary && !unfinished ? <>
      <section className={s.hero}>
        <div>
          <strong>تمرین تمام شد · {labels[saved.skill as Section]}</strong>
          <h2>{digits(saved.answers.filter(Boolean).length)} پاسخ درست از {digits(saved.queue.length)} سؤال</h2>
          <p>{missed.length ? `${digits(missed.length)} سؤال نیاز به مرور دارد.` : "همه پاسخ‌ها درست بود."}</p>
        </div>
        {missed.length > 0 ? <button className={s.primary} onClick={() => start({ ...saved, answers: [], queue: missed })}>مرور پاسخ‌های اشتباه</button>
          : <Link className={s.primary} href="/dashboard">برنامه امروز</Link>}
      </section>
      <button className={s.link} onClick={() => setSummary(false)}>انتخاب تمرین جدید</button>
    </> : <>
      {unfinished && <section className={s.hero}>
        <div><strong>تمرین ناتمام · {labels[saved.skill as Section]}</strong>
          <h2>{digits(saved.answers.length)} از {digits(saved.queue.length)} سؤال</h2>
          <p>حدود {digits(sessionMinutes(saved.skill, saved.queue.length - saved.answers.length))} دقیقه باقی مانده</p></div>
        <button className={s.primary} disabled={!ready} onClick={() => start(saved)}>ادامه تمرین<PanelIcon name="arrow" /></button>
      </section>}
      <section className={s.box}>
        <h2>چه چیزی تمرین می‌کنی؟</h2>
        <div className={p.selectors}>
          <label>مهارت<select value={skill} onChange={e => choose(e.target.value as Section)}>
            {Object.entries(labels).map(([id,name]) => <option key={id} value={id}>{name}</option>)}
          </select></label>
          <label>سطح<select value={level} onChange={e => setLevel(e.target.value)}>
            <option value="adaptive">همه سطح‌ها</option>
            {["A1","A2","B1","B2","C1","C2"].map(id => <option key={id}>{id}</option>)}
          </select></label>
        </div>
        <div className={p.levels} role="group" aria-label="تعداد سؤال">
          {[5,10,15].map(n => <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>{digits(n)} سؤال</button>)}
        </div>
        <div className={s.heading}>
          <p className={s.hint}>{amount ? `${digits(amount)} سؤال موجود در این نوبت · حدود ${digits(sessionMinutes(skill, amount))} دقیقه` : "برای این سطح سؤالی نداریم. سطح دیگری انتخاب کن."}</p>
          <button disabled={!amount || !ready} className={unfinished ? s.link : s.primary} onClick={() => {
            if (unfinished && !window.confirm("تمرین جدید جایگزین تمرین ناتمام می‌شود. شروع می‌کنی؟")) return;
            start({ skill, level, size, answers: [], queue: practiceQueue(count, size, offset), updated: Date.now() });
          }}>{unfinished ? "شروع تمرین جدید" : "شروع تمرین"}</button>
        </div>
      </section>
      {saved && !unfinished && <button className={s.link} onClick={() => setSummary(true)}>نتیجه آخرین تمرین و مرور اشتباهات</button>}
    </>}
    <SaveStatus />
  </div>;
}
