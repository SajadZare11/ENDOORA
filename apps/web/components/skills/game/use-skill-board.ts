import { useEffect, useState } from "react";
import { retryGameRequest } from "@/lib/skills/game-backoff";
import { endooraApi } from "@/lib/endoora-api";
import { getActiveUserId } from "@/lib/client-storage";
import { BOARD_URL, SAVE_EVENT } from "@/lib/skills/game-sync";
import type { CefrLevel, LeaderboardEntry, LeaderboardPeriod, SkillKey } from "@/data/skills/games/types";

type Board = { entries: LeaderboardEntry[]; userRank: number; pointsToLeader: number };
type Tables = Record<SkillKey | "global", Board>;

// Share identical requests only. Map ranks and dialog entries have different payloads.
const requests = new Map<string, Promise<Tables>>();
function fetchTables(owner: string, key: string, url: string) {
  const existing = requests.get(key);
  if (existing) return existing;
  const pending = retryGameRequest(owner + ":board", () => {
    if (getActiveUserId() !== owner) throw Error("account_changed");
    return endooraApi<Tables>(url, { signal: AbortSignal.timeout(20000) });
  }, 65000)
    .finally(() => { if (requests.get(key) === pending) requests.delete(key); });
  requests.set(key, pending);
  return pending;
}

export function useSkillBoard(cefr: CefrLevel, period: LeaderboardPeriod, enabled: boolean, view: SkillKey | "ranks") {
  const [result, setResult] = useState<{key: string; data?: Tables}>();
  const owner = enabled ? getActiveUserId() : null;
  const key = [owner, cefr, period, view].join("/");
  useEffect(() => {
    if (!owner) return;
    const account = owner;
    let request: AbortController | undefined;
    function update(event?: Event) {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      // A save invalidates any request started before the write committed.
      const requestKey = event ? key + "/" + event.timeStamp : key;
      fetchTables(account, requestKey, BOARD_URL + "?cefr=" + cefr + "&period=" + period + "&view=" + view).then(data => {
        if (!controller.signal.aborted && owner === getActiveUserId()) setResult({key, data});
      }).catch(() => {
        if (!controller.signal.aborted) setResult({key});
      });
    }
    update();
    window.addEventListener(SAVE_EVENT, update);
    return () => {
      request?.abort();
      window.removeEventListener(SAVE_EVENT, update);
    };
  }, [owner, key, cefr, period, view]);
  const current = result?.key === key ? result : undefined;
  return { owner, tables: current?.data, loading: !!owner && !current, failed: !!current && !current.data };
}
