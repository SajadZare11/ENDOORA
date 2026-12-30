"use client";

import type { CSSProperties, JSX, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type {
  FriendlyGrammarTopic,
  FriendlyLevelMeta,
} from "@/data/friendly-grammar/types";
import {
  playFriendlyGrammarAudio,
  stopFriendlyGrammarAudio,
} from "./friendly-grammar-audio";
import { FriendlySpeakingPractice } from "./FriendlySpeakingPractice";
import styles from "./friendly-grammar-card.module.css";

export interface FriendlyGrammarCardProps {
  topic: FriendlyGrammarTopic | null;
  levelMeta: FriendlyLevelMeta | null;
  exerciseDone: boolean;
  speakingDone: boolean;
  onExerciseComplete: (topicId: string) => void;
  onSpeakingComplete: (topicId: string) => void;
  onPrevTopic?: () => void;
  onNextTopic?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

function SpeakerIcon(): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function ChevronRightIcon(): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function ChevronLeftIcon(): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ConcentricEmptyIcon(): JSX.Element {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="13" opacity="0.35" />
      <circle cx="16" cy="16" r="8.5" opacity="0.65" />
      <circle cx="16" cy="16" r="3.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function renderHighlightedExample(sentence: string, highlight: string): ReactNode {
  const trimmed = highlight.trim();
  if (!trimmed) return sentence;

  const exactIndex = sentence.indexOf(trimmed);
  if (exactIndex !== -1) {
    return (
      <>
        {sentence.slice(0, exactIndex)}
        <mark className={styles.exampleHighlight}>
          {sentence.slice(exactIndex, exactIndex + trimmed.length)}
        </mark>
        {sentence.slice(exactIndex + trimmed.length)}
      </>
    );
  }

  const lowerSentence = sentence.toLowerCase();
  const lowerHighlight = trimmed.toLowerCase();
  const ciIndex = lowerSentence.indexOf(lowerHighlight);
  if (ciIndex !== -1) {
    return (
      <>
        {sentence.slice(0, ciIndex)}
        <mark className={styles.exampleHighlight}>
          {sentence.slice(ciIndex, ciIndex + trimmed.length)}
        </mark>
        {sentence.slice(ciIndex + trimmed.length)}
      </>
    );
  }

  // Handle discontinuous highlight patterns like "not only ... but also"
  const parts = trimmed
    .split(/\s*(?:\.{2,}|…)\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length > 1) {
    const nodes: ReactNode[] = [];
    let cursor = 0;
    let matchedAny = false;

    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      const idx = lowerSentence.indexOf(part.toLowerCase(), cursor);
      if (idx === -1) continue;
      matchedAny = true;
      if (idx > cursor) {
        nodes.push(sentence.slice(cursor, idx));
      }
      nodes.push(
        <mark key={`hl-${i}-${idx}`} className={styles.exampleHighlight}>
          {sentence.slice(idx, idx + part.length)}
        </mark>
      );
      cursor = idx + part.length;
    }

    if (matchedAny) {
      if (cursor < sentence.length) {
        nodes.push(sentence.slice(cursor));
      }
      return <>{nodes}</>;
    }
  }

  return sentence;
}

interface FriendlyGrammarCardBodyProps {
  topic: FriendlyGrammarTopic;
  levelMeta: FriendlyLevelMeta | null;
  exerciseDone: boolean;
  speakingDone: boolean;
  onExerciseComplete: (topicId: string) => void;
  onSpeakingComplete: (topicId: string) => void;
  onPrevTopic?: () => void;
  onNextTopic?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

function FriendlyGrammarCardBody({
  topic,
  levelMeta,
  exerciseDone,
  speakingDone,
  onExerciseComplete,
  onSpeakingComplete,
  onPrevTopic,
  onNextTopic,
  hasPrev = false,
  hasNext = false,
}: FriendlyGrammarCardBodyProps): JSX.Element {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const [isSpeakingExample, setIsSpeakingExample] = useState<boolean>(false);
  const [exampleAudioNote, setExampleAudioNote] = useState<string | null>(null);
  const isUnmountedRef = useRef<boolean>(false);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      stopFriendlyGrammarAudio();
    };
  }, []);

  const isCorrectNow =
    selectedIndex !== null && selectedIndex === topic.tinyExercise.correctIndex;
  const isExerciseSolved = isCorrectNow || (exerciseDone && selectedIndex === null);
  const isWrongNow =
    selectedIndex !== null && selectedIndex !== topic.tinyExercise.correctIndex;

  const filledWord =
    selectedIndex !== null
      ? topic.tinyExercise.options[selectedIndex]
      : exerciseDone
        ? topic.tinyExercise.options[topic.tinyExercise.correctIndex]
        : null;

  const slotClassName = [
    styles.blankSlot,
    isExerciseSolved ? styles.blankSlotCorrect : "",
    isWrongNow ? styles.blankSlotWrong : "",
  ]
    .filter(Boolean)
    .join(" ");

  const handleOptionClick = (idx: number) => {
    setSelectedIndex(idx);
    if (idx === topic.tinyExercise.correctIndex) {
      setWrongIndex(null);
      onExerciseComplete(topic.id);
    } else {
      setWrongIndex(idx);
    }
  };

  const handleListenExample = () => {
    setExampleAudioNote(null);
    if (isSpeakingExample) {
      stopFriendlyGrammarAudio();
      setIsSpeakingExample(false);
      return;
    }
    playFriendlyGrammarAudio({
      topicId: topic.id,
      clip: "example",
      fallbackText: topic.simpleExample.en,
      level: topic.level,
      onLoading: () => {
        if (!isUnmountedRef.current) setIsSpeakingExample(true);
      },
      onStart: () => {
        if (!isUnmountedRef.current) setIsSpeakingExample(true);
      },
      onEnd: () => {
        if (!isUnmountedRef.current) setIsSpeakingExample(false);
      },
      onError: () => {
        if (!isUnmountedRef.current) {
          setIsSpeakingExample(false);
          setExampleAudioNote("پخش صوتی الان در دسترس نیست؛ می‌تونی راحت از روی مثال بخونی.");
        }
      },
    });
  };

  const promptSegments = topic.tinyExercise.promptEn.split(/_{2,}/);
  const hasBlankPlaceholder = promptSegments.length > 1;
  const bothDone = exerciseDone && speakingDone;

  const accentVars = {
    "--fg-accent": levelMeta?.accent ?? "#10b981",
    "--fg-accent-soft": levelMeta?.accentSoft ?? "rgba(16, 185, 129, 0.14)",
    "--fg-accent-text": levelMeta?.accentText ?? "#047857",
  } as CSSProperties;

  return (
    <article
      className={styles.cardShell}
      style={accentVars}
      aria-label={`گرامر ${topic.titleFa}`}
    >
      <div className={styles.cardAnimated}>
        <header className={styles.headerBar}>
          <div className={styles.headerIdentity}>
            <div className={styles.emojiBadge} aria-hidden="true">
              {topic.emoji}
            </div>
            <div className={styles.titleBlock}>
              <div className={styles.metaRow}>
                <span className={styles.levelPill}>
                  <span className={styles.levelPillCode}>{topic.level}</span>
                  {levelMeta?.nameFa ? <span>· {levelMeta.nameFa}</span> : null}
                </span>

                {bothDone ? (
                  <span className={`${styles.statusBadge} ${styles.statusBadgeDone}`}>
                    تکمیل شد ✨
                  </span>
                ) : (
                  <>
                    <span
                      className={`${styles.statusBadge} ${exerciseDone ? styles.statusBadgeDone : ""}`}
                    >
                      {exerciseDone ? "تمرین ✓" : "تمرین"}
                    </span>
                    <span
                      className={`${styles.statusBadge} ${speakingDone ? styles.statusBadgeDone : ""}`}
                    >
                      {speakingDone ? "صحبت ✓" : "صحبت"}
                    </span>
                  </>
                )}
              </div>

              <h2 className={styles.topicTitleFa}>{topic.titleFa}</h2>
              <bdi className={styles.topicTitleEn} dir="ltr" lang="en">
                {topic.titleEn}
              </bdi>
            </div>
          </div>

          {(onPrevTopic || onNextTopic) && (
            <nav className={styles.navControls} aria-label="جابه‌جایی بین گرامرها">
              <button
                type="button"
                className={styles.navBtn}
                onClick={onPrevTopic}
                disabled={!hasPrev || !onPrevTopic}
                aria-label="گرامر قبلی"
              >
                <ChevronRightIcon />
                <span>قبلی</span>
              </button>
              <button
                type="button"
                className={styles.navBtn}
                onClick={onNextTopic}
                disabled={!hasNext || !onNextTopic}
                aria-label="گرامر بعدی"
              >
                <span>بعدی</span>
                <ChevronLeftIcon />
              </button>
            </nav>
          )}
        </header>

        <div className={styles.stepsGrid}>
          {/* Step 1: Simple Example */}
          <section className={styles.stepCard} aria-label="مرحله ۱: یه مثال ساده">
            <div className={styles.stepHeader}>
              <div className={styles.stepHeadingGroup}>
                <span className={styles.stepNumber} aria-hidden="true">
                  ۱
                </span>
                <h3 className={styles.stepTitle}>یه مثال ساده</h3>
              </div>

              <button
                type="button"
                className={`${styles.listenBtn} ${isSpeakingExample ? styles.listenBtnActive : ""}`}
                onClick={handleListenExample}
                aria-label="پخش تلفظ انگلیسی مثال"
              >
                <SpeakerIcon />
                <span>{isSpeakingExample ? "در حال پخش..." : "بشنو"}</span>
              </button>
            </div>

            <div className={styles.exampleBox}>
              <p className={styles.exampleEn} dir="ltr" lang="en">
                <bdi dir="ltr">
                  {renderHighlightedExample(
                    topic.simpleExample.en,
                    topic.simpleExample.highlight
                  )}
                </bdi>
              </p>
              <p className={styles.exampleFa}>{topic.simpleExample.fa}</p>
            </div>

            {exampleAudioNote && <p className={styles.audioNote}>{exampleAudioNote}</p>}
          </section>

          {/* Step 2: ELI5 Short Explanation */}
          <section
            className={styles.stepCard}
            aria-label="مرحله ۲: توضیح خیلی کوتاه و ساده"
          >
            <div className={styles.stepHeader}>
              <div className={styles.stepHeadingGroup}>
                <span className={styles.stepNumber} aria-hidden="true">
                  ۲
                </span>
                <h3 className={styles.stepTitle}>به زبون خیلی ساده</h3>
              </div>
            </div>

            <div className={styles.eli5Bubble}>
              <p className={styles.eli5Text}>{topic.eli5Fa}</p>
            </div>
          </section>

          {/* Step 3: Tiny Exercise */}
          <section className={styles.stepCard} aria-label="مرحله ۳: تمرین ریز">
            <div className={styles.stepHeader}>
              <div className={styles.stepHeadingGroup}>
                <span className={styles.stepNumber} aria-hidden="true">
                  ۳
                </span>
                <h3 className={styles.stepTitle}>تمرین ریز</h3>
              </div>

              {exerciseDone && (
                <span className={`${styles.statusBadge} ${styles.statusBadgeDone}`}>
                  انجام شد ✓
                </span>
              )}
            </div>

            <p className={styles.exercisePromptFa}>{topic.tinyExercise.promptFa}</p>

            <div className={styles.exerciseSentenceBox} dir="ltr" lang="en">
              {hasBlankPlaceholder ? (
                promptSegments.map((segment, index) => (
                  <span key={`seg-${index}`}>
                    {segment}
                    {index < promptSegments.length - 1 && (
                      <span className={slotClassName}>{filledWord ?? "..."}</span>
                    )}
                  </span>
                ))
              ) : (
                <>
                  <span>{topic.tinyExercise.promptEn}</span>{" "}
                  <span className={slotClassName}>{filledWord ?? "..."}</span>
                </>
              )}
            </div>

            <div
              className={styles.optionRow}
              role="group"
              aria-label="گزینه‌های تمرین ریز"
            >
              {topic.tinyExercise.options.map((option, idx) => {
                const isSelected = selectedIndex === idx;
                const isThisCorrect =
                  idx === topic.tinyExercise.correctIndex &&
                  (isCorrectNow || (exerciseDone && selectedIndex === null));
                const isThisWrong = isSelected && wrongIndex === idx;

                const bubbleClass = [
                  styles.optionBubble,
                  isThisCorrect ? styles.optionBubbleCorrect : "",
                  isThisWrong ? styles.optionBubbleWrong : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={idx}
                    type="button"
                    className={bubbleClass}
                    aria-pressed={isSelected}
                    onClick={() => handleOptionClick(idx)}
                  >
                    <bdi dir="ltr" lang="en">
                      {option}
                    </bdi>
                    {isThisCorrect && <span aria-hidden="true">✨</span>}
                  </button>
                );
              })}
            </div>

            {isCorrectNow && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                <span aria-hidden="true">🎉</span>
                <span>{topic.tinyExercise.praiseFa}</span>
              </div>
            )}

            {isWrongNow && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackTip}`}
                role="status"
              >
                <span aria-hidden="true">💡</span>
                <span>{topic.tinyExercise.tipFa}</span>
              </div>
            )}
          </section>

          {/* Step 4: Speaking Practice */}
          <section className={styles.stepCard} aria-label="مرحله ۴: تمرین صحبت">
            <div className={styles.stepHeader}>
              <div className={styles.stepHeadingGroup}>
                <span className={styles.stepNumber} aria-hidden="true">
                  ۴
                </span>
                <h3 className={styles.stepTitle}>یه جمله خودت بگو</h3>
              </div>

              {speakingDone && (
                <span className={`${styles.statusBadge} ${styles.statusBadgeDone}`}>
                  انجام شد ✓
                </span>
              )}
            </div>

            <FriendlySpeakingPractice
              topicId={topic.id}
              level={topic.level}
              speaking={topic.speaking}
              speakingDone={speakingDone}
              onSpeakingComplete={onSpeakingComplete}
            />
          </section>
        </div>
      </div>
    </article>
  );
}

export function FriendlyGrammarCard(
  props: FriendlyGrammarCardProps
): JSX.Element {
  const { topic } = props;

  if (!topic) {
    return (
      <section className={styles.emptyCard} aria-label="انتخاب موضوع گرامر">
        <div className={styles.emptyOrbit}>
          <ConcentricEmptyIcon />
        </div>
        <p className={styles.emptyTitle}>
          روی هر لایه از دایره برو و یکی از دایره‌های ریز رو انتخاب کن تا گرامرش
          خیلی ساده و خودمونی اینجا بیاد ✨
        </p>
        <div className={styles.emptyPreviewPills} aria-hidden="true">
          <span className={styles.emptyPill}>۱. یه مثال ساده</span>
          <span className={styles.emptyPill}>۲. توضیح خیلی کوتاه</span>
          <span className={styles.emptyPill}>۳. تمرین ریز</span>
          <span className={styles.emptyPill}>۴. صحبت کوتاه</span>
        </div>
      </section>
    );
  }

  return (
    <FriendlyGrammarCardBody
      key={topic.id}
      topic={topic}
      levelMeta={props.levelMeta}
      exerciseDone={props.exerciseDone}
      speakingDone={props.speakingDone}
      onExerciseComplete={props.onExerciseComplete}
      onSpeakingComplete={props.onSpeakingComplete}
      onPrevTopic={props.onPrevTopic}
      onNextTopic={props.onNextTopic}
      hasPrev={props.hasPrev}
      hasNext={props.hasNext}
    />
  );
}
