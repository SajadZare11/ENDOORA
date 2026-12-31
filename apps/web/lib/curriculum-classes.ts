import { endooraWithCsrf } from "./endoora-api.ts";
import { errorMessage } from "./error-message.ts";
export interface SampleUnit {
  unit: number;
  title: string;
  grammar: string;
  speaking: string;
}

export interface FutureMilestone {
  phase: string;
  phase_en: string;
  units: string;
  units_en?: string;
  grammar_focus: string[];
  vocabulary_focus: string[];
  status: "in_progress" | "planned" | "completed";
}

export interface RecommendedResource {
  kind: string;
  href: string;
  label_fa: string;
  label_en: string;
  desc_fa: string;
  desc_en: string;
}

export interface CurriculumRecommendation {
  book_id: string | null;
  slug: string;
  book_title: string;
  publisher: string;
  edition: string;
  cover_image_url: string;
  description_fa: string;
  description_en: string;
  track: string;
  track_display_fa: string;
  learning_goal?: string;
  target_cefr: string;
  overall_percentage: number;
  current_unit: number;
  total_units: number;
  estimated_weeks?: number;
  grammar_milestones: string[];
  vocabulary_themes: string[];
  speaking_goals: string[];
  sample_units: SampleUnit[];
  future_milestones: FutureMilestone[];
  recommended_resources?: RecommendedResource[];
}

export interface ScheduleSlot {
  day: "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | string;
  time_window: "morning" | "afternoon" | "evening" | string;
}

export interface ClassEnrollmentRequest {
  id: string;
  preferred_format: "solo" | "group";
  preferred_format_display: string;
  max_classmates: number;
  available_slots: ScheduleSlot[];
  status: "pending" | "claimed" | "matched" | "cancelled";
  status_display: string;
  target_book_title?: string | null;
  notes?: string;
  created_at: string;
}

export interface TeacherSessionLog {
  id: string;
  session_number: number;
  units_covered: string;
  grammar_covered: string;
  vocabulary_list: string[];
  homework_description: string;
  teacher_notes: string;
  session_date: string;
}

export interface LiveClassCohort {
  id: string;
  title: string;
  teacher_id: string;
  teacher_name: string;
  book_title: string;
  class_format: "solo" | "group";
  class_format_display: string;
  classroom_provider?: "livekit" | "bigbluebutton";
  bbb_record_enabled?: boolean;
  meeting_url: string;
  schedule_summary: string;
  next_session_at: string | null;
  students_count: number;
  max_capacity: number;
}

export interface LearnerClassStatus {
  has_active_request: boolean;
  request: ClassEnrollmentRequest | null;
  is_enrolled: boolean;
  cohort: LiveClassCohort | null;
  latest_session_log: TeacherSessionLog | null;
}

export interface OpenRequestItem {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  cefr_level: string;
  preferred_format: "solo" | "group";
  preferred_format_display: string;
  max_classmates: number;
  available_slots: ScheduleSlot[];
  target_book_id: string | null;
  target_book_title: string;
  notes: string;
  created_at: string;
}

export interface CohortSuggestion {
  book_title: string;
  cefr_level: string;
  suggested_capacity: number;
  member_ids: string[];
  student_names: string[];
  common_slots: string[];
}

export interface OpenRequestsResponse {
  requests: OpenRequestItem[];
  cohort_suggestions: CohortSuggestion[];
  total_pending: number;
}

export async function fetchCurriculumRecommendation(): Promise<CurriculumRecommendation | null> {
  try {
    const res = await fetch("/api/curriculum/recommendation/", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as CurriculumRecommendation;
  } catch {
    return null;
  }
}

export async function submitClassEnrollmentRequest(payload: {
  preferred_format: "solo" | "group";
  max_classmates: number;
  available_slots: ScheduleSlot[];
  notes?: string;
}): Promise<{ success: boolean; message_fa?: string; error?: string }> {
  try {
    const res = await endooraWithCsrf("/api/classes/request/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.detail || data.error || "خطا در ثبت درخواست" };
    }
    return { success: true, message_fa: data.message_fa };
  } catch (err: unknown) {
    return { success: false, error: errorMessage(err) || "خطای ارتباط با سرور" };
  }
}

export async function cancelClassEnrollmentRequest(): Promise<{
  success: boolean;
  message_fa?: string;
  message_en?: string;
  error?: string;
}> {
  try {
    const res = await endooraWithCsrf("/api/classes/request/", {
      method: "DELETE",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.detail || data.message_fa || data.error || "خطا در لغو درخواست" };
    }
    return { success: true, message_fa: data.message_fa, message_en: data.message_en };
  } catch (err: unknown) {
    return { success: false, error: errorMessage(err) || "خطای ارتباط با سرور" };
  }
}

export async function updateLearnerGoal(goal: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const res = await endooraWithCsrf("/api/profiles/learner/", {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ goal }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        success: false,
        error: data.message_fa || data.detail || "تغییر هدف ذخیره نشد.",
      };
    }
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: errorMessage(err) || "خطای ارتباط با سرور" };
  }
}

const PERSIAN_DAY_TOKENS = [
  { match: /(?:شنبه|sat(?:urday)?)/i, fa: "شنبه" },
  { match: /(?:یکشنبه|یک‌شنبه|sun(?:day)?)/i, fa: "یکشنبه" },
  { match: /(?:دوشنبه|mon(?:day)?)/i, fa: "دوشنبه" },
  { match: /(?:سه‌شنبه|سه شنبه|tue(?:sday)?)/i, fa: "سه‌شنبه" },
  { match: /(?:چهارشنبه|wed(?:nesday)?)/i, fa: "چهارشنبه" },
  { match: /(?:پنج‌شنبه|پنجشنبه|پنج شنبه|thu(?:rsday)?)/i, fa: "پنج‌شنبه" },
  { match: /(?:جمعه|fri(?:day)?)/i, fa: "جمعه" },
] as const;

const JS_DAY_TO_FA = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه", "شنبه"] as const;

export function parseCohortSchedule(
  scheduleSummary?: string | null,
  nextSessionAt?: string | null,
): { scheduleDays?: string[]; scheduleTimeStart?: string; scheduleTimeEnd?: string } {
  const summary = (scheduleSummary || "").trim();
  const days: string[] = [];

  if (summary) {
    // Check specific multi-word Persian days first so "یکشنبه" doesn't also trigger bare "شنبه"
    const cleaned = summary.replace(/یک‌?شنبه|دوشنبه|سه‌?شنبه|سه شنبه|چهارشنبه|پنج‌?شنبه|پنج شنبه/g, (m) => {
      if (m.includes("یک")) days.push("یکشنبه");
      else if (m.includes("دو")) days.push("دوشنبه");
      else if (m.includes("سه")) days.push("سه‌شنبه");
      else if (m.includes("چهار")) days.push("چهارشنبه");
      else if (m.includes("پنج")) days.push("پنج‌شنبه");
      return " ";
    });
    for (const token of PERSIAN_DAY_TOKENS) {
      if (token.fa === "شنبه" && /(?:شنبه|sat(?:urday)?)/i.test(cleaned)) {
        days.push("شنبه");
      } else if (token.fa === "جمعه" && token.match.test(cleaned)) {
        days.push("جمعه");
      } else if (token.fa !== "شنبه" && token.fa !== "جمعه" && /\b(?:sun|mon|tue|wed|thu)/i.test(cleaned) && token.match.test(cleaned)) {
        days.push(token.fa);
      }
    }
  }

  // Extract HH:MM times if present (normalize Persian digits first)
  const normalizedDigits = summary.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const times = normalizedDigits.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/g) || [];
  let scheduleTimeStart = times[0];
  let scheduleTimeEnd = times[1];

  if (scheduleTimeStart && !scheduleTimeEnd) {
    const [hStr, mStr] = scheduleTimeStart.split(":");
    const totalEndMins = Math.min(23 * 60 + 59, Number(hStr) * 60 + Number(mStr) + 90);
    scheduleTimeEnd = `${String(Math.floor(totalEndMins / 60)).padStart(2, "0")}:${String(totalEndMins % 60).padStart(2, "0")}`;
  }

  if (nextSessionAt) {
    const dt = new Date(nextSessionAt);
    if (!Number.isNaN(dt.getTime())) {
      if (days.length === 0) {
        days.push(JS_DAY_TO_FA[dt.getDay()]);
      }
      if (!scheduleTimeStart) {
        const hh = String(dt.getHours()).padStart(2, "0");
        const mm = String(dt.getMinutes()).padStart(2, "0");
        scheduleTimeStart = `${hh}:${mm}`;
        const end = new Date(dt.getTime() + 90 * 60 * 1000);
        scheduleTimeEnd = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
      }
    }
  }

  const uniqueDays = Array.from(new Set(days));
  return {
    scheduleDays: uniqueDays.length > 0 ? uniqueDays : undefined,
    scheduleTimeStart,
    scheduleTimeEnd,
  };
}

export async function fetchLearnerClassStatus(): Promise<LearnerClassStatus | null> {
  try {
    const res = await fetch("/api/classes/my-status/", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as LearnerClassStatus;
  } catch {
    return null;
  }
}

export async function fetchTeacherOpenClassRequests(): Promise<OpenRequestsResponse | null> {
  try {
    const res = await fetch("/api/teacher/classes/open-requests/", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as OpenRequestsResponse;
  } catch {
    return null;
  }
}

export async function claimTeacherCohort(payload: {
  request_ids: string[];
  title?: string;
  meeting_url?: string;
  schedule_summary?: string;
  next_session_at?: string | null;
}): Promise<{ success: boolean; cohort_id?: string; message_fa?: string; error?: string }> {
  try {
    const res = await endooraWithCsrf("/api/teacher/classes/claim/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || data.detail || "خطا در تشکیل کلاس" };
    }
    return { success: true, cohort_id: data.cohort_id, message_fa: data.message_fa };
  } catch (err: unknown) {
    return { success: false, error: errorMessage(err) || "خطای ارتباط با سرور" };
  }
}

export async function logTeacherSession(payload: {
  cohort_id: string;
  units_covered: string;
  grammar_covered?: string;
  vocabulary_list?: string[];
  homework_description?: string;
  teacher_notes?: string;
  next_session_at?: string | null;
}): Promise<{ success: boolean; log_id?: string; message_fa?: string; error?: string }> {
  try {
    const res = await endooraWithCsrf("/api/teacher/classes/sessions/log/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || data.detail || "خطا در ثبت گزارش جلسه" };
    }
    return { success: true, log_id: data.log_id, message_fa: data.message_fa };
  } catch (err: unknown) {
    return { success: false, error: errorMessage(err) || "خطای ارتباط با سرور" };
  }
}
