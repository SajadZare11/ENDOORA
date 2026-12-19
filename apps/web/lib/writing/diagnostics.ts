import type { WritingCefrLevel, WritingSession } from "@/data/writing";
import {
  ERROR_TAXONOMY,
  evaluateStudentWriting,
  type DetectedErrorItem,
  type ErrorCodeType,
} from "@/lib/skills/writing-evaluator";

export { ERROR_TAXONOMY, type DetectedErrorItem, type ErrorCodeType };

export interface StyleInsightItem {
  id: string;
  severity: "info" | "warn";
  titleFa: string;
  detailFa: string;
}

export interface WritingDiagnosticReport {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  avgWordsPerSentence: number;
  minWords: number;
  maxWords: number;
  wordStatus: "empty" | "under" | "on-target" | "over";
  wordProgressPercent: number;
  detectedErrors: DetectedErrorItem[];
  usedVocab: string[];
  missingVocab: string[];
  usedCohesive: string[];
  styleInsights: StyleInsightItem[];
}

const STOP_WORDS = new Set([
  "the", "and", "that", "have", "for", "not", "with", "you", "this", "but",
  "his", "from", "they", "say", "her", "she", "will", "one", "all", "would",
  "there", "their", "what", "about", "which", "when", "make", "can", "like",
  "time", "just", "him", "know", "take", "into", "year", "your", "some",
  "could", "them", "other", "than", "then", "now", "look", "only", "come",
  "its", "over", "also", "back", "after", "use", "two", "how", "our", "well",
  "even", "want", "because", "any", "these", "give", "most", "are", "was",
  "were", "been", "has", "had", "more", "very", "such", "many", "much",
]);

function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;
}

export function analyzeWritingDraft(
  text: string,
  session: WritingSession
): WritingDiagnosticReport {
  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const paragraphCount = countParagraphs(trimmed);

  const rawSentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = rawSentences.length;
  const avgWordsPerSentence =
    sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;

  let wordStatus: WritingDiagnosticReport["wordStatus"] = "empty";
  if (wordCount > 0 && wordCount < session.minWords) {
    wordStatus = "under";
  } else if (wordCount >= session.minWords && wordCount <= session.maxWords) {
    wordStatus = "on-target";
  } else if (wordCount > session.maxWords) {
    wordStatus = "over";
  }

  const wordProgressPercent =
    session.minWords > 0
      ? Math.min(100, Math.round((wordCount / session.minWords) * 100))
      : 0;

  // Run rule-based error detection from Endoora's writing evaluator
  const vocabPhrases = session.languageDevelopment.vocabItems.map((v) => v.phrase);
  const baseEval =
    wordCount > 0
      ? evaluateStudentWriting(
          trimmed,
          session.level as WritingCefrLevel,
          vocabPhrases,
          "draft2",
          0,
          1
        )
      : null;

  const lowerText = trimmed.toLowerCase();

  // Check vocab matches (support multi-word phrases & flexible stems for slash phrases like "spicy / sour / sweet")
  const usedVocab: string[] = [];
  const missingVocab: string[] = [];
  for (const item of session.languageDevelopment.vocabItems) {
    const alternatives = item.phrase
      .split("/")
      .map((part) => part.replace(/\.\.\./g, "").trim().toLowerCase())
      .filter((p) => p.length >= 3);
    const matched = alternatives.some((alt) => lowerText.includes(alt));
    if (matched) {
      usedVocab.push(item.phrase);
    } else {
      missingVocab.push(item.phrase);
    }
  }

  // Check cohesive devices used
  const usedCohesive = session.languageDevelopment.cohesiveDevices.filter((linker) => {
    const clean = linker.replace(/\.\.\./g, "").trim().toLowerCase();
    return clean.length > 0 && lowerText.includes(clean);
  });

  // Level-aware style insights
  const styleInsights: StyleInsightItem[] = [];

  if (wordCount > 0) {
    // 1. Overuse of "I am" (especially relevant in A1)
    const iAmMatches = trimmed.match(/\bI am\b/gi);
    if (iAmMatches && iAmMatches.length >= 4) {
      styleInsights.push({
        id: "overuse-i-am",
        severity: "warn",
        titleFa: `تکرار زیاد «I am» (${iAmMatches.length} بار)`,
        detailFa:
          "برای طبیعی‌تر شدن متن، برخی جمله‌ها را با ساختارهای متنوع‌تر مثل «My name is»، «I live»، «In my free time» یا افعال اصلی شروع کنید.",
      });
    }

    // 2. Repeated content words
    const freq = new Map<string, number>();
    for (const w of words) {
      const clean = w.toLowerCase().replace(/[^a-z'-]/g, "");
      if (clean.length < 4 || STOP_WORDS.has(clean)) continue;
      freq.set(clean, (freq.get(clean) ?? 0) + 1);
    }
    const repeated = [...freq.entries()]
      .filter(([, count]) => count >= (wordCount >= 180 ? 5 : 4))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    if (repeated.length > 0) {
      const summary = repeated.map(([w, c]) => `«${w}» (${c}×)`).join("، ");
      styleInsights.push({
        id: "repeated-words",
        severity: "warn",
        titleFa: `تکرار چندباره واژه: ${summary}`,
        detailFa:
          "در مرحله Language Development می‌توانید برای برخی از این کلمات مترادف یا ضمیر ارجاعی مناسب جایگزین کنید.",
      });
    }

    // 3. Informal contractions in formal/academic B2-C2 essays
    if (session.level === "B2" || session.level === "C1" || session.level === "C2") {
      const contractions = trimmed.match(
        /\b(don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|weren't|I'm|it's|they're|we're)\b/gi
      );
      if (contractions && contractions.length > 0) {
        const unique = Array.from(new Set(contractions.map((c) => c.toLowerCase()))).slice(0, 4);
        styleInsights.push({
          id: "formal-contractions",
          severity: "warn",
          titleFa: `استفاده از مخفف غیررسمی در سطح ${session.level}: ${unique.join("، ")}`,
          detailFa:
            "در مقالات رسمی و آکادمیک B2 تا C2 بهتر است شکل کامل افعال (do not، cannot، it is) به کار برود تا Register رسمی حفظ شود.",
        });
      }
    }

    // 4. Paragraphing check for B1-C2
    if (
      (session.level === "B1" ||
        session.level === "B2" ||
        session.level === "C1" ||
        session.level === "C2") &&
      wordCount >= 110 &&
      paragraphCount < 2
    ) {
      styleInsights.push({
        id: "single-paragraph-essay",
        severity: "warn",
        titleFa: "نیاز به پاراگراف‌بندی (همه متن در یک پاراگراف است)",
        detailFa:
          "در سطوح B1 تا C2 متن را با یک خط خالی به مقدمه، پاراگراف‌های بدنه و نتیجه‌گیری تقسیم کنید تا Organization و خوانایی بالا برود.",
      });
    }

    // 5. Missing end punctuation
    if (wordCount >= 10 && !/[.!?]["']?$/.test(trimmed)) {
      styleInsights.push({
        id: "missing-final-punctuation",
        severity: "info",
        titleFa: "علامت پایان جمله آخر جا افتاده است",
        detailFa: "انتهای آخرین جمله را با نقطه (.) یا علامت مناسب ببندید.",
      });
    }

    // 6. Very short average sentence length at B2-C2
    if (
      (session.level === "B2" || session.level === "C1" || session.level === "C2") &&
      sentenceCount >= 5 &&
      avgWordsPerSentence < 11
    ) {
      styleInsights.push({
        id: "short-sentences-advanced",
        severity: "info",
        titleFa: `میانگین کوتاه جمله‌ها (${avgWordsPerSentence} کلمه در هر جمله)`,
        detailFa:
          "برای تقویت Sentence Variety در این سطح، می‌توانید برخی جمله‌های کوتاه هم‌جهت را با جمله‌واره‌های موصولی یا کلمات ربط (whereas, although, which) ترکیب کنید.",
      });
    }
  }

  return {
    wordCount,
    sentenceCount,
    paragraphCount,
    avgWordsPerSentence,
    minWords: session.minWords,
    maxWords: session.maxWords,
    wordStatus,
    wordProgressPercent,
    detectedErrors: baseEval?.detectedErrors ?? [],
    usedVocab,
    missingVocab,
    usedCohesive,
    styleInsights,
  };
}
