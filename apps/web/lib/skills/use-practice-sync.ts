"use client";

import { useEffect, useState } from "react";
import { retryDelay } from "./game-backoff";
import { deferSetup } from "../defer-setup";
import { getActiveUserId } from "../client-storage";
import { PRACTICE_CHANGED, PRACTICE_STATUS } from "./practice-local";
import { syncPractice, type PracticeStatus } from "./practice-sync";

export function usePracticeSync() {
  const [status, setStatus] = useState<PracticeStatus>("loading");
  useEffect(() => deferSetup(() => {
    const owner = getActiveUserId();
    if (!owner) {
      setStatus("synced");
      return;
    }
    let disposed = false;
    let busy = false;
    let pending = false;
    let timer: number | undefined;
    const publish = (next: PracticeStatus) => {
      if (disposed || owner !== getActiveUserId()) return;
      window.dispatchEvent(new CustomEvent(PRACTICE_STATUS, { detail: next }));
    };
    const update = (event: Event) => setStatus((event as CustomEvent<PracticeStatus>).detail);
    const sync = async () => {
      clearTimeout(timer);
      timer = undefined;
      if (busy) { pending = true; return; }
      busy = true;
      do {
        pending = false;
        const next = await syncPractice(owner);
        if (!pending && timer === undefined) {
          publish(next);
          if (!disposed && next === "offline") timer = window.setTimeout(sync, retryDelay(owner + ":practice", retryDelay(owner + ":pull")));
        }
      } while (pending && !disposed);
      busy = false;
    };
    const changed = (event: Event) => {
      publish("saving");
      clearTimeout(timer);
      if ((event as CustomEvent<string>).detail.startsWith("draft:")) {
        timer = window.setTimeout(sync, 750);
      } else void sync();
    };
    const events = ["focus", "online", "endoora:retry-games"];
    events.forEach(event => window.addEventListener(event, sync));
    window.addEventListener(PRACTICE_CHANGED, changed);
    window.addEventListener(PRACTICE_STATUS, update);
    void sync();
    return () => {
      disposed = true;
      clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, sync));
      window.removeEventListener(PRACTICE_CHANGED, changed);
      window.removeEventListener(PRACTICE_STATUS, update);
      if (pending || timer !== undefined) void syncPractice(owner);
    };
  }), []);
  return status;
}
