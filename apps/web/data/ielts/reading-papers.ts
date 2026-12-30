import type { IeltsExamCategory, IeltsModule, IeltsQuestion, IeltsSection } from "@endoora/contracts";
import papers from "./reading-papers.json" with { type: "json" };
import { paperForModule } from "./listening-papers.ts";

const library: Record<string, { key: string; pages: string[] }[]> = papers;
// Lowercase codes are statements. Uppercase F, I etc. are literal option letters.
const statements = new Map([
  ["t", ["TRUE", "T"]], ["f", ["FALSE", "F"]],
  ["y", ["YES", "Y"]], ["n", ["NO", "N"]], ["ng", ["NOT GIVEN", "NG"]],
]);

function statementType(tokens: string[], at: number) {
  let start = at;
  while (start && statements.has(tokens[start - 1])) start--;
  const types = new Set<string>();
  for (let i = start; statements.has(tokens[i]); i++) {
    if (tokens[i] !== "ng") types.add(["y", "n"].includes(tokens[i]) ? "opinion" : "fact");
  }
  if (types.size !== 1) throw new Error("Ambiguous statement group: " + tokens.join(" "));
  return types.has("fact") ? "true_false_not_given" : "yes_no_not_given";
}

export function readingPaper(module: IeltsModule, listeningId: string, category: IeltsExamCategory): IeltsModule {
  const { volume, paper, label } = paperForModule(listeningId);
  const general = category === "General";
  const code = volume + (general ? "G" : "A") + paper;
  const source = label + " · " + (general ? "General Training" : "Academic");
  const parts = library[code];
  if (parts?.length !== 3) throw new Error("Missing reading paper " + code);
  let number = 0;
  const sections: IeltsSection[] = parts.map(({key, pages}, index) => {
    const part = index + 1;
    const id = module.id + "-part-" + part;
    const title = source + (general ? " · Section " : " · Passage ") + part;
    const questions: IeltsQuestion[] = [];
    const tokens = key.split(" ");
    const start = number + 1;
    for (const [at, token] of tokens.entries()) {
      const group = token.split("&");
      const pair = group.length === 2 ? number + 1 : undefined;
      const range = pair ? "Questions " + pair + "–" + (pair + 1) : "";
      for (const value of group) {
        number++;
        const statement = statements.get(value);
        const answers = statement ?? value.split("/").map(s => s.replaceAll("_", " "));
        const hint = /^[A-Z]$/.test(value) ? "Letter" : /^[ivx]+$/.test(value) ? "Roman numeral" : "Answer";
        const ref = title + " · Question " + number;
        questions.push({
          id: id + "-q" + number, section_id: id, question_number: number,
          question_type: statement ? statementType(tokens, at) : "fill_in_the_blank",
          prompt: statement ? "Statement " + number :
            (pair ? range + " · " : "") + hint + ": [blank_" + number + "]",
          answer_group: pair, accepted_answers: answers, passage_reference: ref,
          explanation: pair ? range + ": " + group.join(", ") + " in either order. Each answer counts once." :
            ref + ". " + (statement ? answers[0] : answers.join(" / ")),
        });
      }
    }
    if (!pages.length || questions.length !== (general ? [14,13,13] : [13,13,14])[index]) {
      throw new Error("Incomplete section " + title);
    }
    return {
      id, module_id: module.id, section_number: part, passage_title: title,
      passage_content: title + " · Questions " + start + "–" + number,
      instructions: "Questions " + start + "–" + number + ". Follow the instructions and word limits printed on the paper. Enter one answer per box.",
      paper_pages: pages.map((_, page) => "/ielts-papers/reading/" + [code, part, page + 1].join("-") + ".webp"),
      questions,
    };
  });
  return { ...module, duration_minutes: 60, total_questions: number, reading_source: source, sections };
}
