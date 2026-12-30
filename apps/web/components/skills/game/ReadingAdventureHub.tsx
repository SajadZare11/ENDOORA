"use client";

import { deferSetup } from "@/lib/defer-setup";
import { useEffectEvent } from "react";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./reading-adventure.module.css";
import type { CefrLevel } from "../../../data/skills/games/types";
import type { AdventureStory } from "../../../data/skills/games/reading-adventure-types";
import { getLevelAdventureStories } from "../../../data/skills/games/adventures";
import {
  getAdventureProgress,
  getDefaultAdventureProgress,
} from "../../../lib/skills/reading-adventure-storage";
import { CEFR_ORDER, getSkillProgress } from "../../../lib/skills/game-storage";
import { ReadingAdventureArena } from "./ReadingAdventureArena";
import { GamePractice } from "./GamePractice";

interface Props {
  cefr: CefrLevel;
  onRefreshParent?: () => void;
  onChangeLevel?: (level: CefrLevel) => void;
}

export function ReadingAdventureHub({ cefr, onRefreshParent, onChangeLevel }: Props) {
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [progress, setProgress] = useState(getDefaultAdventureProgress());
  const [scores, setScores] = useState<Record<number,number>>({});
  const [activeStory, setActiveStory] = useState<AdventureStory | null>(null);

  const stories = getLevelAdventureStories(cefr);

  const refreshProgress = () => {
    const current = getAdventureProgress(cefr);
    setProgress(current);
    setScores(getSkillProgress("reading", cefr).highScores);
  };

  const onLoadProgress = useEffectEvent(() => {
    setIsMounted(true);
    refreshProgress();
  });

  useEffect(() => deferSetup(() => {
    onLoadProgress();
  }), [cefr]);

  const effectiveProgress = isMounted ? progress : getDefaultAdventureProgress();
  const completedCount = stories.filter(s => effectiveProgress.completedStoryIds.includes(s.id)).length;
  const nextLevel = CEFR_ORDER[CEFR_ORDER.indexOf(cefr) + 1];
  const isLevelPassed = completedCount >= 2;

  return (
    <div className={styles.hubContainer}>
      <GamePractice key={cefr} cefr={cefr} skill="reading"
        progress={{unlockedLevel: stories.length, highScores: scores}}
        replay={n => setActiveStory(stories.find(story => story.storyIndex === n) ?? null)} />
      {/* LEVEL PROGRESS BANNER (2 of 5 to pass) */}
      <div className={styles.levelProgressBanner}>
        <div className={styles.bannerTitleArea}>
          <div className={styles.bannerIcon}>{isLevelPassed ? "🌟" : "📖"}</div>
          <div className={styles.bannerText}>
            <h3>
              ماجراجویی‌های ریدینگ سطح {cefr}{" "}
              {isLevelPassed ? "• سطح با موفقیت فتح شد!" : `• قانون عبور: تکمیل ۲ از ${stories.length} داستان`}
            </h3>
            <p>
              {isLevelPassed
                ? `تا اینجا ${completedCount} داستان از ${stories.length} داستان را تمام کردی. می‌توانی پایان‌های تازه را کشف کنی.`
                : `پنج سؤال درک مطلب و پنج انتخاب داستانی داری. هر پاسخ اشتباه یک قلب کم می‌کند. برای عبور دو داستان متفاوت را کامل کن.`}
            </p>
            {isLevelPassed && nextLevel && onChangeLevel && (
              <button type="button" className={styles.startBtn} onClick={() => onChangeLevel(nextLevel)}>
                ادامه در سطح {nextLevel}
              </button>
            )}
          </div>
        </div>

        <div className={styles.bannerProgressBar}>
          <div className={styles.meterTrack}>
            <div
              className={styles.meterFill}
              style={{ width: `${Math.min(100, (completedCount / 2) * 100)}%` }}
            />
          </div>
          <span style={{ fontSize: "0.88rem", fontWeight: 800, color: isLevelPassed ? "#10b981" : "#64748b" }}>
            {Math.min(2, completedCount)} از ۲ تکمیل شد
          </span>
        </div>
      </div>

      {/* ADVENTURE CARDS GRID */}
      <div className={styles.cardsGrid}>
        {stories.map((story, index) => {
          const isDone = effectiveProgress.completedStoryIds.includes(story.id);
          const discoveredEndings = effectiveProgress.discoveredEndingsByStory[story.id] || [];

          return (
            <div key={story.id} className={styles.adventureCard}>
              {/* IMAGE COVER */}
              <div className={styles.cardImageWrapper}>
                <Image
                  src={story.coverImage}
                  loading={index === 0 ? "eager" : "lazy"}
                  alt={story.titleFa}
                  fill
                  className={styles.cardImage}
                  sizes="(max-width: 768px) 100vw, 360px"
                  unoptimized
                />

                {/* Genre Tag */}
                <div className={styles.genreBadge}>{story.genreLabelFa}</div>

                {/* Done Badge */}
                {isDone && (
                  <div className={styles.doneBadge}>
                    <span>✅</span>
                    <span>انجام شد / Done</span>
                  </div>
                )}
              </div>

              {/* CARD BODY */}
              <div className={styles.cardBody}>
                <div className={styles.cardTitles}>
                  <h4>{story.titleFa}</h4>
                  <span>{story.titleEn}</span>
                </div>

                <p className={styles.synopsisText}>{story.synopsisFa}</p>
                {isDone && (
                  <small>
                    بهترین امتیاز {effectiveProgress.storyBestScores[story.id] ?? "—"} ·
                    بهترین زمان {effectiveProgress.storyBestTimes[story.id] ?? "—"} ثانیه
                  </small>
                )}

                {/* FOOTER */}
                <div className={styles.cardFooter}>
                  <div className={styles.endingsBadge} title="تعداد رازها و پایان‌های کشف‌شده این داستان">
                    <span>🏆</span>
                    <span>{discoveredEndings.length} از ۳۲ پایان کشف شد</span>
                  </div>

                  <button
                    type="button"
                    className={`${styles.startBtn} ${isDone ? styles.startBtnDone : ""}`}
                    onClick={() => setActiveStory(story)}
                  >
                    {isDone ? "🔄 تکرار داستان" : "🚀 بزن بریم توی قصه!"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ACTIVE ADVENTURE ARENA MODAL */}
      {activeStory && (
        <ReadingAdventureArena
          key={activeStory.id}
          story={activeStory}
          discoveredEndings={effectiveProgress.discoveredEndingsByStory[activeStory.id]}
          cefr={cefr}
          onClose={() => {
            setActiveStory(null);
            refreshProgress();
            if (onRefreshParent) onRefreshParent();
          }}
          onCompleted={() => {
            refreshProgress();
            if (onRefreshParent) onRefreshParent();
          }}
        />
      )}
    </div>
  );
}
