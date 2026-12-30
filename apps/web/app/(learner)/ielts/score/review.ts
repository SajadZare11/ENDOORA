import type { IeltsModule, QuestionGradingResult } from "@endoora/contracts";
import evidence from "./evidence.json";

const audio: Record<string, number[]> = evidence.listening;
const reading: Record<string, (number | string)[][]> = evidence.reading;

export function attachEvidence(module: IeltsModule, rows: QuestionGradingResult[]) {
  for (const section of module.sections) {
    if (!section.paper_pages) continue;
    const stem = section.paper_pages[0].split("/").pop()!.replace(/-1\.webp$/, "");
    const listening = module.skill === "listening";
    section.questions.forEach((question, i) => {
      const row = rows[question.question_number - 1];
      const key = row.accepted_answers.join(" / ");
      const note = question.answer_group
        ? "هر دو شماره ترتیب آزاد دارند. تکرار یک جواب فقط یک امتیاز دارد."
        : question.question_type.endsWith("not_given")
        ? key.startsWith("NOT GIVEN") ? "برای تأیید یا رد این گزاره شواهد کافی وجود ندارد. نبود اطلاعات را با مخالفت نویسنده یکی نگیرید."
          : key.startsWith("FALSE") || key.startsWith("NO") ? "بین گزاره و متن تضاد وجود دارد. به منفی‌سازها، قیدها و دامنهٔ ادعا دقت کنید."
          : "مفهوم جمله را با متن مقایسه کنید. تفاوت واژگان به‌تنهایی به معنای مخالفت نیست."
        : question.prompt.includes("Roman numeral") ? "موضوع اصلی کل پاراگراف را با عنوان مقایسه کنید. یک مثال به‌تنهایی ایدهٔ اصلی نیست."
        : question.prompt.includes("Letter") ? "متن گزینه را کامل مقایسه کنید. فقط حرف گزینهٔ درست را وارد کنید."
        : "شکل واژه، جمع و مفرد، واحدها و محدودیت تعداد کلمات را با دستور سؤال بررسی کنید.";
      row.explanation = note;
      if (listening) {
        const offsets = audio[stem];
        if (offsets) {
          const group = section.questions.map((q, idx) => ({q,idx})).filter(({q}) =>
            question.answer_group ? q.answer_group === question.answer_group : q.id === question.id);
          const seconds = Math.min(...group.map(({idx}) => offsets[idx]));
          row.transcript_timestamp = Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2,"0");
        }
      } else {
        const [page, kind] = reading[stem]?.[i] ?? [];
        if (page) {
          row.passage_reference = (row.passage_reference || section.passage_title) + " · " + (kind === "term" ? "Search term" :
            kind === "possible" ? "Possible context" : "Question") + " · Sheet " + page;
        }
      }
    });
  }
}
