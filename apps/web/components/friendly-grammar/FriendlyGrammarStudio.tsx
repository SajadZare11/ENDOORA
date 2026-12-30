"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ALL_FRIENDLY_GRAMMAR_TOPICS,
  FRIENDLY_LEVELS,
  FRIENDLY_TOPICS_BY_LEVEL,
  getFriendlyLevelMeta,
  getFriendlyTopicById,
  type FriendlyGrammarTopic,
} from "@/data/friendly-grammar";
import {
  getCompletedTopicIds,
  getFriendlyGrammarServerSnapshot,
  getPartialTopicIds,
  getTopicProgress,
  loadFriendlyGrammarProgress,
  markTopicExerciseDone,
  markTopicSpeakingDone,
  subscribeFriendlyGrammarProgress,
} from "@/lib/friendly-grammar-storage";
import { digits } from "@/lib/student-learning";
import { GrammarLayersCircle } from "./GrammarLayersCircle";
import { FriendlyGrammarCard } from "./FriendlyGrammarCard";
import s from "./friendly-grammar-studio.module.css";

function ConcentricMiniEmblem() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="14" stroke="#f43f5e" strokeWidth="1.8" strokeOpacity="0.65" />
      <circle cx="16" cy="16" r="10.5" stroke="#6366f1" strokeWidth="1.9" strokeOpacity="0.8" />
      <circle cx="16" cy="16" r="7" stroke="#0ea5e9" strokeWidth="2" />
      <circle cx="16" cy="16" r="3.4" fill="#10b981" />
    </svg>
  );
}

export function FriendlyGrammarStudio() {
  const progress = useSyncExternalStore(
    subscribeFriendlyGrammarProgress,
    loadFriendlyGrammarProgress,
    getFriendlyGrammarServerSnapshot
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const completedIds = useMemo(
    () => getCompletedTopicIds(progress),
    [progress]
  );

  const partialIds = useMemo(
    () => getPartialTopicIds(progress),
    [progress]
  );

  const selectedTopic = useMemo(
    () => (selectedId ? getFriendlyTopicById(selectedId) ?? null : null),
    [selectedId]
  );

  const selectedLevelMeta = useMemo(
    () => (selectedTopic ? getFriendlyLevelMeta(selectedTopic.level) : null),
    [selectedTopic]
  );

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return ALL_FRIENDLY_GRAMMAR_TOPICS.findIndex((t) => t.id === selectedId);
  }, [selectedId]);

  const selectedProgress = useMemo(
    () =>
      selectedTopic
        ? getTopicProgress(progress, selectedTopic.id)
        : { exerciseDone: false, speakingDone: false },
    [progress, selectedTopic]
  );

  const totalCount = ALL_FRIENDLY_GRAMMAR_TOPICS.length;
  const completedCount = completedIds.size;
  const completionPct =
    totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : 0;

  const scrollToDetail = useCallback(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    });
  }, []);

  const handleSelectTopic = useCallback(
    (topic: FriendlyGrammarTopic) => {
      setSelectedId(topic.id);
      scrollToDetail();
    },
    [scrollToDetail]
  );

  const handleExerciseComplete = useCallback((topicId: string) => {
    markTopicExerciseDone(topicId, true);
  }, []);

  const handleSpeakingComplete = useCallback((topicId: string) => {
    markTopicSpeakingDone(topicId, true);
  }, []);

  const hasPrev = selectedIndex > 0;
  const hasNext =
    selectedIndex >= 0 && selectedIndex < ALL_FRIENDLY_GRAMMAR_TOPICS.length - 1;

  const handlePrevTopic = useCallback(() => {
    if (selectedIndex > 0) {
      setSelectedId(ALL_FRIENDLY_GRAMMAR_TOPICS[selectedIndex - 1].id);
    }
  }, [selectedIndex]);

  const handleNextTopic = useCallback(() => {
    if (
      selectedIndex >= 0 &&
      selectedIndex < ALL_FRIENDLY_GRAMMAR_TOPICS.length - 1
    ) {
      setSelectedId(ALL_FRIENDLY_GRAMMAR_TOPICS[selectedIndex + 1].id);
    }
  }, [selectedIndex]);

  return (
    <div className={s.studio} dir="rtl" lang="fa">
      <header className={s.header}>
        <div className={s.topRow}>
          <Link href="/learn" className={s.backLink}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
            بازگشت به یادگیری
          </Link>

          <div
            className={s.progressPill}
            role="status"
            aria-label={`پیشرفت گرامر خودمونی: ${digits(completedCount)} از ${digits(totalCount)} گرامر`}
          >
            <span className={s.progressDot} aria-hidden="true" />
            <span>
              {digits(completedCount)} از {digits(totalCount)} گرامر
            </span>
            <span className={s.progressTrack} aria-hidden="true">
              <span
                className={s.progressFill}
                style={{ inlineSize: `${completionPct}%` }}
              />
            </span>
          </div>
        </div>

        <div className={s.titleRow}>
          <span className={s.emblem} aria-hidden="true">
            <ConcentricMiniEmblem />
          </span>
          <div className={s.titleText}>
            <h1 className={s.title}>گرامر خودمونی</h1>
            <p className={s.subtitle}>
              گرامرِ بدون ترس و اصطلاح سخت؛ هر لایه رو باز کن، یه دایره ریز بزن و با مثال، تمرین و حرف زدن یادش بگیر.
            </p>
          </div>
        </div>
      </header>

      <section className={s.circleSection} aria-label="دایره ۶ لایه گرامر از A1 تا C2">
        <GrammarLayersCircle
          levels={FRIENDLY_LEVELS}
          topicsByLevel={FRIENDLY_TOPICS_BY_LEVEL}
          selectedTopicId={selectedId}
          completedTopicIds={completedIds}
          partialTopicIds={partialIds}
          onSelectTopic={handleSelectTopic}
        />
      </section>

      <section
        ref={detailRef}
        className={s.detailSection}
        aria-label="جزئیات گرامر انتخاب‌شده"
      >
        <FriendlyGrammarCard
          topic={selectedTopic}
          levelMeta={selectedLevelMeta}
          exerciseDone={selectedProgress.exerciseDone}
          speakingDone={selectedProgress.speakingDone}
          onExerciseComplete={handleExerciseComplete}
          onSpeakingComplete={handleSpeakingComplete}
          onPrevTopic={handlePrevTopic}
          onNextTopic={handleNextTopic}
          hasPrev={hasPrev}
          hasNext={hasNext}
        />
      </section>
    </div>
  );
}
