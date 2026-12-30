"use client";

import { useEffect, useState } from "react";
import { deferSetup } from "@/lib/defer-setup";
import type { CefrLevel, SkillKey, SkillProgressData } from "../../../data/skills/games/types";
import { gameCards, nextPractice, reviewCard } from "../../../lib/skills/game-practice";
import { isCardDue, type LeitnerCard } from "../../../lib/leitner-storage";
import styles from "./game-practice.module.css";

type Props = {
  cefr: CefrLevel;
  skill?: SkillKey;
  progress?: Pick<SkillProgressData, "highScores" | "unlockedLevel">;
  replay?: (stage: number) => void;
  recording?: (stage: number) => string | undefined;
};

export function GamePractice({cefr, skill, progress, replay, recording}: Props) {
  const [cards, setCards] = useState<LeitnerCard[]>([]);
  const [opened, setOpened] = useState(false);
  const [revealed, reveal] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const refresh = () => setCards(gameCards(cefr, skill));
    const cancel = deferSetup(refresh);
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("endoora:leitner-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      cancel();
      clearInterval(timer);
      window.removeEventListener("endoora:leitner-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [skill, cefr]);
  const due = cards.filter(isCardDue);
  const current = due[0];
  const target = progress && nextPractice(cards, progress.unlockedLevel, progress.highScores);
  const recordingUrl = current && recording?.(Number(current.id.split(":")[3]));
  const next = cards.filter(c => !c.isMastered).map(c => Date.parse(c.nextReviewAt)).sort((a,b) => a-b)[0];
  if (!cards.length && !target) return null;

  function rate(recalled: boolean) {
    const result = reviewCard(current.id, recalled);
    reveal("");
    setCards(gameCards(cefr, skill));
    if (result) setNotice(result.isMastered ? "این کارت به خانهٔ تسلط رسید." :
      "مرور بعدی این کارت " + result.intervalDays.toLocaleString("fa-IR") + " روز دیگر است.");
  }
  return (
    <section className={styles.practice} dir="rtl" aria-label="مرور اشتباه‌ها">
      <div className={styles.row}>
        <strong>مرور لایتنر · {cefr}</strong>
        {current ? <button type="button" aria-expanded={opened} onClick={() => {
          setOpened(!opened); reveal(""); setNotice("");
        }}>{opened ? "بستن مرور" : "تمرین کارت‌های امروز"} ({due.length.toLocaleString("fa-IR")})</button> :
          cards.length > 0 && <span>{next ? "مرور بعدی " + new Date(next).toLocaleDateString("fa-IR") : "همهٔ کارت‌ها مرور شدند."}</span>}
        {target && replay && <button type="button" onClick={() => replay(target)}>
          تمرین پیشنهادی · {skill === "reading" ? "داستان" : "مرحله"} {target.toLocaleString("fa-IR")}
        </button>}
      </div>
      {target && <small>پیشنهاد بر اساس پاسخ‌های نادرست، موعد مرور و بهترین دقت هر مرحله است.</small>}
      {notice && <p role="status">{notice}</p>}
      {opened && current && <div className={styles.card} key={current.id}>
        <small>{current.sourceTitle} · ابتدا خودت پاسخ بده.</small>
        {recordingUrl && <audio controls preload="none" src={recordingUrl} />}
        <p dir="auto">{current.originalMistake}</p>
        {revealed !== current.id ?
          <button type="button" onClick={() => reveal(current.id)}>نمایش پاسخ</button> : <>
            <p dir="auto"><strong>{current.correctedText}</strong></p>
            <p>{current.explanationFa}</p>
            <div className={styles.row}>
              <button type="button" onClick={() => rate(true)}>به یاد آوردم</button>
              <button type="button" onClick={() => rate(false)}>دوباره تمرین می‌کنم</button>
            </div>
          </>}
      </div>}
    </section>
  );
}
