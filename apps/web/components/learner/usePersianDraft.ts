"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import { endooraApi } from "@/lib/endoora-api";

type Draft = { text: string; revision: number; dirty: boolean; original?: string };
type Remote = Draft & { owner: string; conflict?: boolean };
const blank: Draft = { text: "", revision: 0, dirty: false };

function subscribeConnection(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}

function read(key: string, owner: string): Draft {
  try {
    const draft = JSON.parse(scopedLocalStorage.getItem(key, owner) || "null");
    if (typeof draft?.text === "string" && Number.isInteger(draft.revision)) return draft;
  } catch { /* The account can restore a missing browser copy. */ }
  return blank;
}

// Each mounted editor belongs to exactly one account and prompt.
export function usePersianDraft(owner: string, prompt: string, enabled: boolean) {
  const key = "writing_v1_" + prompt;
  const [draft, setDraft] = useState(() => enabled ? read(key, owner) : blank);
  const acknowledged = useRef<Draft | null>(null);
  const current = useRef(draft);
  const [status, setStatus] = useState("در حال دریافت پیش‌نویس…");
  const [conflict, setConflict] = useState<Remote>();
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState(false);
  const online = useSyncExternalStore(subscribeConnection, () => navigator.onLine, () => true);
  const [localSaved, setLocalSaved] = useState(true);
  const persist = useCallback((value: Draft) => {
    current.current = value;
    setDraft(value);
    let saved = false;
    try {
      const raw = JSON.stringify(value);
      scopedLocalStorage.setItem(key, raw, owner);
      saved = scopedLocalStorage.getItem(key, owner) === raw;
    } catch { /* Keep the text in memory until the account can confirm it. */ }
    setLocalSaved(saved);
    return saved;
  }, [key, owner]);

  const edit = (text: string, original = current.current.original) => {
    if (getActiveUserId() !== owner || conflict) return;
    const local = persist({ ...current.current, original, text, dirty: true });
    setStatus(local ? "فعلاً در این دستگاه ذخیره شد" : "ذخیره در دستگاه انجام نشد");
    setPending(false);
  };

  useEffect(() => {
    if (!enabled || !online || conflict || draft === acknowledged.current) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (getActiveUserId() !== owner) return;
      const timeout = setTimeout(() => controller.abort(), 10000);
      setStatus(draft.dirty ? "در حال ذخیره…" : "در حال دریافت پیش‌نویس…");
      try {
        const remote = await endooraApi<Remote>("/dashboard/study/workspace/", {
          method: "POST", signal: controller.signal,
          json: { owner, prompt, ...(draft.dirty ? { text: draft.text, revision: draft.revision } : {}) },
        });
        if (!active || getActiveUserId() !== owner || current.current !== draft) return;
        if (remote.owner !== owner || typeof remote.text !== "string" || !Number.isInteger(remote.revision)) throw Error();
        if (draft.dirty && !remote.conflict && remote.text !== draft.text) throw Error();
        if (remote.conflict) {
          setConflict(remote);
          setStatus("نسخه دیگری در حساب داری. هر دو متن را بررسی کن.");
          return;
        }
        // Keep a clean copy without retriggering a save after acknowledgment.
        if (draft.dirty || remote.revision !== draft.revision || remote.text !== draft.text) {
          const value = { ...draft, text: remote.text, revision: remote.revision, dirty: false };
          acknowledged.current = value;
          persist(value);
        }
        setPending(false);
        setStatus(remote.text ? "در حساب شما ذخیره شد" : "پیش‌نویس خالی است");
      } catch {
        if (!active || current.current !== draft) return;
        setPending(true);
        const local = persist(draft);
        setStatus(draft.dirty ? local ? "فعلاً در این دستگاه ذخیره شد" : "ذخیره انجام نشد" : "دریافت از حساب انجام نشد");
      } finally { clearTimeout(timeout); }
    }, draft.dirty ? 650 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [draft, owner, prompt, enabled, conflict, persist, retry, online]);

  useEffect(() => {
    if (!enabled || !draft.dirty || localSaved) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [enabled, draft.dirty, localSaved]);

  return {
    ...draft, edit, status, conflict, pending, online, localSaved, retry: () => setRetry(n => n + 1),
    resolve(useLocal: boolean) {
      if (!conflict || getActiveUserId() !== owner) return;
      persist({ ...draft, text: useLocal ? draft.text : conflict.text, revision: conflict.revision, dirty: useLocal });
      setConflict(undefined);
    },
  };
}
