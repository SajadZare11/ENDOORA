// ============================================================================
// SKILL STAGE BRIEFINGS DATABASE (300 STAGES ACROSS 5 CORE SKILLS)
// Strictly adhering to:
// 1. Exactly 1 sentence Context (Friendly, super simple, adult vocabulary)
// 2. Exactly 1 sentence Mission (Direct instructions on what to do in the game)
// ============================================================================

import type { SkillKey, CefrLevel } from "./types.ts";
import { vocabularyStage } from "./vocabulary-game.ts";
import { getWritingStageCase } from "./writing-clue-curriculum.ts";
import { getOdysseyStage } from "./reading-odyssey-curriculum.ts";
import { getGrammarStageData } from "./grammar-aef-curriculum.ts";
import { getEscapeRoomStage } from "./escape-rooms-curriculum.ts";

export interface SkillStageBriefing {
  skill: SkillKey;
  cefr: CefrLevel;
  levelNumber: number;
  titleFa: string;
  titleEn: string;
  contextFa: string; // دقیقا یک جمله ساده و خودمانی
  missionFa: string; // دقیقا یک جمله کار کاربر در بازی
  themeLabelFa?: string;
  skillIcon: string;
  accentColor: string;
  badgeLabel: string;
}

export const SKILL_BRIEFING_METAS: Record<SkillKey, { icon: string; accentColor: string; nameFa: string }> = {
  writing: { icon: "✍️", accentColor: "#0284c7", nameFa: "نگارش و رایتینگ" },
  reading: { icon: "📖", accentColor: "#8b5cf6", nameFa: "خواندن و درک مطلب" },
  vocabulary: { icon: "📚", accentColor: "#10b981", nameFa: "واژگان و اصطلاحات" },
  grammar: { icon: "⚡", accentColor: "#f59e0b", nameFa: "گرامر و ساختار" },
  speaking: { icon: "🎙️", accentColor: "#ef4444", nameFa: "مکالمه و گفتار" },
  listening: { icon: "🎧", accentColor: "#06b6d4", nameFa: "شنیداری و صوت" },
};

export function getSkillStageBriefing(
  skill: SkillKey,
  cefr: CefrLevel,
  levelNumber: number,
  fallbackTitleFa?: string,
  fallbackTitleEn?: string
): SkillStageBriefing {
  const meta = SKILL_BRIEFING_METAS[skill] || { icon: "🎮", accentColor: "#3b82f6", nameFa: skill };
  const badgeLabel = `مرحله ${levelNumber} • ${cefr}`;

  // 1. WRITING BRIEFING (From bespoke 60-stage curriculum)
  if (skill === "writing") {
    const stage = getWritingStageCase(cefr, levelNumber);
    const titleFa = stage?.stageTitleFa || fallbackTitleFa || `پرونده مرحله ${levelNumber}`;
    const titleEn = stage?.stageTitleEn || fallbackTitleEn || `Case ${levelNumber}`;
    const contextFa = stage?.scenarioFa || "جمله‌ها را برای تمرین نگارش آماده کن.";
    const missionFa = stage?.mainWritingTask.scenarioFa || "بعد از سه تمرین کوتاه، متن انگلیسی خود را بنویس و ویرایش کن.";

    return {
      skill,
      cefr,
      levelNumber,
      titleFa,
      titleEn,
      contextFa,
      missionFa,
      themeLabelFa: stage?.themeTitleFa || "کارآگاهان کلمه",
      skillIcon: meta.icon,
      accentColor: meta.accentColor,
      badgeLabel,
    };
  }

  // 2. READING BRIEFING (From 60-story narrative odyssey)
  if (skill === "reading") {
    const stage = getOdysseyStage(cefr, levelNumber);
    const primaryStory = stage?.stories?.[0];
    const titleFa = primaryStory?.titleFa || stage?.stageTitleFa || fallbackTitleFa || `ماجرای مرحله ${levelNumber}`;
    const titleEn = primaryStory?.titleEn || stage?.stageTitleEn || fallbackTitleEn || `Odyssey Stage ${levelNumber}`;
    const contextFa = primaryStory
      ? `توی این مرحله ماجرای جذاب «${primaryStory.titleFa}» رو با هم می‌خونیم تا بفهمیم داستان چطور پیش میره.`
      : "توی این مرحله یک متن داستانی جذاب انگلیسی رو با هم می‌خونیم تا مفهوم اصلی و جزییات مهمش رو متوجه بشیم.";
    const missionFa = "کارت اینه که متن انگلیسی رو سریع بخونی و به معمای درک مطلب جواب درست بدی تا مسیرهای جدید قصه برات باز بشه.";

    return {
      skill,
      cefr,
      levelNumber,
      titleFa,
      titleEn,
      contextFa,
      missionFa,
      themeLabelFa: stage?.themeTitleFa || "ماجراهای سرنوشت‌ساز",
      skillIcon: meta.icon,
      accentColor: meta.accentColor,
      badgeLabel,
    };
  }

  // 3. GRAMMAR BRIEFING (From 60-stage AEF wire-routing curriculum)
  if (skill === "grammar") {
    const stageData = getGrammarStageData(cefr, levelNumber);
    const titleFa = stageData?.titleFa || fallbackTitleFa || `مدار نحو مرحله ${levelNumber}`;
    const titleEn = stageData?.titleEn || fallbackTitleEn || `Grammar Stage ${levelNumber}`;
    const contextFa = stageData?.descriptionFa || "با انتخاب عبارت‌ها به ترتیب، جمله را بساز.";
    const missionFa = "پیش از پایان زمان، جملهٔ هدف را کامل کن. هر اشتباه دو ثانیه مدار را قفل می‌کند. در مدارهای دوشاخه هر دو پایان پذیرفته می‌شوند.";

    return {
      skill,
      cefr,
      levelNumber,
      titleFa,
      titleEn,
      contextFa,
      missionFa,
      themeLabelFa: stageData?.aefUnit || "سیم‌کشی شش‌ضلعی نحو",
      skillIcon: meta.icon,
      accentColor: meta.accentColor,
      badgeLabel,
    };
  }

  // 4. SPEAKING BRIEFING (From 60 escape-room missions)
  if (skill === "speaking") {
    const stage = getEscapeRoomStage(cefr, levelNumber);
    const titleFa = stage?.titleFa || fallbackTitleFa || `اتاق فرار مرحله ${levelNumber}`;
    const titleEn = stage?.titleEn || fallbackTitleEn || `Escape Room ${levelNumber}`;
    const contextFa = stage
      ? `تصور کن در این موقعیت گیر افتادی: «${stage.storyIntroFa}» و باید با حرف زدن خودت رو نجات بدی.`
      : "توی این موقعیت فرضی قفل شدی و باید با مکالمه درست انگلیسی قفل‌ها رو یکی‌یکی باز کنی.";
    const missionFa = "کارت اینه که اشیای اتاق رو لمس کنی، با صدای خودت جمله انگلیسی رو بگی و قبل از تموم شدن وقت فرار کنی.";

    return {
      skill,
      cefr,
      levelNumber,
      titleFa,
      titleEn,
      contextFa,
      missionFa,
      themeLabelFa: stage?.aefBookAndUnit || "اتاق فرار صوتی",
      skillIcon: meta.icon,
      accentColor: meta.accentColor,
      badgeLabel,
    };
  }

  // 5. VOCABULARY BRIEFING (From Word Cascade & Continuous Dialogues)
  const stage = vocabularyStage(cefr, levelNumber);
  return {
    skill, cefr, levelNumber,
    titleFa: stage.titleFa,
    titleEn: stage.titleEn,
    contextFa: stage.descriptionFa,
    missionFa: stage.missionFa,
    themeLabelFa: stage.themeLabelFa,
    skillIcon: meta.icon,
    accentColor: meta.accentColor,
    badgeLabel,
  };
}
