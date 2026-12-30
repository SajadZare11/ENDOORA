"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useStudy } from "./PersianStudy";
import { scopedLocalStorage } from "@/lib/client-storage";
import { digits } from "@/lib/student-learning";
import ui from "./persian-exercises.module.css";

type Lesson = { id: string; level: string; titleFa: string; titleEn: string; durationSeconds: number };
const options = ["5 minutes", "15 minutes", "20 minutes"];
const key = "listening_train_v1";
type State = { answer: number | null; checked: boolean; speed: number };
const empty: State = { answer: null, checked: false, speed: 1 };

function restore(owner: string): State {
  try {
    const saved = JSON.parse(scopedLocalStorage.getItem(key, owner) || "null");
    if (saved && (saved.answer === null || options[saved.answer]) && [0.75,1,1.25].includes(saved.speed)) return saved;
  } catch { /* Start a fresh exercise. */ }
  return empty;
}

export function PersianListening({ lessons, failed }: { lessons: Lesson[]; failed: boolean }) {
  const { study, change } = useStudy();
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState(() => restore(study.owner));
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState(false);
  function update(patch: Partial<State>) {
    const next = { ...state, ...patch };
    scopedLocalStorage.setItem(key, JSON.stringify(next), study.owner);
    setState(next);
  }
  function play(start: number) {
    if (!audio.current) return;
    audio.current.currentTime = start;
    audio.current.playbackRate = state.speed;
    void audio.current.play().catch(() => setError(true));
  }
  return <div className={ui.page}>
    <header className={ui.heading}><h1>تمرین شنیداری</h1><Link href="/learn">بازگشت به یادگیری</Link></header>
    <section className={ui.card}>
      <div className={ui.heading}><h2>اعلان ایستگاه قطار</h2><small><bdi>A1</bdi>{seconds > 0 && " · " + digits(seconds) + " ثانیه"}</small></div>
      <p>گوش کن و ببین قطار چند دقیقه تأخیر دارد.</p>
      <audio controls ref={audio} preload="metadata" aria-label="اعلان قطار" src="/audio/placement/listening-a1-001.wav"
        onLoadedMetadata={event => {
          const el = event.currentTarget;
          el.playbackRate = state.speed;
          setSeconds(Math.ceil(el.duration));
          setError(false);
        }} onError={() => setError(true)} />
      {error ? <div role="alert">پخش انجام نشد. <button onClick={() => audio.current?.load()}>تلاش دوباره</button></div> :
        <div className={ui.row}>
          <label htmlFor="speed">سرعت پخش</label>
          <select id="speed" value={state.speed} onChange={event => {
            const speed = Number(event.target.value);
            if (audio.current) audio.current.playbackRate = speed;
            update({ speed });
          }}>
            <option value="0.75">آهسته</option><option value="1">عادی</option><option value="1.25">سریع</option>
          </select>
          <button onClick={() => play(Math.max(0, (audio.current?.currentTime ?? 0) - 5))}>۵ ثانیه به عقب</button>
        </div>}
      <div className={ui.row} role="group" aria-label="مدت تأخیر">
        {options.map((option,i) => <button key={option} dir="ltr" lang="en" aria-pressed={i === state.answer}
          disabled={state.checked} onClick={() => update({ answer: i })}>{option}</button>)}
      </div>
      {state.checked ? <>
        <p role="status">{state.answer === 1 ? "درست است." : "پاسخ درست ۱۵ دقیقه است."} به عبارت <bdi lang="en">fifteen minutes</bdi> دقت کن.</p>
        <div className={ui.row}><button onClick={() => play(8)}>تکرار بخش پاسخ</button>
          <button onClick={() => { update({ answer: null, checked: false }); play(0); }}>تمرین دوباره</button></div>
        <details><summary>متن و ترجمه</summary>
          <p dir="ltr" lang="en">Attention passengers for the 3:15 train to Central Station. This train has been delayed by fifteen minutes due to scheduled track maintenance.</p>
          <p>مسافران قطار ساعت ۳ و ۱۵ دقیقه به مقصد ایستگاه مرکزی توجه کنند. این قطار به دلیل تعمیرات برنامه‌ریزی‌شده خط آهن ۱۵ دقیقه تأخیر دارد.</p>
        </details>
        <Link href="/practice?skill=listening">تمرین شنیداری بیشتر</Link>
      </> : <button className={ui.primary} disabled={state.answer === null}
        onClick={() => { update({ checked: true }); change({ completed: "practice" }); }}>بررسی پاسخ</button>}
    </section>
    <section className={ui.card}>
      <div className={ui.heading}><h2>درس‌های شنیداری</h2><Link href="/skills/listening">همه درس‌ها</Link></div>
      {failed && <p>فهرست درس‌ها بارگیری نشد. <button onClick={() => location.reload()}>تلاش دوباره</button></p>}
      {lessons.map(item => <Link key={item.id} className={ui.heading} href={"/skills/listening/" + encodeURIComponent(item.id)}>
        <bdi>{item.titleFa || item.titleEn}</bdi><small><bdi>{item.level}</bdi> · {digits(Math.max(1, Math.round(item.durationSeconds / 60)))} دقیقه</small>
      </Link>)}
    </section>
    <div className={ui.row}><Link href="/placement/listening-ready">بررسی صدا</Link><Link href="/progress">گزارش پیشرفت</Link></div>
  </div>;
}
