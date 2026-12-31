"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { getLevelDeck, resolveLeitnerWord, getNextAvailableLesson } from "@/lib/cefr-leitner-storage";
import { digits } from "@/lib/student-learning";
import type { CEFRLevel, CEFRLevelStats, CEFRWord } from "@/data/cefr/types";
import { useLearnerHome } from "./LearnerShell";
import { PanelIcon } from "./PersianPanel";
import { CefrVocabTable, LeitnerShelf } from "./leitner";
import s from "./persian-learning.module.css";
import p from "./persian-study.module.css";

const NeuroPulseLeitnerRadar = dynamic(
  () => import("./leitner/NeuroPulseLeitnerRadar").then((mod) => mod.NeuroPulseLeitnerRadar),
);

type Props = {
  sync: { status: string; retry: () => void };
  level: CEFRLevel;
  stats: Record<CEFRLevel, CEFRLevelStats>;
  select: (level: CEFRLevel) => void;
  lesson: () => void;
  review: () => void;
  study: (word: CEFRWord) => void;
  criticalReview?: (level: CEFRLevel) => void;
};

export function PersianWords({ sync, level, stats, select, lesson, review, study, criticalReview }: Props) {
  const { data } = useLearnerHome();
  const [tab, choose] = useState("learned");
  const [showRadar, setShowRadar] = useState(true);
  const [query, search] = useState("");
  const [limit, show] = useState(8);
  const current = stats[level];
  const due = current.dueTodayCount;
  const next = getNextAvailableLesson(level);
  const cards = Object.values(getLevelDeck(level)).sort((a,b) => b.lapseCount - a.lapseCount);
  const visible = cards.filter(card => tab !== "hard" || card.lapseCount > 0)
    .flatMap(card => {
      const word = resolveLeitnerWord(level, card.wordId);
      return word && (word.word + " " + word.meaningFa).toLowerCase().includes(query.trim().toLowerCase()) ? [word] : [];
    });
  return <div className={s.page}>
    <div className={s.heading}><h1>واژگان من</h1><Link href="/vocabulary">بانک واژگان حساب</Link></div>
    <div className={p.levels} role="group" aria-label="سطح واژگان">
      {(Object.keys(stats) as CEFRLevel[]).map(id => <button key={id} aria-pressed={level === id}
        onClick={() => { select(id); show(8); search(""); }}>{id}</button>)}
    </div>
    <section className={s.hero}>
      <div><strong>لایتنر · <bdi>{level}</bdi></strong>
        <h2>{due ? `${digits(due)} واژه برای مرور امروز` : next.unlearnedCount ? `${digits(next.unlearnedCount)} واژه در درس بعدی` : "همه واژه‌های این سطح را خوانده‌ای"}</h2>
        <p>{due ? "ابتدا واژه‌های قبلی را مرور کن." : "امروز واژه‌ای از این سطح برای مرور نداری."}</p>
      </div>
      {(due > 0 || next.unlearnedCount > 0) && <button className={s.primary} onClick={due ? review : lesson}>
        {due ? "شروع مرور" : "یادگیری واژه‌های جدید"}<PanelIcon name="arrow" /></button>}
    </section>
    <div className={s.links}>
      {due > 0 && next.unlearnedCount > 0 && <button className={s.link} onClick={lesson}>یادگیری واژه‌های جدید</button>}
      <Link href="/review">مرور واژه‌های حساب · {digits(data.srs_due_count)}</Link>
      <Link href="/mistakes/leitner">فلش‌کارت‌های کلاس</Link>
    </div>
    <div role="status" className={s.hint}>{sync.status === "saved" ? "زمان مرور کارت‌های درسی در حساب ذخیره شد" :
      sync.status === "saving" ? "در حال همگام‌سازی کارت‌ها…" :
      <>همگام‌سازی کارت‌ها انجام نشد. <button className={s.link} onClick={sync.retry}>تلاش دوباره</button></>}</div>
    <section aria-label={`قفسه ۵ خانه‌ای لایتنر سطح ${level}`}>
      <LeitnerShelf
        level={level}
        stats={current}
        onStartNewLesson={lesson}
        onStartDueReview={review}
      />
    </section>
    <section className={s.radarSection} aria-label="رادار عصبی حافظه و فراموشی">
      <div className={s.heading}>
        <div>
          <h2>رادار حافظه و پیش‌بینی فراموشی</h2>
          <p className={s.hint}>پایداری واژگان در همه سطوح CEFR و هشدار مرور به‌موقع</p>
        </div>
        <button
          type="button"
          className={s.ghostPill}
          aria-expanded={showRadar}
          onClick={() => setShowRadar((prev) => !prev)}
        >
          <span>{showRadar ? "جمع کردن رادار" : "نمایش رادار حافظه"}</span>
          <PanelIcon name={showRadar ? "down" : "next"} />
        </button>
      </div>
      {showRadar && (
        <NeuroPulseLeitnerRadar
          activeLevel={level}
          onSelectLevel={(lvl) => { select(lvl); show(8); search(""); }}
          onStartCriticalReview={criticalReview}
        />
      )}
    </section>
    <div className={s.filters} role="group" aria-label="فهرست واژه‌ها">
      {[["learned","خوانده‌شده"],["hard","دشوار"],["all","همه واژه‌ها"]].map(([id,label]) =>
        <button key={id} aria-pressed={tab === id} onClick={() => { choose(id); show(8); search(""); }}>{label}</button>)}
    </div>
    {tab === "all" ? <div className={p.extra}><CefrVocabTable key={level} level={level} onStudyWord={study} /></div> :
      <section className={s.box}>
        <input className={p.search} type="search" placeholder="جست‌وجوی واژه یا معنی" aria-label="جست‌وجوی واژه یا معنی" value={query} onChange={e => search(e.target.value)} />
        {!visible.length && <p className={s.hint}>{query ? "واژه‌ای پیدا نشد." : tab === "hard" ? "واژه‌هایی که فراموش کنی اینجا نمایش داده می‌شوند." : "با یادگیری اولین واژه، فهرستت ساخته می‌شود."}</p>}
        {visible.slice(0,limit).map(word => <div key={word.id} className={s.record}>
          <bdi lang="en">{word.word}</bdi><span>{word.meaningFa}</span><button className={s.link} onClick={() => study(word)}>تمرین</button>
        </div>)}
        {visible.length > limit && <button className={s.link} onClick={() => show(limit + 8)}>نمایش بیشتر</button>}
      </section>}
  </div>;
}
