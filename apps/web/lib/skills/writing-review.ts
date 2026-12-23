import { writingGoals } from "../../data/skills/games/writing-goals.ts";
import type { CefrLevel } from "../../data/skills/games/types";
import { analyzeDiscourse, type Finding, type SentenceRelation } from "./writing-discourse.ts";

export type ReviewVectors = Float32Array[];
export interface ReviewAnalysis {
  vectors: ReviewVectors;
  relations?: SentenceRelation[];
  pending?: boolean;
  partial?: boolean;
}
export interface WritingReview {
  findings: Finding[];
  comparedPairs: number;
  partial: boolean;
  method: "minilm" | "basic";
  relevance: number;
  coherence: number;
  covered: string[];
  missing: string[];
  comments: { hint: string; excerpt?: string }[];
  issues: string[];
}

const profile = {
  A1: { focus: 0.45, flow: 0.2, minimum: 45 },
  A2: { focus: 0.45, flow: 0.3, minimum: 48 },
  B1: { focus: 0.42, flow: 0.4, minimum: 50 },
  B2: { focus: 0.42, flow: 0.45, minimum: 52 },
  C1: { focus: 0.4, flow: 0.5, minimum: 54 },
  C2: { focus: 0.4, flow: 0.55, minimum: 56 },
};

function sentences(text: string) {
  if (typeof Intl.Segmenter !== "function") {
    return (text.match(/[^.!?\n]+[.!?]*/g) ?? []).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
  }
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  return Array.from(segmenter.segment(text), part => part.segment.trim()).filter(s => /[a-z]/i.test(s));
}

export function reviewInputs(text: string, level: CefrLevel, stage: number) {
  return [...writingGoals[level][stage - 1].map(goal => goal[1]), ...sentences(text)];
}

const stop = new Set("a an the of is was were be been am are it i we my you they he she his her its me us this that these those their our your which who where when what and but or if for by on in at from as with to then before after would will may might must could should have had has did do does not so there very some more can".split(" "));
function roots(line: string) {
  return new Set((line.toLowerCase().match(/[a-z]+/g) ?? [])
    .filter(w => !stop.has(w)).map(w => w.replace(/(?:ies)$/, "y").replace(/(?<=.{3})(?:ing|ed|es|s)$/, "")));
}

function overlap(a: Set<string>, b: Set<string>) {
  let count = 0;
  for (const w of a) if (b.has(w)) count++;
  return count;
}

// Compare only unqualified assertions. Contrasts, hypotheses and reported speech may legitimately disagree.
function contradiction(lines: string[]) {
  const claims = new Map<string, { value: string; index: number }>();
  for (const [index, line] of lines.entries()) {
    if (line.endsWith("?")) continue;
    const normalized = line.toLowerCase().replace(/’/g, "'").replace(/\bcan't\b|\bcannot\b/g, "can not")
      .replace(/n't\b/g, " not").replace(/\bi'm\b/g, "i am").replace(/\bit's\b/g, "it is")
      .replace(/[.!?,]+$/g, "").replace(/\s+/g, " ")
      .replace(/^((?:(?:the|my|our|this) )?[a-z]+) (like|love|need|want|believe|agree|support|prove|show|confirm|require|recommend|work|help)(s?) /,
        (_, subject, verb, ending) => subject + (ending ? " does " : " do ") + verb + " ");
    if (/\b(?:if|once|previously|now|then|before|after|yesterday|today|later|but|however|although|because|said|claims? that|claimed|according|thought|while|sometimes|usually|used to|no longer)\b/.test(normalized)) continue;
    const match = normalized.match(/^((?:i|we|he|she|it|they|(?:the|my|our|this) [a-z]+|[a-z]+)) (am|is|are|was|were|can|do|does|did|has|have) (not )?(.+)$/);
    if (!match) continue;
    const [, subject, verb, negation, rest] = match;
    const key = subject + " " + verb;
    const facts = [[key + " " + rest, negation ? "no" : "yes"]];
    if (!negation) {
      const category = ["red blue yellow green black white", "open closed", "empty full", "dry wet", "guilty innocent"]
        .find(group => group.split(" ").includes(rest));
      if (subject === "my name" || category) facts.push([key + ":" + category, rest]);
      const count = rest.match(/^(one|two|three|four|five|six|seven|eight|nine|ten|\d+) (eyes?|arms?|legs?|wheels?|hands?)$/);
      if (count) {
        const number = "zero one two three four five six seven eight nine ten".split(" ").indexOf(count[1]);
        facts.push([key + ":" + count[2].replace(/s$/, ""), number < 0 ? count[1] : String(number)]);
      }
    }
    for (const [fact, value] of facts) {
      const earlier = claims.get(fact);
      if (earlier && earlier.value !== value) return [earlier.index, index];
      claims.set(fact, { value, index });
    }
  }
}

const predicate = /\b(?:am|are|is|was|were|be|have|has|had|can|cannot|could|would|will|must|should|may|might|do|does|did|need|like|love|want|see|help|walk|fly|live|work|look|know|say|call|please|go|come|bring|take|turn|keep|make|use|get|think|believe|feel|seem|show|suggest|mean|require|provide|find|found|came|went|saw|took|made|gave|left|heard|built|wrote|[a-z]{3,}(?:ed|es|ts|ns|ks|ds|ws|rs|ls|ms|ps|ys))\b|['’](?:m|s|re|ll|ve|d|t)\b/i;
const linking = /^(?:however|therefore|moreover|nevertheless|furthermore|consequently|thus|in contrast|in addition|on the other hand|as a result)\b/i;
const clamp = (value: number) => Math.round(Math.max(0, Math.min(100, value)));

// Very short personal statements often share high cosine similarity despite
// answering different questions (e.g. "my friends" vs "I can help my friends").
function introductionScores(line: string) {
  return [
    /\b(?:my name|call me|called|named|i am|i['’]m|this is|meet|sparky)\b/i.test(line),
    /\b(?:eyes?|legs?|arms?|head|face|hands?|wheels?|body|shell|hair|ears?|nose|feet|mouth|colou?r|red|blue|green|yellow|silver|black|white|purple|pink|orange|gold|metal|tall|short|small|big|tiny|round|look like|shiny)\b/i.test(line),
    /\b(?:can|able to|know how|good at|built to|skill|help|walk|dance|run|fly|sing|carry|clean|play|read|write|jump|cook|draw)\b/i.test(line),
  ];
}

export function reviewWriting(text: string, level: CefrLevel, stage: number, analysis?: ReviewVectors | ReviewAnalysis): WritingReview {
  const goals = writingGoals[level][stage - 1];
  const introduction = level === "A1" && stage === 1;
  const lines = sentences(text);
  const rules = profile[level];
  const vectors = Array.isArray(analysis) ? analysis : analysis?.vectors;
  const model = vectors?.length === lines.length + goals.length &&
    vectors.every(v => v.length === 384 && v.every(Number.isFinite)) ? vectors : undefined;
  const content = [...goals.map(g => g[1]), ...lines].map(roots);
  const similarity = (a: number, b: number) => {
    const common = overlap(content[a], content[b]);
    if (!model) return common ? Math.min(1, 0.34 + 0.15 * (common - 1)) : 0;
    return model[a].reduce((sum, x, i) => sum + x * model[b][i], 0);
  };
  const comments: WritingReview["comments"] = [];
  const issues: string[] = [];
  const evidence = goals.map(() => 0);
  let related = 0, linked = 0, fragments = 0, duplicates = 0;
  let topicSupport = 0;
  const strengths: number[] = [];
  let weakLink = -1, repeated = -1, fragment = -1, drift = -1;
  const seen = new Set<string>();
  const threshold = model ? 0.31 : 0.3;
  const topical: boolean[] = [];
  for (const [i, line] of lines.entries()) {
    const row = goals.length + i;
    const words = line.toLowerCase().match(/[a-z]+/g) ?? [];
    const key = words.join(" ");
    let duplicate = seen.has(key);
    seen.add(key);
    let connected = false;
    // Compare within a short discourse window, including across paragraph boundaries.
    for (let j = Math.max(0, i - 3); j < i; j++) {
      const other = goals.length + j;
      const sim = similarity(row, other);
      const shared = overlap(content[row], content[other]);
      const reuse = shared / Math.max(1, content[row].size, content[other].size);
      if ((model && sim > 0.91 && reuse >= 0.6) || (reuse > 0.83 && shared >= 4)) duplicate = true;
      if (sim >= (j === i - 1 ? 0.21 : 0.29) || shared >= 2) connected = true;
    }
    if (duplicate) {
      duplicates++;
      repeated = i;
    }
    const list = /\b(?:the (?:word|expression|term|phrase)|vocabulary list)\s+["“']/i.test(line) ||
      (words.length >= 5 && !words.some(word => stop.has(word)) && !/['’]/.test(line) && level.startsWith("A")) ||
      words.length < 2 || (!predicate.test(line) && !/\b(?:request|reserve|remember|shed|differ|thank|invite|recommend|prefer|argue|agree|disagree|consider|propose)\b/i.test(line)
        && !/^(?:dear|thanks?|hello|hi|regards|sincerely)\b/i.test(line));
    if (list) {
      fragments++;
      fragment = i;
    }
    const cues = introduction ? introductionScores(line) : null;
    const scores = goals.map((_, g) => {
      const sim = similarity(g, row);
      if (!cues) return sim;
      return cues[g] ? Math.max(sim, 0.33) : sim >= 0.5 ? sim : 0;
    });
    const strength = Math.max(...scores);
    strengths.push(strength);
    const onTopic = strength >= threshold;
    topical.push(onTopic);
    if (onTopic) related++;
    else if (!connected && strength < 0.2 && (drift < 0 || strengths[drift] > strength)) drift = i;
    if (onTopic && !duplicate && !list) topicSupport++;
    if (!duplicate && !list) scores.forEach((score, g) => { evidence[g] = Math.max(evidence[g], score); });
    if (i === 0) continue;
    // A beginner's parallel descriptions can be coherent without explicit connectors.
    if (!duplicate && connected) linked++;
    else if (!duplicate && onTopic && topical[i - 1] && !linking.test(line)) linked += level.startsWith("A") ? 1 : 0.5;
    else if (!duplicate && weakLink < 0) weakLink = i;
  }

  const covered: string[] = [], missing: string[] = [];
  goals.forEach(([label], i) => (evidence[i] >= threshold ? covered : missing).push(label));
  const n = Math.max(1, lines.length);
  const focus = related / n;
  const flow = linked / Math.max(1, n - 1);
  const conflict = contradiction(lines);
  const relations = model && !Array.isArray(analysis) ? analysis?.relations ?? [] : [];
  const findings = analyzeDiscourse(lines, level, stage, relations,
    model ? (i,j) => similarity(goals.length+i,goals.length+j) : undefined)
    .filter(f => !conflict || (f.code !== "CONFLICT" && f.code !== "ENTITY"));
  const has = (code: Finding["code"]) => findings.some(f => f.code === code);
  const advanced = !level.startsWith("A");
  const paragraphs = text.trim().split(/\n+/).filter(p => /[a-z]/i.test(p));
  const oneBlock = advanced && paragraphs.length < 2;
  // A single paragraph can also wander off topic. Require a sustained gap
  // between relevant statements, not an isolated example or greeting.
  let detour = -1;
  if (model && paragraphs.length === 1) {
    let start = -1;
    for (let i=0; i<strengths.length; i++) {
      if (topical[i]) {
        if (start > 0 && i-start >= 4 && i-start >= n*0.25) {
          const gap = strengths.slice(start,i);
          if (gap.reduce((sum,x)=>sum+x,0)/gap.length < 0.21) {
            detour = start;
            break;
          }
        }
        start = -1;
      } else if (start < 0) start = i;
    }
  }
  // A paragraph may elaborate an example without repeating the topic words.
  // Look for a sustained change of subject, not a single low-similarity sentence.
  let offset = 0;
  let unrelatedBlock = -1;
  if (model && advanced && paragraphs.length > 1) {
    for (const paragraph of paragraphs) {
      const size = sentences(paragraph).length;
      const block = strengths.slice(offset, offset + size);
      if (size >= 3 && block.filter(s => s >= threshold).length < size / 5 &&
          block.reduce((sum, x) => sum + x, 0) / size < 0.22) {
        unrelatedBlock = offset;
        break;
      }
      offset += size;
    }
  }
  const offTopicSection = unrelatedBlock >= 0 || detour >= 0;
  const connectors = lines.filter(s => linking.test(s)).length;
  const repetitive = duplicates / n >= 0.25 || connectors / n > 0.65;
  const fragmented = fragments / n >= (advanced ? 0.55 : 0.5);
  // Soft findings inform feedback. An uncertain inference by itself never vetoes a draft.
  const reasoningPenalty = (has("CIRCULAR") ? 18 : 0) + (has("GENERALIZATION") ? 13 : 0) +
    (has("SUPPORT") ? (level.startsWith("C") ? 10 : 5) : 0);
  const relevance = clamp(60 * covered.length / goals.length + 40 * focus - 40 * fragments / n - 30 * duplicates / n -
    (offTopicSection ? 25 : 0) - reasoningPenalty);
  const coherence = clamp((lines.length > 1 ? 35 + 65 * flow : 0) - 65 * duplicates / n -
    (conflict ? 60 : 0) - (oneBlock ? 16 : 0) - (offTopicSection ? 25 : 0) -
    (connectors / n > 0.65 ? 25 : 0) - (has("CAUSE") ? 12 : 0));
  if (conflict) {
    issues.push("دو جمله ظاهراً با هم تناقض دارند. اگر موقعیت عوض شده، زمان یا علت تغییر را مشخص کن.");
    comments.push({ hint: "این دو گفته را با هم مقایسه کن.", excerpt: conflict.map(i => lines[i]).join(" … ") });
  }
  if (fragmented) {
    issues.push("به‌جای فهرست یا توضیح واژه‌ها، با جمله‌های کامل به سؤال جواب بده.");
    comments.push({ hint: "در این بخش چه کسی چه کاری می‌کند؟", excerpt: lines[fragment] });
  }
  if (repetitive) {
    issues.push("هر جمله باید نکته‌ای تازه اضافه کند. تکرار جمله یا شروع مداوم با کلمات ربط را کم کن.");
    if (repeated >= 0) comments.push({ hint: "این نکته قبلاً آمده است.", excerpt: lines[repeated] });
  }
  if (covered.length < (introduction ? 3 : 2) || topicSupport < 2 || focus < rules.focus || relevance < rules.minimum) {
    issues.push("پاسخ را به بخش‌های اصلی مأموریت پیوند بده. برای هر بخش یک جزئیات مشخص بنویس.");
  }
  if (detour >= 0) {
    issues.push("چند جملهٔ پیاپی از موضوع دور شده‌اند. رابطهٔ آن‌ها با سؤال را توضیح بده یا آن‌ها را حذف کن.");
    comments.push({ hint: "تغییر موضوع از اینجا شروع می‌شود.", excerpt: lines.slice(detour,detour+2).join(" ") });
  } else if (unrelatedBlock >= 0) {
    issues.push("یک بند از موضوع اصلی فاصله گرفته است. توضیح بده این بند چه کمکی به پاسخ می‌کند یا آن را حذف کن.");
    comments.push({ hint: "شروع بند را بازبینی کن.", excerpt: lines[unrelatedBlock] });
  } else if (drift >= 0 && (focus < 0.6 || (model && !advanced && strengths[drift] < 0.15))) {
    comments.push({ hint: "ارتباط این جمله با موضوع را روشن‌تر کن.", excerpt: lines[drift] });
  }
  if (flow < (model ? rules.flow : rules.flow * 0.5) || coherence < (model ? rules.minimum : 40)) {
    if (!conflict && !repetitive) issues.push("رابطهٔ ایده‌ها را روشن کن. ترتیب اتفاق‌ها، علت یا نتیجه را نشان بده.");
    if (weakLink > 0) comments.push({ hint: "چطور از جملهٔ اول به جملهٔ بعد رسیدی؟", excerpt: lines.slice(weakLink - 1, weakLink + 1).join(" ") });
  }
  if (oneBlock) comments.push({ hint: "با شروع ایدهٔ بعدی، بند تازه‌ای بساز و رابطه‌اش را با بند قبل نشان بده." });
  return { method: model ? "minilm" : "basic", relevance, coherence, covered, missing, comments, issues,
    findings, comparedPairs: relations.length,
    partial: !!(analysis && !Array.isArray(analysis) && (analysis.pending || analysis.partial)) };
}
