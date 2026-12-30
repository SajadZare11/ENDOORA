import type { CefrLevel } from "../../data/skills/games/types";
import type { AdventureStory, LevelAdventureProgress } from "../../data/skills/games/reading-adventure-types";
import { getActiveUserId, scopedLocalStorage } from "../client-storage.ts";
import { type Attempt, queueSkillRound, CEFR_ORDER, loadAllSkillsProgress, saveAllSkillsProgress, saveLevelDailyHighScore,
  saveStageBestPoints, saveStageBestTime } from "./game-storage.ts";
import { readingScore } from "./reading-adventure.ts";

const ADVENTURE_STORAGE_KEY_PREFIX = "endoora_reading_adventure_v2_";

export function getDefaultAdventureProgress(): LevelAdventureProgress {
  return { completedStoryIds: [], discoveredEndingsByStory: {}, storyBestTimes: {}, storyBestScores: {} };
}

export function getAdventureProgress(cefr: CefrLevel): LevelAdventureProgress {
  if (typeof window === "undefined") return getDefaultAdventureProgress();
  try {
    const key = ADVENTURE_STORAGE_KEY_PREFIX + cefr;
    // The old device-wide key has no owner. Never copy it into a signed-in account.
    const raw = scopedLocalStorage.getItem(key) ?? (getActiveUserId() ? null : window.localStorage.getItem(key));
    if (!raw) return getDefaultAdventureProgress();
    const parsed: LevelAdventureProgress = JSON.parse(raw);
    const progress = getDefaultAdventureProgress();
    for (const id of new Set(parsed.completedStoryIds ?? [])) {
      if (typeof id !== "string" || !id.startsWith(cefr.toLowerCase() + "-")) continue;
      const endings = parsed.discoveredEndingsByStory?.[id];
      if (!Array.isArray(endings)) continue;
      const paths = [...new Set(endings.filter(e => /^ending-[AB]{5}$/.test(e)))];
      if (!paths.length) continue;
      progress.completedStoryIds.push(id);
      progress.discoveredEndingsByStory[id] = paths;
      if (parsed.storyBestTimes?.[id] > 0) progress.storyBestTimes[id] = parsed.storyBestTimes[id];
      if (parsed.storyBestScores?.[id] > 0) progress.storyBestScores[id] = parsed.storyBestScores[id];
    }
    return progress;
  } catch {
    return getDefaultAdventureProgress();
  }
}

export function saveAdventureProgress(cefr: CefrLevel, data: LevelAdventureProgress) {
  const key = ADVENTURE_STORAGE_KEY_PREFIX + cefr;
  const raw = JSON.stringify(data);
  try {
    scopedLocalStorage.setItem(key, raw);
    return scopedLocalStorage.getItem(key) === raw;
  } catch {
    return false;
  }
}

export function recordAdventureCompletion(story: AdventureStory, endingId: string, hearts: number, seconds: number, attempt?: Attempt) {
  const { cefr, id, storyIndex } = story;
  const result = readingScore(story, endingId, hearts, seconds);
  const current = getAdventureProgress(cefr);
  const wasPassed = current.completedStoryIds.length >= 2;
  if (!current.completedStoryIds.includes(id)) current.completedStoryIds.push(id);
  const paths = current.discoveredEndingsByStory[id] ??= [];
  const isNewEnding = !paths.includes(endingId);
  if (isNewEnding) paths.push(endingId);
  current.storyBestTimes[id] = Math.min(current.storyBestTimes[id] || Infinity, result.elapsed);
  current.storyBestScores[id] = Math.max(current.storyBestScores[id] || 0, result.score);

  const isLevelPassed = current.completedStoryIds.length >= 2;
  const saved = saveAdventureProgress(cefr, current);
  const practice = attempt && getActiveUserId() && !attempt.ticket;
  const xpEarned = saved && isNewEnding && !practice ? story.endings[endingId].xpReward : 0;
  if (saved) {
    const all = loadAllSkillsProgress();
    const tier = all.reading[cefr];
    tier.totalXp += xpEarned;
    tier.stars[storyIndex] = Math.max(tier.stars[storyIndex] ?? 0, result.stars);
    tier.highScores[storyIndex] = Math.max(tier.highScores[storyIndex] ?? 0, result.accuracy);
    tier.bestPoints ??= {};
    tier.bestPoints[storyIndex] = Math.max(tier.bestPoints[storyIndex] ?? 0, result.score);
    // Stories are freely selectable. Only two distinct stories complete the tier.
    const next = CEFR_ORDER[CEFR_ORDER.indexOf(cefr) + 1];
    if (isLevelPassed && next && all.reading[next]) {
      all.reading[next].unlockedLevel = Math.max(1, all.reading[next].unlockedLevel);
    }
    saveAllSkillsProgress(all);
    saveStageBestPoints("reading", cefr, storyIndex, result.score);
    saveStageBestTime("reading", cefr, storyIndex, result.elapsed);
    saveLevelDailyHighScore("reading", cefr, result.score, { xp: xpEarned, seconds: result.elapsed });
    queueSkillRound({ attempt, skill: "reading", cefr, stage: storyIndex, ending: endingId, hearts,
      seconds: result.elapsed, accuracy: result.accuracy, score: result.score });
  }
  return { ...result, saved, xpEarned, isNewEnding, totalStoryEndings: paths.length,
    isLevelPassed, newlyPassed: saved && isLevelPassed && !wasPassed };
}

export function isLevelAdventurePassed(cefr: CefrLevel): boolean {
  return getAdventureProgress(cefr).completedStoryIds.length >= 2;
}

export function getStoryDiscoveredEndingsCount(cefr: CefrLevel, storyId: string): number {
  return getAdventureProgress(cefr).discoveredEndingsByStory[storyId]?.length ?? 0;
}
