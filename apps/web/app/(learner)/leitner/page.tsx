"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLeitnerOverview } from "../../../lib/use-leitner-overview";
import { useLearnerHome } from "../../../components/learner/LearnerShell";
import {
  CEFRLevel,
  CEFRWord,
  CEFRCardState,
} from "../../../data/cefr/types";
import {
  setActiveCefrLevel,
  getDueCardsForLevel,
  getNextAvailableLesson,
} from "../../../lib/cefr-leitner-storage";
import {
  LeitnerLevelSelector,
  LeitnerShelf,
  InductiveLessonArena,
  LeitnerActiveRecallArena,
  CefrVocabTable,
  NeuroPulseLeitnerRadar,
} from "@/components/learner/leitner";
import { getCriticalDecayCardsForLevel } from "../../../lib/dkt-engine/cefr-vocab-retention";
import styles from "../learner-subpages.module.css";

export default function LeitnerPage() {
  const { locale } = useLearnerHome();
  const isFa = locale === "fa";

  // Mode: "overview" | "lesson" | "review"
  const [mode, setMode] = useState<"overview" | "lesson" | "review">("overview");

  // Lesson & Review session data
  const [sessionWords, setSessionWords] = useState<CEFRWord[]>([]);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(1);
  const [dueItems, setDueItems] = useState<Array<{ card: CEFRCardState; word: CEFRWord }>>([]);

  const overview = useLeitnerOverview();
  if (!overview) return <p role="status">{isFa ? "در حال خواندن پیشرفت شما…" : "Loading your progress…"}</p>;
  const { activeLevel, allStats } = overview;

  // Handle Level Selection
  const handleSelectLevel = (lvl: CEFRLevel) => {
    setActiveCefrLevel(lvl);
    setMode("overview");
  };

  // Resume with the remaining words, preserving earlier review schedules.
  const handleStartNewLesson = () => {
    const info = getNextAvailableLesson(activeLevel);
    setSessionWords(info.words);
    setCurrentLessonIndex(info.lessonIndex);
    setMode("lesson");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Launch due cards active recall review
  const handleStartDueReview = () => {
    const items = getDueCardsForLevel(activeLevel);
    if (items.length === 0) return;
    setDueItems(items);
    setMode("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Launch DKT-Forget critical decay cards review
  const handleStartCriticalReview = (levelToReview: CEFRLevel) => {
    const critical = getCriticalDecayCardsForLevel(levelToReview);
    if (critical.length === 0) return;
    setDueItems(critical);
    setMode("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Launch inductive lesson for a specific word clicked in table
  const handleStudySpecificWord = (word: CEFRWord) => {
    setSessionWords([word]);
    setCurrentLessonIndex(word.lessonIndex);
    setMode("lesson");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Return to overview after lesson/review
  const handleSessionComplete = () => {
    setMode("overview");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentLevelStats = allStats[activeLevel];

  return (
    <div className={styles.container}>
      <Link className={styles.backLink} href="/dashboard">
        <span aria-hidden="true">{isFa ? "←" : "→"}</span>
        {isFa ? "بازگشت به داشبورد" : "Back to dashboard"}
      </Link>

      {/* Active Mode View */}
      {mode === "lesson" && (
        <section aria-label="اتاق یادگیری کلمه">
          <InductiveLessonArena
            level={activeLevel}
            lessonIndex={currentLessonIndex}
            words={sessionWords}
            onComplete={handleSessionComplete}
            onExit={() => setMode("overview")}
          />
        </section>
      )}

      {mode === "review" && (
        <section aria-label="اتاق مرور کارت‌های سررسید لایتنر">
          <LeitnerActiveRecallArena
            level={activeLevel}
            dueItems={dueItems}
            onComplete={handleSessionComplete}
            onExit={() => setMode("overview")}
          />
        </section>
      )}

      {mode === "overview" && (
        <>
          {/* Level Selector (A1 to C2) */}
          <section aria-label="انتخاب سطح استاندارد واژگان CEFR">
            <LeitnerLevelSelector
              activeLevel={activeLevel}
              onSelectLevel={handleSelectLevel}
              levelsStats={allStats}
            />
          </section>

          {/* DKT-Forget Neural Pulse & Retention Radar */}
          <section aria-label="شبیه‌ساز شبکه عصبی ذهن و نبض پایداری لایتنر">
            <NeuroPulseLeitnerRadar
              activeLevel={activeLevel}
              onSelectLevel={handleSelectLevel}
              onStartCriticalReview={handleStartCriticalReview}
            />
          </section>

          {/* 5-Boxes Leitner Shelf for Active Level */}
          <section aria-label={`قفسه ۵ خانه‌ای لایتنر واژگان سطح ${activeLevel}`}>
            <LeitnerShelf
              level={activeLevel}
              stats={currentLevelStats}
              onStartNewLesson={handleStartNewLesson}
              onStartDueReview={handleStartDueReview}
            />
          </section>

          {/* CEFR Vocabulary Bank & Explorer */}
          <section aria-label={`بانک و کاوشگر واژگان سطح ${activeLevel}`}>
            <CefrVocabTable
              level={activeLevel}
              onStudyWord={handleStudySpecificWord}
            />
          </section>
        </>
      )}
    </div>
  );
}
