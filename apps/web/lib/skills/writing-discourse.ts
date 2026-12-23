import type { CefrLevel } from "../../data/skills/games/types";

export interface SentenceRelation {
  i: number;
  j: number;
  contradiction: number;
  equivalent: number;
}

export type FindingCode = "REFERENCE" | "ROLE" | "ENTITY" | "CAUSE" | "CIRCULAR" |
  "GENERALIZATION" | "SUPPORT" | "RESTATE" | "CONFLICT" | "REGISTER";
export interface Finding {
  code: FindingCode;
  hint: string;
  revision: string;
  excerpt: string;
  sentence: number;
}

const guidance: Record<FindingCode, [string, string]> = {
  REFERENCE: ["ضمیر به کدام شخص یا چیز اشاره می‌کند؟", "به‌جای ضمیر مبهم، نام شخص یا شیء مورد نظر را تکرار کن."],
  ROLE: ["چه کسی این کار را انجام می‌دهد و چه چیزی دریافت می‌کند؟", "فاعل، فعل و مفعول را دوباره بررسی کن. اگر منظورت استعاره است، زمینهٔ آن را روشن کن."],
  ENTITY: ["آیا در هر دو جمله از یک شخص یا یک شیء حرف می‌زنی؟", "نام، تعداد یا ویژگی‌ها را یکسان نگه دار یا علت تغییر را توضیح بده."],
  CAUSE: ["چرا از جملهٔ اول چنین نتیجه‌ای می‌گیری؟", "قبل از نتیجه یک جمله اضافه کن که رابطهٔ علت و معلول را نشان دهد."],
  CIRCULAR: ["آیا دلیل، اطلاعاتی بیشتر از خود ادعا می‌دهد؟", "بعد از because دلیل مستقلی بیاور و با یک مثال نشان بده چرا درست است."],
  GENERALIZATION: ["آیا این یک مثال برای نتیجه‌گیری دربارهٔ همه کافی است؟", "دامنهٔ ادعا را محدود کن یا برای تعمیم آن شواهد بیشتری بیاور."],
  SUPPORT: ["کدام شاهد یا مثال از این ادعا پشتیبانی می‌کند؟", "یک مشاهدهٔ مشخص را کنار ادعا بیاور و توضیح بده چرا به این نتیجه منجر می‌شود."],
  RESTATE: ["این جمله چه اطلاعاتی به گفتهٔ قبلی اضافه می‌کند؟", "دو جملهٔ هم‌معنی را ادغام کن یا در جملهٔ دوم یک جزئیات تازه بیاور."],
  CONFLICT: ["این دو گفته ممکن است ناسازگار باشند. زمان و موضوعشان یکی است؟", "اگر هر دو گفته درست‌اند، تفاوت زمان، شرایط یا گوینده را مشخص کن."],
  REGISTER: ["این لحن با مخاطب نوشته هماهنگ است؟", "در گزارش یا نامهٔ رسمی، عبارت محاوره‌ای را با معادل دقیق‌تری جایگزین کن."],
};

const argumentStages: Partial<Record<CefrLevel, number[]>> = {
  B1: [2, 5, 7, 8, 9, 10], B2: [1, 2, 3, 5, 7, 8, 10],
  C1: [1, 2, 3, 5, 6, 7, 8, 10], C2: [1, 2, 3, 4, 5, 6, 7, 8, 9],
};
const reasons = /\b(?:because|since|due to|for instance|for example|such as|evidence|records?|observed|data|survey|according to|suggests?|indicates?|shows?|reveals?|demonstrates?|illustrates?|found|reported|consider|imagine|\d+)\b/i;
const claim = /\b(?:always|all|every|never|clearly|undoubtedly|must|should|proves?|certainly|obviously|inevitably|i (?:believe|think|argue))\b/i;
const conclusion = /^(?:therefore|thus|consequently|as a result|hence|for this reason|so)\b/i;
const change = /\b(?:previously|today|yesterday|now|later|then|before|after|said|claimed|according|if|perhaps|might|could|sometimes|but|however|although|while|no longer|used to)\b/i;
const subject = /^(?:the |my |our |a |an )?([a-z]+) (?:is|was|has|had|can|cannot|does|did)\b/i;
const names = /^([A-Z][a-z]+) (?:called|met|helped|visited|told|asked|emailed|phoned|wrote to|spoke to|thanked) ([A-Z][a-z]+)\b/;
const facts = /^(?:the |my |our )?(robot|drone|visitor|suspect|witness|inspector|machine|device|officer|car|vehicle|model|captain|thief|driver|i|it|he|she) (is|was|has|had) (?:called |named )?([a-z]+|\d+)(?: (?:[a-z]+ )?(eyes?|arms?|legs?|wheels?|years? old))?[.!]?$/i;
const numbers = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");
const abstractObject = /\b(?:drink|drinks|drank|eat|eats|ate|chew|chews|swallow|swallows)\s+(?:the |my |some )?(?:happiness|honesty|justice|patience|democracy|freedom|sadness|kindness|intelligence)\b/i;
const impossibleAgent = /\b(?:the |a |my )?(?:table|floor|battery|button|wrench|chair|envelope|document|window|ink|door) (?:ate|drank|slept|apologized|testified|confessed|married)\b/i;

function circular(line: string) {
  const parts = line.toLowerCase().split(/\bbecause\b/);
  if (parts.length !== 2) return false;
  const core = (s: string) => s.replace(/^(?:i think |i believe )/, "")
    .replace(/\b(?:it|they|this|that|is|are|was|were|very|really|the|a|an)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim();
  const [a,b] = parts.map(core);
  return !!a && !!b && (a === b || (/^\s*(?:it|they|this|that)\b/.test(parts[1]) && a.endsWith(" " + b)));
}

// Only compare stable attributes with an unambiguous antecedent. Keep suggestions
// distinct from the explicit contradictions which can block progression.
export function analyzeDiscourse(
  lines: string[], level: CefrLevel, stage: number, relations: SentenceRelation[],
  semanticLink?: (i: number, j: number) => number,
) {
  const findings = new Map<FindingCode, Finding>();
  const add = (code: FindingCode, i: number, j = i) => {
    if (findings.has(code)) return;
    const [hint, revision] = guidance[code];
    findings.set(code, { code, hint, revision, sentence: j + 1,
      excerpt: i === j ? lines[j] : lines[i] + " … " + lines[j] });
  };
  const advanced = !level.startsWith("A");
  const entities = new Map<string, {index:number; value:string}>();
  let antecedent = "";
  let lastClaim = -1;
  let supported = false;
  for (const [i, line] of lines.entries()) {
    const prev = lines[i-1] ?? "";
    const participants = line.match(names);
    if ((participants && /\b(?:because|when|while|that) (?:he|she|his|her)\b/i.test(line)) ||
        (i === 0 && /^(?:he|she|they|him|her|his|their)\b/i.test(line))) add("REFERENCE",i);
    if (prev.match(names) && /^(?:he|she|his|her)\b/i.test(line)) add("REFERENCE",i-1,i);
    if ((abstractObject.test(line) || impossibleAgent.test(line)) && !/\b(?:like|dream|pretend|metaphor|imagine)\b/i.test(line)) add("ROLE",i);

    if (change.test(line)) {
      antecedent = "";
      entities.clear();
    } else {
      const match = line.match(facts);
      const actor = line.match(subject)?.[1]?.toLowerCase();
      if (actor && !/^(?:it|he|she)$/.test(actor)) antecedent = actor;
      if (match) {
        const [,who,verb,raw,attribute] = match;
        const key = /^(it|he|she)$/i.test(who) ? antecedent : who.toLowerCase();
        const value = raw.toLowerCase();
        const count = numbers.indexOf(value);
        const property = attribute ? attribute.toLowerCase().replace(/s\b/, "") :
          /\b(?:called|named)\b/i.test(line) ? "name" :
          /^(?:red|blue|green|yellow|white|black|silver|orange|purple)$/.test(value) ? "colour" : "";
        if (key && property && (!attribute || count >= 0 || /^\d+$/.test(value))) {
          const slot = [key,verb,property].join("/");
          const canonical = count >= 0 ? String(count) : value;
          const previous = entities.get(slot);
          if (previous && previous.value !== canonical) add("ENTITY",previous.index,i);
          entities.set(slot, {index:i,value:canonical});
        }
      }
      if (!actor) antecedent = "";
    }
    if (circular(line)) add("CIRCULAR",i);
    if (/\b(?:all|every|everyone|always|never)\b.*\b(?:because|based on|since)\s+(?:just |only )?(?:one|a single)\b/i.test(line)) add("GENERALIZATION",i);
    if (i && conclusion.test(line) && semanticLink && semanticLink(i-1,i)<0.25 &&
        (i < 2 || semanticLink(i-2,i)<0.24)) add("CAUSE",i-1,i);
    if (advanced && level !== "B1" && !(level === "B2" && stage === 9) &&
        /\b(?:gonna|wanna|kinda|dunno|lol|omg|you guys|super cool)\b/i.test(line)) add("REGISTER",i);
    if (claim.test(line)) lastClaim = i;
    if (reasons.test(line) && !circular(line)) supported = true;
  }
  if (argumentStages[level]?.includes(stage) && lastClaim >= 0 && !supported && lines.length >= 4) add("SUPPORT",lastClaim);
  for (const {i,j,contradiction,equivalent} of relations) {
    if (!lines[i] || !lines[j] || j <= i || change.test(lines[i]) || change.test(lines[j])) continue;
    if (contradiction >= 0.94) add("CONFLICT",i,j);
    if (equivalent >= 0.94 && lines[i].toLowerCase() !== lines[j].toLowerCase()) add("RESTATE",i,j);
  }
  return [...findings.values()];
}
