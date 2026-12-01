import { endooraApi } from "./endoora-api";

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "ALL";

export type SkillCategory =
  | "listening"
  | "speaking"
  | "reading"
  | "writing"
  | "grammar"
  | "vocabulary"
  | "culture"
  | "school";

export type TargetAudience = "general" | "school_konkur" | "ielts_academic" | "business";

export type ContentStatus = "draft" | "in_review" | "published" | "archived";

export type LicenseType =
  | "original_editorial"
  | "cc_by_sa"
  | "public_domain"
  | "educational_fair_use";

export interface QuizItem {
  prompt_fa?: string;
  prompt_en?: string;
  options?: string[];
  correct_index?: number;
  explanation_fa?: string;
  explanation_en?: string;
}

export interface DownloadableResource {
  title?: string;
  url?: string;
  size?: string;
}

export interface LessonEditorItem {
  id: string;
  module: string;
  title_fa: string;
  title_en: string;
  order: number;
  duration_minutes: number;
  is_free_preview: boolean;
  content_body_fa: string;
  content_body_en: string;
  video_url: string;
  audio_url: string;
  transcript_fa: string;
  transcript_en: string;
  quiz_data: QuizItem[];
  downloadable_resources: DownloadableResource[];
  free_preview_excerpt_fa: string;
  free_preview_excerpt_en: string;
  created_at: string;
  updated_at: string;
}

export interface ModuleEditorItem {
  id: string;
  course: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  order: number;
  lessons: LessonEditorItem[];
  lessons_count: number;
}

export interface CourseEditorItem {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  skill_category: SkillCategory;
  cefr_level: CefrLevel;
  target_audience: TargetAudience;
  status: ContentStatus;
  is_premium: boolean;
  thumbnail_url: string;
  estimated_hours: number;
  source_attribution: string;
  license_type: LicenseType;
  author_name: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  modules: ModuleEditorItem[];
  total_modules: number;
  total_lessons: number;
  free_preview_count: number;
  total_duration_minutes: number;
  enrollment_count: number;
}

export interface PaywallRedactionPreview {
  lesson_id: string;
  course_slug: string;
  course_is_premium: boolean;
  lesson_is_free_preview: boolean;
  mode: "learner_unsubscribed" | "learner_subscribed";
  is_locked: boolean;
  redacted_fields: string[];
  redaction_verified: boolean;
  redaction_summary_fa: string;
  redaction_summary_en: string;
  payload: {
    id: string;
    course_slug: string;
    course_title_fa: string;
    course_title_en: string;
    module_title_fa: string;
    title_fa: string;
    title_en: string;
    order: number;
    duration_minutes: number;
    is_free_preview: boolean;
    is_locked: boolean;
    content_body_fa: string;
    content_body_en: string;
    video_url: string;
    audio_url: string;
    transcript_fa: string;
    transcript_en: string;
    quiz_data: QuizItem[];
    downloadable_resources: DownloadableResource[];
    paywall_info: {
      plan_name: string;
      plan_duration_days: number;
      display_price_toman: number;
      cta_url: string;
      message_fa: string;
      message_en: string;
    } | null;
    author_name: string;
    source_attribution: string;
    license_type: string;
  };
}

export interface CourseFilters {
  status?: string;
  skill?: string;
  cefr?: string;
  audience?: string;
  license?: string;
  q?: string;
}

export function fetchEditorCourses(
  filters: CourseFilters = {},
  signal?: AbortSignal
): Promise<{ count: number; results: CourseEditorItem[] }> {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.skill && filters.skill !== "all") params.set("skill", filters.skill);
  if (filters.cefr && filters.cefr !== "all") params.set("cefr", filters.cefr);
  if (filters.audience && filters.audience !== "all") params.set("audience", filters.audience);
  if (filters.license && filters.license !== "all") params.set("license", filters.license);
  if (filters.q && filters.q.trim()) params.set("q", filters.q.trim());

  return endooraApi<{ count: number; results: CourseEditorItem[] }>(
    `/courses/editor/${params.toString() ? `?${params.toString()}` : ""}`,
    { signal }
  );
}

export function fetchEditorCourse(
  courseId: string,
  signal?: AbortSignal
): Promise<CourseEditorItem> {
  return endooraApi<CourseEditorItem>(`/courses/editor/${encodeURIComponent(courseId)}/`, { signal });
}

export function createEditorCourse(
  payload: Partial<CourseEditorItem>
): Promise<CourseEditorItem> {
  return endooraApi<CourseEditorItem>("/courses/editor/", { method: "POST", json: payload });
}

export function updateEditorCourse(
  courseId: string,
  payload: Partial<CourseEditorItem>
): Promise<CourseEditorItem> {
  return endooraApi<CourseEditorItem>(`/courses/editor/${encodeURIComponent(courseId)}/`, {
    method: "PATCH",
    json: payload,
  });
}

export async function deleteEditorCourse(courseId: string): Promise<void> {
  await endooraApi(`/courses/editor/${encodeURIComponent(courseId)}/`, { method: "DELETE" });
}

export function transitionCourse(
  courseId: string,
  action: "submit_review" | "publish" | "archive" | "revert_draft",
  note: string = ""
): Promise<{ id: string; status: ContentStatus; published_at: string | null }> {
  return endooraApi(`/courses/editor/${encodeURIComponent(courseId)}/transition/`, {
    method: "POST",
    json: { action, note },
  });
}

export function createEditorModule(
  courseId: string,
  payload: Partial<ModuleEditorItem>
): Promise<ModuleEditorItem> {
  return endooraApi<ModuleEditorItem>(
    `/courses/editor/${encodeURIComponent(courseId)}/modules/`,
    { method: "POST", json: payload }
  );
}

export function updateEditorModule(
  courseId: string,
  moduleId: string,
  payload: Partial<ModuleEditorItem>
): Promise<ModuleEditorItem> {
  return endooraApi<ModuleEditorItem>(
    `/courses/editor/${encodeURIComponent(courseId)}/modules/${encodeURIComponent(moduleId)}/`,
    { method: "PATCH", json: payload }
  );
}

export async function deleteEditorModule(courseId: string, moduleId: string): Promise<void> {
  await endooraApi(
    `/courses/editor/${encodeURIComponent(courseId)}/modules/${encodeURIComponent(moduleId)}/`,
    { method: "DELETE" }
  );
}

export function createEditorLesson(
  moduleId: string,
  payload: Partial<LessonEditorItem>
): Promise<LessonEditorItem> {
  return endooraApi<LessonEditorItem>(
    `/courses/editor/modules/${encodeURIComponent(moduleId)}/lessons/`,
    { method: "POST", json: payload }
  );
}

export function updateEditorLesson(
  lessonId: string,
  payload: Partial<LessonEditorItem>
): Promise<LessonEditorItem> {
  return endooraApi<LessonEditorItem>(
    `/courses/editor/lessons/${encodeURIComponent(lessonId)}/`,
    { method: "PATCH", json: payload }
  );
}

export async function deleteEditorLesson(lessonId: string): Promise<void> {
  await endooraApi(`/courses/editor/lessons/${encodeURIComponent(lessonId)}/`, { method: "DELETE" });
}

export function previewLessonRedaction(
  lessonId: string,
  mode: "learner_unsubscribed" | "learner_subscribed",
  signal?: AbortSignal
): Promise<PaywallRedactionPreview> {
  return endooraApi<PaywallRedactionPreview>(
    `/courses/editor/lessons/${encodeURIComponent(lessonId)}/preview-redaction/?mode=${mode}`,
    { signal }
  );
}
