'use client';

import { usePracticeDraftSave } from "@/lib/use-practice-draft-save";
import { EndooraApiError } from "@/lib/endoora-api";
import { Button } from "@endoora/ui";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import styles from "./ielts-writing.module.css";
import {
  fetchWritingPrompts,
  saveWritingDraft,
  fetchWritingDraft,
  IELTSWritingPrompt,
  MANDATORY_IELTS_DISCLAIMER_TEXT,
} from "../../../../lib/ielts-writing";
import { PublicShell } from "../../../../components/marketing/PublicShell";

function countWords(str: string): number {
  if (!str) return 0;
  const matches = str.match(/\b[A-Za-z0-9'-]+\b/g);
  return matches ? matches.length : 0;
}

function IELTSWritingRoom() {
  const searchParams = useSearchParams();
  return <IELTSWritingRoomContent key={searchParams.toString()} searchParams={searchParams} />;
}

function IELTSWritingRoomContent({ searchParams }: { searchParams: URLSearchParams }) {
  const [practiceSet, setPracticeSet] = useState<string>();
  const draftIdParam = searchParams.get("draftId");
  const examIdParam = searchParams.get("examId") || searchParams.get("testId");
  const queryString = searchParams.toString();
  const returnPath = queryString ? `/ielts/writing?${queryString}` : "/ielts/writing";
  const loginHref = `/auth/login?next=${encodeURIComponent(returnPath)}`;

  const [prompts, setPrompts] = useState<IELTSWritingPrompt[]>([]);
  const [activeTask, setActiveTask] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(true);
  const [initialKey, setInitialKey] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [authRequiredError, setAuthRequiredError] = useState(false);
  const [diagramFailed, setDiagramFailed] = useState(false);

  // Draft text and telemetry
  const [task1Text, setTask1Text] = useState("");
  const [task2Text, setTask2Text] = useState("");
  const [task1Time, setTask1Time] = useState(0);
  const [task2Time, setTask2Time] = useState(0);
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  // Exam clock: 60 minutes default
  const [secondsRemaining, setSecondsRemaining] = useState<number>(3600);

  // Accessibility
  const [fontScale, setFontScale] = useState<"standard" | "large" | "xl">("standard");
  const [contrastTheme, setContrastTheme] = useState<"standard" | "dark">("standard");

  useEffect(() => {
    async function initWritingRoom() {
      try {
        const available = await fetchWritingPrompts(examIdParam || undefined);
        const first = available.find((p) => p.task_type !== "writing_task2_essay");
        const second = available.find((p) => p.task_type === "writing_task2_essay" && p.test_id === first?.test_id);
        if (!first || !second) throw new Error("Incomplete writing prompts");
        setPrompts([first, second]);
        let guestMode = false;
        const setId = examIdParam ? first.test_id ?? undefined : undefined;
        setPracticeSet(setId);
        const draft = await fetchWritingDraft(draftIdParam || undefined, setId).catch((err) => {
          if (err instanceof EndooraApiError) {
            if (!draftIdParam && err.status === 404) return null;
            if (err.status === 401 || err.status === 403) {
              if (!draftIdParam) {
                guestMode = true;
                return null;
              }
              setAuthRequiredError(true);
              throw err;
            }
          }
          throw err;
        });
        if (guestMode) {
          setIsGuest(true);
          return;
        }
        if (draftIdParam && draft?.status !== "draft") throw new Error("Draft unavailable");
        const matches = draft && (!setId || draft.practice_set === setId) && draft.task1_prompt_text.trim() === first.content_text.trim()
          && draft.task2_prompt_text.trim() === second.content_text.trim();
        if (draftIdParam && examIdParam && !matches) throw new Error("Different exam");
        if (draft && (!examIdParam || matches)) {
          setPracticeSet(draft.practice_set);
          setPrompts([
            { ...first, title: draft.task1_prompt_title || first.title,
              content_text: draft.task1_prompt_text || first.content_text,
              media_image_url: matches ? first.media_image_url : undefined },
            { ...second, title: draft.task2_prompt_title || second.title,
              content_text: draft.task2_prompt_text || second.content_text },
          ]);
          setInitialKey(JSON.stringify([draft.task1_text, draft.task2_text]));
          setSubmissionId(draft.id);
          setTask1Text(draft.task1_text || "");
          setTask2Text(draft.task2_text || "");
          setTask1Time(draft.task1_time_seconds || 0);
          setTask2Time(draft.task2_time_seconds || 0);
          setSecondsRemaining(Math.max(0, 3600 - draft.task1_time_seconds - draft.task2_time_seconds));
        } else {
          setInitialKey(JSON.stringify(["", ""]));
        }
      } catch {
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }

    initWritingRoom();
  }, [draftIdParam, examIdParam]);

  // Overall timer effect
  useEffect(() => {
    if (loading || secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
      if (activeTask === 1) {
        setTask1Time((t) => t + 1);
      } else {
        setTask2Time((t) => t + 1);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [loading, secondsRemaining, activeTask]);
  const draftSave = usePracticeDraftSave({
    initialKey,
    contentKey: JSON.stringify([task1Text, task2Text]),
    payload: {
      submission_id: submissionId,
      practice_set: practiceSet,
      task1_prompt_title: prompts[0]?.title, task1_prompt_text: prompts[0]?.content_text,
      task1_text: task1Text, task1_time_seconds: task1Time,
      task2_prompt_title: prompts[1]?.title, task2_prompt_text: prompts[1]?.content_text,
      task2_text: task2Text, task2_time_seconds: task2Time,
    },
    save: saveWritingDraft,
    onSaved: (result) => { setSubmissionId(result.submission_id); },
  });

  // Format countdown clock
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const timeFormatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const isTimerDanger = secondsRemaining < 300;
  const isTimerWarning = secondsRemaining < 600 && !isTimerDanger;

  const currentPrompt = prompts[activeTask - 1];
  const letter = prompts[0]?.task_type === "writing_task1_general" || /write a .*letter/i.test(prompts[0]?.content_text ?? "");
  const chunks = (currentPrompt?.content_text ?? "").split("\n\n");
  const table = chunks.find(chunk => chunk.startsWith("Country |"));
  const promptBody = chunks.filter(chunk => chunk !== table).join("\n\n");
  const rows = table?.split("\n").map(row => row.split(" | "));
  const currentText = activeTask === 1 ? task1Text : task2Text;
  const currentWordCount = countWords(currentText);
  const minWords = activeTask === 1 ? 150 : 250;
  const isWordCountSufficient = currentWordCount >= minWords;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (activeTask === 1) {
      setTask1Text(val);
    } else {
      setTask2Text(val);
    }
  };

  if (loadError || loading) {
    return (
      <PublicShell locale="fa" currentPath="/ielts/writing">
        <div className={styles.statusWrapper} lang="fa" dir="rtl">
          {loadError ? (
            <div role="alert" className={styles.statusCard}>
              <p className={styles.statusMessage}>
                {authRequiredError
                  ? "برای مشاهده و ادامه این پیش‌نویس، ابتدا وارد حساب کاربری خود شوید."
                  : "بارگذاری پیش‌نویس ممکن نشد. ورود به حساب و نشانی صفحه را بررسی کنید."}
              </p>
              <div className={styles.statusActions}>
                <Link href={loginHref} className={styles.loginLinkBtn}>
                  ورود به حساب کاربری
                </Link>
                {authRequiredError ? (
                  <Link href="/ielts/writing" className={styles.secondaryLinkBtn}>
                    شروع تمرین جدید بدون ورود
                  </Link>
                ) : (
                  <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
                    تلاش دوباره
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <p role="status" className={styles.statusCard}>در حال بارگذاری تمرین…</p>
          )}
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell locale="fa" currentPath="/ielts/writing">
      <p role="note" lang="fa" dir="rtl">این صفحه پیش‌نویس متن را در حساب شما ذخیره می‌کند. ارسال برای ارزیابی و نمره‌دهی فعلاً فعال نیست. <span lang="en" dir="ltr">Writing drafts can be saved. Assessment submission and scoring are currently unavailable.</span></p>
      <div
        className={`${styles.container} ${contrastTheme === "dark" ? styles.containerDark : ""} ${
          fontScale === "large" ? styles.fontLarge : fontScale === "xl" ? styles.fontXl : ""
        }`}
      >
        {/* Examination Top Bar */}
        <div className={styles.examHeader} role="region" aria-label="IELTS Writing Practice">
          <div className={styles.examHeaderInner}>
          <div className={styles.candidateInfo}>
            <h1 className={styles.examTitle}>IELTS Writing Practice</h1>
            <span className={styles.candidateSubtitle}>داوطلب: نسخه شبیه‌ساز کامپیوتری استاندارد (CD-IELTS)</span>
          </div>

          {/* Server Countdown Clock */}
          <div
            className={`${styles.timerBox} ${isTimerDanger ? styles.timerDanger : isTimerWarning ? styles.timerWarning : ""}`}
            aria-label="زمان باقی‌مانده آزمون رایتینگ"
          >
            <span>⏱</span>
            <span>{secondsRemaining ? timeFormatted : "پایان زمان پیشنهادی"}</span>
          </div>

          {/* Accessibility & Finish actions */}
          <div className={styles.headerActions}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={styles.iconBtn}
              onClick={() => setFontScale((f) => (f === "standard" ? "large" : f === "large" ? "xl" : "standard"))}
              title="اندازه فونت"
            >
              اندازه قلم: {fontScale === "standard" ? "استاندارد" : fontScale === "large" ? "بزرگ" : "خیلی بزرگ"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={styles.iconBtn}
              onClick={() => setContrastTheme((c) => (c === "standard" ? "dark" : "standard"))}
              title="کنتراست و پوسته"
            >
              {contrastTheme === "standard" ? "🌙 پوسته تیره" : "☀️ پوسته روشن"}
            </Button>

            {isGuest ? (
              <Link href={loginHref} className={styles.loginLinkBtn}>
                ورود برای ذخیره پیش‌نویس
              </Link>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                className={styles.submitBtn}
                onClick={draftSave.retry}
                loading={draftSave.state === "saving"}
                disabled={!draftSave.canSave}
              >
                ذخیره پیش‌نویس
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 78rem Aligned Exam Body */}
      <div className={styles.examBody}>
        {isGuest && (
          <aside className={styles.guestBanner} role="note" lang="fa" dir="rtl">
            <span>
              در حالت مهمان هستید؛ می‌توانید تمرین را انجام دهید اما برای ذخیره خودکار پیش‌نویس باید وارد حساب کاربری شوید.
            </span>
            <Link href={loginHref} className={styles.guestLoginLink}>
              ورود به حساب کاربری
            </Link>
          </aside>
        )}

        {/* Mandatory Disclaimer */}
        <aside className={styles.disclaimerBar} role="note">
          <span className={styles.disclaimerBadge}>سلب مسئولیت</span>
          <span>{MANDATORY_IELTS_DISCLAIMER_TEXT}</span>
        </aside>

        {/* Task Switcher Tabs */}
        <nav className={styles.tabsBar} aria-label="انتخاب تسک رایتینگ">
          <Button
            type="button"
            variant={activeTask === 1 ? "primary" : "secondary"}
            className={`${styles.tabBtn} ${activeTask === 1 ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveTask(1)}
          >
            <span>Task 1 ({letter ? "نامه" : "گزارش آکادمیک"})</span>
            <span className={styles.tabPill}>
              {countWords(task1Text)} / ۱۵۰ کلمه (پیشنهاد: ۲۰ دقیقه)
            </span>
          </Button>

          <Button
            type="button"
            variant={activeTask === 2 ? "primary" : "secondary"}
            className={`${styles.tabBtn} ${activeTask === 2 ? styles.tabBtnActive : ""}`}
            onClick={() => setActiveTask(2)}
          >
            <span>Task 2 (مقاله استدلالی)</span>
            <span className={styles.tabPill}>
              {countWords(task2Text)} / ۲۵۰ کلمه (پیشنهاد: ۴۰ دقیقه)
            </span>
          </Button>
        </nav>

        {/* Split Workspace */}
        <main className={styles.workspace}>
          {/* Left Pane: Prompt & Instructions */}
          <section className={styles.promptPane} aria-label="صورت سوال و دستورالعمل">
            <h2 className={styles.promptTitle}>
              {activeTask === 1 ? (letter ? "Writing Task 1 — Letter" : "Writing Task 1 — Report") : "Writing Task 2 — Essay"}
            </h2>

            <div className={styles.promptCard} dir="ltr" lang="en">
              {promptBody}
              {rows && <div className={styles.dataTable}>
                <table>
                  <caption>Practice data · illustrative figures</caption>
                  <thead><tr>{rows[0].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
                  <tbody>{rows.slice(1).map(([name, ...values]) =>
                    <tr key={name}><th scope="row">{name}</th>{values.map((v, i) => <td key={i}>{v}</td>)}</tr>
                  )}</tbody>
                </table>
              </div>}
            </div>

            {activeTask === 1 && currentPrompt?.media_image_url && (
              <div className={styles.diagramBox}>
                <span style={{ fontSize: "var(--font-size-xs)", fontWeight: 700 }}>نمودار منبع (Source Diagram)</span>
                {diagramFailed ? (
                  <p role="status">نمودار بارگذاری نشد. می‌توانید تمرین را با تسک ۲ ادامه دهید.</p>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentPrompt.media_image_url}
                    alt="IELTS Task 1 Diagram"
                    className={styles.diagramImage}
                    onError={() => setDiagramFailed(true)}
                  />
                )}
              </div>
            )}

            <div className={styles.requirementsBox}>
              <strong>نکات ضروری اگزمینر:</strong>
              <span>• حداقل کلمات الزامی: {minWords} کلمه</span>
              {activeTask === 1 && letter ? <span>• لحن نامه را متناسب با مخاطب انتخاب کنید و به همهٔ موارد خواسته‌شده پاسخ دهید.</span> : <span>• سبک نگارش: کاملاً رسمی و آکادمیک (پرهیز از کلمات عامیانه و اختصارات)</span>}
              {activeTask === 1 && letter ? null : activeTask === 1 ? (
                <span>• تسک ۱: درج بند Overview و تشریح تفاوت‌ها بدون ابراز نظر شخصی</span>
              ) : (
                <span>• تسک ۲: تبیین شفاف هر دو دیدگاه همراه با بند نتیجه‌گیری مستقل</span>
              )}
            </div>
          </section>

          {/* Right Pane: Text Editor */}
          <section className={styles.editorPane} aria-label="ویرایشگر پاسخ رایتینگ">
            <div className={styles.editorToolbar}>
              <div
                className={`${styles.wordCountBadge} ${
                  isWordCountSufficient ? styles.wordCountSuccess : styles.wordCountWarning
                }`}
              >
                <span>تعداد کلمات: {currentWordCount}</span>
                <span>
                  {isWordCountSufficient
                    ? "✓ حد نصاب تکمیل شد"
                    : `(نیازمند حداقل ${minWords - currentWordCount} کلمه دیگر)`}
                </span>
              </div>

              <div className={styles.autosaveBadge}>
                <span className={styles.autosaveDot} />
                {isGuest ? (
                  <span role="status" lang="fa">
                    حالت مهمان (ذخیره خودکار غیرفعال) ·{" "}
                    <Link href={loginHref} className={styles.inlineLoginLink}>
                      ورود به حساب
                    </Link>
                  </span>
                ) : (
                  <>
                    <span role="status" lang="fa">
                      {draftSave.state === "pending" && "تغییرات هنوز ذخیره نشده‌اند."}
                      {draftSave.state === "saving" && "در حال ذخیره…"}
                      {draftSave.state === "saved" && "متن پاسخ در حساب شما ذخیره شد."}
                      {draftSave.state === "error" && "ذخیره تأیید نشد. صفحه را نبندید."}
                      {draftSave.state === "idle" && (submissionId ? "پیش‌نویس بازیابی شد." : "در انتظار پاسخ…")}
                    </span>
                    {draftSave.state === "error" && <Button type="button" onClick={draftSave.retry}>تلاش دوباره برای ذخیره</Button>}
                  </>
                )}
              </div>
            </div>

            <textarea
              className={styles.textArea}
              lang="en"
              dir="ltr"
              aria-label={`پاسخ تسک ${activeTask} · Writing task ${activeTask} response`}
              value={currentText}
              onChange={handleTextChange}
              placeholder={
                activeTask === 1
                  ? "پاسخ تسک ۱ را اینجا بنویسید (حداقل ۱۵۰ کلمه)..."
                  : "پاسخ تسک ۲ را اینجا بنویسید (حداقل ۲۵۰ کلمه)..."
              }
              spellCheck={false}
            />
          </section>
        </main>
      </div>

      </div>
    </PublicShell>
  );
}

export default function IELTSWritingRoomPage() {
  return (
    <React.Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>در حال بارگذاری آزمون رایتینگ...</div>}>
      <IELTSWritingRoom />
    </React.Suspense>
  );
}
