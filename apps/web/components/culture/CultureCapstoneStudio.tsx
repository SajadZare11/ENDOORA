"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useCultureProgress } from "./CultureSession";
import {
  CULTURE_RUBRIC_CRITERIA,
  buildCultureEvaluatorPrompt,
  getCultureLevelMeta,
  type CultureCapstoneProject,
  type CultureRubricKey,
} from "@/data/culture";
import {
  getCapstoneProgress,
} from "@/lib/culture/progress";
import { playEnglishSpeech } from "@/lib/speech";
import { useAudioRecorder } from "@/lib/use-audio-recorder";
import styles from "@/app/(public)/skills/culture/culture.module.css";

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CultureCapstoneStudio({
  capstone,
}: {
  capstone: CultureCapstoneProject;
}) {
  const {
    store,
    updateCapstoneProgress,
  } = useCultureProgress();
  const [rubricScores, setRubricScores] = useState<Record<CultureRubricKey, number>>({
    fluency: 3,
    naturalness: 3,
    pragmatics: 3,
    listening: 3,
    interaction: 3,
    culturalAwareness: 3,
    repairStrategies: 3,
  });
  const [savedEval, setSavedEval] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const recorder = useAudioRecorder({ timeLimitSeconds: 900 });

  const levelMeta = useMemo(() => getCultureLevelMeta(capstone.level), [capstone.level]);
  const progress = useMemo(
    () => getCapstoneProgress(store, capstone.id),
    [store, capstone.id]
  );

  const percentDone = Math.round(
    (progress.completedScenarioIds.length / Math.max(1, capstone.scenarios.length)) * 100
  );

  const rubricTotal = useMemo(
    () =>
      CULTURE_RUBRIC_CRITERIA.reduce(
        (sum, c) => sum + (rubricScores[c.key] ?? 0),
        0
      ),
    [rubricScores]
  );

  const promptText = useMemo(
    () =>
      buildCultureEvaluatorPrompt({
        level: capstone.level,
        lessonTitleEn: `Capstone Project: ${capstone.titleEn}`,
        lessonTitleFa: capstone.titleFa,
        situationFa: capstone.summaryFa,
        transcriptOrNotes: progress.notesOrTranscript,
      }),
    [capstone, progress.notesOrTranscript]
  );

  const handleSaveEvaluation = () => {
    const entry = {
      ...rubricScores,
      total: rubricTotal,
      evaluatedAt: new Date().toISOString(),
    };
    updateCapstoneProgress(capstone.id, capstone.level, (prev) => ({
      ...prev,
      evaluations: [entry, ...prev.evaluations].slice(0, 10),
    }));
    setSavedEval(true);
    window.setTimeout(() => setSavedEval(false), 2400);
  };

  return (
    <div
      className={styles.container}
      style={{ "--level-accent": levelMeta.accentColor } as React.CSSProperties}
    >
      <Link href="/skills/culture" className={styles.backLink}>
        <span>→</span>
        <span>بازگشت به برنامه جامع فرهنگ آمریکایی</span>
      </Link>

      <header className={styles.capstoneCard}>
        <div className={styles.capstoneCopy}>
          <span className={styles.capstoneBadge}>
            🏆 پروژهٔ عملی پایان سطح {capstone.level} • زمان پیشنهادی: {capstone.durationFa}
          </span>
          <h1 className={styles.capstoneTitle} style={{ fontSize: "clamp(1.35rem, 2.5vw, 1.9rem)" }}>
            {capstone.titleFa}
          </h1>
          <div className={styles.ltrText} style={{ color: "#a7f3d0", fontWeight: 700, marginBottom: "0.45rem" }}>
            {capstone.titleEn}
          </div>
          <p className={styles.capstoneDesc}>{capstone.summaryFa}</p>
        </div>

        <div style={{ minInlineSize: "200px", background: "rgba(255,255,255,0.14)", padding: "1rem", borderRadius: "16px" }}>
          <div style={{ fontWeight: 800, fontSize: "0.9rem", marginBottom: "0.4rem" }}>
            سناریوهای انجام‌شده: {progress.completedScenarioIds.length} از {capstone.scenarios.length} ({percentDone}%)
          </div>
          <div className={styles.progressTrack} style={{ background: "rgba(255,255,255,0.28)" }}>
            <div
              className={styles.progressFill}
              style={{ width: `${percentDone}%`, background: "#ffffff" }}
            />
          </div>
        </div>
      </header>

      {/* Scenarios List */}
      <section className={styles.sectionBlock}>
        <h2 className={styles.sectionHeading} style={{ marginBottom: "0.85rem" }}>
          🎬 سناریوهای شبیه‌سازی پروژهٔ سطح {capstone.level}
        </h2>
        <div className={styles.twoColGrid}>
          {capstone.scenarios.map((sc, idx) => {
            const isDone = progress.completedScenarioIds.includes(sc.id);
            return (
              <article
                key={sc.id}
                className={styles.whiteCard}
                style={{
                  borderColor: isDone ? "#059669" : undefined,
                  borderTop: `3.5px solid ${levelMeta.accentColor}`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.45rem" }}>
                  <span className={styles.lessonNumBadge}>سناریو {idx + 1}</span>
                  <button
                    type="button"
                    className={isDone ? styles.primaryBtn : styles.secondaryBtn}
                    onClick={() =>
                      updateCapstoneProgress(capstone.id, capstone.level, (prev) => ({
                        ...prev,
                        completedScenarioIds: isDone
                          ? prev.completedScenarioIds.filter((id) => id !== sc.id)
                          : [...prev.completedScenarioIds, sc.id],
                      }))
                    }
                  >
                    {isDone ? "✓ اجرا شد" : "ثبت انجام سناریو"}
                  </button>
                </div>

                <h3 style={{ fontSize: "1rem", fontWeight: 850, margin: "0.2rem 0 0.45rem 0" }}>
                  {sc.titleFa}
                </h3>
                <p style={{ fontSize: "0.84rem", color: "#475569", marginBottom: "0.4rem" }}>
                  <strong>موقعیت:</strong> {sc.settingFa}
                </p>
                <p style={{ fontSize: "0.84rem", color: "#475569", marginBottom: "0.4rem" }}>
                  <strong>نقش‌ها:</strong> {sc.rolesFa}
                </p>
                <p style={{ fontSize: "0.84rem", color: "#065f46", background: "#ecfdf5", padding: "0.5rem 0.7rem", borderRadius: "10px", marginBottom: "0.5rem" }}>
                  <strong>تمرکز فرهنگی:</strong> {sc.culturalFocusFa}
                </p>
                <p style={{ fontSize: "0.85rem", color: "#0f172a", marginBottom: "0.65rem" }}>
                  <strong>مأموریت شما:</strong> {sc.promptFa}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", direction: "ltr", justifyContent: "flex-end" }}>
                  {sc.keyExpressionsEn.map((expr) => (
                    <button
                      key={expr}
                      type="button"
                      className={styles.audioChipBtn}
                      onClick={() => playEnglishSpeech(expr, { accent: "en-US" })}
                    >
                      🔊 {expr}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recorder & Notes */}
      <section className={styles.studioPanel}>
        <h2 className={styles.sectionHeading} style={{ marginBottom: "0.75rem" }}>
          🎙️ ضبط اجرای کامل پروژه و چک‌لیست نهایی
        </h2>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
          {!recorder.isRecording ? (
            <button type="button" className={styles.primaryBtn} onClick={recorder.startRecording}>
              🎙️ شروع ضبط شبیه‌سازی
            </button>
          ) : (
            <button
              type="button"
              className={styles.primaryBtn}
              style={{ background: "#dc2626" }}
              onClick={recorder.stopRecording}
            >
              ⏹ توقف ضبط ({formatTimer(recorder.recordingDuration)})
            </button>
          )}
          {recorder.audioUrl && (
            <button type="button" className={styles.secondaryBtn} onClick={recorder.resetRecording}>
              🗑 ضبط مجدد
            </button>
          )}
        </div>
        {recorder.audioUrl && (
          <audio controls src={recorder.audioUrl} style={{ width: "100%", marginBottom: "1rem" }} />
        )}

        <div className={styles.infoCard} style={{ marginBottom: "1rem" }}>
          <div className={styles.levelGoalLabel}>چک‌لیست موفقیت پروژه:</div>
          {capstone.checklistFa.map((item, idx) => {
            const key = `chk-${idx}`;
            const checked = progress.checkedCriteria.includes(key);
            return (
              <label
                key={key}
                style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.86rem", marginBottom: "0.4rem", cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    updateCapstoneProgress(capstone.id, capstone.level, (prev) => ({
                      ...prev,
                      checkedCriteria: checked
                        ? prev.checkedCriteria.filter((k) => k !== key)
                        : [...prev.checkedCriteria, key],
                    }))
                  }
                />
                <span>{item}</span>
              </label>
            );
          })}
        </div>

        <label htmlFor="capstone-notes" className={styles.fieldLabel}>
          متن دیالوگ‌ها یا یادداشت اجرای شما
        </label>
        <textarea
          id="capstone-notes"
          rows={4}
          className={styles.textArea}
          value={progress.notesOrTranscript}
          onChange={(e) =>
            updateCapstoneProgress(capstone.id, capstone.level, (prev) => ({
              ...prev,
              notesOrTranscript: e.target.value,
            }))
          }
          placeholder="نکات کلیدی یا متن صحبت خود را برای ارزیابی دقیق‌تر اینجا بنویسید..."
        />
      </section>

      {/* Evaluation Rubric + Prompt */}
      <section className={styles.studioPanel}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.85rem" }}>
          <h2 className={styles.sectionHeading}>📊 ارزیابی نهایی پروژه (۷ معیار • مجموع {rubricTotal} از ۳۵)</h2>
          <button type="button" className={styles.primaryBtn} onClick={handleSaveEvaluation}>
            {savedEval ? "✓ نمره پروژه ثبت شد!" : "ثبت امتیاز نهایی پروژه"}
          </button>
        </div>

        {CULTURE_RUBRIC_CRITERIA.map((c) => (
          <div key={c.key} className={styles.rubricRow}>
            <div>
              <strong>{c.titleEn}</strong> ({c.titleFa}) — <span style={{ color: "#475569", fontSize: "0.82rem" }}>{c.questionFa}</span>
            </div>
            <div className={styles.scorePills}>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRubricScores((prev) => ({ ...prev, [c.key]: n }))}
                  className={`${styles.scorePillBtn} ${rubricScores[c.key] === n ? styles.scorePillActive : ""}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div style={{ marginTop: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <strong>🤖 پرامپت ارزیابی پروژه برای ChatGPT</strong>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(promptText);
                  setCopiedPrompt(true);
                  window.setTimeout(() => setCopiedPrompt(false), 2200);
                } catch {
                  // ignore
                }
              }}
            >
              {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت"}
            </button>
          </div>
          <pre className={styles.promptBox}>{promptText}</pre>
        </div>
      </section>
    </div>
  );
}
