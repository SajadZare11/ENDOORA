import { CURRICULUM_UNITS, getNodeStatus, type LearnerPathProgress } from "./learning-path-storage.ts";

export function digits(value: number) {
  return value.toLocaleString("fa-IR");
}

// Stages passed by placement also count towards the path, not as practice attempts.
export function pathSummary(progress: LearnerPathProgress) {
  const steps = CURRICULUM_UNITS.flatMap((unit) => unit.nodes.map((node) => ({ unit, node })));
  const next = steps.find(({ unit, node }) => getNodeStatus(node.id, unit.id, progress) === "available");
  const passed = steps.filter(({ node }) => progress.completedNodeIds.includes(node.id)).length;
  return {
    next,
    tier: next?.unit.tier ?? CURRICULUM_UNITS[CURRICULUM_UNITS.length - 1].tier,
    passed,
    total: steps.length,
  };
}

export const welcomeKey = "endoora_welcome_v1";

