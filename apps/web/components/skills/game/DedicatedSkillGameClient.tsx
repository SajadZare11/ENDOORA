"use client";

import { GameSaveStatus } from "./GameSaveStatus";
import { useGameMap } from "./use-game-map";
import React, { useState } from "react";
import Link from "next/link";
import styles from "./skills-game.module.css";
import { SkillKey, CefrLevel, GameLevel } from "../../../data/skills/games/types";
import { getSkillLevels, getSkillLevel } from "../../../data/skills/games/game-data";
import {
  currentWritingBounty,
  calculateCefrTotalXp,
  getLevelLeaderboard,
  getLevelDailyHighScore,
  getStageBestPoints,
} from "../../../lib/skills/game-storage";
import { getGrammarStageData } from "../../../data/skills/games/grammar-aef-curriculum";
import {
  getWritingStageCase,
} from "../../../data/skills/games/writing-clue-curriculum";
import { SkillsLeaderboardModal } from "./SkillsLeaderboardModal";
import type { AdventureCatalog } from "../../../data/skills/games/adventures/catalog";
import { SkillGameStage, ReadingAdventureHub } from "./SkillGameStage";
import { GamePractice } from "./GamePractice";
import { vocabularyStage } from "../../../data/skills/games/vocabulary-game";
import { getStreetVibeStage, STREET_VIBE_LOCATIONS } from "../../../data/skills/games/street-vibe-data";
import { getWiretapStage } from "../../../data/skills/games/wiretap-cipher-curriculum";


interface Props {
  skill: SkillKey;
  catalog?: AdventureCatalog;
}

const SKILL_NAMES: Record<SkillKey, { fa: string; en: string; icon: string }> = {
  vocabulary: { fa: "واژگان و اصطلاحات", en: "Vocabulary", icon: "📚" },
  grammar: { fa: "گرامر و ساختار", en: "Grammar", icon: "🧩" },
  listening: { fa: "شنیداری و صوت", en: "Listening", icon: "🎧" },
  reading: { fa: "درک مطلب و خواندن", en: "Reading", icon: "📖" },
  writing: { fa: "نگارش و رایتینگ", en: "Writing", icon: "✍️" },
  speaking: { fa: "مکالمه و گفتار", en: "Speaking", icon: "🎙️" },
};

const CEFR_TABS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function DedicatedSkillGameClient({ skill, catalog }: Props) {
  const { cefr, setCefr, progress: currentProgressData, refreshProgress, isMounted, accountRank, status } = useGameMap();
  const [activeLevel, setActiveLevel] = useState<GameLevel | null>(null);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const skillInfo = SKILL_NAMES[skill] || { fa: skill, en: skill, icon: "🎮" };

  if (!isMounted) return <GameSaveStatus status={status} />;
  const daily = accountRank ? {userRank: accountRank(skill, "daily")} : getLevelLeaderboard(skill, cefr, "daily", currentProgressData);
  const lifetime = accountRank ? {userRank: accountRank(skill, "all-time")} : getLevelLeaderboard(skill, cefr, "all-time", currentProgressData);
  const best = lifetime.userRank && (!daily.userRank || lifetime.userRank < daily.userRank) ? lifetime : daily;
  const dailyBounty = isMounted && skill === "writing"
    ? currentWritingBounty(currentProgressData.writing)
    : null;
  const progress = currentProgressData[skill]?.[cefr] || {
    unlockedLevel: 1,
    stars: {},
    highScores: {},
    bestPoints: {},
    totalXp: 0,
  };

  const levels = getSkillLevels(skill, cefr);
  const dailyRecord = isMounted ? getLevelDailyHighScore(skill, cefr) : 0;

  return (
    <div style={{ maxWidth: 1400, width: "100%", margin: "0 auto", padding: "1.75rem clamp(1rem, 2.5vw, 2.5rem)" }}>
      <GameSaveStatus status={status} />
      {/* Navigation Breadcrumb */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Link
            href={`/skills?cefr=${cefr}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              fontSize: "0.875rem",
              color: "#3b82f6",
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            ← بازگشت به هاب مهارت‌ها
          </Link>
          <span style={{ color: "#94a3b8" }}>/</span>
          <Link
            href={`/skills/${skill}`}
            style={{
              fontSize: "0.875rem",
              color: "#64748b",
              textDecoration: "none",
            }}
          >
            راهنمای آموزشی {skillInfo.fa}
          </Link>
        </div>

        <button
          className={styles.leaderboardBtn}
          onClick={() => setIsLeaderboardOpen(true)}
          type="button"
        >
          🏆 لیدربرد و رکوردها
        </button>
      </div>

      {/* Hero Header */}
      <div className={styles.arcadeHeader}>
        <div className={styles.arcadeTopBar}>
          <div className={styles.arcadeTitleBox}>
            <span style={{ fontSize: "2.5rem" }}>{skillInfo.icon}</span>
            <div>
              <h1 className={styles.arcadeTitle}>
                {skill === "reading" ? "داستان‌های تعاملی" : "نقشه ۱۰ مرحله‌ای " + skillInfo.fa} ({cefr})
              </h1>
              <p className={styles.arcadeSubtitle}>
                {skill === "writing"
                  ? "پس از سه تمرین کوتاه، متن انگلیسی‌ات را بنویس. با بازخورد دربارهٔ ارتباط با موضوع، انسجام و خطاهای زبانی آن را ویرایش کن. زمان‌سنج فقط برای پاداش سرعت دست‌گرمی است."
                  : skill === "grammar"
                  ? "هر بار یک جمله می‌سازی. پیش از پایان زمان مدار را کامل کن تا مرحلهٔ بعد باز شود. با پاسخ‌های درست پیاپی امتیاز بیشتری می‌گیری."
                  : skill === "listening"
                  ? "فرکانس هر پرونده را پیدا کن، به پیام انگلیسی گوش بده و با تشخیص واژه‌ها و تکمیل جمله‌ها، معمای مرحله را حل کن."
                  : skill === "speaking"
                  ? "در پرونده‌های جنایی لندن همراه با کارآگاه وایت و شرلوک هلمز، مظنونین را بازجویی کن، با مکالمه انگلیسی سرنخ‌ها را کشف کن و قبل از اینکه دیر بشه راز توطئه بزرگ موریارتی رو برملا کن!"
                  : skill === "reading"
                  ? "هر داستان پنج بخش و ۳۲ پایان دارد. پاسخ درست مسیر بعدی را باز می‌کند. انتخاب‌هایت پایان را می‌سازند و هر پایان تازه یک‌بار پاداش دارد."
                  : cefr === "A1" ? "در موقعیت‌های روزمره، واژهٔ مناسب را پیش از پایان زمان انتخاب کن."
                  : cefr === "C1" || cefr === "C2" ? "گفت‌وگو را با انتخاب پاسخ مناسب کامل کن. هرچه سریع‌تر به حد نصاب برسی، رکورد بهتری می‌گیری."
                  : "واژهٔ درست را از بین کاشی‌ها پیدا کن و پیش از پایان زمان به حد نصاب مرحله برس."}
              </p>
            </div>
          </div>

          <div className={styles.statsCluster} suppressHydrationWarning>
            <div
              className={`${styles.statBadge} ${styles.xp}`}
              title={`مجموع امتیاز شما در تمام مهارت‌های سطح ${cefr}`}
              suppressHydrationWarning
            >
              ⚡ {calculateCefrTotalXp(cefr, currentProgressData).toLocaleString("fa-IR")} XP
            </div>
            <button type="button"
              className={`${styles.statBadge} ${styles.rank}`}
              title={`رتبه شما در مهارت ${skillInfo.fa} سطح ${cefr}`}
              onClick={() => setIsLeaderboardOpen(true)}
              style={{ cursor: "pointer" }}
              suppressHydrationWarning
            >
              🏅 رتبه {best.userRank ? best.userRank.toLocaleString("fa-IR") : "—"}
            </button>
            {dailyRecord > 0 && (
              <div
                className={`${styles.statBadge}`}
                style={{ background: "#fef3c7", color: "#b45309", borderColor: "#fde68a" }}
                suppressHydrationWarning
              >
                🔥 رکورد امروز: {dailyRecord.toLocaleString("fa-IR")}
              </div>
            )}
          </div>
        </div>

        {/* CEFR Level Tabs */}
        <div className={styles.cefrLadderTrack} role="tablist">
          {CEFR_TABS.map((tier) => {
            const isSelected = cefr === tier;
            return (
              <button
                key={tier}
                role="tab"
                aria-selected={isSelected}
                className={`${styles.cefrPill} ${isSelected ? styles.active : ""}`}
                onClick={() => setCefr(tier)}
              >
                <span className={styles.cefrBadgeText}>{tier}</span>
                <span className={styles.cefrSubLabel}>{catalog ? catalog[tier].length + " داستان" : "۱۰ مرحله"}</span>
              </button>
            );
          })}
        </div>
      </div>

      {skill !== "reading" && <GamePractice key={skill + cefr} cefr={cefr} skill={skill}
        progress={progress} replay={n => setActiveLevel(getSkillLevel(skill, cefr, n) ?? null)}
        recording={skill === "listening" ? n => getWiretapStage(cefr, n)?.audioUrl : undefined} />}
      {/* Daily Golden Bounty Case for Writing */}
      {skill === "writing" && dailyBounty && (
        <div
          style={{
            marginTop: "1.5rem",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            border: "1px solid #f59e0b55",
            borderRadius: "1rem",
            padding: "1.25rem 1.5rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            boxShadow: "0 10px 25px -5px rgba(245, 158, 11, 0.15)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "0.75rem",
                background: "linear-gradient(135deg, #f59e0b, #d97706)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.6rem",
                boxShadow: "0 4px 12px rgba(245, 158, 11, 0.4)",
              }}
            >
              🕵️‍♂️
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span
                  style={{
                    background: "#f59e0b22",
                    color: "#fbbf24",
                    border: "1px solid #f59e0b88",
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    padding: "0.15rem 0.6rem",
                    borderRadius: "0.35rem",
                  }}
                >
                  ⭐ پرونده طلایی امروز ({dailyBounty.cefr})
                </span>
                <span style={{ color: "#f8fafc", fontWeight: 800, fontSize: "0.95rem" }}>
                  {dailyBounty.caseCode}: {dailyBounty.titleFa}
                </span>
              </div>
              <p style={{ margin: "0.3rem 0 0", color: "#94a3b8", fontSize: "0.82rem" }}>
                {dailyBounty.taglineFa} (+{dailyBounty.bountyBonusXp} XP)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCefr(dailyBounty.cefr);
              const targetLvl = getSkillLevel("writing", dailyBounty.cefr, dailyBounty.levelNumber);
              if (targetLvl) {
                setActiveLevel(targetLvl);
              }
            }}
            style={{
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              color: "#ffffff",
              border: "none",
              padding: "0.6rem 1.4rem",
              borderRadius: "0.6rem",
              fontWeight: 800,
              fontSize: "0.875rem",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(245, 158, 11, 0.3)",
            }}
          >
            ⚡ شروع پرونده
          </button>
        </div>
      )}

      {skill === "reading" ? (
        <div style={{ marginBlockStart: "2rem" }}>
          <ReadingAdventureHub key={cefr} cefr={cefr} onChangeLevel={setCefr} onRefreshParent={refreshProgress} />
        </div>
      ) : (
        /* 10-Level Roadmap Grid */
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(290px, 100%), 1fr))",
            gap: "1.5rem",
            marginBlockStart: "2rem",
          }}
        >
          {levels.map((lvl) => {
          const isUnlocked = Math.max(1, progress.unlockedLevel || 1) >= lvl.levelNumber;
          const starsEarned = progress.stars[lvl.levelNumber] || 0;
          const savedAccuracy = progress.highScores[lvl.levelNumber];
          const highScoreAccuracy = skill === "vocabulary" && savedAccuracy > 100 ? undefined : savedAccuracy;
          const bestRawPoints = progress.bestPoints?.[lvl.levelNumber] ?? (isMounted ? getStageBestPoints(skill, cefr, lvl.levelNumber) : 0);

          // Focus label
          const vocabStage = skill === "vocabulary" ? vocabularyStage(cefr, lvl.levelNumber) : null;
          const isStreetVibeA1 = skill === "vocabulary" && cefr === "A1";
          const streetVibeStage = isStreetVibeA1 ? getStreetVibeStage(lvl.levelNumber) : undefined;
          const streetVibeLocation = streetVibeStage ? STREET_VIBE_LOCATIONS[streetVibeStage.locationId] : undefined;
          const isConversationalC1C2 = skill === "vocabulary" && (cefr === "C1" || cefr === "C2");
          const isGrammar = skill === "grammar";
          const grammarStage = isGrammar ? getGrammarStageData(cefr, lvl.levelNumber) : null;
          const isSpeaking = skill === "speaking";
          const isWriting = skill === "writing";
          const isListening = skill === "listening";
          const isWiretapListening = isListening;
          const wiretapStage = isWiretapListening ? getWiretapStage(cefr, lvl.levelNumber) : undefined;
          const writingCase = isWriting ? getWritingStageCase(cefr, lvl.levelNumber) : undefined;
          const isWritingBounty =
            isWriting &&
            dailyBounty?.cefr === cefr &&
            dailyBounty?.levelNumber === lvl.levelNumber;

          const cardTitleFa = writingCase
            ? `${writingCase.caseCode}: ${writingCase.stageTitleFa}`
            : wiretapStage
            ? `${wiretapStage.tapeCode}: ${wiretapStage.caseTitleFa}`
            : streetVibeStage
            ? streetVibeStage.titleFa
            : grammarStage?.titleFa ?? vocabStage?.titleFa ?? lvl.titleFa;
          const cardTitleEn = writingCase
            ? writingCase.stageTitleEn
            : wiretapStage
            ? wiretapStage.caseTitleEn
            : streetVibeStage
            ? streetVibeStage.titleEn
            : grammarStage?.titleEn ?? vocabStage?.titleEn ?? lvl.titleEn;
          const cardDescFa = isSpeaking && lvl.levelNumber === 10
            ? "در اپیزود آخر، نتیجهٔ پرونده را بر اساس تصمیم‌هایت می‌بینی."
            : writingCase
            ? writingCase.scenarioFa
            : wiretapStage
            ? wiretapStage.sherlockBriefingFa
            : streetVibeStage
            ? streetVibeStage.descriptionFa
            : grammarStage?.descriptionFa ?? vocabStage?.descriptionFa ?? lvl.descriptionFa;

          const focusLabel = isWriting
            ? cefr === "A1" || cefr === "A2"
              ? "🤖 کارخانه روبات‌های کلمه‌ساز"
              : cefr === "B1" || cefr === "B2"
              ? "🕵️ تخته شواهد کارآگاه نوآر"
              : "🛰️ اتاق سایبری اسناد محرمانه"
            : wiretapStage
            ? `📻 ${wiretapStage.mysterySeriesTitleFa} • ${wiretapStage.targetFrequencyMHz.toFixed(1)} MHz`
            : isSpeaking
            ? cefr === "A1"
              ? "🕵️‍♂️ پرونده نجات لیلی (تحقیقات شبانه لندن)"
              : cefr === "A2"
              ? "🩺 شرلوک و دکتر واتسون (ردگیری موریارتی)"
              : cefr === "B1"
              ? "🚂 قطار آبی"
              : cefr === "B2"
              ? "🔎 شورش دارتمور"
              : cefr === "C1"
              ? "🕰️ دفترچهٔ تاج"
              : "🏔️ پروندهٔ سرخ"
            : grammarStage
            ? `⚡ ${grammarStage.circuits.length} مدار برای تمرین`
            : isStreetVibeA1 && streetVibeLocation
            ? `${streetVibeLocation.icon} ${streetVibeLocation.titleEn} (۱۲۰ ثانیه)`
            : isConversationalC1C2
            ? "💬 مکالمهٔ پیوسته"
            : vocabStage
            ? vocabStage.themeLabelFa
            : lvl.stageFocus === "dialogues" || lvl.levelNumber >= 8
            ? "💬 مکالمه واقعی"
            : lvl.stageFocus === "chunks" || (lvl.levelNumber >= 5 && lvl.levelNumber <= 7)
            ? "🧩 چانک‌های محاوره‌ای"
            : "📚 لغات و همایندها";

          const focusColor = isWriting
            ? cefr === "A1" || cefr === "A2"
              ? "#06b6d4"
              : cefr === "B1" || cefr === "B2"
              ? "#b45309"
              : "#10b981"
            : isWiretapListening
            ? "#10b981"
            : isSpeaking
            ? cefr === "C1" || cefr === "C2"
              ? "#ef4444"
              : cefr === "B1" || cefr === "B2"
              ? "#f59e0b"
              : "#10b981"
            : isGrammar
            ? cefr === "C1" || cefr === "C2"
              ? "#d946ef"
              : cefr === "B1" || cefr === "B2"
              ? "#6366f1"
              : "#0284c7"
            : isStreetVibeA1 && streetVibeLocation
            ? streetVibeLocation.themeColor
            : isConversationalC1C2
            ? "#6366f1"
            : lvl.stageFocus === "dialogues" || lvl.levelNumber >= 8
            ? "#8b5cf6"
            : lvl.stageFocus === "chunks" || (lvl.levelNumber >= 5 && lvl.levelNumber <= 7)
            ? "#0284c7"
            : "#059669";


          return (
            <div
              key={lvl.levelNumber}
              className={styles.skillGameCard}
              onClick={() => isUnlocked && setActiveLevel(lvl)}
              style={{
                opacity: isUnlocked ? 1 : 0.65,
                borderColor: isWritingBounty
                  ? "#f59e0b"
                  : isUnlocked
                  ? "#cbd5e1"
                  : "#f1f5f9",
                boxShadow: isWritingBounty ? "0 0 16px rgba(245, 158, 11, 0.2)" : undefined,
                cursor: isUnlocked ? "pointer" : "not-allowed",
              }}
            >
              <div className={styles.cardHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 12,
                      background: isWritingBounty
                        ? "#f59e0b"
                        : isUnlocked
                        ? "#3b82f6"
                        : "#94a3b8",
                      color: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 900,
                    }}
                  >
                    {lvl.levelNumber}
                  </span>
                  <div>
                    {isWritingBounty && (
                      <span
                        style={{
                          display: "inline-block",
                          background: "#fef3c7",
                          color: "#b45309",
                          fontSize: "0.65rem",
                          fontWeight: 800,
                          padding: "0.1rem 0.4rem",
                          borderRadius: "0.25rem",
                          marginBottom: "0.2rem",
                        }}
                      >
                        ⭐ پروندهٔ طلایی امروز (+{dailyBounty?.bountyBonusXp} XP)
                      </span>
                    )}
                    <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800 }}>
                      {cardTitleFa}
                    </h3>
                    <p style={{ margin: "0.15rem 0 0", fontSize: "0.75rem", color: "#64748b" }}>
                      {cardTitleEn}
                    </p>
                  </div>
                </div>

                <span>
                  {isUnlocked ? (
                    starsEarned > 0 ? (
                      starsEarned === 3 ? "⭐⭐⭐" : starsEarned === 2 ? "⭐⭐" : "⭐"
                    ) : (
                      "🆕"
                    )
                  ) : (
                    "🔒"
                  )}
                </span>
              </div>

              <div className={styles.cardBody}>
                {/* Pedagogical Focus Tag */}
                <span
                  style={{
                    alignSelf: "flex-start",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    padding: "0.15rem 0.5rem",
                    borderRadius: "0.35rem",
                    background: `${focusColor}15`,
                    color: focusColor,
                    marginBottom: "0.35rem",
                  }}
                >
                  {focusLabel}
                </span>

                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
                  {cardDescFa}
                </p>

                {/* Performance records */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.4rem" }}>
                  {isWriting ? (
                    <span style={{ fontSize: "0.75rem", color: "#0284c7", fontWeight: 700 }}>
                      📍 {writingCase?.locationFa || "مرکز کارآگاهی"}
                    </span>
                  ) : highScoreAccuracy !== undefined ? (
                    <span style={{ fontSize: "0.75rem", color: "#10b981", fontWeight: 700 }}>
                      دقت: {highScoreAccuracy}٪
                    </span>
                  ) : null}
                  {bestRawPoints > 0 && (
                    <span style={{ fontSize: "0.75rem", color: "#d97706", fontWeight: 800 }}>
                      رکورد: {bestRawPoints.toLocaleString("fa-IR")} pts
                    </span>
                  )}
                </div>
              </div>

              <button
                className={styles.playBtn}
                disabled={!isUnlocked}
                onClick={() => isUnlocked && setActiveLevel(lvl)}
                style={{
                  background: isUnlocked
                    ? isWriting
                      ? cefr === "A1" || cefr === "A2"
                        ? "linear-gradient(135deg, #06b6d4, #0891b2)"
                        : cefr === "B1" || cefr === "B2"
                        ? "linear-gradient(135deg, #d97706, #b45309)"
                        : "linear-gradient(135deg, #10b981, #059669)"
                      : isWiretapListening
                      ? "linear-gradient(135deg, #059669, #047857)"
                      : isSpeaking
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : isStreetVibeA1
                      ? "linear-gradient(135deg, #ec4899, #8b5cf6)"
                      : isConversationalC1C2
                      ? "linear-gradient(135deg, #6366f1, #4f46e5)"
                      : "linear-gradient(135deg, #2563eb, #1d4ed8)"
                    : "#94a3b8",
                  cursor: isUnlocked ? "pointer" : "not-allowed",
                }}
              >
                {isUnlocked
                  ? starsEarned > 0
                    ? isGrammar
                      ? "🔄 تمرین دوباره"
                      : isWriting
                      ? "🔄 حل مجدد و ارتقای پرونده"
                      : isWiretapListening
                      ? "🔄 شنود مجدد و ارتقای رکورد"
                      : isSpeaking
                      ? "🔄 دوئل صوتی و رکورد مجدد"
                      : isStreetVibeA1
                      ? "🔄 مسابقه مجدد ۱۲۰ ثانیه"
                      : isConversationalC1C2
                      ? "🔄 رقابت مجدد سرعت و زمان"
                      : "🔄 بازی سرعتی و رکورد"
                    : isGrammar
                    ? "⚡ شروع مدار"
                    : isWriting
                    ? "🕵️‍♂️ بررسی پرونده و حل معما"
                    : isWiretapListening
                    ? "🎙️ شنود و کدشکنی نوار"
                    : isSpeaking
                    ? "🎙️ شروع مأموریت صوتی"
                    : isStreetVibeA1
                    ? "🎮 شروع استریت‌وایب (۱۲۰ ثانیه)"
                    : isConversationalC1C2
                    ? "⚡ شروع چالش مکالمه پیوسته"
                    : "▶️ شروع استیج"
                  : "قفل شده"}
              </button>
            </div>
          );
        })}
      </div>
      )}

      {activeLevel && (
        <SkillGameStage
          key={`${activeLevel.skill}-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          setLevel={setActiveLevel}
          refresh={refreshProgress}
          openLeaderboard={() => setIsLeaderboardOpen(true)}
        />
      )}

      {/* Dual Leaderboard Modal */}
      <SkillsLeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        initialCefr={cefr}
        initialSkill={skill}
        initialPeriod={best === lifetime ? "all-time" : "daily"}
      />
    </div>
  );
}
