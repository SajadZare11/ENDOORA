export * from "./types";
export * from "./metadata";
export { VOCAB_A1_TOPICS } from "./levels-a1";
export { VOCAB_A2_TOPICS } from "./levels-a2";
export { VOCAB_B1_TOPICS } from "./levels-b1";
export { VOCAB_B2_TOPICS } from "./levels-b2";
export { VOCAB_C1_TOPICS } from "./levels-c1";
export { VOCAB_C2_TOPICS } from "./levels-c2";

import type { VocabCefrLevel, VocabTopicSession } from "./types";
import { VOCAB_A1_TOPICS } from "./levels-a1";
import { VOCAB_A2_TOPICS } from "./levels-a2";
import { VOCAB_B1_TOPICS } from "./levels-b1";
import { VOCAB_B2_TOPICS } from "./levels-b2";
import { VOCAB_C1_TOPICS } from "./levels-c1";
import { VOCAB_C2_TOPICS } from "./levels-c2";

export const VOCAB_TOPICS_BY_LEVEL: Record<VocabCefrLevel, VocabTopicSession[]> = {
  A1: VOCAB_A1_TOPICS,
  A2: VOCAB_A2_TOPICS,
  B1: VOCAB_B1_TOPICS,
  B2: VOCAB_B2_TOPICS,
  C1: VOCAB_C1_TOPICS,
  C2: VOCAB_C2_TOPICS,
};

export const ALL_VOCAB_TOPICS: VocabTopicSession[] = [
  ...VOCAB_A1_TOPICS,
  ...VOCAB_A2_TOPICS,
  ...VOCAB_B1_TOPICS,
  ...VOCAB_B2_TOPICS,
  ...VOCAB_C1_TOPICS,
  ...VOCAB_C2_TOPICS,
];

export function getVocabTopicsByLevel(level: VocabCefrLevel): VocabTopicSession[] {
  return VOCAB_TOPICS_BY_LEVEL[level] ?? [];
}

export function getVocabTopicById(topicId: string): VocabTopicSession | undefined {
  return ALL_VOCAB_TOPICS.find((t) => t.id === topicId);
}
