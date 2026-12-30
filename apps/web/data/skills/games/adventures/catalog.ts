import { ADVENTURE_STORIES_BY_CEFR } from "./index";
import type { CefrLevel } from "../types";

// Server pages send only the map labels. Story text loads when Reading opens.
export type AdventureCatalog = Record<CefrLevel, { id: string; titleFa: string }[]>;
export const adventureCatalog = Object.fromEntries(
  Object.entries(ADVENTURE_STORIES_BY_CEFR).map(([level, stories]) =>
    [level, stories.map(({ id, titleFa }) => ({ id, titleFa }))])
) as AdventureCatalog;
