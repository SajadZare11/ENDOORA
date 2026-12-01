import items from "@/data/placement/guest-practice.json";
import { normalizeItem } from "./adaptive-engine";

// Guest practice runs locally. Authenticated questions and grading come from Django.
export const GUEST_PRACTICE_ITEMS = items.map(normalizeItem);
