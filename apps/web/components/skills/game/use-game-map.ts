import { useEffect, useState } from "react";
import { usePracticeSync } from "@/lib/skills/use-practice-sync";
import { retryDelay } from "@/lib/skills/game-backoff";
import { useSkillBoard } from "./use-skill-board";
import { isGameChange, SAVE_EVENT, syncGames, type SyncState } from "@/lib/skills/game-sync";
import { ROUND_EVENT } from "@/lib/skills/game-storage";
import { deferSetup } from "@/lib/defer-setup";
import { getActiveUserId } from "../../../lib/client-storage";
import { CEFR_ORDER, getDefaultProgress, loadAllSkillsProgress } from "../../../lib/skills/game-storage";
import type { CefrLevel, SkillKey } from "../../../data/skills/games/types";

export function useGameMap() {
  const [cefr, select] = useState<CefrLevel>("A1");
  const [progress, setProgress] = useState(getDefaultProgress);
  const [isMounted, setMounted] = useState(false);
  const [status, setStatus] = useState<SyncState>("loading");
  const practice = usePracticeSync();
  const daily = useSkillBoard(cefr, "daily", isMounted, "ranks");
  const lifetime = useSkillBoard(cefr, "all-time", isMounted, "ranks");
  const accountRank = daily.owner ? (skill: SkillKey, period: "daily" | "all-time") =>
    (period === "daily" ? daily : lifetime).tables?.[skill].userRank ?? 0 : undefined;
  const refreshProgress = () => setProgress(loadAllSkillsProgress());

  useEffect(() => deferSetup(() => {
    const owner = getActiveUserId();
    const readLevel = () => {
      const value = new URLSearchParams(location.search).get("cefr")?.toUpperCase();
      select(CEFR_ORDER.find(level => level === value) ?? "A1");
    };
    let timer: number;
    let disposed = false;
    let busy = false;
    let again = false;
    const refresh = () => {
      if (getActiveUserId() !== owner) location.reload();
      else refreshProgress();
    };
    const sync = async (event?: Event) => {
      if (event?.type === "pageshow" && !(event as PageTransitionEvent).persisted) return;
      if (busy) { again = true; return; }
      busy = true;
      let state: SyncState;
      do {
        again = false;
        state = await syncGames(owner);
      } while (again && !disposed);
      busy = false;
      if (disposed) return;
      refresh();
      setMounted(true);
      setStatus(!owner && state === "offline" ? "guest" : state);
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      if (owner) {
        // The server ledger closes the day at midnight in Tehran (UTC+03:30).
        const day = new Intl.DateTimeFormat("sv-SE", {timeZone: "Asia/Tehran"}).format(now);
        midnight.setTime(Date.parse(day + "T00:00:00+03:30") + 86400000);
      }
      clearTimeout(timer);
      timer = window.setTimeout(sync, state === "offline" && owner
        ? retryDelay(owner + ":save", retryDelay(owner + ":map"))
        : midnight.getTime() - now.getTime() + 100);
    };
    const completed = (event: Event) => {
      if (!(event as CustomEvent).detail) { setStatus("storage"); return; }
      setStatus("saving");
      void sync();
    };
    const storage = (event: StorageEvent) => {
      if (isGameChange(event.key, owner)) refresh();
    };
    readLevel();
    void sync();
    window.addEventListener("popstate", readLevel);
    window.addEventListener(ROUND_EVENT, completed);
    window.addEventListener(SAVE_EVENT, refresh);
    window.addEventListener("storage", storage);
    window.addEventListener("endoora:auth-user-changed", refresh);
    const events = ["focus", "pageshow", "online", "endoora:retry-games"];
    events.forEach(event => window.addEventListener(event, sync));
    return () => {
      disposed = true;
      clearTimeout(timer);
      window.removeEventListener("popstate", readLevel);
      window.removeEventListener(ROUND_EVENT, completed);
      window.removeEventListener(SAVE_EVENT, refresh);
      window.removeEventListener("storage", storage);
      window.removeEventListener("endoora:auth-user-changed", refresh);
      events.forEach(event => window.removeEventListener(event, sync));
    };
  }), []);

  function setCefr(level: CefrLevel) {
    const url = new URL(location.href);
    url.searchParams.set("cefr", level);
    window.history.replaceState(null, "", url);
    select(level);
  }
  const practiceProblem = practice === "offline" || practice === "storage" || practice === "conflict";
  const combined = status === "synced" || (status === "practice" && practiceProblem) ? practice : status;
  return { cefr, setCefr, progress, refreshProgress, isMounted: isMounted && practice !== "loading", accountRank, status: combined };
}
