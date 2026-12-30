import type {
  IeltsExamCategory,
  IeltsModule,
  IeltsQuestion,
  IeltsSkill,
  QuestionGradingResult,
  SkillScoreSummary,
} from "@endoora/contracts";
import { NeuralCdmEngine } from "./ai/neural-cdm-engine.ts";
import type { CdmExamDiagnosticSummary } from "./ai/neural-cdm-types.ts";

/**
 * Normalizes candidate input string for IELTS auto-grading:
 * - Trims whitespace and collapses multiple whitespace
 * - Converts to lower-case
 * - Strips trailing/leading punctuation
 * - Strips currency symbols and redundant articles ("a", "an", "the") when optional
 */
export function normalizeAnswer(input: string | null | undefined): string {
  if (input === null || input === undefined) return "";
  let str = String(input).trim().toLowerCase();

  str = str.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660))).replace(/٫/g, ".");

  // Replace typographic quotes and hyphens
  str = str.replace(/[‘’`]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-");

  // Remove currency signs (£, $, €)
  str = str.replace(/[£$€]/g, "");

  // Remove extraneous punctuation except internal hyphen or decimal point
  str = str.replace(/^[,#!%&*;:{}=_~()"'?،؟]+|[.,#!%&*;:{}=_~()"'?،؟]+$/g, "");

  // Collapse multiple spaces
  str = str.replace(/\s+/g, " ").trim();

  // Strip leading redundant articles if the residual string is non-empty
  const articleStripped = str.replace(/^(the|a|an)\s+/i, "").trim();
  if (articleStripped.length > 0) {
    str = articleStripped;
  }

  return str;
}

// Booklet answers have explicit variants. Preserve articles, currency, phone
// prefixes and significant clock digits. Do not equate F with "false".
function paperAnswer(value: string) {
  return value.trim().toLowerCase()
    .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)))
    .replace(/٫/g, ".").replace(/٬/g, ",").replace(/[‘’]/g, "'").replace(/[–—]/g, "-")
    .replace(/\s+/g, " ").replace(/^0(\d)[:.]([0-5]\d)(?=\s*(?:pm|am)?$)/, "$1:$2");
}

/**
 * Checks if a user's answer is among the valid variations of accepted answers.
 */
export function isAnswerCorrect(
  userAnswer: string | string[] | null | undefined,
  acceptedAnswers: string[]
): boolean {
  if (!userAnswer) return false;

  // Multi-answer (checkboxes/multiple answers)
  if (Array.isArray(userAnswer)) {
    if (userAnswer.length === 0) return false;
    const normalizedUser = userAnswer.map(normalizeAnswer).sort().join("|");
    return acceptedAnswers.some((acc) => {
      // acc could be "A, B" or ["A", "B"]
      const splitted = acc
        .split(/[,/|]/)
        .map(normalizeAnswer)
        .sort()
        .join("|");
      return splitted === normalizedUser;
    });
  }

  const normalizedUser = normalizeAnswer(userAnswer);
  if (!normalizedUser) return false;

  // Normalization dictionary for True/False/Not Given & Yes/No/Not Given
  const tfMap: Record<string, string> = {
    t: "true",
    true: "true",
    f: "false",
    false: "false",
    ng: "not given",
    "not given": "not given",
    notgiven: "not given",
    y: "yes",
    yes: "yes",
    n: "no",
    no: "no",
  };

  const canonicalUser = Object.hasOwn(tfMap, normalizedUser) ? tfMap[normalizedUser] : normalizedUser;

  for (const acc of acceptedAnswers) {
    const normalizedAcc = normalizeAnswer(acc);
    const canonicalAcc = Object.hasOwn(tfMap, normalizedAcc) ? tfMap[normalizedAcc] : normalizedAcc;

    if (canonicalUser === canonicalAcc) return true;

    // Clock minutes require two digits. 8:30 can be written as 8.30, never as 8.3.
    if (canonicalUser.includes(":") || canonicalAcc.includes(":")) {
      const clock = /^(\d{1,2})[:.]([0-5]\d)$/;
      const user = clock.exec(canonicalUser);
      const key = clock.exec(canonicalAcc);
      if (user && key && Number(user[1]) === Number(key[1]) && user[2] === key[2]) return true;
      continue;
    }
    const decimal = /^-?\d+(?:\.\d+)?$/;
    if (decimal.test(canonicalAcc) && decimal.test(canonicalUser)) {
      const trimZeros = (number: string) => number.replace(/^(-?)0+(?=\d)/, "$1")
        .replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
      if (trimZeros(canonicalAcc) === trimZeros(canonicalUser)) return true;
    }
  }

  return false;
}

/**
 * Practice estimates using the average thresholds at https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail
 */
const LISTENING_TABLE: Array<[number, number]> = [
  [39, 9.0],
  [37, 8.5],
  [35, 8.0],
  [32, 7.5],
  [30, 7.0],
  [26, 6.5],
  [23, 6.0],
  [18, 5.5],
  [16, 5.0],
  [13, 4.5],
  [10, 4.0],
  [8, 3.5],
  [6, 3.0],
  [4, 2.5],
  [0, 2.0],
];

const ACADEMIC_READING_TABLE: Array<[number, number]> = [
  [39, 9.0],
  [37, 8.5],
  [35, 8.0],
  [33, 7.5],
  [30, 7.0],
  [27, 6.5],
  [23, 6.0],
  [19, 5.5],
  [15, 5.0],
  [13, 4.5],
  [10, 4.0],
  [8, 3.5],
  [6, 3.0],
  [4, 2.5],
  [0, 2.0],
];

const GENERAL_READING_TABLE: Array<[number, number]> = [
  [40, 9.0],
  [39, 8.5],
  [37, 8.0],
  [36, 7.5],
  [35, 7.0],
  [32, 6.5],
  [30, 6.0],
  [27, 5.5],
  [23, 5.0],
  [19, 4.5],
  [15, 4.0],
  [12, 3.5],
  [9, 3.0],
  [6, 2.5],
  [0, 2.0],
];

/**
 * Converts a raw score out of 40 to standard IELTS band score (0.0 to 9.0).
 */
export function calculateIeltsBandScore(
  rawScore: number,
  skill: IeltsSkill,
  category: IeltsExamCategory = "Academic"
): number {
  if (skill !== "reading" && skill !== "listening") return 0;
  if (rawScore <= 0) return 1.0;
  const clampedRaw = Math.min(40, Math.max(0, Math.round(rawScore)));

  let table: Array<[number, number]>;
  if (skill === "listening") {
    table = LISTENING_TABLE;
  } else if (skill === "reading") {
    table = category === "General" ? GENERAL_READING_TABLE : ACADEMIC_READING_TABLE;
  } else {
    // For writing/speaking, band requires rubric rating; practice returns 0 (requires rubric review)
    return 0;
  }

  for (const [minScore, band] of table) {
    if (clampedRaw >= minScore) {
      return band;
    }
  }

  return 1.0;
}

/**
 * Standard official IELTS half-band rounding:
 * Fraction < 0.25 -> rounds down (e.g. 6.125 -> 6.0)
 * Fraction >= 0.25 and < 0.75 -> rounds to .5 (e.g. 6.25 -> 6.5, 6.625 -> 6.5)
 * Fraction >= 0.75 -> rounds up (e.g. 6.75 -> 7.0)
 */
export function roundToIeltsBand(score: number): number {
  const whole = Math.floor(score);
  const frac = score - whole;

  if (frac < 0.25) {
    return Math.min(9.0, Math.max(1.0, whole));
  } else if (frac < 0.75) {
    return Math.min(9.0, Math.max(1.0, whole + 0.5));
  } else {
    return Math.min(9.0, Math.max(1.0, whole + 1.0));
  }
}

/**
 * Maps standard IELTS band score to CEFR level and descriptions.
 */
export function mapBandToCEFR(band: number): {
  level: string;
  descriptor_en: string;
  descriptor_fa: string;
} {
  if (band < 2) {
    return { level: "", descriptor_en: "Insufficient evidence", descriptor_fa: "شواهد کافی برای تخمین سطح وجود ندارد." };
  }
  if (band >= 8.5) {
    return {
      level: "C2",
      descriptor_en: "Proficient User / Mastery",
      descriptor_fa: "تسلط کامل و بومی — درک آسان متون پیچیده و استخراج تمامی جزئیات.",
    };
  }
  if (band >= 7.0) {
    return {
      level: "C1",
      descriptor_en: "Effective Operational Proficiency",
      descriptor_fa: "پیشرفته و مسلط — درک طیف وسیعی از متون و فایل‌های صوتی تخصصی.",
    };
  }
  if (band >= 5.5) {
    return {
      level: "B2",
      descriptor_en: "Vantage / Independent User",
      descriptor_fa: "کاربر مستقل — تسلط بر ایده‌های اصلی در شرایط مختلف کاری و تحصیلی.",
    };
  }
  if (band >= 4.0) {
    return {
      level: "B1",
      descriptor_en: "Threshold / Intermediate",
      descriptor_fa: "متوسط کاربردی — درک نکات اصلی موضوعات آشنا و روزمره.",
    };
  }
  return {
    level: "A2",
    descriptor_en: "Waystage / Elementary",
    descriptor_fa: "مقدماتی — نیازمند تمرین بیشتر بر روی واژگان پایه و قواعد ساختاری.",
  };
}

/**
 * Grades an entire IELTS exam module (Listening or Reading).
 */
export function gradeExamModule(
  module: IeltsModule,
  userAnswers: Record<number, string | string[]>,
  category: IeltsExamCategory = "Academic"
): {
  summary: SkillScoreSummary;
  gradingResults: QuestionGradingResult[];
  questionTypeStats: Record<
    string,
    { total: number; correct: number; accuracy: number }
  >;
  recommendations: string[];
  cdmDiagnosis?: CdmExamDiagnosticSummary;
} {
  if (module.skill !== "reading" && module.skill !== "listening") {
    throw new Error("Writing and speaking require a rubric review");
  }
  const bySection = new Map(module.sections.map(s => [s.id, s]));
  const allQuestions: IeltsQuestion[] = [];
  module.sections.forEach((sec) => {
    sec.questions.forEach((q) => {
      allQuestions.push(q);
    });
  });

  const gradingResults: QuestionGradingResult[] = [];
  const usedKeys = new Set<number>();
  let correctCount = 0;
  let answeredCount = 0;
  const questionTypeStats: Record<
    string,
    { total: number; correct: number; accuracy: number }
  > = {};

  allQuestions.forEach((q) => {
    const userAns = userAnswers[q.question_number];
    const answered = Array.isArray(userAns) ? userAns.some(a => a.trim()) : Boolean(userAns?.trim());
    if (answered) answeredCount++;
    const section = bySection.get(q.section_id);
    let isCorrect = false;
    let accepted = q.accepted_answers;
    if (section?.paper_pages) {
      // Match letters literally. "F" is a choice, not an abbreviation for False.
      const options = q.answer_group
        ? section.questions.filter(other => other.answer_group === q.answer_group)
        : [q];
      const input = typeof userAns === "string" ? paperAnswer(userAns) : "";
      const match = input && options.find(other => !usedKeys.has(other.question_number) &&
        other.accepted_answers.some(key => paperAnswer(key) === input));
      if (match) {
        usedKeys.add(match.question_number);
        isCorrect = true;
      }
      if (q.answer_group) accepted = options.flatMap(option => option.accepted_answers);
    } else if (answered && q.question_type === "multiple_choice_multiple_answers") {
      isCorrect = isAnswerCorrect(userAns, q.accepted_answers);
    } else if (answered && typeof userAns === "string") {
      if (q.question_type === "fill_in_the_blank") {
        const oneWord = /\bone word\b/i.test(section?.instructions || "");
        const unit = userAns.match(/[£$€%]/g) || [];
        const validUnit = !oneWord || unit.length === 0 || (unit.length === 1 &&
          (q.prompt.includes(unit[0]) || q.accepted_answers.some(key => key.includes(unit[0]))));
        const fits = !oneWord || !/\s/.test(userAns.trim().replace(/^[£$€]\s*/, "")) ||
          q.accepted_answers.some(key => key.toLowerCase() === userAns.trim().toLowerCase());
        isCorrect = validUnit && fits && isAnswerCorrect(userAns, q.accepted_answers);
      } else {
        isCorrect = q.accepted_answers.some(key => key.trim().toLowerCase() === userAns.trim().toLowerCase());
      }
    }

    if (isCorrect) correctCount++;

    gradingResults.push({
      question_number: q.question_number,
      question_id: q.id,
      prompt: q.prompt.replace(/\[blank_\d+\]/g, "____"),
      section_number: section?.section_number,
      user_answer: userAns ?? null,
      accepted_answers: accepted,
      is_correct: isCorrect,
      score_earned: isCorrect ? 1 : 0,
      max_score: 1,
      explanation: q.explanation,
      passage_reference: q.passage_reference,
      transcript_timestamp: q.transcript_timestamp,
    });

    // Update stats per question type
    const qType = section?.paper_pages && q.question_type === "fill_in_the_blank"
      ? module.skill === "reading" && /^[ivx]+$/.test(q.accepted_answers[0]) ? "matching_headings"
      : q.answer_group ? "choose_multiple" : /^[A-Z]$/.test(q.accepted_answers[0]) ? "choice_or_matching" : "completion"
      : q.question_type;
    if (!questionTypeStats[qType]) {
      questionTypeStats[qType] = { total: 0, correct: 0, accuracy: 0 };
    }
    questionTypeStats[qType].total += 1;
    if (isCorrect) {
      questionTypeStats[qType].correct += 1;
    }
  });

  // Calculate percentage accuracy per type
  Object.keys(questionTypeStats).forEach((k) => {
    const item = questionTypeStats[k];
    item.accuracy = Math.round((item.correct / item.total) * 100);
  });

  const totalQuestions = allQuestions.length || 40;
  const rawScore = correctCount;
  const bandScore = answeredCount ? calculateIeltsBandScore(rawScore, module.skill, category) : 0;
  const accuracyRate = Math.round((correctCount / totalQuestions) * 100);

  const recommendations: string[] = [];
  if (module.skill === "listening") {
    const numberErrors = allQuestions.filter((q, i) => !gradingResults[i].is_correct &&
      String(gradingResults[i].user_answer ?? "").trim() && q.accepted_answers.some(key => /^\d+$/.test(key)));
    if (numberErrors.length) {
      recommendations.push("برای مرور عددها، ضبط را دوباره گوش کنید و عدد نهایی را با پاسخ خود مقایسه کنید. شمارهٔ سؤال‌ها " +
        numberErrors.map(q => q.question_number).join("، ") + " است.");
    }
  }
  if (answeredCount < totalQuestions) {
    recommendations.push(`تعداد سؤال‌های بی‌پاسخ ${totalQuestions - answeredCount} از ${totalQuestions} است. هر سؤال بی‌پاسخ صفر امتیاز دارد.`);
  }
  if (correctCount === totalQuestions) {
    recommendations.push("تمام پاسخ‌ها درست بودند. برای سنجش دوباره، مجموعه‌ای با موضوع متفاوت انتخاب کنید.");
  }

  // Type specific recommendations
  if (
    answeredCount > correctCount && questionTypeStats["matching_headings"] &&
    questionTypeStats["matching_headings"].accuracy < 60
  ) {
    recommendations.push(
      "در سوالات Matching Headings، روی خواندن اجمالی (Skimming) و تشخیص ایده محوری هر پاراگراف تمرین کنید."
    );
  }
  if (
    answeredCount > correctCount && questionTypeStats["true_false_not_given"] &&
    questionTypeStats["true_false_not_given"].accuracy < 65
  ) {
    recommendations.push(
      "در سوالات True/False/Not Given، به قیدهای محدودکننده مانند 'only', 'always', 'rarely' دقت فرمایید."
    );
  }
  if (
    answeredCount > correctCount &&
    (questionTypeStats.completion ?? questionTypeStats.fill_in_the_blank)?.accuracy < 70
  ) {
    recommendations.push(
      "در سوالات جای خالی، املای کلمات (Spelling) و محدودیت تعداد واژگان (Word Limit) را مجدداً مرور کنید."
    );
  }

  // Engine 4: GAT + NeuralCDM Causal Prerequisite Diagnosis on Module Errors
  let cdmDiagnosis: CdmExamDiagnosticSummary | undefined = undefined;
  try {
    if (answeredCount === totalQuestions && correctCount < answeredCount) {
      const cdm = NeuralCdmEngine.getInstance();
      cdmDiagnosis = cdm.diagnoseIeltsExamResults({
        examId: module.exam_id,
        skill: module.skill,
        gradingResults,
      });
    }
  } catch {
    // Safe fallback
  }

  return {
    summary: {
      raw_score: rawScore,
      max_score: totalQuestions,
      band_score: bandScore,
      total_questions: totalQuestions,
      correct_count: correctCount,
      accuracy_rate: accuracyRate,
    },
    gradingResults,
    questionTypeStats,
    recommendations,
    cdmDiagnosis,
  };
}
