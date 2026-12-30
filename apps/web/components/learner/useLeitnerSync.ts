"use client";

import { useEffect, useState } from "react";
import { endooraApi } from "@/lib/endoora-api";
import { getActiveUserId, scopedLocalStorage } from "@/lib/client-storage";
import { getLevelDeck, getWordById, saveLevelDeck } from "@/lib/cefr-leitner-storage";
import type { CEFRLevel, CEFRCardState } from "@/data/cefr/types";

type Entry = { level: CEFRLevel; wordId: string; updated: number; card: CEFRCardState | null };
const levels: CEFRLevel[] = ["A1","A2","B1","B2","C1","C2"];
const resetKey = "leitner_resets_v1";

function stamp(card: CEFRCardState) {
  return Date.parse(card.lastReviewedAt || card.addedAt);
}

function entries(resets: Record<string, Entry>) {
  const result = { ...resets };
  for (const level of levels) {
    for (const card of Object.values(getLevelDeck(level))) {
      // Only catalog identifiers travel between devices, never user-created definitions.
      if (!getWordById(level, card.wordId) || !Number.isFinite(stamp(card))) continue;
      const key = level + ":" + card.wordId;
      if (!result[key] || stamp(card) > result[key].updated) {
        result[key] = { level, wordId: card.wordId, updated: stamp(card), card };
      }
    }
  }
  return Object.values(result);
}

export function useLeitnerSync(owner?: string) {
  const [status, setStatus] = useState("saving");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!owner) return;
    let controller: AbortController | undefined;
    let applying = false;
    let resets: Record<string, Entry> = {};
    try { resets = JSON.parse(scopedLocalStorage.getItem(resetKey, owner) || "{}") ?? {}; } catch { /* restore server copy */ }
    const sync = async () => {
      if (applying || getActiveUserId() !== owner) return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      setStatus("saving");
      const timeout = setTimeout(() => request.abort(), 10000);
      try {
        const response = await endooraApi<{ cards: Entry[]; owner: string }>("/dashboard/study/workspace/", {
          method: "POST", json: { owner, cards: entries(resets) }, signal: request.signal,
        });
        if (controller !== request || getActiveUserId() !== owner) return;
        if (response.owner !== owner || !Array.isArray(response.cards)) throw Error();
        applying = true;
        for (const level of levels) {
          const deck = getLevelDeck(level);
          let changed = false;
          for (const { wordId, card, updated, level: source } of response.cards) {
            if (source !== level || !getWordById(level, wordId)) continue;
            const key = level + ":" + wordId;
            if ((deck[wordId] && stamp(deck[wordId]) > updated) || resets[key]?.updated > updated) continue;
            if (card) {
              delete resets[key];
              if (deck[wordId] && stamp(deck[wordId]) === updated && deck[wordId].totalReviews === card.totalReviews) continue;
              deck[wordId] = card;
            } else {
              resets[key] = { wordId, level, updated, card };
              if (!deck[wordId]) continue;
              delete deck[wordId];
            }
            changed = true;
          }
          if (changed) {
            saveLevelDeck(level, deck);
            if (JSON.stringify(getLevelDeck(level)) !== JSON.stringify(deck)) throw Error();
          }
        }
        scopedLocalStorage.setItem(resetKey, JSON.stringify(resets), owner);
        setStatus("saved");
      } catch {
        if (controller === request) setStatus("pending");
      } finally {
        applying = false;
        clearTimeout(timeout);
      }
    };
    const reset = (event: Event) => {
      const { level, wordId } = (event as CustomEvent<Entry>).detail;
      if (getActiveUserId() !== owner || !getWordById(level, wordId)) return;
      resets[level + ":" + wordId] = { level, wordId, card: null, updated: Date.now() };
      scopedLocalStorage.setItem(resetKey, JSON.stringify(resets), owner);
      void sync();
    };
    const start = setTimeout(sync, 0);
    const events = ["online", "focus", "endoora:cefr-leitner-updated"];
    events.forEach(event => window.addEventListener(event, sync));
    window.addEventListener("endoora:card-reset", reset);
    return () => {
      clearTimeout(start);
      controller?.abort();
      controller = undefined;
      events.forEach(event => window.removeEventListener(event, sync));
      window.removeEventListener("endoora:card-reset", reset);
    };
  }, [owner, attempt]);
  return { status, retry: () => retry(n => n + 1) };
}
