import { getActiveUserId, getScopedStorageKey, scopedLocalStorage } from "../client-storage";
import { retryGameRequest } from "./game-backoff";
import { postGame } from "./game-request";
import { endooraApi } from "../endoora-api";
import { getLeitnerDeck, saveLeitnerDeck, type LeitnerCard } from "../leitner-storage";
import { BACKUP, DIRTY, DRAFT, DRAFT_UPDATE } from "./practice-local";

type Item = { key: string; value: LeitnerCard | string | null };
type Reply = {
  owner: string; cursor: number; conflicts: string[];
  items: (Item & { revision: number })[];
};
type State = { since: number; versions: Record<string, number> };
const META = "endoora_skills_practice_meta_v1";
const BATCH = 30;

function write(key: string, value: string | null, owner: string) {
  if (value === null) scopedLocalStorage.removeItem(key, owner);
  else scopedLocalStorage.setItem(key, value, owner);
  if (scopedLocalStorage.getItem(key, owner) !== value) throw Error("storage");
}

function localChanges(owner: string, state: State) {
  const pending = new Map<string, string | null>();
  const draft = getScopedStorageKey(DRAFT, owner);
  const marker = getScopedStorageKey(DIRTY, owner);
  const cards = new Map(getLeitnerDeck().filter(c => c.id.startsWith("game:")).map(c => [c.id, c]));
  // Account-scoped items created before sync existed have no revision yet.
  for (const key of cards.keys()) if (!state.versions[key]) pending.set(key, null);
  for (const name of Object.keys(localStorage)) {
    if (name.startsWith(draft)) {
      const key = "draft:" + name.slice(draft.length);
      if (!state.versions[key] && !pending.has(key)) pending.set(key, null);
    }
    if (name.startsWith(marker)) pending.set(name.slice(marker.length), localStorage.getItem(name));
  }
  const changes = Array.from(pending.keys()).slice(0, BATCH).map(key => ({
    key, base: state.versions[key] ?? 0,
    value: key.startsWith("game:") ? (cards.get(key) ?? null) : scopedLocalStorage.getItem(DRAFT + key.slice(6), owner),
  }));
  return { changes, pending };
}

async function exchange(owner: string): Promise<PracticeStatus> {
  const state: State = JSON.parse(scopedLocalStorage.getItem(META, owner) || '{"since":0,"versions":{}}');
  let conflict = false;
  while (owner === getActiveUserId()) {
    const { changes, pending } = localChanges(owner, state);
    const sent = new Set(changes.map(c => c.key));
    const reply = changes.length
      ? await postGame<Reply>("practice", owner, { since: state.since, changes })
      : await retryGameRequest(owner + ":pull", () =>
          endooraApi<Reply>("/gamification/skills/practice/?since=" + state.since, {
            signal: AbortSignal.timeout(15000),
          }));
    if (owner !== getActiveUserId() || owner !== reply.owner) return "offline";
    const deck = getLeitnerDeck();
    const incoming = new Map<string, LeitnerCard | null>();
    const acknowledged: string[] = [];
    const drafts: string[] = [];
    for (const { key, revision, value } of reply.items) {
      const dirty = scopedLocalStorage.getItem(DIRTY + key, owner);
      // Do not replace keystrokes or reviews made during a request, or later batches.
      if (sent.has(key) && dirty !== pending.get(key)) {
        if (!reply.conflicts.includes(key)) state.versions[key] = revision;
        continue;
      }
      if (!sent.has(key) && (dirty || pending.has(key))) continue;
      if (reply.conflicts.includes(key)) {
        conflict = true;
        if (key.startsWith("draft:")) {
          const code = key.slice(6);
          const local = scopedLocalStorage.getItem(DRAFT + code, owner);
          if (local) write(BACKUP + code, local, owner);
        }
      }
      if (key.startsWith("draft:")) {
        const code = key.slice(6);
        write(DRAFT + code, value as string | null, owner);
        drafts.push(code);
      } else {
        incoming.set(key, value as LeitnerCard | null);
      }
      state.versions[key] = revision;
      if (dirty) acknowledged.push(key);
    }
    if (incoming.size) {
      const merged = [...Array.from(incoming.values()).filter(c => c !== null), ...deck.filter(c => !incoming.has(c.id))];
      if (!saveLeitnerDeck(merged)) throw Error("storage");
    }
    state.since = reply.cursor;
    write(META, JSON.stringify(state), owner);
    for (const key of acknowledged) write(DIRTY + key, null, owner);
    for (const code of drafts) window.dispatchEvent(new CustomEvent(DRAFT_UPDATE, { detail: code }));
    if (pending.size <= BATCH) return conflict ? "conflict" : "synced";
  }
  return "offline";
}

export type PracticeStatus = "loading" | "saving" | "synced" | "storage" | "offline" | "conflict";

export async function syncPractice(owner: string): Promise<PracticeStatus> {
  try {
    if (navigator.locks) return await navigator.locks.request("practice:" + owner, () => exchange(owner));
    return await exchange(owner);
  } catch (error) {
    return error instanceof Error && error.message === "storage" ? "storage" : "offline";
  }
}
