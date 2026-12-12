"use client";

import React, { useEffect, useState, use, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/components/exam/exam.module.css";
import { Button } from "@endoora/ui";
import { useProctoring } from "@/lib/use-proctoring";
import { ExamTimer } from "@/components/exam/ExamTimer";
import { ExamNavigation } from "@/components/exam/ExamNavigation";
import { ProctoringOverlay } from "@/components/exam/ProctoringOverlay";
import { ExamQuestionRenderer } from "@/components/exam/ExamQuestionRenderer";
import { ExamWatermark } from "@/components/exam/ExamWatermark";
import {
  getExamByAccessCode,
  getExamSubmissionDetail,
  saveExamAnswer,
  submitExamAttempt,
  type StudentExamView,
  type ExamQuestionItem,
} from "@/lib/online-exams";

// Fisher-Yates array shuffling
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function ExamRunnerPage({ params }: { params: Promise<{ accessCode: string }> }) {
  const resolvedParams = use(params);
  const accessCode = resolvedParams.accessCode;
  const router = useRouter();

  const [exam, setExam] = useState<StudentExamView | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Record<string, unknown>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const [lateDraft, setLateDraft] = useState(false);
  const [locked, setLocked] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const sending = useRef(false);
  const dirtyAnswers = useRef<Record<string, Record<string, unknown>>>({});
  const pendingSave = useRef(Promise.resolve());
  const [saveError, setSaveError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  // Restore the server attempt and this tab's pending answers.
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const examData = await getExamByAccessCode(accessCode);

        // Only resume an attempt belonging to the current authenticated learner.
        const savedSubId = examData.active_submission_id;
        if (!savedSubId) {
          const receipt = examData.latest_submission_id;
          router.replace(receipt ? `/exam/${accessCode}/results?submission=${receipt}` : `/exam/${accessCode}`);
          return;
        }

        const attempt = await getExamSubmissionDetail(examData.id, savedSubId);
        if (attempt.submitted_at) {
          router.replace(`/exam/${accessCode}/results?submission=${savedSubId}`);
          return;
        }
        setSubmissionId(savedSubId);
        const limits = [attempt.time_limit_expires_at, examData.ends_at]
          .filter((date): date is string => Boolean(date)).map(date => Date.parse(date));
        if (examData.status !== "published") limits.push(Date.now());
        const end = limits.length ? Math.min(...limits) : null;
        setDeadline(end);
        setLocked(sessionStorage.getItem("exam-final-" + savedSubId) === "pending");

        let processedQuestions = [...(examData.questions || [])];

        // 6. Question Shuffling (Fisher-Yates with session persistence)
        const shouldShuffleQuestions =
          examData.shuffle_questions;

        if (shouldShuffleQuestions) {
          const cachedOrder =
            typeof window !== "undefined"
              ? window.sessionStorage.getItem(`exam_${savedSubId}_q_order`)
              : null;

          if (cachedOrder) {
            try {
              const orderIds = JSON.parse(cachedOrder) as string[];
              const map = new Map(processedQuestions.map((q) => [q.id, q]));
              const ordered = orderIds.map((id) => map.get(id)).filter(Boolean) as ExamQuestionItem[];
              if (ordered.length === processedQuestions.length) {
                processedQuestions = ordered;
              } else {
                processedQuestions = shuffleArray(processedQuestions);
                window.sessionStorage.setItem(
                  `exam_${savedSubId}_q_order`,
                  JSON.stringify(processedQuestions.map((q) => q.id))
                );
              }
            } catch {
              processedQuestions = shuffleArray(processedQuestions);
            }
          } else {
            processedQuestions = shuffleArray(processedQuestions);
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem(
                `exam_${savedSubId}_q_order`,
                JSON.stringify(processedQuestions.map((q) => q.id))
              );
            }
          }
        }

        // 6. Choices / Options Shuffling (Fisher-Yates)
        const shouldShuffleChoices =
          examData.shuffle_choices;

        if (shouldShuffleChoices) {
          processedQuestions = processedQuestions.map((q) => {
            const payload = q.learner_payload as { options?: unknown[] } | undefined;
            if (payload && Array.isArray(payload.options)) {
              const cachedOptionsKey = `exam_${savedSubId}_q_${q.id}_opts`;
              const cachedOptions =
                typeof window !== "undefined" ? window.sessionStorage.getItem(cachedOptionsKey) : null;
              let shuffledOptions = payload.options;
              if (cachedOptions) {
                try {
                  shuffledOptions = JSON.parse(cachedOptions) as unknown[];
                } catch {
                  shuffledOptions = shuffleArray(payload.options);
                }
              } else {
                shuffledOptions = shuffleArray(payload.options);
                if (typeof window !== "undefined") {
                  window.sessionStorage.setItem(cachedOptionsKey, JSON.stringify(shuffledOptions));
                }
              }
              return {
                ...q,
                learner_payload: {
                  ...payload,
                  options: shuffledOptions,
                },
              };
            }
            return q;
          });
        }

        setExam({
          ...examData,
          questions: processedQuestions,
        });

        const restored = Object.fromEntries(attempt.answers.map(answer => [answer.exam_question, answer.student_response]));
        const raw = window.sessionStorage.getItem(`exam_${savedSubId}_draft`);
        let drafts: Record<string, Record<string, unknown>> = {};
        if (raw) {
          try { drafts = JSON.parse(raw) ?? {}; } catch { /* The server copy is still available. */ }
        }
        dirtyAnswers.current = drafts;
        setLateDraft(end !== null && Date.now() >= end && Object.keys(drafts).length > 0);
        setAnswers({ ...restored, ...drafts });
        if (Object.keys(drafts).length) setSaveError("پاسخ‌های محلی در انتظار ذخیره هستند.");
      } catch {
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    }
    void init();
  }, [accessCode, router]);

  const clearLocalCaches = useCallback((examId: string, attemptId: string) => {
    window.sessionStorage.removeItem(`exam_sub_${examId}`);
    for (const key of Object.keys(window.sessionStorage)) {
      if (key.startsWith(`exam_${attemptId}_`)) window.sessionStorage.removeItem(key);
    }
  }, []);

  const flushAnswers = useCallback(async (examId: string, attemptId: string) => {
    const run = async () => {
      for (const [question, answer] of Object.entries(dirtyAnswers.current)) {
        await saveExamAnswer(examId, attemptId, { exam_question_id: question, student_response: answer });
        if (dirtyAnswers.current[question] === answer) delete dirtyAnswers.current[question];
      }
      const draftKey = `exam_${attemptId}_draft`;
      if (Object.keys(dirtyAnswers.current).length) {
        window.sessionStorage.setItem(draftKey, JSON.stringify(dirtyAnswers.current));
      } else {
        window.sessionStorage.removeItem(draftKey);
      }
    };
    const save = pendingSave.current.then(run);
    pendingSave.current = save.catch(() => {});
    await save;
  }, []);

  const deliver = useCallback(async (savedOnly = false) => {
    if (!exam || !submissionId || sending.current) return;
    sending.current = true;
    setLocked(true);
    setSubmitting(true);
    try {
      sessionStorage.setItem("exam-final-" + submissionId, "pending");
      if (savedOnly) {
        const blob = new Blob([JSON.stringify(dirtyAnswers.current, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "unconfirmed-answers-" + submissionId + ".json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      } else {
        await flushAnswers(exam.id, submissionId);
      }
      const receipt = await submitExamAttempt(exam.id, submissionId);
      if (receipt.id !== submissionId || !receipt.submitted_at) throw new Error("Missing receipt");
      sessionStorage.removeItem("exam-final-" + submissionId);
      clearLocalCaches(exam.id, submissionId);
      router.replace(`/exam/${accessCode}/results?submission=${submissionId}`);
    } catch {
      setLateDraft(deadline !== null && Date.now() >= deadline && Object.keys(dirtyAnswers.current).length > 0);
      setSaveError("ثبت نهایی تأیید نشد. پاسخ‌های ذخیره‌نشده در این برگه نگهداری می‌شوند.");
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  }, [exam, submissionId, flushAnswers, clearLocalCaches, accessCode, router, deadline]);

  const handleSubmitExam = () => {
    if (window.confirm("آیا از ثبت نهایی آزمون اطمینان دارید؟")) void deliver();
  };

  // Anti-Cheat Hook
  const proctoring = useProctoring({
    examId: exam?.id || "",
    submissionId: submissionId || "",
    config: exam?.anti_cheat_config || {
      enforce_fullscreen: false,
      block_clipboard: false,
      block_devtools: false,
      max_blur_events: 3,
      max_fullscreen_exits: 3,
      auto_submit_on_violation: true,
      violation_threshold: 3,
    },
    enabled: Boolean(exam && submissionId),
    onViolationThresholdReached: () => {
      void deliver();
    },
  });

  // Persist unsent edits in this tab until the server confirms them.
  const currentQuestion = exam?.questions?.[currentIndex];

  const handleResponseChange = (newResp: Record<string, unknown>) => {
    if (!currentQuestion || !exam || !submissionId || submitting || locked || sending.current || (deadline !== null && Date.now() >= deadline)) return;
    const question = currentQuestion.id;
    setAnswers(previous => ({ ...previous, [question]: newResp }));
    dirtyAnswers.current[question] = newResp;
    window.sessionStorage.setItem(`exam_${submissionId}_draft`, JSON.stringify(dirtyAnswers.current));
    void flushAnswers(exam.id, submissionId).then(() => {
      setLastSaved(new Date().toLocaleTimeString("fa-IR"));
      setSaveError("");
    }).catch(() => setSaveError("ارتباط برقرار نشد. پاسخ تا ذخیره بعدی در این زبانه می‌ماند."));
  };

  if (loadFailed) return <p role="alert">بارگذاری آزمون انجام نشد. <Link href={`/exam/${accessCode}`}>بازگشت به آزمون</Link></p>;
  if (loading || !exam || !submissionId) {
    return (
      <div className={styles.examContainer} style={{ textAlign: "center", padding: "5rem" }}>
        در حال آماده‌سازی محیط امن آزمون...
      </div>
    );
  }

  if (locked) {
    return (
      <main className={styles.examContainer} dir="rtl">
        <h1>آزمون در انتظار تأیید ثبت نهایی است</h1>
        <p role="status">{saveError || "در حال ثبت پاسخ‌ها…"}</p>
        <Button disabled={submitting} onClick={() => deliver()}>تلاش دوباره برای ثبت</Button>
        {lateDraft && (
          <>
            <p>زمان آزمون پایان یافته است. پاسخ‌های تأییدنشده را برای پیگیری دریافت کنید. فقط پاسخ‌های قبلاً ذخیره‌شده تصحیح می‌شوند.</p>
            <Button disabled={submitting} onClick={() => deliver(true)}>دریافت پاسخ‌های محلی و ثبت پاسخ‌های تأییدشده</Button>
          </>
        )}
      </main>
    );
  }

  const answeredIndices = new Set<number>();
  exam.questions.forEach((q, idx) => {
    if (answers[q.id] && Object.keys(answers[q.id]).length > 0) {
      answeredIndices.add(idx);
    }
  });

  const isSequential = Boolean(exam.anti_cheat_config?.sequential_navigation);
  const watermarkEnabled = exam.anti_cheat_config?.watermark_enabled !== false;

  return (
    <div
      className={styles.examContainer}
      dir="rtl"
      onContextMenu={(e) => {
        if (exam.anti_cheat_config?.block_clipboard || exam.anti_cheat_config?.block_devtools) {
          e.preventDefault();
        }
      }}
      style={{
        userSelect: exam.anti_cheat_config?.block_clipboard ? "none" : "auto",
        WebkitUserSelect: exam.anti_cheat_config?.block_clipboard ? "none" : "auto",
        position: "relative",
      }}
    >
      {/* 5. Anti-Leak Floating Watermark */}
      {watermarkEnabled && (
        <ExamWatermark
          candidateName="داوطلب آزمون"
          candidateId={accessCode}
          examTitle={exam.title}
          organization="سامانه اندورا"
        />
      )}

      {/* 1 & 2. Anti-Cheat Fullscreen & Warning Strike Overlay */}
      <ProctoringOverlay
        warningMessage={proctoring.activeWarning}
        violationWarning={proctoring.activeViolationWarning}
        isFullscreen={proctoring.isFullscreen}
        enforceFullscreen={Boolean(exam.anti_cheat_config?.enforce_fullscreen)}
        onRequestFullscreen={proctoring.requestFullscreen}
        onDismissWarning={proctoring.dismissActiveWarning}
        violationsCount={proctoring.violationsCount}
      />

      {/* Top Header Bar */}
      <header className={styles.examHeader}>
        <div className={styles.examTitleWrap}>
          <h1 className={styles.examTitle}>{exam.title}</h1>
          <p className={styles.examSubtitle}>
            سوال {currentIndex + 1} از {exam.questions.length}
          {saveError && <span role="alert">
            {saveError}{" "}
            <Button type="button" disabled={submitting} onClick={async () => {
              try {
                await flushAnswers(exam.id, submissionId);
                setSaveError("");
                setLastSaved(new Date().toLocaleTimeString("fa-IR"));
              } catch {
                setSaveError("ذخیره انجام نشد. اتصال را بررسی کنید.");
              }
            }}>تلاش دوباره برای ذخیره</Button>
          </span>}
            {lastSaved && ` (آخرین ذخیره خودکار: ${lastSaved})`}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {/* Integrity Live Badge */}
          <span
            style={{
              padding: "0.4rem 0.75rem",
              background: "#f1f5f9",
              borderRadius: "9999px",
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: proctoring.estimatedIntegrity < 70 ? "#b91c1c" : "#0f172a",
            }}
          >
            🛡️ امنیت آزمون: {proctoring.estimatedIntegrity}%
          </span>

          {/* 9. Countdown Timer & Forced Auto-Submit */}
          <ExamTimer
            initialSeconds={exam.duration_minutes * 60}
            deadline={deadline}
            onTimeExpired={() => {
              void deliver();
            }}
          />
        </div>
      </header>

      {/* Main Layout: Question + Sidebar Navigation */}
      <div className={styles.examLayout}>
        <div>
          {currentQuestion && (
            <ExamQuestionRenderer
              key={currentQuestion.id}
              disabled={submitting}
              examId={exam.id}
              submissionId={submissionId}
              question={currentQuestion}
              questionNumber={currentIndex + 1}
              totalQuestions={exam.questions.length}
              response={answers[currentQuestion.id]}
              onResponseChange={handleResponseChange}
            />
          )}

          {/* Bottom Navigation Buttons */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem" }}>
            {/* 7. Sequential Navigation: disable going back if linear navigation is active */}
            <Button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0 || isSequential}
              style={{
                background: isSequential ? "#f8fafc" : "#f1f5f9",
                color: isSequential ? "#94a3b8" : "#475569",
                cursor: isSequential ? "not-allowed" : "pointer",
              }}
            >
              {isSequential ? "🔒 بازگشت قفل است (ناوبری یک‌طرفه)" : "← سوال قبلی"}
            </Button>

            {currentIndex < exam.questions.length - 1 ? (
              <Button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(exam.questions.length - 1, prev + 1))}
                style={{ background: "#4f46e5", color: "#ffffff", fontWeight: 700 }}
              >
                سوال بعدی →
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmitExam}
                disabled={submitting}
                style={{ background: "#10b981", color: "#ffffff", fontWeight: 800 }}
              >
                {submitting ? "در حال ارسال..." : "اتمام و ثبت نهایی آزمون ✔"}
              </Button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <ExamNavigation
            totalQuestions={exam.questions.length}
            currentIndex={currentIndex}
            answeredIndices={answeredIndices}
            onSelectQuestion={(idx) => setCurrentIndex(idx)}
            onSubmitExam={handleSubmitExam}
            isSubmitting={submitting}
            sequentialNavigation={isSequential}
          />
        </div>
      </div>
    </div>
  );
}
