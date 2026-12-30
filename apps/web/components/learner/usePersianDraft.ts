"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import { endooraApi } from "@/lib/endoora-api";

type Draft = { text: string; revision: number; dirty: boolean; original?: string };
type Remote = Draft & { owner: string; conflict?: boolean };
const blank: Draft = { text: "", revision: 0, dirty: false };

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
  const persist = useCallback((value: Draft) => {
    current.current = value;
    setDraft(value);
    try {
      const raw = JSON.stringify(value);
      scopedLocalStorage.setItem(key, raw, owner);
      return scopedLocalStorage.getItem(key, owner) === raw;
    } catch { return false; }
  }, [key, owner]);

  const edit = (text: string, original = current.current.original) => {
    const local = persist({ ...current.current, original, text, dirty: true });
    setStatus(local ? "فعلاً در این دستگاه ذخیره شد" : "ذخیره در دستگاه انجام نشد");
    setPending(false);
  };

  useEffect(() => {
    if (!enabled || conflict || draft === acknowledged.current) return;
    let active = true;
    const controller = new AbortController();
    const reconnect = () => setRetry(n => n + 1);
    window.addEventListener("online", reconnect);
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
      window.removeEventListener("online", reconnect);
    };
  }, [draft, owner, prompt, enabled, conflict, persist, retry]);

  return {
    ...draft, edit, status, conflict, pending, retry: () => setRetry(n => n + 1),
    resolve(useLocal: boolean) {
      if (!conflict) return;
      persist({ ...draft, text: useLocal ? draft.text : conflict.text, revision: conflict.revision, dirty: useLocal });
      setConflict(undefined);
    },
  };
}
