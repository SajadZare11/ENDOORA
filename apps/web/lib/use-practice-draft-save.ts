"use client";

import { useEffect, useRef, useState } from "react";

type SaveResult = { key: string; state: "saving" | "saved" | "error" };

export function usePracticeDraftSave<T, R>({
  payload, contentKey, initialKey, save, onSaved,
}: {
  payload: T;
  contentKey: string;
  initialKey: string | null;
  save: (value: T) => Promise<R>;
  onSaved: (value: R) => void;
}) {
  const [result, setResult] = useState<SaveResult | null>(null);
  const busy = useRef(false);
  const ready = initialKey !== null;
  const unchanged = contentKey === (result?.key ?? initialKey);
  const state = !ready ? "idle" : !unchanged ? "pending" : result?.state ?? "idle";
  const canSave = result?.state !== "saving" && (state === "pending" || state === "error");

  async function persist(force = false) {
    if (busy.current || (!force && !canSave)) return;
    busy.current = true;
    setResult({ key: contentKey, state: "saving" });
    try {
      const response = await save(payload);
      onSaved(response);
      setResult({ key: contentKey, state: "saved" });
      return response;
    } catch {
      setResult({ key: contentKey, state: "error" });
    } finally {
      busy.current = false;
    }
  }

  // Keep the schedule independent of typing and the exam clock.
  const autosave = useRef<() => void>(() => {});
  useEffect(() => {
    autosave.current = () => {
      if (state === "pending") void persist();
    };
  });
  useEffect(() => {
    const timer = window.setInterval(() => autosave.current(), 2500);
    return () => window.clearInterval(timer);
  }, []);

  const unsaved = state !== "idle" && state !== "saved";
  useEffect(() => {
    if (!unsaved) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  return { state, canSave, busy: result?.state === "saving", retry: () => persist(), ensureSaved: () => persist(true) };
}
