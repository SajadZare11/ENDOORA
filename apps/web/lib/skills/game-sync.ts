import { retryGameRequest } from "./game-backoff";
import { postGame } from "./game-request";
import { getActiveUserId, getScopedStorageKey, scopedLocalStorage, setActiveUserId } from "../client-storage";
import { endooraApi, EndooraApiError } from "../endoora-api";
import { CEFR_ORDER, ROUND_PREFIX, pendingTickets, savedDecisions, loadAllSkillsProgress, type LocalUserProfile } from "./game-storage";
import { getAdventureProgress } from "./reading-adventure-storage";
import type { AllSkillsProgress, CefrLevel } from "../../data/skills/games/types";
import type { LevelAdventureProgress } from "../../data/skills/games/reading-adventure-types";

export const SAVE_EVENT = "endoora:skills-saved";
export const SAVE_URL = "/gamification/skills/save/";
export const BOARD_URL = "/gamification/skills/board/";
const REVISION = "endoora_skills_revision";
const PROGRESS = "endoora_skills_progress_v1";

interface Snapshot {
  ranked?: boolean;
  owner: string;
  revision: number;
  profile: LocalUserProfile;
  data: {
    progress?: Partial<AllSkillsProgress>;
    times?: Record<string, number>;
    streaks?: Partial<Record<CefrLevel, number>>;
    decisions?: Partial<Record<CefrLevel, Record<number, string>>>;
    adventures?: Partial<Record<CefrLevel, LevelAdventureProgress>>;
    daily?: Record<string, number>;
    listening?: Record<string, string[]>;
    writing?: Record<string, string[]>;
    bounty?: { day: string; limit: number; claimed: boolean };
  };
}

function pending(owner: string) {
  const prefix = getScopedStorageKey(ROUND_PREFIX, owner);
  return Object.keys(localStorage).filter(k => k.startsWith(prefix)).sort();
}

function oldSave() {
  const byLevel = (get: (level: CefrLevel) => unknown) => Object.fromEntries(CEFR_ORDER.map(l => [l, get(l)]));
  return {
    progress: loadAllSkillsProgress(),
    decisions: byLevel(savedDecisions),
    adventures: byLevel(getAdventureProgress),
    times: JSON.parse(scopedLocalStorage.getItem("endoora_skills_best_time_v1") || "{}"),
  };
}

function storeSnapshot(save: Snapshot) {
  const { data, owner, revision } = save;
  if (getActiveUserId() !== owner || pending(owner).length) return;
  if (Number(scopedLocalStorage.getItem(REVISION)) > revision) return;
  function write(key: string, value: unknown) {
    const raw = typeof value === "string" ? value : JSON.stringify(value ?? {});
    scopedLocalStorage.setItem(key, raw, owner);
    if (scopedLocalStorage.getItem(key, owner) !== raw) throw Error("storage");
  }
  const best: Record<string, number> = {};
  for (const [skill, levels] of Object.entries(data.progress ?? {})) {
    for (const [level, tier] of Object.entries(levels)) {
      for (const [stage, score] of Object.entries(tier.bestPoints ?? {})) {
        best[[skill, level, stage].join("_")] = score;
      }
    }
  }
  write("endoora_skills_user_profile_v1", save.profile);
  write("endoora_skills_daily_records_v1", data.daily);
  write("endoora_skills_best_points_v1", best);
  write("endoora_skills_best_time_v1", data.times);
  write("endoora_writing_clue_cases_v1", data.writing);
  write("endoora_listening_wiretap_cases_v1", data.listening);
  const bounty = data.bounty;
  write("endoora_writing_bounty_limit_v1", bounty ? bounty.day + ":" + bounty.limit : "");
  write("endoora_writing_daily_bounty_v1", bounty?.claimed ? new Date(bounty.day + "T12:00:00").toDateString() : "");
  for (const level of CEFR_ORDER) {
    write("endoora_sherlock_" + level.toLowerCase() + "_decisions", data.decisions?.[level]);
    write("endoora_grammar_streak_" + level, data.streaks?.[level] ?? 0);
    write("endoora_reading_adventure_v2_" + level, data.adventures?.[level]);
  }
  write(PROGRESS, data.progress);
  write(REVISION, revision);
  window.dispatchEvent(new Event(SAVE_EVENT));
}

function post(owner: string, payload: object) {
  return postGame<Snapshot>("save", owner, payload);
}

export async function saveProfile(profile: LocalUserProfile) {
  const owner = getActiveUserId();
  if (!owner) throw Error("guest");
  const save = await post(owner, {profile: { nickname: profile.nickname, avatar: profile.avatar, visible: profile.visible ?? true }});
  if (getActiveUserId() !== owner) return;
  scopedLocalStorage.setItem("endoora_skills_user_profile_v1", JSON.stringify(save.profile), owner);
  window.dispatchEvent(new Event(SAVE_EVENT));
}

export type SyncState = "loading" | "guest" | "synced" | "practice" | "conflict" | "offline" | "rejected" | "saving" | "storage";

async function reconcile(owner: string | null): Promise<SyncState> {
  if (owner !== getActiveUserId()) return "offline";
  // POST replies include the complete authoritative snapshot; no preliminary GET for a retry.
  const queue = owner ? pending(owner) : [];
  const fetchSave = () => retryGameRequest(owner + ":map", () =>
    endooraApi<Snapshot>(SAVE_URL, {signal: AbortSignal.timeout(8000)}));
  let save = queue.length ? undefined : await fetchSave();
  if (owner !== getActiveUserId()) return "offline";
  if (save && save.owner !== owner) {
    // A session expired or another account logged in. Never send the previous user's outbox.
    setActiveUserId(save.owner);
    return "offline";
  }
  if (!owner) return "guest";
  if (save && !save.revision && !scopedLocalStorage.getItem(REVISION) && scopedLocalStorage.getItem(PROGRESS)) {
    const legacy = oldSave();
    if (Object.values(legacy.progress).some(levels => CEFR_ORDER.some(l => Object.keys(levels[l].stars).length))) {
      save = await post(owner, {legacy});
    }
  }
  let rejected = false;
  let practice = false;
  for (const key of queue) {
    if (owner !== getActiveUserId()) return "offline";
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const round = JSON.parse(raw);
      const start = pendingTickets.get(round.id);
      if (start && !round.ticket) {
        round.ticket = await start;
        if (getActiveUserId() !== owner) return "offline";
        if (round.ticket) localStorage.setItem(key, JSON.stringify(round));
      }
      save = await post(owner, {round});
      if (save.ranked === false || (save.ranked === undefined && !round.ticket)) practice = true;
    } catch (error) {
      if (!(error instanceof EndooraApiError)) throw error;
      if (error.status === 401 || error.status === 403 || (error.data as {code?: string})?.code === "account_changed") {
        const session = await fetchSave();
        if (getActiveUserId() === owner && session.owner !== owner) setActiveUserId(session.owner);
        return "offline";
      }
      if (error.status !== 400) throw error;
      rejected = true;
    }
    localStorage.removeItem(key);
  }
  storeSnapshot(save ?? await fetchSave());
  return rejected ? "rejected" : practice ? "practice" : "synced";
}

// Serialize across tabs when supported. The server also deduplicates retries by UUID.
export async function syncGames(owner: string | null): Promise<SyncState> {
  try {
    if (owner && navigator.locks) {
      return await navigator.locks.request("skills:" + owner, () => reconcile(owner));
    }
    return await reconcile(owner);
  } catch (error) {
    return error instanceof Error && error.message === "storage" ? "storage" : "offline";
  }
}

export function isGameChange(key: string | null, owner: string | null) {
  return !key || key === "endoora_active_user_id" || key === getScopedStorageKey(REVISION, owner) ||
    key === getScopedStorageKey(PROGRESS, owner);
}
