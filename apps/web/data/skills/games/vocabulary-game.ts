import type { CefrLevel } from "./types";
import { getStreetVibeStage } from "./street-vibe-data.ts";
import { getScenarioForStage } from "./continuous-dialogues.ts";

import { getVocabStageTimeLimit, getVocabStagePassThreshold } from "../../../lib/skills/vocabulary-rules.ts";

const topics = {
  A2: [
    ["سفر و حمل‌ونقل", "Travel and transport"],
    ["خرید و پرداخت", "Shopping and payment"],
    ["سلامت و قرارهای روزانه", "Health and appointments"],
    ["شهر و آدم‌ها", "Places and people"],
    ["افعال و عبارت‌های روزمره", "Everyday expressions"],
  ],
  B1: [
    ["فعل‌ها و صفت‌های پرکاربرد", "Common verbs and adjectives"],
    ["افعال عبارتی", "Phrasal verbs"],
    ["احساسات و ویژگی‌ها", "Feelings and qualities"],
    ["اصطلاحات روزمره", "Everyday idioms"],
    ["صفت‌های توصیفی", "Descriptive adjectives"],
  ],
  B2: [
    ["ویژگی‌ها و توانایی‌ها", "Qualities and abilities"],
    ["فعل‌های رسمی", "Formal verbs"],
    ["اصطلاحات استعاری", "Figurative expressions"],
    ["واژگان دانشگاهی", "Academic vocabulary"],
    ["توصیف دقیق افراد و موقعیت‌ها", "Describing people and situations"],
  ],
};

export function vocabularyStage(cefr: CefrLevel, stage: number) {
  if (cefr === "A1") {
    const s = getStreetVibeStage(stage);
    return { titleFa: s.titleFa, titleEn: s.titleEn, descriptionFa: s.taglineFa,
      themeLabelFa: "گفت‌وگو در شهر",
      missionFa: "در ۱۲۰ ثانیه جمله‌ها را کامل کن، وسایل خواسته‌شده را بردار و از ۱۳ نوبت دست‌کم ۱۰ پاسخ درست بده." };
  }
  if (cefr === "C1" || cefr === "C2") {
    const s = getScenarioForStage(cefr, stage);
    return { titleFa: s.titleFa, titleEn: s.titleEn, descriptionFa: s.topicFa,
      themeLabelFa: "مکالمهٔ پیوسته",
      missionFa: "چهار نوبت مکالمه را با حداکثر یک اشتباه کامل کن، هر اشتباه ۳ ثانیه به زمانت اضافه می‌کند." };
  }
  const [fa, en] = topics[cefr][Math.floor((stage - 1) / 2)];
  const review = stage % 2 === 0;
  const themeLabelFa = cefr === "A2" ? "واژه و معنی فارسی" : "واژه و هم‌معنی انگلیسی";
  return {
    titleFa: fa + (review ? " • مرور" : " • آشنایی"),
    titleEn: en + (review ? " • Review" : " • Practice"),
    descriptionFa: review ? "با کارت‌های تازه و چند واژه از مرحلهٔ قبل، " + fa + " را مرور کن." : "در این مرحله " + fa + " را به‌صورت جفت تمرین می‌کنی.",
    themeLabelFa,
    missionFa: `در ${getVocabStageTimeLimit(stage)} ثانیه حداقل ${getVocabStagePassThreshold(stage)} جفت «${themeLabelFa}» پیدا کن، هر پاسخ درست ۲ ثانیه زمان اضافه می‌کند.`,
  };
}
