import type { IeltsModule } from "@endoora/contracts";
import marking from "./marking.json" with { type: "json" };

const keys = marking as unknown as Record<string, [string[], string | null, string | null]>;

// Only the score route imports this module. The candidate catalog is shared and
// must never be mutated. attachEvidence supplies every paper's explanation.
export function markedModule(paper: IeltsModule): IeltsModule {
  return {
    ...paper,
    sections: paper.sections.map(section => ({
      ...section,
      questions: section.questions.map(question => {
        if (!Object.hasOwn(keys, question.id)) throw new Error("Missing IELTS marking data");
        const [accepted_answers, reference, timestamp] = keys[question.id];
        return { ...question, accepted_answers, passage_reference: reference ?? undefined,
          transcript_timestamp: timestamp ?? undefined };
      }),
    })),
  };
}
