"use client";

import { deferSetup } from "@/lib/defer-setup";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./skills-game.module.css";
import { CefrLevel, SkillKey, GameLevel } from "../../../data/skills/games/types";
import { getSkillLevel } from "../../../data/skills/games/game-data";
import {
  getDefaultProgress,
  loadAllSkillsProgress,
  calculateGrandTotalXp,
  calculateTotalStars,
  calculateCefrTotalXp,
  getBestSkillRankForCefr,
} from "../../../lib/skills/game-storage";
import { GameArena } from "./GameArena";
import { StreetVibeArena } from "./StreetVibeArena";
import { WordCascadeArena } from "./WordCascadeArena";
import { SpeedDialogueArena } from "./SpeedDialogueArena";
import { GrammarHexArena } from "./GrammarHexArena";
import { SherlockSpeakingArena } from "./SherlockSpeakingArena";
import { ReadingOdysseyArena } from "./ReadingOdysseyArena";
import { WritingClueHunterArena } from "./WritingClueHunterArena";
import { WiretapCipherArena } from "./WiretapCipherArena";
import { SkillsLeaderboardModal } from "./SkillsLeaderboardModal";
import { getLevelAdventureStories } from "../../../data/skills/games/adventures";
import { getAdventureProgress } from "../../../lib/skills/reading-adventure-storage";
import { ReadingAdventureHub } from "./ReadingAdventureHub";

interface SkillCardMeta {
  key: SkillKey;
  icon: string;
  titleFa: string;
  titleEn: string;
  gameName: string;
  descFa: string;
}

const SKILL_METAS: SkillCardMeta[] = [
  {
    key: "vocabulary",
    icon: "📚",
    titleFa: "واژگان و کلمات",
    titleEn: "Vocabulary",
    gameName: "تمرین واژگان در موقعیت‌های واقعی",
    descFa: "در A1 در شهر گفت‌وگو کن، از A2 تا B2 معنی و هم‌معنی واژه‌ها را پیدا کن و در C1 و C2 مکالمه‌ها را با اصطلاح مناسب ادامه بده.",
  },
  {
    key: "grammar",
    icon: "⚡",
    titleFa: "گرامر و ساختار",
    titleEn: "Grammar",
    gameName: "Hex Wire Routing (سیم‌کشی شش‌ضلعی نحو)",
    descFa: "از روی سرنخ فارسی و ساختار جمله، عبارت بعدی را انتخاب کن. اگر پیش از پایان زمان جمله را کامل کنی، به مرحلهٔ بعد می‌رسی.",
  },
  {
    key: "listening",
    icon: "🎧",
    titleFa: "شنیداری و صوت",
    titleEn: "Listening",
    gameName: "استودیوی شنیداری رادیویی (Radio Wave Studio)",
    descFa: "تنظیم موج رادیو، شنیدن پیام‌های پرونده‌های کارآگاهی به انگلیسی، شکار کلمات کلیدی، تکمیل جاهای خالی و آزمون درک مطلب در محیطی روشن و دوستانه.",
  },
  {
    key: "reading",
    icon: "📖",
    titleFa: "خواندن و درک مطلب",
    titleEn: "Reading",
    gameName: "ماجراهای خواندنی",
    descFa: "با پاسخ به پنج سؤال و انتخاب مسیر داستان، یکی از ۳۲ پایان را کشف کن. دو داستان متفاوت برای عبور از هر سطح کافی است.",
  },
  {
    key: "writing",
    icon: "✍️",
    titleFa: "نگارش و رایتینگ",
    titleEn: "Writing",
    gameName: "استودیوی نگارش (Writing Arena)",
    descFa: "با جمله‌سازی، انتخاب پیونددهنده و تکمیل عبارت شروع کن. بعد متن خودت را بنویس، کدهای خطا را بررسی کن و برای نمرهٔ ۸۵ به بالا ۵۰ XP اضافه بگیر.",
  },
  {
    key: "speaking",
    icon: "🎙️",
    titleFa: "مکالمه و گفتار",
    titleEn: "Speaking",
    gameName: "پرونده جنایی لندن (Sherlock Holmes Detective Cases)",
    descFa: "همراه با شرلوک هلمز وارد پرونده‌های سریالی معمایی شو! مظنونین رو بازجویی کن، با صحبت انگلیسی سرنخ‌ها رو کشف کن و راز توطئه‌های پیچیده لندن رو حل کن!",
  },
];

const CEFR_LEVELS: { id: CefrLevel; labelFa: string; descFa: string }[] = [
  { id: "A1", labelFa: "سطح A1", descFa: "مقدماتی پایه" },
  { id: "A2", labelFa: "سطح A2", descFa: "پیش‌متوسطه" },
  { id: "B1", labelFa: "سطح B1", descFa: "متوسط کاربردی" },
  { id: "B2", labelFa: "سطح B2", descFa: "بالاتر از متوسط" },
  { id: "C1", labelFa: "سطح C1", descFa: "پیشرفته تسلط" },
  { id: "C2", labelFa: "سطح C2", descFa: "استادی زبان" },
];

export function GameHubArcade() {
  const [selectedCefr, setSelectedCefr] = useState<CefrLevel>("A1");
  const [activeLevel, setActiveLevel] = useState<GameLevel | null>(null);
  const [isReadingShowcaseOpen, setIsReadingShowcaseOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [leaderboardSkill, setLeaderboardSkill] = useState<SkillKey>("grammar");
  const [, setTotalXp] = useState(0);
  const [, setTotalStars] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const [skillsProgress, setSkillsProgress] = useState(getDefaultProgress());

  // Refresh progress from storage
  const refreshProgress = () => {
    const p = loadAllSkillsProgress();
    setSkillsProgress(p);
    setTotalXp(calculateGrandTotalXp(p));
    setTotalStars(calculateTotalStars(p));
  };

  useEffect(() => deferSetup(() => {
    setIsMounted(true);
    refreshProgress();
  }), []);

  const handleStartGame = (skill: SkillKey) => {
    if (skill === "reading") {
      setIsReadingShowcaseOpen(true);
      return;
    }
    setLeaderboardSkill(skill);
    const currentProgress = (isMounted ? skillsProgress : getDefaultProgress())[skill]?.[selectedCefr];
    const targetLevelNum = Math.min(10, Math.max(1, currentProgress?.unlockedLevel || 1));
    const levelData = getSkillLevel(skill, selectedCefr, targetLevelNum);
    if (levelData) {
      setActiveLevel(levelData);
    }
  };

  const handleNextLevel = () => {
    if (!activeLevel) return;
    const nextNum = activeLevel.levelNumber + 1;
    if (nextNum <= 10) {
      const nextLevelData = getSkillLevel(activeLevel.skill, activeLevel.cefr, nextNum);
      if (nextLevelData) {
        setActiveLevel(nextLevelData);
        refreshProgress();
        return;
      }
    }
    // Completed level 10
    setActiveLevel(null);
    refreshProgress();
  };

  const effectiveProgress = isMounted ? skillsProgress : getDefaultProgress();
  const cefrTotalXp = calculateCefrTotalXp(selectedCefr, effectiveProgress);
  const bestRankInfo = getBestSkillRankForCefr(selectedCefr, effectiveProgress);

  return (
    <section className={styles.arcadeContainer} aria-label="آرکید بازی‌های مهارتی ایندورا">
      {/* Top Arcade Header */}
      <div className={styles.arcadeHeader}>
        <div className={styles.arcadeTopBar}>
          <div className={styles.arcadeTitleBox}>
            <span className={styles.arcadeIcon}>🕹️</span>
            <div>
              <h2 className={styles.arcadeTitle}>باشگاه بازی‌های تعاملی مهارت‌ها</h2>
              <p className={styles.arcadeSubtitle}>
                یادگیری مهارت‌های زبان در قالب بازی‌های کم‌حجم و سریع در شش سطح از A1 تا C2
              </p>
            </div>
          </div>

          <div className={styles.statsCluster} suppressHydrationWarning>
            <div
              className={`${styles.statBadge} ${styles.xp}`}
              title={`مجموع امتیاز شما در تمام مهارت‌های سطح ${selectedCefr}`}
              suppressHydrationWarning
            >
              ⚡ {cefrTotalXp.toLocaleString("fa-IR")} XP
            </div>
            <div
              className={`${styles.statBadge} ${styles.rank}`}
              title={`بهترین رتبه شما در سطح ${selectedCefr}: رتبه ${bestRankInfo.bestRank.toLocaleString("fa-IR")} در ${bestRankInfo.skillTitleFa}`}
              onClick={() => {
                setLeaderboardSkill(bestRankInfo.bestSkill);
                setIsLeaderboardOpen(true);
              }}
              style={{ cursor: "pointer" }}
              suppressHydrationWarning
            >
              🏅 رتبه {bestRankInfo.bestRank.toLocaleString("fa-IR")}
            </div>
            <button
              className={styles.leaderboardBtn}
              onClick={() => {
                setLeaderboardSkill(bestRankInfo.bestSkill);
                setIsLeaderboardOpen(true);
              }}
              type="button"
            >
              🏆 جدول برترین‌ها
            </button>
          </div>
        </div>

        {/* CEFR Ladder Track */}
        <div className={styles.cefrLadderTrack} role="tablist">
          {CEFR_LEVELS.map((tier) => {
            const isSelected = selectedCefr === tier.id;
            return (
              <button
                key={tier.id}
                role="tab"
                aria-selected={isSelected}
                className={`${styles.cefrPill} ${isSelected ? styles.active : ""}`}
                onClick={() => setSelectedCefr(tier.id)}
              >
                <span className={styles.cefrBadgeText}>{tier.id}</span>
                <span className={styles.cefrSubLabel}>{tier.descFa}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* IELTS Clinics Strategic Spotlight */}
      <div
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          border: "1px solid #334155",
          borderRadius: "1rem",
          padding: "1.25rem 1.75rem",
          marginBlockEnd: "1.75rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          color: "#ffffff",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.15)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span style={{ fontSize: "2rem" }}>🎯</span>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBlockEnd: "0.25rem" }}>
              <span style={{ background: "#9f1239", color: "#fff", fontSize: "0.75rem", fontWeight: 800, padding: "0.15rem 0.5rem", borderRadius: "9999px" }}>
                آیلتس بند ۷+
              </span>
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#fecdd3" }}>
                کلینیک‌های تخصصی استراتژی و تله‌زدایی آیلتس (IELTS Clinics)
              </h3>
            </div>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#cbd5e1", lineHeight: 1.6 }}>
              کالبدشکافی تله‌های True/False/Not Given، فرمول طلایی اورویو تسک ۱، و داستان‌سرایی PPF با تمرین‌های تعاملی تشخیصی.
            </p>
          </div>
        </div>
        <Link
          href="/ielts/clinics"
          style={{
            background: "linear-gradient(135deg, #be123c, #9f1239)",
            color: "#ffffff",
            padding: "0.6rem 1.25rem",
            borderRadius: "0.5rem",
            fontWeight: 800,
            fontSize: "0.9rem",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            boxShadow: "0 4px 12px rgba(159, 18, 57, 0.35)",
          }}
        >
          ورود به کلینیک‌ها ←
        </Link>
      </div>

      {/* 6 Core Skills Game Cards Grid */}
      <div className={styles.skillsGrid}>
        {SKILL_METAS.map((meta) => {
          const progress = effectiveProgress[meta.key]?.[selectedCefr] || {
            unlockedLevel: selectedCefr === "A1" ? 1 : 0,
            stars: {},
            highScores: {},
            totalXp: 0,
          };

          const stories = meta.key === "reading" ? getLevelAdventureStories(selectedCefr) : null;
          const completed = stories && isMounted ? getAdventureProgress(selectedCefr).completedStoryIds : [];
          const currentLevel = Math.min(10, Math.max(1, progress.unlockedLevel));
          const starsCount = Object.values(progress.stars).reduce((a, b) => a + b, 0);

          return (
            <div key={meta.key} className={styles.skillGameCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleArea}>
                  <span className={styles.cardIcon}>{meta.icon}</span>
                  <div>
                    <h3 className={styles.cardTitleFa}>{meta.titleFa}</h3>
                    <p className={styles.cardTitleEn}>{meta.titleEn}</p>
                  </div>
                </div>
                <span className={styles.gameNameBadge}>{meta.gameName}</span>
              </div>

              <div className={styles.cardBody}>
                <p className={styles.cardDesc}>{meta.descFa}</p>

                {/* 10-Level Mini Ladder Nodes */}
                <div>
                  <div className={styles.progressInfo}>
                    <span>
                      {stories ? <>{stories.filter(story => completed.includes(story.id)).length} از {stories.length} داستان</> : <>مرحله {currentLevel} از ۱۰</>} • {selectedCefr}
                    </span>
                    <span>⭐ {starsCount} ستاره</span>
                  </div>

                  <div className={styles.levelPathTrack}>
                    {Array.from({ length: stories?.length ?? 10 }).map((_, idx) => {
                      const lvlNum = idx + 1;
                      const isCompleted = stories ? completed.includes(stories[idx].id) : (progress.stars[lvlNum] || 0) > 0;
                      const isCurrent = stories ? !isCompleted : progress.unlockedLevel === lvlNum;

                      return (
                        <div
                          key={lvlNum}
                          className={`${styles.pathNode} ${isCompleted ? styles.completed : ""} ${
                            isCurrent ? styles.current : ""
                          }`}
                          title={stories ? stories[idx].titleFa : `مرحله ${lvlNum}: ${isCompleted ? "انجام شده" : isCurrent ? "مرحله جاری" : "قفل"}`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  className={styles.playBtn}
                  onClick={() => handleStartGame(meta.key)}
                  type="button"
                >
                  {stories ? "📖 انتخاب داستان" : <>🎮 شروع مرحله {currentLevel}</>}
                </button>
                <Link
                  href={meta.key === "reading" ? "/skills/reading/game?cefr=" + selectedCefr : `/skills/${meta.key}/game`}
                  className={styles.tabBtn}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textDecoration: "none",
                  }}
                  title="ورود به نقشه کامل مراحل"
                >
                  🗺️
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Game Arena Modal */}
      {activeLevel && activeLevel.skill === "grammar" ? (
        <GrammarHexArena
          key={`grammar-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("grammar");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "vocabulary" && (activeLevel.cefr === "C1" || activeLevel.cefr === "C2") ? (
        <SpeedDialogueArena
          key={`dialogue-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("vocabulary");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "vocabulary" && activeLevel.cefr === "A1" ? (
        <StreetVibeArena
          key={`streetvibe-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("vocabulary");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "vocabulary" ? (
        <WordCascadeArena
          key={`vocab-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("vocabulary");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "speaking" ? (
        <SherlockSpeakingArena
          key={`sherlock-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onGoToEpisode={(episode) => {
            const target = getSkillLevel("speaking", activeLevel.cefr, episode);
            if (target) setActiveLevel(target);
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("speaking");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "reading" ? (
        <ReadingOdysseyArena
          key={`reading-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("reading");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "listening" ? (
        <WiretapCipherArena
          key={`wiretap-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("listening");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel && activeLevel.skill === "writing" ? (
        <WritingClueHunterArena
          key={`writing-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
          onOpenLeaderboard={() => {
            setActiveLevel(null);
            setLeaderboardSkill("writing");
            setIsLeaderboardOpen(true);
            refreshProgress();
          }}
        />
      ) : activeLevel ? (
        <GameArena
          key={`generic-${activeLevel.cefr}-${activeLevel.levelNumber}`}
          level={activeLevel}
          onClose={() => {
            setActiveLevel(null);
            refreshProgress();
          }}
          onNextLevel={handleNextLevel}
        />
      ) : null}

      {/* Reading 5-Adventure Showcase Modal */}
      {isReadingShowcaseOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 1100,
              maxHeight: "92vh",
              overflowY: "auto",
              borderRadius: "1.5rem",
              background: "var(--color-bg-surface, #ffffff)",
              border: "1.5px solid var(--color-border-subtle, #cbd5e1)",
              padding: "1.75rem",
              boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBlockEnd: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <span style={{ fontSize: "1.8rem" }}>📖</span>
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800 }}>ماجراجویی‌های ریدینگ تعاملی</h2>
                  <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", color: "#64748b" }}>سطح {selectedCefr} • برای عبور، ۲ داستان را تکمیل کنید</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsReadingShowcaseOpen(false);
                  refreshProgress();
                }}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                  fontWeight: 900,
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                title="بستن"
              >
                ✕
              </button>
            </div>
            <ReadingAdventureHub
              key={selectedCefr}
              onChangeLevel={setSelectedCefr}
              cefr={selectedCefr}
              onRefreshParent={refreshProgress}
            />
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      <SkillsLeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        initialCefr={selectedCefr}
        initialSkill={leaderboardSkill}
      />
    </section>
  );
}
