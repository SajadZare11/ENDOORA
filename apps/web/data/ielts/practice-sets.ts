import type { IeltsExam, IeltsModule } from "@endoora/contracts";
import { listeningPaper, paperForModule } from "./listening-papers.ts";
import { readingPaper } from "./reading-papers.ts";
import tasks from "./productive-papers.json" with { type: "json" };

const bank: Record<string, { writing: string[]; speaking: string[][]; hashes: string[] }> = tasks;

function productive(module: IeltsModule, code: string, label: string): IeltsModule {
  const paper = bank[code];
  const writing = module.skill === "writing";
  if (!paper || paper.hashes.length !== 5 || module.sections.length !== (writing ? 2 : 3)) {
    throw new Error("Missing productive tasks for " + code);
  }
  const texts = writing ? paper.writing : paper.speaking.map((lines, i) =>
    i === 1 ? lines[0] + "\nYou should say:\n- " + lines.slice(1).join("\n- ") : lines.join("\n"));
  const sections = module.sections.map((s, i) => {
    const title = label + (writing ? " · Writing Task " : " · Speaking Part ") + (i + 1);
    const prompt = texts[i];
    return {
      ...s, passage_content: prompt, passage_title: title,
      paper_pages: ["/ielts-papers/tasks/" + code + "-" + (i + (writing ? 1 : 3)) + ".webp"],
      instructions: writing ? "Write at least " + (i ? 250 : 150) + " words." :
        ["Answer the interview questions.", "Prepare for one minute. Speak for one to two minutes.", "Discuss the follow-up questions."][i],
      questions: [{ ...s.questions[0], prompt, accepted_answers: [], explanation: "", passage_reference: title }],
    };
  });
  return { ...module, duration_minutes: writing ? 60 : 14, sections };
}

export function buildPracticeSets(exams: IeltsExam[]): IeltsExam[] {
  return exams.map((exam, index) => {
    const listeningId = exam.modules.find(m => m.skill === "listening")!.id;
    const {volume, paper, label} = paperForModule(listeningId);
    const code = volume + (exam.category === "General" ? "G" : "A") + paper;
    const modules = exam.modules.map(m => {
      if (m.skill === "listening") return listeningPaper(m);
      if (m.skill === "reading") return readingPaper(m, listeningId, exam.category);
      return productive(m, code, label + " · " + exam.category);
    });
    const title = "Endoora · " + exam.category + " Practice " + String(index + 1).padStart(2, "0");
    const reading = modules.find(m => m.skill === "reading")!;
    return { ...exam, title, modules, total_duration_minutes: modules.reduce((sum, m) => sum + m.duration_minutes, 0),
      description: reading.reading_source };
  });
}
