// Regenerate after editing a paper. No keys, transcripts or marking notes go to the browser.
import { writeFileSync } from "node:fs";
import { ALL_IELTS_EXAMS } from "../apps/web/data/ielts/index.ts";

export function candidateCatalog(exams) {
  return exams.map(({id,title,category,source,description,total_duration_minutes,created_at,updated_at,modules}) => ({
    id,title,category,source,description,total_duration_minutes,created_at,updated_at,
    modules: modules.map(({id,exam_id,skill,duration_minutes,total_questions,sections,audio_url,listening_source,reading_source}) => ({
      id,exam_id,skill,duration_minutes,total_questions,audio_url,listening_source,reading_source,
      sections: sections.map(({id,module_id,section_number,passage_title,passage_content,instructions,audio_url,paper_pages,questions}) => ({
        id,module_id,section_number,passage_title,passage_content,instructions,audio_url,paper_pages,
        questions: questions.map(({id,section_id,question_number,question_type,prompt,answer_group}) =>
          ({id,section_id,question_number,question_type,prompt,answer_group}))
      }))
    }))
  }));
}
// Indexed by question ID so reordering or renumbering cannot silently swap keys.
export function markingData(exams) {
  const entries = exams.flatMap(e => e.modules.filter(m => ["listening","reading"].includes(m.skill))
    .flatMap(m => m.sections.flatMap(s => s.questions.map(q =>
      [q.id, [q.accepted_answers, q.passage_reference, q.transcript_timestamp]]))));
  const result = Object.fromEntries(entries);
  if (Object.keys(result).length !== entries.length) throw Error("Duplicate question ID");
  return result;
}

if (process.argv.includes("--write") || process.argv.includes("--write-marking")) {
  writeFileSync(new URL("../apps/web/app/(learner)/ielts/score/marking.json", import.meta.url),
    JSON.stringify(markingData(ALL_IELTS_EXAMS)) + "\n");
}
if (process.argv.includes("--write")) {
  const keys = Object.fromEntries(ALL_IELTS_EXAMS.map(e => [e.id, {
    category: e.category,
    ...Object.fromEntries(e.modules.slice(0,2).map(m => [m.skill,m.sections.flatMap(s =>
      s.questions.map(q => [q.answer_group ?? 0, q.accepted_answers]))])),
  }]));
  writeFileSync(new URL("../apps/api/ielts/skill_keys.json", import.meta.url), JSON.stringify(keys) + "\n");
  writeFileSync(new URL("../apps/web/data/ielts/candidate.json", import.meta.url),
    JSON.stringify(candidateCatalog(ALL_IELTS_EXAMS)) + "\n");
}
