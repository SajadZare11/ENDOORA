const practice = {
  grammar: ["دستور زبان", "به فعل و زمان هر جمله دقت کن و با بازی یا درس‌نامه گرامر ساختار را تثبیت کن.", "/skills/grammar"],
  vocabulary: ["واژگان", "قبل از دیدن گزینه‌ها، معنی واژه را در بافت جمله حدس بزن.", "/skills/vocabulary"],
  reading: ["درک مطلب", "متن را بخوان و برای هر پاسخ، یک نشانه دقیق در متن پیدا کن.", "/skills/reading"],
  listening: ["شنیداری", "یک بار برای فهم موضوع و بار دوم برای پیدا کردن جزئیات گوش بده.", "/skills/listening"],
  speaking: ["مکالمه", "صدایت را ضبط کن و دوباره گوش بده. یک جمله را روان‌تر تکرار کن.", "/skills/speaking"],
  writing: ["نوشتن", "یک بند کوتاه بنویس و بعد از دریافت بازخورد، یک جمله را بهتر کن.", "/skills/writing"],
} as const;

type Skill = keyof typeof practice;
export type LearningSignals = {
  placement_completed: boolean;
  focus_areas: { skill: string; score_percentage: number; priority: string }[];
  section_scores: { section: string; answered: number }[];
  telemetry_profile?: {
    skills?: Partial<Record<Skill, { evidence_events: number }>>;
    active_mistakes?: { skill: string; status: string; evidence_count: number; title_fa: string }[];
  };
};

// Follow the server's model ranking. Unanswered placement sections also receive
// a numeric score, so a low score alone cannot justify recommending practice.
export function studentSuggestion(path: LearningSignals) {
  if (!path?.placement_completed || !Array.isArray(path.focus_areas)) return null;
  const telemetry = path.telemetry_profile;
  for (const area of path.focus_areas) {
    if (!area || area.priority !== "high" || !Object.hasOwn(practice, area.skill) ||
        !Number.isFinite(area.score_percentage) || area.score_percentage < 0 || area.score_percentage >= 100) continue;
    const skill = area.skill as Skill;
    const answered = path.section_scores?.find(row => row.section === skill)?.answered ?? 0;
    const events = telemetry?.skills?.[skill]?.evidence_events ?? 0;
    const mistake = telemetry?.active_mistakes?.find(row => row.skill === skill &&
      row.status === "recurring" && row.evidence_count >= 2 && row.title_fa?.trim());
    const [label, task, href] = practice[skill];
    if (mistake) {
      return {
        label, task: "نمونه اشتباهت را ببین و جمله را یک بار با شکل درست آن بنویس.",
        reason: `«${mistake.title_fa.trim()}» چند بار در تمرین‌هایت تکرار شده است.`,
        href: "/mistakes", action: "مرور اشتباهات",
      };
    }
    if (!(answered > 0 || events > 0)) continue;
    const source = events > 0 && answered > 0 ? "تعیین سطح و تمرین‌هایت" : events > 0 ? "تمرین‌هایت" : "تعیین سطح";
    return { label, task, href, action: `تمرین ${label}`, reason: `بر اساس نتیجه ${source}، ${label} از اولویت‌های تمرین توست.` };
  }
  return null;
}

