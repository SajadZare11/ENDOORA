import { endooraApi } from "./endoora-api";
import type { TeacherClass } from "./teacher-classes";

export type PublicCategory =
  | "ielts"
  | "fluency"
  | "starter"
  | "business"
  | "highschool"
  | "phonetics"
  | "debate";

export type PublicClassFormat = "group" | "solo";

export type PublicReviewStatus =
  | "private"
  | "draft"
  | "pending_review"
  | "published"
  | "changes_requested"
  | "rejected"
  | "closed"
  | "suspended";

export const PUBLIC_CATEGORY_OPTIONS: { value: PublicCategory; labelFa: string; labelEn: string }[] = [
  { value: "ielts", labelFa: "آمادگی آزمون آیلتس", labelEn: "IELTS Prep" },
  { value: "fluency", labelFa: "مکالمه و روانی کلام", labelEn: "Fluency & Speaking" },
  { value: "starter", labelFa: "پایه‌ای و استارتر", labelEn: "Starter & Basics" },
  { value: "business", labelFa: "زبان تجاری و بیزینس", labelEn: "Business English" },
  { value: "highschool", labelFa: "امتحان نهایی دوازدهم", labelEn: "Grade 12 Final Exam" },
  { value: "phonetics", labelFa: "تلفظ و فونتیک", labelEn: "Phonetics & Accent" },
  { value: "debate", labelFa: "مناظره و تفکر نقادانه", labelEn: "Debate & Critical Thinking" },
];

export interface PublicCourseTeacherInfo {
  id: string;
  name_fa: string;
  name_en: string;
  title_fa: string;
  rating: number | null;
  reviews_count: number;
  verified: boolean;
  experience_years: number;
}

export interface PlacementCheckResult {
  allowed: boolean;
  required: boolean;
  required_level: string;
  current_level: string | null;
  reason: "unauthenticated" | "unplaced" | "level_too_low" | null;
}

export interface PublicCourseItem {
  id: string;
  code: string;
  title_fa: string;
  description_fa: string;
  subject: string;
  category: PublicCategory;
  category_label_fa: string;
  level_required: string;
  level_badge_fa: string;
  require_placement: boolean;
  prerequisite_note_fa: string;
  age_group: string;
  coursebook: string;
  objectives: string[];
  format: PublicClassFormat;
  format_label_fa: string;
  teacher: PublicCourseTeacherInfo;
  schedule_days: string[];
  schedule_time: string;
  schedule_time_start: string;
  schedule_time_end: string;
  start_date: string | null;
  start_date_fa: string;
  total_sessions: number;
  session_duration_minutes: number;
  max_capacity: number;
  enrolled_count: number;
  remaining_seats: number;
  is_full: boolean;
  waitlist_count: number;
  price_toman: number;
  classroom_provider: "livekit" | "bigbluebutton";
  classroom_url: string;
  public_status: PublicReviewStatus;
  public_status_display: string;
  is_enrolled_by_me: boolean;
  is_waitlisted_by_me: boolean;
  placement_check: PlacementCheckResult;
  created_at: string;
  // Admin-only fields
  teacher_email?: string;
  public_review_feedback?: string;
  public_submitted_at?: string | null;
  public_reviewed_at?: string | null;
  public_reviewed_by_email?: string | null;
}

export interface PublicCatalogResponse {
  courses: PublicCourseItem[];
  total: number;
  learner_placement_level: string | null;
  authenticated: boolean;
}

export interface MyPublicEnrollmentItem {
  enrollment_id: string;
  class_id: string;
  class_code: string;
  title_fa: string;
  teacher_name_fa: string;
  schedule_days: string[];
  schedule_time: string;
  start_date_fa: string;
  classroom_url: string;
  enrolled_at: string;
}

export interface PublicEnrollResponse {
  enrolled: boolean;
  requires_payment: boolean;
  paid_via_wallet?: boolean;
  enrollment_id: string;
  link_id?: string;
  class_id: string;
  class_code?: string;
  title_fa?: string;
  teacher_name_fa?: string;
  schedule_days?: string[];
  schedule_time?: string;
  start_date_fa?: string;
  classroom_url?: string;
  tracking_code?: string;
  price_toman?: number;
  payment_url?: string;
  authority?: string;
  transaction_id?: string;
  is_sandbox?: boolean;
}

export interface AdminPublicClassesResponse {
  courses: PublicCourseItem[];
  stats: {
    total: number;
    pending_review: number;
    published: number;
    changes_requested: number;
    rejected: number;
    closed: number;
    suspended: number;
  };
}

export async function fetchPublicClassesCatalog(params?: {
  category?: string;
  format?: string;
  q?: string;
}): Promise<PublicCatalogResponse> {
  const sp = new URLSearchParams();
  if (params?.category && params.category !== "all") sp.set("category", params.category);
  if (params?.format && params.format !== "all") sp.set("format", params.format);
  if (params?.q && params.q.trim()) sp.set("q", params.q.trim());
  const qs = sp.toString() ? `?${sp.toString()}` : "";
  return endooraApi<PublicCatalogResponse>(`/teachers/public-classes/${qs}`);
}

export async function fetchMyPublicEnrollments(): Promise<{
  authenticated: boolean;
  enrollments: MyPublicEnrollmentItem[];
}> {
  return endooraApi<{ authenticated: boolean; enrollments: MyPublicEnrollmentItem[] }>(
    "/teachers/public-classes/my-enrollments/"
  );
}

export async function enrollInPublicClass(
  classId: string,
  payload: {
    student_notes?: string;
    gateway_provider?: "zarinpal" | "sandbox" | "wallet";
    callback_url?: string;
    idempotency_key?: string;
  }
): Promise<PublicEnrollResponse> {
  return endooraApi<PublicEnrollResponse>(`/teachers/public-classes/${classId}/enroll/`, {
    method: "POST",
    json: payload,
  });
}

export async function joinPublicClassWaitlist(
  classId: string,
  studentNotes = ""
): Promise<{ waitlisted: boolean; message_fa: string }> {
  return endooraApi<{ waitlisted: boolean; message_fa: string }>(
    `/teachers/public-classes/${classId}/waitlist/`,
    {
      method: "POST",
      json: { student_notes: studentNotes },
    }
  );
}

export async function leavePublicClassWaitlist(classId: string): Promise<{ removed: boolean }> {
  return endooraApi<{ removed: boolean }>(`/teachers/public-classes/${classId}/waitlist/`, {
    method: "DELETE",
  });
}

export async function fetchAdminPublicClasses(params?: {
  status?: string;
  q?: string;
}): Promise<AdminPublicClassesResponse> {
  const sp = new URLSearchParams();
  if (params?.status && params.status !== "all") sp.set("status", params.status);
  if (params?.q && params.q.trim()) sp.set("q", params.q.trim());
  const qs = sp.toString() ? `?${sp.toString()}` : "";
  return endooraApi<AdminPublicClassesResponse>(`/teachers/admin/public-classes/${qs}`);
}

export async function reviewAdminPublicClass(
  classId: string,
  payload: {
    action: "approve" | "request_changes" | "reject" | "suspend";
    feedback?: string;
  }
): Promise<{ course: TeacherClass; message_fa: string }> {
  return endooraApi<{ course: TeacherClass; message_fa: string }>(
    `/teachers/admin/public-classes/${classId}/review/`,
    {
      method: "POST",
      json: payload,
    }
  );
}
