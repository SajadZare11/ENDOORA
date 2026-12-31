"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AllSkillsProgress, CefrLevel, SkillKey } from "@/data/skills/games/types";
import {
  CEFR_ORDER,
  ROUND_EVENT,
  SKILLS_ACTIVITY_EVENT,
  getDefaultProgress,
  loadAllSkillsProgress,
  loadRecentSkillActivities,
  type SkillRecentActivity,
} from "@/lib/skills/game-storage";
import { SAVE_EVENT, syncGames } from "@/lib/skills/game-sync";
import { getAdventureProgress } from "@/lib/skills/reading-adventure-storage";
import { getLeitnerDeck, isCardDue, type LeitnerCard } from "@/lib/leitner-storage";
import { getActiveUserId } from "@/lib/client-storage";
import { deferSetup } from "@/lib/defer-setup";

export interface SkillClubItemMeta {
  key: SkillKey;
  icon: string;
  titleFa: string;
  titleEn: string;
  gameTitleFa: string;
  shortDescFa: string;
  studioHref: string;
  tone: "listening" | "speaking" | "reading" | "writing" | "vocabulary" | "grammar";
}

export const SKILLS_CLUB_CATALOG: SkillClubItemMeta[] = [
  {
    key: "listening",
    icon: "🎧",
    titleFa: "شنیداری",
    titleEn: "Listening",
    gameTitleFa: "استودیوی رادیویی (Radio Wave)",
    shortDescFa: "شکار کلیدواژه‌ها، پیام‌های صوتی و درک مطلب شنیداری در موقعیت واقعی.",
    studioHref: "/skills/listening",
    tone: "listening",
  },
  {
    key: "speaking",
    icon: "🎙️",
    titleFa: "گفتاری",
    titleEn: "Speaking",
    gameTitleFa: "پرونده‌های کارآگاهی شرلوک",
    shortDescFa: "بازجویی صوتی، مکالمه سناریومحور و تقویت روانی گفتار و تلفظ.",
    studioHref: "/skills/speaking",
    tone: "speaking",
  },
  {
    key: "reading",
    icon: "📖",
    titleFa: "خواندن و درک مطلب",
    titleEn: "Reading",
    gameTitleFa: "ماجراهای خواندنی (۳۲ پایان)",
    shortDescFa: "داستان‌های تعاملی با انتخاب مسیر و ۵ پرسش دقیق برای عبور از هر سطح.",
    studioHref: "/skills/reading",
    tone: "reading",
  },
  {
    key: "writing",
    icon: "✍️",
    titleFa: "نگارش و رایتینگ",
    titleEn: "Writing",
    gameTitleFa: "استودیوی نگارش (Writing Arena)",
    shortDescFa: "جمله‌سازی، پیونددهنده‌ها، ویرایش خطا و تمرین ساختارمند متن‌نویسی.",
    studioHref: "/skills/writing",
    tone: "writing",
  },
  {
    key: "vocabulary",
    icon: "📚",
    titleFa: "واژگان و اصطلاحات",
    titleEn: "Vocabulary",
    gameTitleFa: "واژگان در بافت واقعی",
    shortDescFa: "گفت‌وگوی شهری، هم‌معنی‌ها و کاربرد اصطلاحات کاربردی هر سطح.",
    studioHref: "/skills/vocabulary",
    tone: "vocabulary",
  },
  {
    key: "grammar",
    icon: "⚡",
    titleFa: "گرامر و ساختار",
    titleEn: "Grammar",
    gameTitleFa: "سیم‌کشی شش‌ضلعی نحو (Hex Wire)",
    shortDescFa: "ساخت سریع جمله‌های درست از روی سرنخ فارسی با چالش زمانی.",
    studioHref: "/skills/grammar",
    tone: "grammar",
  },
];

export const SKILLS_CLUB_MAP: Record<SkillKey, SkillClubItemMeta> = Object.fromEntries(
  SKILLS_CLUB_CATALOG.map((item) => [item.key, item]),
) as Record<SkillKey, SkillClubItemMeta>;

export const CEFR_SKILL_LABELS: Record<CefrLevel, string> = {
  A1: "مقدماتی پایه",
  A2: "پیش‌متوسط",
  B1: "متوسط کاربردی",
  B2: "بالاتر از متوسط",
  C1: "پیشرفته تسلط",
  C2: "استادی زبان",
};

export function skillGameHref(skill: SkillKey, cefr: CefrLevel): string {
  return `/skills/${skill}/game?cefr=${cefr}`;
}

export function skillsArcadeHref(cefr: CefrLevel): string {
  return `/skills?cefr=${cefr}`;
}

export interface SkillTierSummary {
  meta: SkillClubItemMeta;
  cefr: CefrLevel;
  unlockedLevel: number;
  completedStages: number;
  totalStages: number;
  starsEarned: number;
  maxStars: number;
  totalXp: number;
  percent: number;
  dueMistakes: number;
  gameHref: string;
  studioHref: string;
}

export interface SkillsClubSnapshot {
  cefr: CefrLevel;
  skills: SkillTierSummary[];
  bySkill: Record<SkillKey, SkillTierSummary>;
  totalCompletedStages: number;
  totalStages: number;
  totalStars: number;
  maxStars: number;
  totalXp: number;
  allGameMistakes: LeitnerCard[];
  dueGameMistakes: LeitnerCard[];
  recentActivities: SkillRecentActivity[];
  recommended: SkillTierSummary;
}

const syncedOwners = new Set<string>();

function readGameMistakeCards(): LeitnerCard[] {
  if (typeof window === "undefined") return [];
  try {
    const deck = getLeitnerDeck();
    if (!Array.isArray(deck)) return [];
    return deck
      .filter((card) => typeof card?.id === "string" && card.id.startsWith("game:"))
      .sort(
        (a, b) =>
          Number(isCardDue(b)) - Number(isCardDue(a)) ||
          (b.lapseCount ?? 0) - (a.lapseCount ?? 0) ||
          Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt),
      );
  } catch {
    return [];
  }
}

export function useSkillsClub(cefr: CefrLevel, preferredWeakestSkill?: SkillKey | null): SkillsClubSnapshot {
  const [progress, setProgress] = useState<AllSkillsProgress>(getDefaultProgress);
  const [readingStoriesDone, setReadingStoriesDone] = useState<number>(0);
  const [allGameMistakes, setAllGameMistakes] = useState<LeitnerCard[]>([]);
  const [recentActivities, setRecentActivities] = useState<SkillRecentActivity[]>([]);

  const refresh = useCallback(() => {
    setProgress(loadAllSkillsProgress());
    setReadingStoriesDone(getAdventureProgress(cefr).completedStoryIds.length);
    setAllGameMistakes(readGameMistakeCards());
    setRecentActivities(loadRecentSkillActivities());
  }, [cefr]);

  useEffect(() => deferSetup(() => {
    refresh();
    const owner = getActiveUserId();
    if (owner && !syncedOwners.has(owner)) {
      syncedOwners.add(owner);
      void syncGames(owner).then(() => refresh()).catch(() => {
        syncedOwners.delete(owner);
      });
    }

    const onUpdate = () => refresh();
    window.addEventListener(SAVE_EVENT, onUpdate);
    window.addEventListener(ROUND_EVENT, onUpdate);
    window.addEventListener(SKILLS_ACTIVITY_EVENT, onUpdate);
    window.addEventListener("storage", onUpdate);
    window.addEventListener("endoora:auth-user-changed", onUpdate);
    window.addEventListener("endoora:leitner-updated", onUpdate);
    return () => {
      window.removeEventListener(SAVE_EVENT, onUpdate);
      window.removeEventListener(ROUND_EVENT, onUpdate);
      window.removeEventListener(SKILLS_ACTIVITY_EVENT, onUpdate);
      window.removeEventListener("storage", onUpdate);
      window.removeEventListener("endoora:auth-user-changed", onUpdate);
      window.removeEventListener("endoora:leitner-updated", onUpdate);
    };
  }), [refresh]);

  return useMemo<SkillsClubSnapshot>(() => {
    const dueGameMistakes = allGameMistakes.filter((card) => isCardDue(card));
    const skills: SkillTierSummary[] = SKILLS_CLUB_CATALOG.map((meta) => {
      const tierData = progress[meta.key]?.[cefr];
      const starsMap = tierData?.stars ?? {};
      const stageStarValues = Object.values(starsMap).filter((n) => Number.isFinite(n) && n > 0);
      const starsEarned = stageStarValues.reduce((sum, n) => sum + n, 0);
      const isReading = meta.key === "reading";
      const totalStages = isReading ? 2 : 10;
      const maxStars = isReading ? 6 : 30;
      const completedStages = isReading
        ? Math.min(totalStages, Math.max(stageStarValues.length, readingStoriesDone))
        : Math.min(totalStages, stageStarValues.length);
      const unlockedLevel = Math.min(10, Math.max(1, tierData?.unlockedLevel ?? 1));
      const totalXp = tierData?.totalXp ?? 0;
      const percent = Math.round((completedStages / totalStages) * 100);
      const dueMistakes = dueGameMistakes.filter(
        (card) => card.category === meta.key && card.id.startsWith(`game:${cefr}:`),
      ).length;

      return {
        meta,
        cefr,
        unlockedLevel,
        completedStages,
        totalStages,
        starsEarned,
        maxStars,
        totalXp,
        percent,
        dueMistakes,
        gameHref: skillGameHref(meta.key, cefr),
        studioHref: meta.studioHref,
      };
    });

    const bySkill = Object.fromEntries(skills.map((item) => [item.meta.key, item])) as Record<
      SkillKey,
      SkillTierSummary
    >;

    const totalCompletedStages = skills.reduce((sum, s) => sum + s.completedStages, 0);
    const totalStages = skills.reduce((sum, s) => sum + s.totalStages, 0);
    const totalStars = skills.reduce((sum, s) => sum + s.starsEarned, 0);
    const maxStars = skills.reduce((sum, s) => sum + s.maxStars, 0);
    const totalXp = skills.reduce((sum, s) => sum + s.totalXp, 0);

    let recommended: SkillTierSummary;
    if (preferredWeakestSkill && bySkill[preferredWeakestSkill]) {
      recommended = bySkill[preferredWeakestSkill];
    } else {
      const sorted = [...skills].sort(
        (a, b) =>
          b.dueMistakes - a.dueMistakes ||
          a.percent - b.percent ||
          a.starsEarned - b.starsEarned,
      );
      recommended = sorted[0];
    }

    return {
      cefr,
      skills,
      bySkill,
      totalCompletedStages,
      totalStages,
      totalStars,
      maxStars,
      totalXp,
      allGameMistakes,
      dueGameMistakes,
      recentActivities,
      recommended,
    };
  }, [progress, cefr, readingStoriesDone, allGameMistakes, recentActivities, preferredWeakestSkill]);
}

export function unitCompanionSkills(unitNumber: number): SkillKey[] {
  const pairs: [SkillKey, SkillKey, SkillKey][] = [
    ["vocabulary", "grammar", "listening"],
    ["speaking", "listening", "vocabulary"],
    ["reading", "writing", "grammar"],
    ["listening", "speaking", "reading"],
  ];
  return pairs[(Math.max(1, unitNumber) - 1) % pairs.length];
}

export { CEFR_ORDER };
