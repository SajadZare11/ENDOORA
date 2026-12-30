import type { IeltsModule, IeltsQuestion, IeltsSection } from "@endoora/contracts";
import papers from "./papers.json" with { type: "json" };

type Part = { key: string; seconds: number; audio: string; pages: string[] };
const library: Record<string, Part[]> = papers;

// The same numbered Academic and GT books share a listening paper.
// The five extra catalog items have no original volume identifier.
export function paperForModule(moduleId: string) {
  const match = /^c(\d+)-(?:acad|gen)-t([1-4])-listening$/.exec(moduleId);
  const recent = /^rec-actual-acad-0([1-5])-listening$/.exec(moduleId);
  if (!match && !recent) throw new Error("Unmapped listening module " + moduleId);
  const volume = match ? Number(match[1]) : recent![1] === "5" ? 20 : 19;
  const paper = match ? Number(match[2]) : recent![1] === "5" ? 1 : Number(recent![1]);
  return { volume, paper, label: "Cambridge IELTS " + volume + " · Test " + (volume === 12 ? paper + 4 : paper) };
}

export function listeningPaper(module: IeltsModule): IeltsModule {
  const {volume, paper, label} = paperForModule(module.id);
  const parts = library[volume + "." + paper];
  if (!parts || parts.length !== 4) throw new Error("Incomplete listening paper: " + label);
  const sections: IeltsSection[] = parts.map(({key, pages}, i) => {
    const part = i + 1;
    const prefix = "/ielts-papers/" + [volume, paper, part].join("-");
    const id = module.id + "-part-" + part;
    const title = label + " · Part " + part;
    const questions: IeltsQuestion[] = [];
    for (const token of key.split(" ")) {
      const group = token.split("&");
      const first = i * 10 + questions.length + 1;
      const pair = group.length > 1 ? first : undefined;
      group.forEach(value => {
        const number = i * 10 + questions.length + 1;
        const alternatives = value.split("/").map(s => s.replaceAll("_", " "));
        const choice = /^[A-Z]$/.test(value);
        questions.push({
          id: id + "-q" + number, section_id: id, question_number: number,
          question_type: "fill_in_the_blank", answer_group: pair,
          prompt: (pair ? "Questions " + first + "–" + (first + group.length - 1) + " · " : "") +
            (choice ? "Letter" : "Answer") + ": [blank_" + number + "]",
          accepted_answers: alternatives,
          explanation: pair ? "Questions " + first + "–" + (first + group.length - 1) + ": " +
            group.join(", ") + " in any order. Each answer counts once." :
            title + " · Question " + number + ". " + alternatives.join(" / "),
          passage_reference: title + " · Question " + number,
        });
      });
    }
    if (questions.length !== 10 || !pages.length) throw new Error("Incomplete part: " + title);
    return {
      id, module_id: module.id, section_number: part, passage_title: title,
      passage_content: "Questions " + (i*10 + 1) + "–" + (part*10),
      audio_url: prefix + ".mp3",
      paper_pages: pages.map((_, page) => prefix + "-" + (page + 1) + ".webp"),
      instructions: volume === 20 && part === 1 ? "Write one word and/or a number for each answer." :
        volume === 20 && part === 4 ? "Write one word only for each answer." :
        "Follow the word limits on the question sheet. Enter one answer per box. For choices, enter the letter.",
      questions,
    };
  });
  const minutes = Math.ceil(parts.reduce((sum, p) => sum + p.seconds, 0) / 60);
  return { ...module, sections, audio_url: sections[0].audio_url, listening_source: label,
    duration_minutes: Math.max(35, minutes + 2) };
}
