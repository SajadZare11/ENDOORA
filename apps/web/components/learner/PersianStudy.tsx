"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { endooraApi } from "@/lib/endoora-api";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import { getInitialProgress, saveLearnerPathProgress, type LearnerPathProgress } from "@/lib/learning-path-storage";
import { dayKey, mergePath, pathStages, restorePath, stageSources, type Study, type Activity, type Session } from "@/lib/student-study";
import { ROUND_EVENT } from "@/lib/skills/game-storage";
import { digits } from "@/lib/student-learning";
import s from "./persian-study.module.css";

type Change = { path?: LearnerPathProgress; lessonId?: string; goal?: number; practice?: Session; completed?: Activity };
type State = { study: Study; progress: LearnerPathProgress; assessments?: {cefr_level:string; created_at:string}[] };
type Sync = "saving" | "saved" | "pending";
const StudyContext = createContext<(State & {
  status: Sync; ready: boolean; change: (edit: Change) => void; retry: () => void;
}) | null>(null);
const key = "endoora_study_v1";

function load(owner: string): State {
  const local = restorePath(getInitialProgress());
  let saved: Study | undefined;
  try {
    const raw = JSON.parse(scopedLocalStorage.getItem(key, owner) || "null");
    if (raw?.owner === owner && raw.days && raw.stages) saved = raw;
  } catch { /* A server copy can restore unreadable local data. */ }
  const progress = mergePath(local, saved?.stages ?? {});
  return {
    progress,
    study: { goal: 15, goal_updated: 0, practice: null, days: {}, ...saved, owner, stages: pathStages(progress) },
  };
}

export function PersianStudy({ owner, children }: { owner: string; children: ReactNode }) {
  const [state, setState] = useState(() => load(owner));
  const current = useRef(state);
  const [status, setStatus] = useState<Sync>("saving");
  const [ready, setReady] = useState(false);
  const request = useRef<AbortController | null>(null);

  const commit = useCallback((next: State) => {
    current.current = next;
    setState(next);
    scopedLocalStorage.setItem(key, JSON.stringify(next.study), owner);
    saveLearnerPathProgress(next.progress);
  }, [owner]);

  const retry = useCallback(async () => {
    if (getActiveUserId() !== owner) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("saving");
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const { study, progress } = current.current;
      const {assessments, placement, ...response} = await endooraApi<Study & { placement?: string; assessments?: State["assessments"] }>("/dashboard/study/", {
        method: "POST", json: study, signal: controller.signal,
      });
      if (request.current !== controller || getActiveUserId() !== owner) return;
      if (response.owner !== owner || !response.stages || !response.days) throw new Error("Unexpected bookmark");
      const merged = mergePath(progress, response.stages, placement);
      commit({ study: { ...response, stages: pathStages(merged) }, progress: merged, assessments });
      setStatus("saved");
    } catch {
      if (request.current === controller) setStatus("pending");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) setReady(true);
    }
  }, [commit, owner]);

  useEffect(() => {
    const refresh = () => { void retry(); };
    const start = setTimeout(refresh, 0);
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(start);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
      request.current?.abort();
      request.current = null;
    };
  }, [retry]);

  const change = useCallback((edit: Change) => {
    if (getActiveUserId() !== owner) return;
    const progress = edit.path ?? current.current.progress;
    const study = { ...current.current.study, stages: pathStages(progress) };
    if (edit.goal) {
      study.goal = edit.goal;
      study.goal_updated = Math.max(Date.now(), study.goal_updated + 1);
    }
    if (edit.practice) study.practice = { ...edit.practice, updated: Math.max(Date.now(), (study.practice?.updated ?? 0) + 1) };
    if (edit.completed) {
      const day = dayKey(new Date());
      study.days = { ...study.days, [day]: [...new Set([...(study.days[day] ?? []), edit.completed])] };
      if (edit.completed === "lesson" && edit.lessonId && study.stages[edit.lessonId]) {
        study.lessons = { ...study.lessons, [edit.lessonId]: Date.now() };
      }
    }
    commit({ study, progress, assessments: current.current.assessments });
    void retry();
  }, [owner, commit, retry]);

  useEffect(() => {
    const onSkillRound = (event: Event) => {
      if (!(event as CustomEvent).detail) return;
      change({ completed: "practice" });
    };
    window.addEventListener(ROUND_EVENT, onSkillRound);
    return () => {
      window.removeEventListener(ROUND_EVENT, onSkillRound);
    };
  }, [change]);

  return <StudyContext.Provider value={{ ...state, status, ready, change, retry }}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) throw new Error("Missing Persian study provider");
  return context;
}
export function useOptionalStudy() { return useContext(StudyContext); }

export function PathCredit() {
  const { study } = useStudy();
  const { credited, practiced, other } = stageSources(study);
  if (!credited.size && !practiced) return null;
  const parts = [
    credited.size && `${digits(credited.size)} مرحله با تعیین سطح`,
    `${digits(practiced)} مرحله با تمرین`,
    other && `${digits(other)} مرحلهٔ دیگر`,
  ].filter(Boolean);
  return <small>{parts.join(" · ")}</small>;
}

export function SaveStatus() {
  const { status, retry } = useStudy();
  return <div className={s.sync} role="status">
    {status === "saved" ? "پیشرفت در حساب ذخیره شد" : status === "saving" ? "در حال همگام‌سازی…" :
      <>همگام‌سازی انجام نشد. با اتصال دوباره تلاش می‌کنیم. <button onClick={retry}>تلاش دوباره</button></>}
  </div>;
}
