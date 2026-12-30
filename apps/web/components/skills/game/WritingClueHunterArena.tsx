"use client";

import { BACKUP, DRAFT, DRAFT_UPDATE, PRACTICE_STATUS, saveDraft } from "@/lib/skills/practice-local";
import type { PracticeStatus } from "@/lib/skills/practice-sync";
import { getActiveUserId, scopedLocalStorage } from "../../../lib/client-storage";
import { useGameAttempt } from "./use-game-attempt";
import React, { useState, useEffect, useRef } from "react";
import styles from "./writing-clue.module.css";
import type { GameLevel } from "../../../data/skills/games/types";
import {
  getWritingStageCase,
} from "../../../data/skills/games/writing-clue-curriculum";
import type {
  WritingStageCase,
} from "../../../data/skills/games/writing-clue-types";
import { currentWritingBounty, recordWritingCaseCompletion } from "../../../lib/skills/game-storage";
import { soundSynth } from "../../../lib/skills/game-audio";
import { SkillStageBriefingModal } from "./SkillStageBriefingModal";
import { reviewInputs, type ReviewAnalysis } from "../../../lib/skills/writing-review";
import {
  evaluateStudentWriting,
  ERROR_TAXONOMY,
  getStageRequirements,
  inspectWriting, writingAnswerMatches, writingStars, WRITING_PASS_SCORE,
  type WritingEvaluationOutput,
} from "../../../lib/skills/writing-evaluator";

interface Props {
  level: GameLevel;
  onClose: () => void;
  onNextLevel?: () => void;
  onOpenLeaderboard?: () => void;
}

function ReviewPanel({ result }: { result: WritingEvaluationOutput }) {
  const { review } = result;
  return (
    <section className={styles.reviewPanel} dir="rtl" aria-label="ارزیابی معنا و انسجام">
      <strong>ارتباط با موضوع {review.relevance} از ۱۰۰ · انسجام {review.coherence} از ۱۰۰</strong>
      {review.covered.length > 0 && <p>بخش‌های شناسایی‌شده در متن — {review.covered.join("، ")}</p>}
      {review.missing.length > 0 && <p>این بخش‌ها را روشن‌تر توضیح بده — {review.missing.join("، ")}</p>}
      {review.issues.map(issue => <p key={issue}>{issue}</p>)}
      {review.comments.map(({hint, excerpt}) => (
        <div key={hint}>
          {hint}
          {excerpt && <blockquote lang="en" dir="ltr">{excerpt}</blockquote>}
        </div>
      ))}
      {review.findings.map(f => (
        <div key={f.code}>
          <strong>جملهٔ {f.sentence} · <bdi>{f.code}</bdi></strong>{" "}
          {f.hint}
          <blockquote lang="en" dir="ltr">{f.excerpt}</blockquote>
          {result.draftType === "draft2" && <p>{f.revision}</p>}
        </div>
      ))}
      {review.comparedPairs > 0 && <small>برای یافتن تناقض و تکرار معنی، {review.comparedPairs} جفت جملهٔ مشابه در دو جهت مقایسه شد.</small>}
      {review.partial && <small>مقایسهٔ تکمیلی جمله‌ها در دسترس نبود. بررسی ارتباط با موضوع انجام شد.</small>}
      <small>{review.method === "minilm"
        ? "بررسی خودکار معنایی روی دستگاه انجام شد. تشخیص معنی و تناقض ممکن است خطا داشته باشد."
        : "مدل معنایی در دسترس نبود. این برآورد فقط بر پایهٔ واژه‌ها و الگوهای جمله است."}</small>
    </section>
  );
}

function shuffle<T>(items: T[]) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function WritingClueHunterArena(props: Props) {
  const stage = getWritingStageCase(props.level.cefr, props.level.levelNumber);
  if (!stage) return <button onClick={props.onClose}>پرونده پیدا نشد. بازگشت به نقشه</button>;
  return <WritingRound key={stage.caseCode} {...props} activeCase={stage} />;
}

function WritingRound({ level, onClose, onNextLevel, onOpenLeaderboard, activeCase }: Props & { activeCase: WritingStageCase }) {
  const attempt = useGameAttempt(level);
  const [owner] = useState(getActiveUserId);
  const code = activeCase.caseCode;
  const draftKey = DRAFT + code;
  const [backup, setBackup] = useState(() => scopedLocalStorage.getItem(BACKUP + code, owner));
  const [draftStatus, setDraftStatus] = useState<PracticeStatus>("synced");
  const connector = useRef([-1,-1,-1,0,0]);
  const isDailyBounty = currentWritingBounty()?.caseCode === activeCase.caseCode;
  const [choices] = useState(() => ({
    connectors: shuffle(activeCase.round2.connectorOptions),
    upgrades: shuffle(activeCase.round2.lexicalUpgrade?.upgrades ?? []),
    quick: shuffle(activeCase.round3.quickChips ?? []),
  }));

  // Phase Workflow: Warm-up -> Main Draft 1 -> Self-Editing Draft 2 -> Final Result
  type ArenaPhase = "warmup" | "main-draft1" | "self-editing-draft2" | "final-result";
  const [phase, setPhase] = useState<ArenaPhase>("warmup");

  // Active Investigative Warm-up Round: 1, 2, or 3
  const [currentRound, setCurrentRound] = useState<1 | 2 | 3>(1);

  // Main Writing Task States
  const [draft1Text, setDraft1Text] = useState(() => scopedLocalStorage.getItem(draftKey, owner) ?? "");
  const [draft2Text, setDraft2Text] = useState<string>("");
  const [draft1Eval, setDraft1Eval] = useState<WritingEvaluationOutput | null>(null);
  const [finalEval, setFinalEval] = useState<WritingEvaluationOutput | null>(null);

  // Scoring & Stats
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [stylePoints, setStylePoints] = useState<number>(0);

  // Timer
  const [secondsLeft, setSecondsLeft] = useState<number>(activeCase.timeLimitSeconds);
  const [showBriefing, setShowBriefing] = useState<boolean>(true);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  // Gentle Magnifier Modal State (ذره‌بین مهربان)
  const [magnifierInfo, setMagnifierInfo] = useState<{
    isOpen: boolean;
    title: string;
    text: string;
  } | null>(null);

  // Round 1 (Fragment Assembly) State
  const [availableChips, setAvailableChips] = useState<
    Array<{ id: string; text: string; isDistractor?: boolean; distractorReasonFa?: string }>
  >(() => shuffle(activeCase.round1.scrambledChips));
  const [placedChips, setPlacedChips] = useState<
    Array<{ id: string; text: string; isDistractor?: boolean; distractorReasonFa?: string }>
  >([]);
  const [shakeDistractorId, setShakeDistractorId] = useState<string | null>(null);

  // Round 2 (Connector & Lexical Upgrade) State
  const [selectedConnectorIdx, setSelectedConnectorIdx] = useState<number | null>(null);
  const [connectorFeedback, setConnectorFeedback] = useState<"correct" | "wrong" | null>(null);

  // Round 3 (Punchline Typing) State
  const [typedInput, setTypedInput] = useState<string>("");

  // Result of the latest submission
  const [summaryOutcome, setSummaryOutcome] = useState<{
    finalScore: number;
    accuracyPct: number;
    stars: number;
    xpEarned: number;
    dailyXp: number;
    masteryXp: number;
  } | null>(null);

  const suggestedWords = activeCase.mainWritingTask.suggestedWords;
  const stageReq = getStageRequirements(level.cefr, level.levelNumber);
  const stagePromptFa = activeCase.mainWritingTask.scenarioFa;
  const currentText = phase === "main-draft1" ? draft1Text : draft2Text;
  const counts = React.useMemo(
    () => inspectWriting(currentText, suggestedWords, level.cefr, level.levelNumber),
    [currentText, suggestedWords, level.cefr, level.levelNumber]
  );
  const submitted = useRef(false);
  const [reviewing, setReviewing] = useState(false);
  const worker = useRef<Worker | null>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => {
    pending.current?.abort();
    worker.current?.terminate();
  }, []);
  const warmupStep = useRef<"chips" | "connector" | "upgrade" | "typing" | "done">("chips");
  const handleStartMission = () => {
    setShowBriefing(false);
    soundSynth.playClick();
  };

  // Only the warm-up earns a speed bonus. Writing and editing are untimed.
  const running = phase === "warmup" && !showBriefing && !magnifierInfo && secondsLeft > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSecondsLeft(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  // Reset scroll position when transitioning between phases
  useEffect(() => {
    if (arenaRef.current) {
      arenaRef.current.scrollTop = 0;
    }
  }, [phase, currentRound]);

  // Handle clicking an available chip in Round 1
  const handlePickChip = (chip: {
    id: string;
    text: string;
    isDistractor?: boolean;
    distractorReasonFa?: string;
  }) => {
    soundSynth.playClick();

    if (chip.isDistractor) {
      attempt.miss("order", activeCase.round1.promptFa, activeCase.round1.assembledSentence, activeCase.round1.goldenRuleFa);
      // Distractor trap triggered! Shake and show gentle magnifier
      soundSynth.playWrong();
      setShakeDistractorId(chip.id);
      setCombo(0);
      setMagnifierInfo({
        isOpen: true,
        title: "تله سرنخ اشتباه!",
        text: chip.distractorReasonFa || "این قطعه برای این جمله مناسب نیست؛ یک بار دیگر دقت کنید.",
      });
      setTimeout(() => setShakeDistractorId(null), 500);
      return;
    }

    // Place chip
    setAvailableChips((prev) => prev.filter((c) => c.id !== chip.id));
    setPlacedChips(prev => prev.some(c => c.id === chip.id) ? prev : [...prev, chip]);
  };

  // Remove a placed chip back to available pool
  const handleReturnChip = (chip: { id: string; text: string }) => {
    soundSynth.playClick();
    setPlacedChips((prev) => prev.filter((c) => c.id !== chip.id));
    setAvailableChips(prev => prev.some(c => c.id === chip.id) ? prev : [...prev, chip]);
  };

  // Check Round 1 Sentence
  const handleVerifyRound1 = () => {
    if (warmupStep.current !== "chips" || showBriefing || magnifierInfo) return;
    const placedSequence = placedChips.map((c) => c.text);
    const correctSequence = activeCase.round1.correctSequence;

    const isMatch =
      placedSequence.length === correctSequence.length &&
      placedSequence.every((val, idx) => val === correctSequence[idx]);

    if (isMatch) {
      soundSynth.playCorrect();
      const points = 120 + combo * 20;
      setScore((s) => s + points);
      setCombo((c) => c + 1);
      setStylePoints((sp) => sp + 30);

      attempt.add(...placedSequence.map(text => activeCase.round1.scrambledChips.findIndex(c => c.text === text)));
      warmupStep.current = "connector";
      setCurrentRound(2);
    } else {
      attempt.miss("order", activeCase.round1.promptFa, activeCase.round1.assembledSentence, activeCase.round1.goldenRuleFa);
      soundSynth.playWrong();
      setCombo(0);
      setMagnifierInfo({
        isOpen: true,
        title: "نظم کلمات نیاز به بازبینی دارد",
        text: activeCase.round1.goldenRuleFa || activeCase.round1.hintFa,
      });
    }
  };

  // Round 2: Select Connector
  const handleSelectConnector = (idx: number) => {
    if (warmupStep.current !== "connector" || showBriefing || magnifierInfo) return;
    const option = choices.connectors[idx];
    if (!option) return;

    setSelectedConnectorIdx(idx);

    if (option.isCorrect) {
      connector.current[0] = activeCase.round2.connectorOptions.indexOf(option);
      connector.current[3] = combo;
      soundSynth.playCorrect();
      setConnectorFeedback("correct");
      const points = 150 + combo * 25;
      setScore((s) => s + points);
      setCombo((c) => c + 1);
      setStylePoints((sp) => sp + 40);

      warmupStep.current = activeCase.round2.lexicalUpgrade ? "upgrade" : "typing";
      if (!activeCase.round2.lexicalUpgrade) setCurrentRound(3);
    } else {
      soundSynth.playWrong();
      attempt.miss("connector", activeCase.round2.targetSlot, choices.connectors.find(c => c.isCorrect)!.text, option.explanationFa);
      setConnectorFeedback("wrong");
      setCombo(0);
      setMagnifierInfo({
        isOpen: true,
        title: "این گزینه را دوباره بررسی کن",
        text: option.explanationFa || "این کلمه ربط تناسب معنایی مناسب با دو بخش جمله ندارد.",
      });
    }
  };

  // Round 2: Select Lexical Upgrade
  const handleSelectUpgrade = (idx: number) => {
    if (warmupStep.current !== "upgrade" || showBriefing || magnifierInfo) return;
    const upgrade = choices.upgrades[idx];
    if (!upgrade) return;

    if (upgrade.isCorrect) {
      connector.current[1] = activeCase.round2.lexicalUpgrade!.upgrades.indexOf(upgrade);
      soundSynth.playCombo(combo + 1);
      setStylePoints((sp) => sp + 50);
      warmupStep.current = "typing";
      setCurrentRound(3);
    } else {
      attempt.miss("upgrade", activeCase.round2.lexicalUpgrade!.promptFa, choices.upgrades.find(o => o.isCorrect)!.text, upgrade.explanationFa);
      setCombo(0);
      soundSynth.playWrong();
      setMagnifierInfo({
        isOpen: true,
        title: "واژه پیشنهادی دقیق‌تر",
        text: upgrade.explanationFa || "این واژه برای سبک نگارش این پرونده مناسب نیست.",
      });
    }
  };

  // Round 3: Check Typed Punchline (Completes Warm-up & activates Main Writing Task)
  const handleVerifyRound3 = () => {
    if (warmupStep.current !== "typing" || showBriefing || magnifierInfo || !typedInput.trim()) return;
    const isMatch = writingAnswerMatches(typedInput, [
      activeCase.round3.targetBlank, ...activeCase.round3.acceptableAnswers,
    ]);

    if (isMatch) {
      soundSynth.playCorrect();
      const bonus = 150 + stylePoints;
      setScore((s) => s + bonus);
      setCombo((c) => c + 1);

      connector.current[2] = [activeCase.round3.targetBlank, ...activeCase.round3.acceptableAnswers]
        .findIndex(text => writingAnswerMatches(typedInput, [text]));
      connector.current[4] = secondsLeft;
      attempt.add(...connector.current);
      warmupStep.current = "done";
      setPhase("main-draft1");
    } else {
      attempt.miss("typing", activeCase.round3.templateSentence, activeCase.round3.targetBlank, activeCase.round3.explanationFa);
      soundSynth.playWrong();
      setCombo(0);
      setMagnifierInfo({
        isOpen: true,
        title: "نکته تایپ سرنخ",
        text: activeCase.round3.typingHintFa || "یک بار دیگر املای کلمه را بررسی کنید.",
      });
    }
  };

  async function assess(text: string, draft: "draft1" | "draft2") {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setReviewing(true);
    const inputs = reviewInputs(text, level.cefr, level.levelNumber);
    const vectors = await new Promise<ReviewAnalysis | undefined>(resolve => {
      let firstPass: ReviewAnalysis | undefined;
      const timer = setTimeout(() => finish(), 45000);
      function finish(data?: ReviewAnalysis) {
        clearTimeout(timer);
        controller.signal.removeEventListener("abort", finishOnAbort);
        if (worker.current) {
          worker.current.onmessage = worker.current.onerror = null;
          if (!data) {
            worker.current.terminate();
            worker.current = null;
          }
        }
        resolve(data ?? firstPass);
      }
      function finishOnAbort() { finish(); }
      controller.signal.addEventListener("abort", finishOnAbort);
      try {
        worker.current ??= new Worker("/workers/writing-review.mjs", { type: "module" });
        worker.current.onmessage = event => {
          if (event.data?.pending) firstPass = event.data;
          else finish(event.data ?? undefined);
        };
        worker.current.onerror = () => finish();
        worker.current.postMessage(inputs);
      } catch {
        finish();
      }
    });
    if (controller.signal.aborted) return;
    pending.current = null;
    setReviewing(false);
    const previous = draft === "draft2" && draft1Eval && !draft1Eval.issues.length &&
      draft1Eval.review.method === (vectors ? "minilm" : "basic") ? draft1Eval.score : 0;
    return evaluateStudentWriting(text, level.cefr, suggestedWords, draft, previous, level.levelNumber, vectors);
  }

  const handleSubmitDraft1 = async () => {
    if (phase !== "main-draft1" || !draft1Text.trim() || showBriefing) return;
    setDraft1Text(draft1Text.trim());
    const evaluation = await assess(draft1Text.trim(), "draft1");
    if (!evaluation) return;
    for (const code of new Set(evaluation.detectedErrors.map(error => error.code))) {
      const rule = ERROR_TAXONOMY[code];
      attempt.miss(code, "در ویرایش متن چه نکته‌ای را دربارهٔ " + rule.titleFa + " باید بررسی کنی؟", rule.descriptionFa, stagePromptFa);
    }
    setDraft1Eval(evaluation);
    setDraft2Text(draft1Text.trim());
    setPhase("self-editing-draft2");
    soundSynth.playClick();
  };

  useEffect(() => {
    const refresh = (event: Event) => {
      if ((event as CustomEvent).detail !== code || owner !== getActiveUserId() || submitted.current) return;
      const text = scopedLocalStorage.getItem(draftKey, owner) ?? "";
      setBackup(scopedLocalStorage.getItem(BACKUP + code, owner));
      if (phase === "self-editing-draft2") setDraft2Text(text);
      else setDraft1Text(text);
    };
    const status = (event: Event) => setDraftStatus((event as CustomEvent<PracticeStatus>).detail);
    window.addEventListener(DRAFT_UPDATE, refresh);
    window.addEventListener(PRACTICE_STATUS, status);
    return () => {
      window.removeEventListener(DRAFT_UPDATE, refresh);
      window.removeEventListener(PRACTICE_STATUS, status);
    };
  }, [code, draftKey, owner, phase]);

  function finishConflict(restore: boolean) {
    if (restore && backup) {
      if (phase === "self-editing-draft2") setDraft2Text(backup);
      else setDraft1Text(backup);
      saveDraft(code, backup, owner);
    }
    scopedLocalStorage.removeItem(BACKUP + code, owner);
    setBackup(null);
  }

  const draftNotice = <>
    <small role="status">{draftStatus === "storage" ? "ذخیره روی دستگاه ممکن نشد. یک کپی از متن نگه دار." :
      !owner ? "آخرین ویرایش روی این دستگاه تا قبولی در مرحله می‌ماند." :
      draftStatus === "saving" ? "در حال ذخیرهٔ پیش‌نویس…" :
      draftStatus === "offline" ? "پیش‌نویس روی این دستگاه است و پس از اتصال همگام می‌شود." :
      "آخرین ویرایش در حساب شخصی‌ات ذخیره و پس از قبولی یا پاک کردن حذف می‌شود."}</small>
    {backup && <details>
      <summary>دو نسخه از متن وجود دارد. مشاهدهٔ نسخهٔ این دستگاه</summary>
      <p dir="auto" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{backup}</p>
      <button type="button" disabled={reviewing} onClick={() => finishConflict(true)}>جایگزینی با نسخهٔ این دستگاه</button>
      <button type="button" disabled={reviewing} onClick={() => finishConflict(false)}>حفظ متن فعلی و حذف نسخهٔ جایگزین</button>
    </details>}
  </>;

  // Submit Draft 2 for Final Scoring and Progression
  const handleSubmitDraft2 = async () => {
    if (submitted.current || showBriefing || phase !== "self-editing-draft2" || !draft2Text.trim()) return;
    submitted.current = true;
    const evaluation = await assess(draft2Text.trim(), "draft2");
    if (!evaluation) return;
    setFinalEval(evaluation);

    const passed = evaluation.isReadyForNextLevel;
    if (passed) {
      saveDraft(code, "", owner);
      attempt.add(evaluation.wordCount, evaluation.sentenceCount, evaluation.usedSuggestedWords.length,
        evaluation.detectedErrors.length, evaluation.review.relevance, evaluation.review.coherence,
        draft1Eval && !draft1Eval.issues.length && draft1Eval.review.method === evaluation.review.method ? draft1Eval.score : 0);
    } else {
      attempt.miss("revision", stagePromptFa, evaluation.issues[0] ?? "ساختار و پیوستگی جمله‌ها را بررسی کن.",
        "واژه‌های پیشنهادی " + suggestedWords.join(" · "));
    }
    const speedBonus = secondsLeft * 3;
    const totalPoints = score + evaluation.score * 5 + speedBonus;
    const stars = writingStars(evaluation.score);
    const masteryXp = stars === 3 ? 50 : 0;
    const outcome = passed ? recordWritingCaseCompletion(level.cefr, level.levelNumber, {
      caseCode: activeCase.caseCode, attempt: attempt.result(),
      finalScore: totalPoints,
      accuracyPct: evaluation.score,
      stars,
      passed,
      baseXp: activeCase.xpReward,
      improvementXp: evaluation.improvementBonusXp ?? 0,
      masteryXp,
    }) : null;

    setSummaryOutcome({
      finalScore: totalPoints,
      accuracyPct: evaluation.score,
      stars,
      xpEarned: outcome?.xpEarned ?? 0,
      dailyXp: outcome?.dailyXp ?? 0,
      masteryXp: outcome?.xpEarned ? masteryXp : 0,
    });
    if (passed) soundSynth.playFanfare();
    else soundSynth.playWrong();
    setPhase("final-result");
  };

  const counters = (
    <div className={styles.wordCountBar} aria-live="polite">
      <span className={counts.wordCount >= stageReq.minWords ? styles.wordCountMet : ""}>
        کلمهٔ انگلیسی {counts.wordCount} از {stageReq.minWords}
      </span>
      <span className={counts.sentenceCount >= stageReq.minSentences ? styles.wordCountMet : ""}>
        جملهٔ کامل {counts.sentenceCount} از {stageReq.minSentences}
      </span>
    </div>
  );
  const checklist = (
    <div className={styles.suggestedBox}>
      <div className={styles.suggestedHeader}>
        <span>در جمله‌های کامل دست‌کم {counts.requiredTerms} مورد از این فهرست را به کار ببر.</span>
        <span>{counts.usedSuggestedWords.length} از {suggestedWords.length}</span>
      </div>
      <div className={styles.suggestedChipsRow} dir="ltr" lang="en">
        {suggestedWords.map(word => {
          const used = counts.usedSuggestedWords.includes(word);
          return (
            <span key={word} className={`${styles.suggestedChip} ${used ? styles.suggestedChipUsed : ""}`}>
              {used ? "✓" : "○"} {word}
            </span>
          );
        })}
      </div>
      <small>حد نصاب قبولی {WRITING_PASS_SCORE} از ۱۰۰ است. جمله‌ها را با نقطه، علامت سؤال یا تعجب انگلیسی تمام کن.</small>
      <small>ارتباط با موضوع ۳۰ امتیاز و انسجام ۲۵ امتیاز دارد. به همهٔ بخش‌های سؤال پاسخ بده و ارتباط جمله‌ها را روشن کن.</small>
      {phase === "main-draft1" && <small>متن روی دستگاهت بررسی می‌شود. در نخستین استفاده، بارگیری مدل‌ها و ابزار اجرا ممکن است تا حدود ۸۰ مگابایت اینترنت مصرف کند.</small>}
      {reviewing && <p role="status">در حال بررسی معنا و انسجام متن… بارگذاری نخست ممکن است کمی طول بکشد.</p>}
    </div>
  );

  const renderAnnotatedDraft1 = () => {
    if (!draft1Eval || draft1Eval.detectedErrors.length === 0) {
      return <span>{draft1Text}</span>;
    }
    const sorted = [...draft1Eval.detectedErrors].sort((a, b) => a.startIndex - b.startIndex);
    const elements: React.ReactNode[] = [];
    let lastIdx = 0;

    sorted.forEach((err, idx) => {
      if (err.startIndex > lastIdx) {
        elements.push(<span key={`txt-${idx}`}>{draft1Text.slice(lastIdx, err.startIndex)}</span>);
      }
      const tax = ERROR_TAXONOMY[err.code] || ERROR_TAXONOMY.SENTENCE;
      elements.push(
        <span key={`err-${idx}`} className={styles.codedErrorItem} title={err.shortHintFa}>
          <span
            className={styles.codedTagAbove}
            style={{ background: tax.color, color: "#ffffff" }}
          >
            [{err.code}]
          </span>
          <mark
            className={styles.codedTextMark}
            style={{
              background: tax.bgColor,
              color: tax.textColor,
              borderBottomColor: tax.color,
            }}
          >
            {err.originalText}
          </mark>
        </span>
      );
      lastIdx = Math.max(lastIdx, err.endIndex);
    });

    if (lastIdx < draft1Text.length) {
      elements.push(<span key="txt-end">{draft1Text.slice(lastIdx)}</span>);
    }

    return elements;
  };

  const themeClass =
    activeCase.theme === "word-bot-factory"
      ? styles.themeWordBot
      : activeCase.theme === "noir-evidence-board"
      ? styles.themeNoirBoard
      : styles.themeCyberIntel;

  return (
    <div className={styles.modalBackdrop}>
      <div ref={arenaRef} className={`${styles.arenaContainer} ${themeClass}`}>
        {/* ================================================================
            STAGE CONTEXT BRIEFING MODAL (1-sentence context + 1-sentence mission)
            ================================================================ */}
        <SkillStageBriefingModal
          skill="writing"
          cefr={level.cefr}
          levelNumber={level.levelNumber}
          isOpen={showBriefing}
          onStart={handleStartMission}
          titleFa={activeCase.stageTitleFa}
          titleEn={activeCase.stageTitleEn}
        />

        <div inert={showBriefing || !!magnifierInfo} style={{ display: "contents" }}>
        {/* Top Header Bar */}
        {phase !== "final-result" ? (
          <div className={styles.topBar}>
            <div className={styles.caseIdentity}>
              <span className={styles.caseIcon}>
                {activeCase.theme === "word-bot-factory"
                  ? "🤖"
                  : activeCase.theme === "noir-evidence-board"
                  ? "🕵️"
                  : "🛰️"}
              </span>
              <div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                  <span className={styles.caseCode}>{activeCase.caseCode}</span>
                  <span className={styles.themeBadge}>{activeCase.themeTitleFa}</span>
                  {isDailyBounty && (
                    <span
                      style={{
                        background: "#fef08a",
                        color: "#854d0e",
                        fontSize: "0.75rem",
                        fontWeight: 800,
                        padding: "0.2rem 0.5rem",
                        borderRadius: "0.4rem",
                      }}
                    >
                      👑 پرونده طلایی روز
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.statsCluster}>
              <button
                className={styles.briefingToggleBtn}
                onClick={() => {
                  setShowBriefing(true);
                }}
                title="مرور سناریو و مأموریت پرونده"
                type="button"
              >
                📜 سناریو و راهنما
              </button>

              <div className={`${styles.timerBadge} ${phase === "warmup" && secondsLeft <= 15 ? styles.timerLow : ""}`}>
                {phase === "warmup" ? `⏳ پاداش سرعت · ${secondsLeft} ثانیه` : `پاداش سرعت +${secondsLeft * 3}`}
              </div>

              <div className={styles.scoreBadge}>🏆 {score} PTS</div>

              {combo >= 2 && <div className={styles.comboBadge}>🔥 x{combo}</div>}

              <button className={styles.closeBtn} onClick={onClose} title="بستن">
                ✕
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "flex-end", width: "100%", paddingBottom: "0.25rem", flexShrink: 0 }}>
            <button className={styles.closeBtn} onClick={onClose} title="بستن">
              ✕
            </button>
          </div>
        )}

        {/* Phase & Round Stepper */}
        {phase !== "final-result" && (
          <div className={styles.stepperTrack}>
            {phase === "warmup" ? (
              <>
                <div
                  className={`${styles.stepPill} ${
                    currentRound === 1
                      ? styles.stepActive
                      : currentRound > 1
                      ? styles.stepCompleted
                      : ""
                  }`}
                >
                  <span className={styles.stepNumber}>۱</span>
                  <span>دست‌گرمی: قطعات جمله</span>
                </div>

                <div
                  className={`${styles.stepPill} ${
                    currentRound === 2
                      ? styles.stepActive
                      : currentRound > 2
                      ? styles.stepCompleted
                      : ""
                  }`}
                >
                  <span className={styles.stepNumber}>۲</span>
                  <span>دست‌گرمی: کلمات ربط</span>
                </div>

                <div
                  className={`${styles.stepPill} ${
                    currentRound === 3 ? styles.stepActive : ""
                  }`}
                >
                  <span className={styles.stepNumber}>۳</span>
                  <span>دست‌گرمی: رمز نهایی</span>
                </div>
              </>
            ) : (
              <>
                <div className={`${styles.stepPill} ${styles.stepCompleted}`}>
                  <span className={styles.stepNumber}>✓</span>
                  <span>دست‌گرمی کلمات</span>
                </div>

                <div
                  className={`${styles.stepPill} ${
                    phase === "main-draft1"
                      ? styles.stepActive
                      : styles.stepCompleted
                  }`}
                >
                  <span className={styles.stepNumber}>۴</span>
                  <span>نگارش اصلی (Draft 1)</span>
                </div>

                <div
                  className={`${styles.stepPill} ${
                    phase === "self-editing-draft2" ? styles.stepActive : ""
                  }`}
                >
                  <span className={styles.stepNumber}>۵</span>
                  <span>خودویرایشی با کدها</span>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================
            WARM-UP INVESTIGATIVE ROUNDS (1, 2, 3)
            ================================================================ */}
        {phase === "warmup" && (
          <>
            {/* Case Scenario Briefing */}
            <div className={styles.briefingCard}>
              <div>
                <div className={styles.scenarioTitle}>
                  {activeCase.stageTitleFa} ({activeCase.stageTitleEn})
                </div>
                <div className={styles.scenarioText}>{activeCase.scenarioFa}</div>
              <small>زمان فقط برای پاداش سرعت است. بعد از سه تمرین کوتاه، بدون محدودیت زمانی می‌نویسی و متن را ویرایش می‌کنی.</small>
                <div className={styles.locationPin}>📍 {activeCase.locationFa}</div>
              </div>
            </div>

        {/* ================================================================
            ROUND 1: FRAGMENT TILE PUZZLE
            ================================================================ */}
        {currentRound === 1 && (
          <div className={styles.roundContainer}>
            <div className={styles.promptBanner}>
              🧩 {activeCase.round1.promptFa}
            </div>

            {/* Assembled Tray (LTR) */}
            <div
              className={`${styles.assemblyTray} ${
                placedChips.length > 0 ? styles.assemblyTrayActive : ""
              }`}
            >
              {placedChips.length === 0 ? (
                <div className={styles.emptyTrayPlaceholder}>
                  روی کلمات زیر بزنید تا سر جای خود در جمله قرار بگیرند...
                </div>
              ) : (
                placedChips.map((chip) => (
                  <button
                    key={`placed-${chip.id}`}
                    className={`${styles.wordChip} ${styles.wordChipPlaced}`}
                    onClick={() => handleReturnChip(chip)}
                    title="کلیک برای بازگشت"
                  >
                    {chip.text} ✕
                  </button>
                ))
              )}
            </div>

            {/* Available Chips Pool */}
            <div className={styles.chipGrid}>
              {availableChips.map((chip) => (
                <button
                  key={`avail-${chip.id}`}
                  className={`${styles.wordChip} ${
                    shakeDistractorId === chip.id ? styles.wordChipDistractorShake : ""
                  }`}
                  onClick={() => handlePickChip(chip)}
                >
                  {chip.text}
                </button>
              ))}
            </div>

            <div className={styles.trayActions}>
              {placedChips.length > 0 && (
                <button
                  className={styles.clearBtn}
                  onClick={() => {
                    setAvailableChips([...placedChips, ...availableChips]);
                    setPlacedChips([]);
                  }}
                >
                  ↺ پاک کردن
                </button>
              )}

              <button
                className={styles.submitBtn}
                onClick={handleVerifyRound1}
                disabled={placedChips.length !== activeCase.round1.correctSequence.length}
              >
                تایید چینش قطعات ✓
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            ROUND 2: CONNECTOR & LEXICAL UPGRADE
            ================================================================ */}
        {currentRound === 2 && (
          <div className={styles.roundContainer}>
            <div className={styles.promptBanner}>
              🔗 {activeCase.round2.contextFa}
            </div>

            <div className={styles.connectorCard}>
              <div className={styles.targetSlotDisplay}>
                {activeCase.round2.targetSlot.split("[___]")[0]}
                <span className={styles.highlightSlot}>
                  {selectedConnectorIdx === null ? "___" : choices.connectors[selectedConnectorIdx].text}
                </span>
                {activeCase.round2.targetSlot.split("[___]")[1]}
              </div>

              <div className={styles.connectorGrid}>
                {choices.connectors.map((opt, idx) => (
                  <button
                    key={`conn-${idx}`}
                    disabled={connectorFeedback === "correct"}
                    className={`${styles.connectorOptionBtn} ${
                      selectedConnectorIdx === idx && connectorFeedback === "correct"
                        ? styles.connectorSelectedCorrect
                        : selectedConnectorIdx === idx && connectorFeedback === "wrong"
                        ? styles.connectorSelectedWrong
                        : ""
                    }`}
                    onClick={() => handleSelectConnector(idx)}
                  >
                    <span>{opt.text}</span>
                  </button>
                ))}
              </div>

              {/* Optional Lexical Upgrade */}
              {activeCase.round2.lexicalUpgrade && connectorFeedback === "correct" && (
                <div className={styles.upgradeBox}>
                  <div className={styles.upgradePrompt}>
                    ✨ {activeCase.round2.lexicalUpgrade.promptFa}
                  </div>
                  <div className={styles.upgradeOptionGrid}>
                    {choices.upgrades.map((upg, idx) => (
                      <button
                        key={`upg-${idx}`}
                        className={styles.upgradeBtn}
                        onClick={() => handleSelectUpgrade(idx)}
                      >
                        {upg.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            ROUND 3: PUNCHLINE TYPING
            ================================================================ */}
        {currentRound === 3 && (
          <div className={styles.typingContainer}>
            <div className={styles.promptBanner}>
              ✍️ {activeCase.round3.briefFa}
            </div>

            <div className={styles.typingTemplateCard} dir="ltr" lang="en">
              {activeCase.round3.templateSentence.replace(
                "[___]",
                `[ ${typedInput || " ... "} ]`
              )}
            </div>

            <div className={styles.inputGroup}>
              <input
                type="text"
                className={styles.typeInput}
                dir="ltr" lang="en" maxLength={120}
                placeholder="تایپ کلمه یا عبارت مورد نظر به انگلیسی..."
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing && !e.repeat) {
                    handleVerifyRound3();
                  }
                }}
                autoFocus
              />

              {activeCase.round3.quickChips && activeCase.round3.quickChips.length > 0 && (
                <div className={styles.typingHelperRow}>
                  <span className={styles.helperLabel}>راهنمای سریع لمسی:</span>
                  {choices.quick.map((chip, idx) => (
                    <button
                      key={`qc-${idx}`}
                      type="button"
                      className={styles.quickChipBtn}
                      onClick={() => setTypedInput(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                className={styles.submitBtn}
                onClick={handleVerifyRound3}
                disabled={!typedInput.trim()}
              >
                تکمیل دست‌گرمی و شروع نوشتن
              </button>
            </div>
          </div>
        )}
      </>
    )}

    {/* ================================================================
        MAIN WRITING TASK: DRAFT 1
        ================================================================ */}
        {phase === "main-draft1" && (
          <div className={styles.mainWritingSection}>
            <div className={styles.taskHeaderBanner}>
              <div className={styles.taskTopRow}>
                <span className={styles.taskTitleText}>
                  📝 تمرین نگارش سطح {level.cefr} - پیش‌نویس اول (Draft 1)
                </span>
                <span className={styles.taskGenreBadge}>
                  {stageReq.genreFa}
                </span>
              </div>
              <div className={styles.taskScenarioPrompt}>
                <strong>سناریو و موضوع: </strong>
                {stagePromptFa}
              </div>
            </div>

            {checklist}
            {draftNotice}
            <button type="button" disabled={reviewing || !draft1Text} onClick={() => {
              saveDraft(code, "", owner); setDraft1Text("");
            }}>پاک کردن پیش‌نویس</button>
            {/* Editor Textarea */}
            <div className={styles.writingEditorWrapper}>
              <textarea
                className={styles.writingTextarea}
                dir="ltr" lang="en" maxLength={12000}
                placeholder={`متن انگلیسی خود را اینجا بنویسید (حداقل ${stageReq.minSentences} جمله و ${stageReq.minWords} کلمه)...`}
                value={draft1Text}
                readOnly={reviewing}
                onChange={(e) => { setDraft1Text(e.target.value); saveDraft(code, e.target.value, owner); }}
                autoFocus
              />
              {counters}
            </div>

            <div>
              <details className={styles.briefingCard}>
                <summary>مرور پاسخ‌های دست‌گرمی</summary>
                <p dir="ltr">{activeCase.round1.assembledSentence}</p>
                <p dir="ltr">{activeCase.round2.targetSlot.replace("[___]", choices.connectors.find(c => c.isCorrect)?.text ?? "")}</p>
                <p>{choices.connectors.find(c => c.isCorrect)?.explanationFa}</p>
                <p>{choices.upgrades.find(c => c.isCorrect)?.explanationFa}</p>
                <p dir="ltr">{activeCase.round3.templateSentence.replace("[___]", activeCase.round3.targetBlank)}</p>
                <p>{activeCase.round3.explanationFa}</p>
              </details>
              <button
                type="button"
                className={styles.submitBtn}
                onClick={handleSubmitDraft1}
                disabled={reviewing || !draft1Text.trim()}
              >
                ارسال پیش‌نویس ۱ و دریافت کدهای خودویرایشی 🔍
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            MAIN WRITING TASK: SELF-EDITING (DRAFT 2)
            ================================================================ */}
        {phase === "self-editing-draft2" && draft1Eval && (
          <div className={styles.mainWritingSection}>
            <div className={styles.taskHeaderBanner} style={{ borderLeftColor: "#8b5cf6" }}>
              <div className={styles.taskTopRow}>
                <span className={styles.taskTitleText}>
                  🔍 مرحله خودویرایشی (Self-Editing) - پیش‌نویس دوم
                </span>
                <span className={styles.taskGenreBadge} style={{ background: "#8b5cf6" }}>
                  نمره پیش‌نویس ۱: {draft1Eval.score} از ۱۰۰
                </span>
              </div>
              <div className={styles.taskScenarioPrompt}>
                {stagePromptFa}
                <p>پیش‌نویس اول را با کمک کدها بازبینی کن. پس از ثبت نهایی، پیشنهادهای اصلاح را می‌بینی.</p>
                {counts.issues.map(issue => <p key={issue}>{issue}</p>)}
              </div>
            </div>
            {checklist}

            <ReviewPanel result={finalEval ?? draft1Eval} />
            <div className={styles.selfEditingLayout}>
              {/* Left Column: Coded Draft 1 Preview + Draft 2 Editor */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className={styles.codedFeedbackDisplay}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#64748b" }}>
                    متن پیش‌نویس اول با کدهای خطای شناسایی‌شده:
                  </div>
                  <div className={styles.codedAnnotatedText}>
                    {renderAnnotatedDraft1()}
                  </div>
                </div>

                <div className={styles.writingEditorWrapper}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 700, color: "#334155" }}>
                    ✏️ پیش‌نویس اصلاح‌شده شما (Draft 2):
                  </label>
                  {draftNotice}
                  <textarea
                    className={styles.writingTextarea}
                    dir="ltr" lang="en" maxLength={12000}
                    value={draft2Text}
                    readOnly={reviewing}
                    onChange={(e) => { setDraft2Text(e.target.value); saveDraft(code, e.target.value, owner); }}
                    placeholder="متن اصلاح‌شده خود را اینجا بنویسید..."
                    autoFocus
                  />
                  {counters}
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className={styles.submitBtn}
                    onClick={handleSubmitDraft2}
                    disabled={reviewing || !draft2Text.trim()}
                  >
                    ثبت نهایی اصلاحات و محاسبه نمره 🚀
                  </button>
                </div>
              </div>

              {/* Right Column: Error Code Legend */}
              <div className={styles.codedLegendBox}>
                <div className={styles.legendTitle}>
                  <span>🏷️ راهنمای کدهای خطا</span>
                </div>
                <div className={styles.legendList}>
                  {Object.values(ERROR_TAXONOMY).map((tax) => (
                    <div key={tax.code} className={styles.legendItem}>
                      <span
                        className={styles.legendCodePill}
                        style={{
                          background: tax.bgColor,
                          color: tax.textColor,
                          border: `1px solid ${tax.color}`,
                        }}
                      >
                        [{tax.code}]
                      </span>
                      <div>
                        <strong>{tax.titleFa}:</strong> {tax.descriptionFa}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        </div>
        {/* ================================================================
            GENTLE MAGNIFIER DRAWER / POPUP (ذره‌بین مهربان)
            ================================================================ */}
        {magnifierInfo?.isOpen && (
          <div role="alertdialog" aria-modal="true" aria-label={magnifierInfo.title} className={styles.magnifierModal}>
            <div className={styles.magnifierIcon}>🔍</div>
            <div className={styles.magnifierContent}>
              <div className={styles.magnifierTitle}>{magnifierInfo.title}</div>
              <div className={styles.magnifierText}>{magnifierInfo.text}</div>
              <button
                autoFocus
                className={styles.magnifierGotItBtn}
                onClick={() => setMagnifierInfo(null)}
              >
                متوجه شدم، تلاش مجدد ✓
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            FINAL CELEBRATION & REVIEW
            ================================================================ */}
        {phase === "final-result" && summaryOutcome && finalEval && (
          <div className={styles.caseSolvedOverlay}>
            <div className={finalEval.isReadyForNextLevel ? styles.stampBadge : styles.revisionBadge} role="status">
              {finalEval.isReadyForNextLevel
                ? level.levelNumber === 10 ? `تمرین‌های سطح ${level.cefr} را به پایان رساندی! 🏆` : "مرحله را با موفقیت پشت سر گذاشتی! 🎖️"
                : "متن هنوز به بازبینی نیاز دارد"}
            </div>
            <ReviewPanel result={finalEval} />
            {!finalEval.isReadyForNextLevel && (
              <div className={styles.reviewPanel}>
                {finalEval.issues.filter(issue => !finalEval.review.issues.includes(issue)).map(issue => <p key={issue}>{issue}</p>)}
                {!finalEval.issues.length && <p>برای رسیدن به حد نصاب {WRITING_PASS_SCORE}، خطاها را اصلاح کن و از واژه‌های بیشتری از فهرست استفاده کن.</p>}
                <button className={styles.replayBtn} onClick={() => {
                  submitted.current = false;
                  setPhase("self-editing-draft2");
                }}>بازگشت به ویرایش متن</button>
              </div>
            )}

            <div className={styles.starsRow}>
              {Array.from({ length: summaryOutcome.stars }).map((_, i) => (
                <span key={i} style={{ animation: `bounceCombo 0.4s ease ${i * 0.15}s` }}>
                  ⭐
                </span>
              ))}
            </div>

            <div className={styles.summaryScoreGrid}>
              <div className={styles.summaryScoreItem}>
                <span className={styles.summaryScoreVal}>
                  +{summaryOutcome.xpEarned} XP
                </span>
                <span className={styles.summaryScoreLabel}>امتیاز تجربه کسب‌شده</span>
              </div>

              <div className={styles.summaryScoreItem}>
                <span className={styles.summaryScoreVal}>
                  {summaryOutcome.finalScore}
                </span>
                <span className={styles.summaryScoreLabel}>{finalEval.isReadyForNextLevel ? "مجموع امتیاز مرحله" : "امتیاز آزمایشی (ثبت نشده)"}</span>
              </div>

              <div className={styles.summaryScoreItem}>
                <span className={styles.summaryScoreVal}>
                  {summaryOutcome.accuracyPct}%
                </span>
                <span className={styles.summaryScoreLabel}>نمرهٔ خودکار متن</span>
              </div>
            </div>

            {/* Improvement Bonus Banner */}
            {!!summaryOutcome.xpEarned && !!finalEval.improvementBonusXp && (
              <div className={styles.improvementBanner}>
                <span>
                  🌟 جهش نمره از {draft1Eval?.score} به {finalEval.score}!
                </span>
                <span>+{finalEval.improvementBonusXp} XP پاداش خودویرایشی</span>
              </div>
            )}

            {/* Student's Final Written Text */}
            <div className={styles.finalSubmittedTextBox}>
              <div className={styles.finalSubmittedTextHeader}>
                <span>📝 متن نهایی نگارش‌شده شما:</span>
                <span className={styles.finalWordCountBadge}>
                  {finalEval.wordCount} کلمه • {finalEval.sentenceCount} جمله
                </span>
              </div>
              <div className={styles.finalSubmittedTextContent}>
                {draft2Text || draft1Text}
              </div>
            </div>

            {/* Final Concise Direct Corrections or Perfect Notice */}
            {finalEval && finalEval.detectedErrors.length > 0 ? (
              <div className={styles.finalCorrectionSection}>
                <div className={styles.finalCorrectionTitle}>
                  📌 پیشنهادهای اصلاح متن
                </div>
                <div className={styles.correctionCardsGrid}>
                  {finalEval.detectedErrors.map((err) => (
                    <div key={err.id} className={styles.correctionCard}>
                      <span className={styles.correctionWrong}>{err.originalText}</span>
                      <span className={styles.correctionArrow}>➔</span>
                      <span className={styles.correctionRight}>{err.directCorrection}</span>
                      <span
                        className={styles.legendCodePill}
                        style={{
                          background: ERROR_TAXONOMY[err.code]?.bgColor,
                          color: ERROR_TAXONOMY[err.code]?.textColor,
                        }}
                      >
                        [{err.code}]
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className={styles.briefingCard}>
                <span>در الگوهای دستوری و املایی بررسی‌شده خطایی پیدا نشد.</span>
              </div>
            )}

            {summaryOutcome.masteryXp > 0 && (
              <div className={styles.secretQuestBanner}>
                ⭐ پاداش نمرهٔ ۸۵ و بالاتر +{summaryOutcome.masteryXp} XP
              </div>
            )}
            {summaryOutcome.dailyXp > 0 && (
              <div className={styles.secretQuestBanner}>پاداش پروندهٔ امروز +{summaryOutcome.dailyXp} XP</div>
            )}

            <div className={styles.celebrationActionRow}>
              {finalEval.isReadyForNextLevel && level.levelNumber < 10 && onNextLevel && (
                <button className={styles.nextLevelBtn} onClick={onNextLevel}>
                  مرحله بعد ←
                </button>
              )}

              {onOpenLeaderboard && (
                <button className={styles.replayBtn} onClick={onOpenLeaderboard}>
                  🏆 مشاهده جدول افتخارات شهر
                </button>
              )}

              <button className={styles.replayBtn} onClick={onClose}>
                بازگشت به نقشه مراحل
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
