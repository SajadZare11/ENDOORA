import type { CEFRWord } from "./types.ts";
import data from "./c2-practice.json" with { type: "json" };

import { hasUsableGloss } from "./quality.ts";

export const CEFR_C2_VOCAB: CEFRWord[] = (data as CEFRWord[]).filter(hasUsableGloss);
