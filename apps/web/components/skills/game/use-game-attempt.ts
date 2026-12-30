import { useCallback, useEffect, useRef } from "react";
import { deferSetup } from "@/lib/defer-setup";
import { getActiveUserId } from "../../../lib/client-storage";
import { postGame } from "../../../lib/skills/game-request";
import type { GameLevel } from "../../../data/skills/games/types";
import { pendingTickets, type Attempt } from "../../../lib/skills/game-storage";
import { rememberMistake } from "../../../lib/skills/game-practice";

export function useGameAttempt({skill, cefr, levelNumber: stage}: Pick<GameLevel, "skill" | "cefr" | "levelNumber">) {
  const ref = useRef<Attempt>({ steps: [] });
  const reset = useCallback(() => {
    const owner = getActiveUserId();
    const attempt: Attempt = { steps: [] };
    ref.current = attempt;
    if (!owner) return;
    const id = crypto.randomUUID();
    attempt.id = id;
    const pending = postGame<{ticket: string}>("save", owner, {start: {skill, cefr, stage, id}}, 12000)
      .then(({ticket}) => {
        attempt.ticket = ticket;
        return ticket;
      })
      .catch(() => undefined)
      .finally(() => { pendingTickets.delete(id); });
    pendingTickets.set(id, pending);
  }, [skill, cefr, stage]);
  useEffect(() => deferSetup(reset), [reset]);
  return {
    reset,
    result: () => ref.current,
    add: (...step: number[]) => { ref.current.steps.push(step); },
    miss: (key: string, prompt: string, answer: string, hint: string) =>
      rememberMistake({ skill, cefr, stage, key, prompt, answer, hint }),
  };
}
