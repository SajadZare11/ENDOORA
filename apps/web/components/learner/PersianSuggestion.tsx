"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { endooraApi } from "@/lib/endoora-api";
import { studentSuggestion, type LearningSignals } from "@/lib/student-suggestion";
import { useLearnerHome } from "./LearnerShell";
import { PanelIcon } from "./PersianPanel";
import s from "./persian-learning.module.css";

export function PersianSuggestion() {
  const tip = useSuggestion();
  return <StudyTip tip={tip} />;
}

export function useSuggestion() {
  const { data } = useLearnerHome();
  const placed = data.path_steps.some(step => step.id === "placement" && step.state === "complete");
  const [tip, setTip] = useState<ReturnType<typeof studentSuggestion>>(null);
  useEffect(() => {
    if (!placed) return;
    const controller = new AbortController();
    void endooraApi<LearningSignals>("/learner-twin/path/", { signal: controller.signal, cache: "no-store" })
      .then(studentSuggestion)
      .then(result => { if (!controller.signal.aborted) setTip(result); })
      .catch(() => { /* Optional guidance must never block the student's plan. */ });
    return () => controller.abort();
  }, [placed, data.user_id]);
  return placed ? tip : null;
}

export function StudyTip({ tip }: { tip: ReturnType<typeof studentSuggestion> }) {
  if (!tip) return null;
  return (
    <aside className={s.suggestion} aria-label="پیشنهاد هوشمند">
      <div>
        <h2><PanelIcon name="idea" />پیشنهاد هوشمند · {tip.label}</h2>
        <p>{tip.task}</p>
        <details>
          <summary>چرا این پیشنهاد؟</summary>
          <p>{tip.reason}</p>
        </details>
      </div>
      <Link href={tip.href}>{tip.action}<PanelIcon name="next" /></Link>
    </aside>
  );
}

