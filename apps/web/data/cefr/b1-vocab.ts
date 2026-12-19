import type { CEFRWord } from "./types.ts";
import data from "./b1-practice.json" with { type: "json" };

import { hasUsableGloss } from "./quality.ts";

export const CEFR_B1_VOCAB: CEFRWord[] = (data as CEFRWord[]).filter(hasUsableGloss);
