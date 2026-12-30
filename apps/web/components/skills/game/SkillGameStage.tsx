import dynamic from "next/dynamic";
import type { GameLevel } from "../../../data/skills/games/types";
import { getSkillLevel } from "../../../data/skills/games/game-data";
import { getSkillProgress } from "../../../lib/skills/game-storage";

function loading() {
  return <div role="status" style={{ position: "fixed", inset: 0, display: "grid", placeItems: "center",
    color: "white", background: "#0f172adb", zIndex: 10000 }}>در حال آماده‌سازی بازی…</div>;
}

const StreetVibeArena = dynamic(() => import("./StreetVibeArena").then(m => m.StreetVibeArena), { loading });
const WordCascadeArena = dynamic(() => import("./WordCascadeArena").then(m => m.WordCascadeArena), { loading });
const SpeedDialogueArena = dynamic(() => import("./SpeedDialogueArena").then(m => m.SpeedDialogueArena), { loading });
const GrammarHexArena = dynamic(() => import("./GrammarHexArena").then(m => m.GrammarHexArena), { loading });
const SherlockSpeakingArena = dynamic(() => import("./SherlockSpeakingArena").then(m => m.SherlockSpeakingArena), { loading });
const WiretapCipherArena = dynamic(() => import("./WiretapCipherArena").then(m => m.WiretapCipherArena), { loading });
const WritingClueHunterArena = dynamic(() => import("./WritingClueHunterArena").then(m => m.WritingClueHunterArena), { loading });
export const ReadingAdventureHub = dynamic(() => import("./ReadingAdventureHub").then(m => m.ReadingAdventureHub), { loading });

interface Props {
  level: GameLevel;
  setLevel: (level: GameLevel | null) => void;
  refresh: () => void;
  openLeaderboard: () => void;
}

// Both entry points use the same transitions and saved unlocks.
// Reading uses its own story picker instead of the ten-stage sequence.
export function SkillGameStage({ level, setLevel, refresh, openLeaderboard }: Props) {
  const { skill, cefr, levelNumber } = level;
  function goTo(stage: number) {
    const target = stage <= getSkillProgress(skill, cefr).unlockedLevel
      ? getSkillLevel(skill, cefr, stage) : null;
    setLevel(target ?? null);
    refresh();
  }
  function onClose() {
    setLevel(null);
    refresh();
  }
  const props = {
    level, onClose, onNextLevel: () => goTo(levelNumber + 1),
    onOpenLeaderboard: () => { onClose(); openLeaderboard(); },
  };

  switch (skill) {
    case "grammar": return <GrammarHexArena {...props} onReviewStage={goTo} />;
    case "speaking": return <SherlockSpeakingArena {...props} onGoToEpisode={goTo} />;
    case "writing": return <WritingClueHunterArena {...props} />;
    case "listening": return <WiretapCipherArena {...props} />;
    case "vocabulary":
      if (cefr === "A1") return <StreetVibeArena {...props} />;
      if (cefr === "C1" || cefr === "C2") return <SpeedDialogueArena {...props} />;
      return <WordCascadeArena {...props} />;
    case "reading": return null;
  }
}
