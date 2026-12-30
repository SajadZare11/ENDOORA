"use client";

import { useGameAttempt } from "./use-game-attempt";
import React, { useState, useEffect, useRef, useMemo } from "react";
import styles from "./reading-adventure.module.css";
import type { CefrLevel } from "../../../data/skills/games/types";
import type {
  AdventureStory,
  AdventureNode,
  AdventureChoice,
  AdventureEnding,
  AdventureKeyword,
} from "../../../data/skills/games/reading-adventure-types";
import { recordAdventureCompletion } from "../../../lib/skills/reading-adventure-storage";
import { readingOptions, readingTokens } from "../../../lib/skills/reading-adventure";
import { useRoundTimers } from "./useRoundTimers";
import { soundSynth } from "../../../lib/skills/game-audio";
import { playEnglishSpeech, stopEnglishSpeech } from "../../../lib/speech";

interface Props {
  story: AdventureStory;
  discoveredEndings?: string[];
  cefr: CefrLevel;
  onClose: () => void;
  onCompleted?: (result: { storyId: string; endingId: string; isLevelPassed: boolean }) => void;
}

export function ReadingAdventureArena({ story, cefr, onClose, onCompleted, discoveredEndings = [] }: Props) {
  const attempt = useGameAttempt({skill:"reading", cefr, levelNumber: story.storyIndex});
  // Navigation / Node state
  const [currentNodeId, setCurrentNodeId] = useState<string>(story.rootNodeId);
  const currentNode: AdventureNode = story.nodes[currentNodeId];
  const [optionOrder, setOptionOrder] = useState(() => readingOptions(currentNode));
  const { delay, clear } = useRoundTimers();
  const answered = useRef(false);
  const moved = useRef(false);
  const scrollBox = useRef<HTMLDivElement>(null);
  const choicesBox = useRef<HTMLDivElement>(null);

  // Gameplay state
  const [hearts, setHearts] = useState<number>(5);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  // Question & Choice state
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [needsClue, setNeedsClue] = useState(false);
  const [showChoices, setShowChoices] = useState<boolean>(false);

  // Vocabulary & Tooltip state
  const [vocabActive, setVocabActive] = useState<boolean>(false);
  const [activeTooltipWord, setActiveTooltipWord] = useState<string | null>(null);

  // Climax & Ending state
  const [currentEnding, setCurrentEnding] = useState<AdventureEnding | null>(null);
  const [route, setRoute] = useState<{node: AdventureNode; choice: AdventureChoice}[]>([]);
  const wordCount = route.reduce((n, step) => n + step.node.passageEn.trim().split(/\s+/).length, 0);
  const [endingResult, setEndingResult] = useState<ReturnType<typeof recordAdventureCompletion> | null>(null);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      stopEnglishSpeech();
    };
  }, []);
  useEffect(() => {
    if (scrollBox.current) scrollBox.current.scrollTop = 0;
  }, [currentNodeId, isGameOver, currentEnding]);
  useEffect(() => {
    if (showChoices && !currentEnding) choicesBox.current?.scrollIntoView?.({ block: "nearest" });
  }, [showChoices, currentEnding]);

  // Stopwatch timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isGameOver || currentEnding) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isGameOver, currentEnding]);

  // Pronunciation via Kokoro-82M speech service
  const playWordAudio = (word: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    playEnglishSpeech(word, { accent: "en-US", rate: 0.9 });
  };

  const handleSelectOption = (idx: number) => {
    if (answered.current || isGameOver || currentEnding || selectedOptionIdx !== null) return;
    answered.current = true;
    setSelectedOptionIdx(idx);
    if (idx === currentNode.question.correctIndex) {
      moved.current = false;
      setIsAnswerCorrect(true);
      setShowChoices(true);
      soundSynth.playCorrect();
    } else {
      attempt.add(idx, -1);
      const q = currentNode.question;
      attempt.miss(currentNode.id, q.promptEn + " · " + q.hintSnippet, q.options[q.correctIndex], q.clueFa);
      setIsAnswerCorrect(false);
      setNeedsClue(true);
      setHearts(hearts - 1);
      if (hearts === 1) setIsGameOver(true);
      else delay(() => {
        answered.current = false;
        setSelectedOptionIdx(null);
        setIsAnswerCorrect(null);
      }, 1200);
      soundSynth.playWrong();
    }
  };

  const handleSelectChoice = (choice: AdventureChoice) => {
    if (moved.current || !showChoices || isGameOver || currentEnding || !currentNode.choices.includes(choice)) return;
    moved.current = true;
    setRoute(previous => [...previous, {node: currentNode, choice}]);
    attempt.add(currentNode.question.correctIndex, choice.id === "A" ? 0 : 1);
    stopEnglishSpeech();
    if (choice.endingId) {
      const ending = story.endings[choice.endingId];
      const outcome = recordAdventureCompletion(story, ending.id, hearts, elapsedSeconds, attempt.result());
      setCurrentEnding(ending);
      setEndingResult(outcome);
      onCompleted?.({ storyId: story.id, endingId: ending.id, isLevelPassed: outcome.isLevelPassed });
      soundSynth.playFanfare();
    } else if (choice.nextNodeId) {
      const next = story.nodes[choice.nextNodeId];
      setCurrentNodeId(next.id);
      setOptionOrder(readingOptions(next));
      answered.current = false;
      setSelectedOptionIdx(null);
      setIsAnswerCorrect(null);
      setShowChoices(false);
      setNeedsClue(false);
      setActiveTooltipWord(null);
    }
  };

  const handleRestart = () => {
    attempt.reset();
    clear();
    stopEnglishSpeech();
    answered.current = false;
    moved.current = false;
    setCurrentNodeId(story.rootNodeId);
    setOptionOrder(readingOptions(story.nodes[story.rootNodeId]));
    setHearts(5);
    setElapsedSeconds(0);
    setIsGameOver(false);
    setSelectedOptionIdx(null);
    setIsAnswerCorrect(null);
    setShowChoices(false);
    setCurrentEnding(null);
    setRoute([]);
    setNeedsClue(false);
    setEndingResult(null);
    setActiveTooltipWord(null);
  };

  // Format stopwatch
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Map words to keywords for interactive tooltips
  const keywordMap = useMemo(() => {
    const map = new Map<string, AdventureKeyword>();
    for (const kw of currentNode.keywords) {
      map.set(kw.word.toLowerCase(), kw);
    }
    return map;
  }, [currentNode.keywords]);

  const activeKeyword = activeTooltipWord ? keywordMap.get(activeTooltipWord) : undefined;
  const tokens = useMemo(() => readingTokens(currentNode), [currentNode]);

  const renderPassageTokens = () => tokens.map((token, i) => {
    const key = token.toLowerCase();
    if (!vocabActive || !keywordMap.has(key)) return token;
    return (
      <button key={i} type="button" lang="en" aria-pressed={key === activeTooltipWord}
        className={styles.annotatedWord + " " + styles.annotatedActive}
        onMouseEnter={() => setActiveTooltipWord(key)}
        onClick={() => setActiveTooltipWord(key)}>
        {token}
      </button>
    );
  });

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.arenaCard} ref={scrollBox} role="dialog" aria-modal="true" aria-label={story.titleFa}>
        {/* HEADER & HUD */}
        <div className={styles.arenaHeader}>
          <div className={styles.headerLeft}>
            <span style={{ fontSize: "1.4rem" }}>{story.genreIcon}</span>
            <div>
              <h3 className={styles.headerTitle}>{story.titleFa}</h3>
              <span style={{ fontSize: "0.8rem", color: "#8b5cf6", fontWeight: 700, direction: "ltr" }}>
                {story.titleEn} • {cefr}
              </span>
            </div>
          </div>

          <div className={styles.hudRight}>
            {/* 5 HEARTS */}
            <div
              className={styles.heartsBar}
              title={`تعداد قلب‌های باقیمانده: ${hearts} از ۵`}
              aria-label={`تعداد قلب‌ها: ${hearts}`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} style={{ opacity: i < hearts ? 1 : 0.25, transition: "opacity 0.2s" }}>
                  ❤️
                </span>
              ))}
            </div>

            {/* Step Counter */}
            <div className={styles.stepPill}>مرحله {currentNode.stepNumber} از ۵</div>

            {/* Stopwatch Timer */}
            <div className={styles.timerPill} title="زمان صرف‌شده">
              ⏱️ {formatTime(endingResult?.elapsed ?? elapsedSeconds)}
            </div>

            {/* Close Button */}
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="بستن صفحه بازی"
              title="خروج از بازی"
            >
              ✕
            </button>
          </div>
        </div>

        {/* GAME OVER STATE */}
        {isGameOver ? (
          <div className={styles.endingSection} style={{ borderColor: "#ef4444" }}>
            <span style={{ fontSize: "4rem" }}>💔</span>
            <div className={styles.endingCategoryPill} style={{ background: "#fee2e2", color: "#b91c1c", borderColor: "#ef4444" }}>
              قلب‌ها تمام شد
            </div>
            <h3 className={styles.endingTitleFa} style={{ color: "#b91c1c" }}>
              این بار قلب‌هایت تمام شد.
            </h3>
            <p className={styles.endingClimaxText} style={{ borderColor: "#fca5a5" }}>
              پاسخ درست مرحلهٔ {currentNode.stepNumber}
              <strong lang="en" dir="ltr" style={{ display: "block" }}>{currentNode.question.options[currentNode.question.correctIndex]}</strong>
              <span lang="en" dir="ltr" style={{ display: "block" }}>{currentNode.question.hintSnippet}</span>
            </p>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button type="button" className={styles.returnBtn} onClick={handleRestart}>
                🔄 شروع دوباره از مرحله ۱
              </button>
              <button type="button" className={styles.replayBtn} onClick={onClose}>
                خروج به منوی اصلی
              </button>
            </div>
          </div>
        ) : currentEnding ? (
          /* CLIMAX & ENDING CELEBRATION (1 OF 32 ENDINGS REACHED) */
          <div className={styles.endingSection}>
            <div className={styles.endingBadgeIcon}>{currentEnding.badgeIcon}</div>
            <div className={styles.endingCategoryPill}>
              {currentEnding.badgeNameFa} • {currentEnding.pathCode}
            </div>
            <div>
              <h2 className={styles.endingTitleEn}>{currentEnding.titleEn}</h2>
              <h3 className={styles.endingTitleFa}>{currentEnding.titleFa}</h3>
            </div>

            <div className={styles.endingClimaxText}>
              <p style={{ margin: "0 0 0.5rem", fontWeight: 700, color: "#1e1b4b", direction: "ltr", textAlign: "left" }}>
                {currentEnding.climaxEn.replace(/\*([^*]+)\*/g, "$1")}
              </p>
              <p style={{ margin: 0, color: "#64748b", fontWeight: 600 }}>
                {currentEnding.climaxFa}
              </p>
            </div>

            <div className={styles.endingStatsRow}>
              <div className={styles.statPill} style={{ color: "#d97706" }}>
                {hearts === 5 ? "⭐⭐⭐ بی‌نقص" : hearts >= 3 ? "⭐⭐ عالی" : "⭐ خوب"}
              </div>
              <div className={styles.statPill} style={{ color: "#8b5cf6" }}>
                {endingResult?.score} امتیاز · {endingResult?.xpEarned ? "+" + endingResult.xpEarned + " XP" : "بدون پاداش تازه"}
              </div>
              <div className={styles.statPill} style={{ color: "#0284c7" }}>
                ⏱️ {formatTime(endingResult?.elapsed ?? elapsedSeconds)}
              </div>
              <div className={styles.statPill} style={{ color: "#10b981" }}>
                {!endingResult?.saved ? "ذخیرهٔ نتیجه انجام نشد" : <>
                  {endingResult.isNewEnding ? "پایان تازه" : "پایان تکراری"} · {endingResult.totalStoryEndings} از ۳۲
                </>}
              </div>
            </div>

            {endingResult?.newlyPassed && (
              <div
                style={{
                  background: "#d1fae5",
                  color: "#065f46",
                  border: "1.5px solid #10b981",
                  borderRadius: "0.75rem",
                  padding: "0.6rem 1.25rem",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                }}
              >
                🎉 دو داستان متفاوت را کامل کردی و سطح {cefr} را گذراندی!
              </div>
            )}

            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" className={styles.returnBtn} onClick={onClose}>
                ✅ بازگشت به فهرست ماجراجویی‌ها
              </button>
              <button type="button" className={styles.replayBtn} onClick={handleRestart}>
                🔄 امتحان یک مسیر و پایان دیگر
              </button>
            </div>
            <details style={{width: "100%", textAlign: "start"}}>
              <summary>مرور مسیر و شواهد داستان · {wordCount.toLocaleString("fa-IR")} واژه</summary>
              {elapsedSeconds >= 30 && <p>با احتساب زمان پاسخ و انتخاب، حدود {Math.round(wordCount * 60 / elapsedSeconds).toLocaleString("fa-IR")} واژه در دقیقه خواندی.</p>}
              <ol>
                {route.map(({node, choice}) => <li key={node.id}>
                  <strong>{choice.labelFa}</strong>
                  <p dir="ltr" lang="en">{node.question.promptEn} — {node.question.options[node.question.correctIndex]}</p>
                  <p dir="ltr" lang="en">{node.question.hintSnippet}</p>
                  <small>{node.question.clueFa}</small>
                </li>)}
              </ol>
            </details>
          </div>
        ) : (
          /* REGULAR STEP PLAY CARD */
          <>
            {/* PASSAGE BOX */}
            <div className={styles.passageBox}>
              <div className={styles.passageTopToolbar}>
                <button
                  type="button"
                  className={`${styles.vocabToggleBtn} ${vocabActive ? styles.vocabToggleBtnActive : ""}`}
                  onClick={() => {
                    const next = !vocabActive;
                    setVocabActive(next);
                    if (!next) setActiveTooltipWord(null);
                  }}
                  title="با کلیک روی این دکمه کلمات مهم زیرخط‌دار می‌شوند و با رفتن موس روی آن‌ها معنی و تلفظ صوتی نمایش داده می‌شود."
                >
                  <span>🔑</span>
                  <span>{vocabActive ? "پنهان کردن کلمات کلیدی" : "کلمات کلیدی و مهم"}</span>
                </button>

                <span style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 700 }}>
                  {vocabActive ? "واژهٔ مشخص‌شده را لمس کن تا معنی و دکمهٔ پخش تلفظ را زیر متن ببینی." : "متن رو بخون و به سوال پاسخ بده:"}
                </span>
              </div>

              <div className={styles.passageContent} lang="en">{renderPassageTokens()}</div>
              {vocabActive && activeKeyword && (
                <div className={styles.wordTooltip} aria-live="polite">
                  <button type="button" className={styles.audioSpeakerBtn}
                    onClick={(event) => playWordAudio(activeKeyword.word, event)} aria-label="پخش تلفظ انگلیسی">
                    🔊
                  </button>
                  <span><bdi dir="ltr">{activeKeyword.word} {activeKeyword.phonetic}</bdi> · {activeKeyword.meaningFa}</span>
                </div>
              )}
            </div>

            {/* Cite the passage itself. Line numbers depend on the screen width. */}
            {(needsClue || hearts <= 2) && (
              <div className={styles.clueBox} role="status">
                <span aria-hidden="true">💡</span>
                <div>
                  <strong>{showChoices ? "شاهد پاسخ در متن" : "این بخش از متن را دوباره بخوان."}</strong>
                  <div lang="en" style={{ marginTop: "0.4rem", direction: "ltr", textAlign: "left" }}>
                    <span className={styles.hintHighlighted}>{currentNode.question.hintSnippet}</span>
                  </div>
                  {showChoices && <p>{currentNode.question.clueFa.replace(/^[^!؛؟.]{0,20}خط(?:وط)? [^!؛؟.]{1,60}[!؛؟.]\s*(?=.)/u, "")}</p>}
                </div>
              </div>
            )}

            {/* COMPREHENSION QUESTION */}
            <div className={styles.questionSection}>
              <div className={styles.questionTitle}>
                <p className={styles.questionPromptEn}>{currentNode.question.promptEn}</p>
                <p className={styles.questionPromptFa}>{currentNode.question.promptFa}</p>
              </div>

              <div className={styles.optionsGrid}>
                {optionOrder.map(idx => {
                  const opt = currentNode.question.options[idx];
                  const isSelected = selectedOptionIdx === idx;
                  let optClass = styles.optionBtn;
                  if (isSelected && isAnswerCorrect === true) {
                    optClass = `${styles.optionBtn} ${styles.optionCorrect}`;
                  } else if (isSelected && isAnswerCorrect === false) {
                    optClass = `${styles.optionBtn} ${styles.optionWrong}`;
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      className={optClass}
                      disabled={selectedOptionIdx !== null}
                      onClick={() => handleSelectOption(idx)}
                    >
                      <span>{opt}</span>
                      {isSelected && isAnswerCorrect === true && <span>✅ آفرین!</span>}
                      {isSelected && isAnswerCorrect === false && <span>❌ تلاش مجدد...</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CYOA BRANCH DECISION SECTION (Revealed after correct answer) */}
            {showChoices && (
              <div className={styles.choicesSection} ref={choicesBox}>
                <div className={styles.choicesHeader}>
                  <h3>✨ مسیر ادامه داستانت رو انتخاب کن!</h3>
                  <p>{currentNode.stepNumber === 5 ? "با این انتخاب به پایان داستان می‌رسی." : "هر انتخاب، مسیر متفاوتی را باز می‌کند."}</p>
                </div>

                <div className={styles.choicesCardsGrid}>
                  {currentNode.choices.map((choice) => {
                    const prefix = (currentNode.pathCode === "root" ? "" : currentNode.pathCode) + choice.id;
                    const seen = discoveredEndings.filter(id => id.startsWith("ending-" + prefix)).length;
                    return (
                    <div
                      key={choice.id}
                      className={styles.choiceCard}
                      onClick={() => handleSelectChoice(choice)}
                      onKeyDown={event => {
                        if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
                          event.preventDefault();
                          handleSelectChoice(choice);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                    >
                      <div className={styles.choiceCardHeader}>
                        <span className={styles.choiceLetterBadge}>{choice.id}</span>
                        <h4>{choice.labelFa}</h4>
                      </div>
                      <p style={{ direction: "ltr", textAlign: "left", fontSize: "0.86rem", fontWeight: 700, color: "#6b21a8" }}>
                        {choice.labelEn}
                      </p>
                      <p>{choice.descriptionFa}</p>
                      {discoveredEndings.length > 0 && (
                        <small>{seen === 0 ? "مسیر تازه" : currentNode.stepNumber === 5
                          ? "این پایان را قبلاً دیده‌ای"
                          : <>{seen} از {2 ** (5 - currentNode.stepNumber)} پایان این مسیر را دیده‌ای</>}</small>
                      )}
                    </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
