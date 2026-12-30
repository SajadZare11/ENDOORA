import type {
  IeltsExam,
  IeltsExamCategory,
  IeltsSkill,
} from "@endoora/contracts";

import candidates from "./candidate.json" with { type: "json" };

// Candidate fixtures deliberately omit answer keys, marking notes and transcripts.
export const ALL_IELTS_EXAMS = candidates as unknown as IeltsExam[];
const ID_ALIASES: Record<string, string> = {
  "c18-acad-t1": "cambridge-18-academic-test-1",
  "c17-acad-t1": "cambridge-17-academic-test-1",
  "c18-gen-t1": "cambridge-18-general-test-1",
  "cambridge-18-academic-test-1": "c18-acad-t1",
  "cambridge-17-academic-test-1": "c17-acad-t1",
  "cambridge-18-general-test-1": "c18-gen-t1",
};

export function getIeltsExamById(id: string): IeltsExam | undefined {
  if (!id) return undefined;
  const target = id.toLowerCase().trim();
  const alias = Object.hasOwn(ID_ALIASES, target) ? ID_ALIASES[target] : undefined;
  return ALL_IELTS_EXAMS.find(
    (e) =>
      e.id === id ||
      e.id.toLowerCase() === target ||
      (alias && (e.id === alias || e.id.toLowerCase() === alias.toLowerCase())) ||
      e.id.replace(/-/g, "") === target.replace(/-/g, "")
  );
}

export function filterIeltsExams(params?: {
  skill?: IeltsSkill | "all";
  category?: IeltsExamCategory | "all";
  source?: string | "all";
  searchQuery?: string;
}): IeltsExam[] {
  let list = [...ALL_IELTS_EXAMS];

  if (params?.category && params.category !== "all") {
    list = list.filter((e) => e.category === params.category);
  }

  if (params?.source && params.source !== "all") {
    list = list.filter((e) => e.source.toLowerCase() === params.source?.toLowerCase());
  }

  if (params?.skill && params.skill !== "all") {
    list = list.filter((e) =>
      e.modules.some((m) => m.skill === params.skill)
    );
  }

  if (params?.searchQuery && params.searchQuery.trim() !== "") {
    const q = params.searchQuery.toLowerCase().trim();
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) || e.id.includes(q) || e.source.toLowerCase().includes(q) ||
        e.modules.some(m => [m.listening_source, m.reading_source].some(source =>
          source?.toLowerCase().replaceAll(" · ", " ").includes(q.replaceAll(" · ", " ")))) ||
        (e.description && e.description.toLowerCase().includes(q))
    );
  }

  return list;
}
