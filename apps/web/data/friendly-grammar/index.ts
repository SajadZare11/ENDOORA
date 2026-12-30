export * from "./types";
export * from "./levels";

import { FRIENDLY_A1_TOPICS, FRIENDLY_A2_TOPICS } from "./a1-a2";
import { FRIENDLY_B1_TOPICS, FRIENDLY_B2_TOPICS } from "./b1-b2";
import { FRIENDLY_C1_TOPICS, FRIENDLY_C2_TOPICS } from "./c1-c2";
import { FRIENDLY_CEFR_ORDER, FRIENDLY_LEVELS } from "./levels";
import type {
  FriendlyCefrLevel,
  FriendlyGrammarTopic,
  FriendlyLevelMeta,
} from "./types";

export {
  FRIENDLY_A1_TOPICS,
  FRIENDLY_A2_TOPICS,
  FRIENDLY_B1_TOPICS,
  FRIENDLY_B2_TOPICS,
  FRIENDLY_C1_TOPICS,
  FRIENDLY_C2_TOPICS,
};

export const FRIENDLY_TOPICS_BY_LEVEL: Record<
  FriendlyCefrLevel,
  FriendlyGrammarTopic[]
> = {
  A1: FRIENDLY_A1_TOPICS,
  A2: FRIENDLY_A2_TOPICS,
  B1: FRIENDLY_B1_TOPICS,
  B2: FRIENDLY_B2_TOPICS,
  C1: FRIENDLY_C1_TOPICS,
  C2: FRIENDLY_C2_TOPICS,
};

export const ALL_FRIENDLY_GRAMMAR_TOPICS: FriendlyGrammarTopic[] =
  FRIENDLY_CEFR_ORDER.flatMap((level) => FRIENDLY_TOPICS_BY_LEVEL[level]);

const TOPIC_MAP = new Map<string, FriendlyGrammarTopic>(
  ALL_FRIENDLY_GRAMMAR_TOPICS.map((topic) => [topic.id, topic])
);

const LEVEL_META_MAP = new Map<FriendlyCefrLevel, FriendlyLevelMeta>(
  FRIENDLY_LEVELS.map((meta) => [meta.level, meta])
);

export function getFriendlyTopicById(
  id: string
): FriendlyGrammarTopic | undefined {
  return TOPIC_MAP.get(id);
}

export function getFriendlyLevelMeta(
  level: FriendlyCefrLevel
): FriendlyLevelMeta {
  return LEVEL_META_MAP.get(level) ?? FRIENDLY_LEVELS[0];
}
