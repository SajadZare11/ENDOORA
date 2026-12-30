import { getActiveUserId, scopedLocalStorage } from "../client-storage.ts";

export const PRACTICE_CHANGED = "endoora:game-practice-changed";
export const PRACTICE_STATUS = "endoora:game-practice-status";
export const DRAFT_UPDATE = "endoora:writing-draft-update";
export const DIRTY = "endoora_skills_pending_practice_";
export const DRAFT = "endoora_skills_draft_";
export const BACKUP = "endoora_skills_recover_";

export function markPracticeChange(key: string) {
  const owner = getActiveUserId();
  if (!owner) return;
  const marker = crypto.randomUUID();
  scopedLocalStorage.setItem(DIRTY + key, marker, owner);
  if (scopedLocalStorage.getItem(DIRTY + key, owner) !== marker) {
    window.dispatchEvent(new CustomEvent(PRACTICE_STATUS, { detail: "storage" }));
    return;
  }
  window.dispatchEvent(new CustomEvent(PRACTICE_CHANGED, { detail: key }));
}

export function saveDraft(code: string, text: string, owner: string | null) {
  if (owner !== getActiveUserId()) return;
  if (text) scopedLocalStorage.setItem(DRAFT + code, text, owner);
  else scopedLocalStorage.removeItem(DRAFT + code, owner);
  if (scopedLocalStorage.getItem(DRAFT + code, owner) !== (text || null)) {
    window.dispatchEvent(new CustomEvent(PRACTICE_STATUS, { detail: "storage" }));
    return;
  }
  markPracticeChange("draft:" + code);
}
