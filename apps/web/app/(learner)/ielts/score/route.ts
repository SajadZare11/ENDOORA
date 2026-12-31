import { getIeltsExamById } from "@/data/ielts/candidate";
import { markedModule } from "./marked-module";
import { gradeExamModule } from "@/lib/ielts-grading";
import { attachEvidence } from "./review";

const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      request.headers.get("sec-fetch-site") === "cross-site") return reply({}, 403);
  const text = await request.text();
  if (text.length > 120000) return reply({}, 413);
  let body;
  try { body = JSON.parse(text); } catch { return reply({}, 400); }
  if (typeof body?.exam !== "string" || !["reading","listening"].includes(body.skill) ||
      !body.answers || Array.isArray(body.answers) || typeof body.answers !== "object" ||
      Object.entries(body.answers).some(([n, a]) =>
        !/^([1-9]|[1-3][0-9]|40)$/.test(n) || typeof a !== "string" || a.length > 500)) return reply({}, 400);
  const exam = getIeltsExamById(body.exam);
  const paper = exam?.modules.find(m => m.skill === body.skill);
  if (!exam || !paper) return reply({}, 404);
  const marked = markedModule(paper);
  const assessment = gradeExamModule(marked, body.answers, exam.category);
  attachEvidence(marked, assessment.gradingResults);
  if (body.focus !== undefined) {
    const n = body.focus;
    if (!Number.isInteger(n) || n < 1 || n > 40 || !body.answers[n]?.trim()) return reply({}, 400);
    return reply(assessment.gradingResults[n-1]);
  }
  return reply(assessment);
}
