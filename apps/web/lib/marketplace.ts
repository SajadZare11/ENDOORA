import { endooraApi } from "./endoora-api.ts";

export type BookingStatus =
  | "confirmed"
  | "reschedule_requested"
  | "in_progress"
  | "completed"
  | "cancelled_by_learner"
  | "cancelled_by_teacher"
  | "no_show"
  | "disputed";

export interface SessionBooking {
  id: string;
  request_id?: string | null;
  offer_id?: string | null;
  learner_id: string;
  learner_name: string;
  teacher_id: string;
  teacher_name: string;
  scheduled_start: string; // ISO UTC
  scheduled_end: string;   // ISO UTC
  duration_minutes: number;
  status: BookingStatus;
  status_display: string;
  rate_toman: number;
  online_format: string;
  format_display: string;
  target_skill: string;
  skill_display: string;
  target_subskill?: string;
  learner_notes?: string;
  teacher_notes?: string;
  cancellation_reason?: string;
  cancelled_by_id?: string | null;
  reschedule_proposed_start?: string | null;
  reschedule_proposed_by_id?: string | null;
  reschedule_note?: string;
  meeting_room_url: string;
  is_active: boolean;
  can_reschedule: boolean;
  can_cancel: boolean;
  can_start: boolean;
  can_complete: boolean;
  can_respond_reschedule: boolean;
  is_paid?: boolean;
  created_at: string;
  updated_at: string;
}

export interface MarketplaceRequest {
  id: string;
  learner_display_name?: string;
  target_skill: string;
  skill_display?: string;
  target_subskill?: string;
  target_cefr_level: string;
  short_description: string;
  preferred_time_window: string;
  time_window_display?: string;
  duration_minutes: number;
  online_format: string;
  format_display?: string;
  budget_max_toman?: number | null;
  status: "open" | "matched" | "booked" | "expired" | "cancelled";
  status_display?: string;
  matched_offer_id?: string | null;
  matched_offer_detail?: TeacherOffer | null;
  expires_at: string;
  created_at: string;
  offer_count?: number;
  has_my_offer?: boolean;
  my_offer_id?: string | null;
  offers?: TeacherOffer[];
}

export interface TeacherOffer {
  id: string;
  request_id: string;
  teacher_id?: string;
  teacher_name: string;
  teacher_headline: string;
  teacher_verified: boolean;
  rate_toman: number;
  proposed_start_time?: string | null;
  duration_minutes: number;
  online_format: string;
  format_display?: string;
  intro_note: string;
  status: "pending" | "accepted" | "declined" | "withdrawn" | "expired";
  status_display?: string;
  created_at: string;
  expires_at?: string | null;
  request_summary?: {
    target_skill: string;
    skill_display: string;
    target_cefr_level: string;
    duration_minutes: number;
    short_description: string;
    preferred_time_window: string;
    status: string;
  };
}

export interface TeacherEligibility {
  is_teacher: boolean;
  is_teacher_verified: boolean;
  marketplace_eligible: boolean;
  can_access_feed: boolean;
  role: string;
}

export interface TeacherFeedFilters {
  skill?: string;
  cefr_level?: string;
  format?: string;
  timing?: string;
  status?: string;
  offered?: boolean;
}

export interface CreateRequestPayload {
  target_skill: string;
  short_description: string;
  target_subskill?: string;
  target_cefr_level?: string;
  preferred_time_window?: string;
  duration_minutes?: number;
  online_format?: string;
  budget_max_toman?: number | null;
  preferred_teacher_id?: string | null;
  expire_hours?: number;
}

export interface SubmitOfferPayload {
  rate_toman: number;
  intro_note: string;
  proposed_start_time?: string | null;
  duration_minutes?: number;
  online_format?: string;
}

export interface DirectBookingPayload {
  teacher_id: string;
  scheduled_start: string;
  duration_minutes?: number;
  rate_toman: number;
  online_format?: string;
  target_skill?: string;
  target_subskill?: string;
  learner_notes?: string;
  idempotency_key?: string;
}

export async function fetchTeacherEligibility(): Promise<TeacherEligibility> {
  try {
    return await endooraApi<TeacherEligibility>("/api/marketplace/eligibility/");
  } catch {
    return {
      is_teacher: false,
      is_teacher_verified: false,
      marketplace_eligible: false,
      can_access_feed: false,
      role: "anonymous",
    };
  }
}

export async function fetchTeacherFeed(
  filters: TeacherFeedFilters = {}
): Promise<{ requests: MarketplaceRequest[]; count: number }> {
  const query = new URLSearchParams();
  if (filters.skill) query.set("skill", filters.skill);
  if (filters.cefr_level) query.set("cefr_level", filters.cefr_level);
  if (filters.format) query.set("format", filters.format);
  if (filters.timing) query.set("timing", filters.timing);
  if (filters.status) query.set("status", filters.status);
  if (filters.offered !== undefined) query.set("offered", String(filters.offered));

  const path = `/api/marketplace/requests/${query.toString() ? `?${query.toString()}` : ""}`;
  return await endooraApi<{ requests: MarketplaceRequest[]; count: number }>(path);
}

export async function fetchTeacherOffers(
  statusFilter?: string
): Promise<{ offers: TeacherOffer[]; count: number }> {
  const query = statusFilter && statusFilter !== "all" ? `?status=${statusFilter}` : "";
  return await endooraApi<{ offers: TeacherOffer[]; count: number }>(`/api/marketplace/offers/${query}`);
}

export async function submitTeacherOffer(
  requestId: string,
  payload: SubmitOfferPayload
): Promise<TeacherOffer> {
  return await endooraApi<TeacherOffer>(`/api/marketplace/requests/${requestId}/offers/`, {
    method: "POST",
    json: payload,
  });
}

export async function withdrawTeacherOffer(
  offerId: string
): Promise<{ status: string; id: string }> {
  return await endooraApi<{ status: string; id: string }>(`/api/marketplace/offers/${offerId}/withdraw/`, {
    method: "POST",
  });
}

export async function createLearnNowRequest(
  payload: CreateRequestPayload
): Promise<MarketplaceRequest> {
  return await endooraApi<MarketplaceRequest>("/api/marketplace/requests/", {
    method: "POST",
    json: payload,
  });
}

export async function fetchLearnerRequests(): Promise<{ requests: MarketplaceRequest[]; count: number }> {
  return await endooraApi<{ requests: MarketplaceRequest[]; count: number }>("/api/marketplace/requests/?view=mine");
}

export async function fetchRequestDetail(
  requestId: string
): Promise<MarketplaceRequest> {
  return await endooraApi<MarketplaceRequest>(`/api/marketplace/requests/${requestId}/`);
}

export async function cancelLearnerRequest(
  requestId: string
): Promise<{ status: string; id: string }> {
  return await endooraApi<{ status: string; id: string }>(`/api/marketplace/requests/${requestId}/cancel/`, {
    method: "POST",
  });
}

export async function acceptTeacherOffer(
  offerId: string
): Promise<{ status: string; request_id: string; offer_id: string; booking_id: string; booking: SessionBooking; message: string }> {
  return await endooraApi<{ status: string; request_id: string; offer_id: string; booking_id: string; booking: SessionBooking; message: string }>(
    `/api/marketplace/offers/${offerId}/accept/`,
    {
      method: "POST",
    }
  );
}

// ---------------------------------------------------------------------------
// Day 38: Session Booking and Scheduling API Endpoints
// ---------------------------------------------------------------------------

export async function fetchUserBookings(
  statusFilter?: string,
  roleFilter?: "learner" | "teacher"
): Promise<{ bookings: SessionBooking[]; count: number }> {
  const query = new URLSearchParams();
  if (statusFilter && statusFilter !== "all") query.set("status", statusFilter);
  if (roleFilter) query.set("role", roleFilter);
  const path = `/api/marketplace/bookings/${query.toString() ? `?${query.toString()}` : ""}`;
  return await endooraApi<{ bookings: SessionBooking[]; count: number }>(path);
}

export async function fetchBookingDetail(
  bookingId: string
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>(`/api/marketplace/bookings/${bookingId}/`);
}

export async function createDirectBooking(
  payload: DirectBookingPayload
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>("/api/marketplace/bookings/create_direct/", {
    method: "POST",
    json: payload,
  });
}

export async function requestBookingReschedule(
  bookingId: string,
  newStartTime: string,
  rescheduleNote?: string
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>(`/api/marketplace/bookings/${bookingId}/reschedule/`, {
    method: "POST",
    json: {
      new_start_time: newStartTime,
      note: rescheduleNote || "",
    },
  });
}

export async function respondBookingReschedule(
  bookingId: string,
  action: "accept" | "decline"
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>(`/api/marketplace/bookings/${bookingId}/reschedule/respond/`, {
    method: "POST",
    json: { accept: action === "accept" },
  });
}

export async function cancelBooking(
  bookingId: string,
  reason: string
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>(`/api/marketplace/bookings/${bookingId}/cancel/`, {
    method: "POST",
    json: {
      reason,
    },
  });
}

export async function startSession(
  bookingId: string
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>(`/api/marketplace/bookings/${bookingId}/start/`, {
    method: "POST",
  });
}

export async function completeSession(
  bookingId: string,
  notes?: string
): Promise<SessionBooking> {
  return await endooraApi<SessionBooking>(`/api/marketplace/bookings/${bookingId}/complete/`, {
    method: "POST",
    json: {
      notes: notes || "",
    },
  });
}

// ---------------------------------------------------------------------------
// Timezone and Date Format Helpers (Persian-First & Asia/Tehran Reference)
// ---------------------------------------------------------------------------

export const TEHRAN_TIMEZONE = "Asia/Tehran";

export function formatTehranDateTime(isoString: string): string {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: TEHRAN_TIMEZONE,
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return isoString;
  }
}

export function formatTehranDateOnly(isoString: string): string {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: TEHRAN_TIMEZONE,
      weekday: "long",
      month: "short",
      day: "numeric",
    }).format(d);
  } catch {
    return isoString;
  }
}

export function formatTehranTimeOnly(isoString: string): string {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: TEHRAN_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return isoString;
  }
}

export function formatUserLocalTime(isoString: string): string {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(d);
  } catch {
    return "";
  }
}

export function isSameTimezoneAsTehran(): boolean {
  try {
    const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return userTz === TEHRAN_TIMEZONE;
  } catch {
    return true;
  }
}

// ---------------------------------------------------------------------------
// Day 39: Teacher Directory, Public Profile, Social Proof & Reviews
// ---------------------------------------------------------------------------

export interface TeacherSocialProof {
  average_rating: number;
  review_count: number;
  completed_sessions: number;
  rating_breakdown: Record<string, number>;
  dimension_averages: {
    teaching_quality: number;
    punctuality: number;
    communication: number;
  };
}

export interface TeacherDirectoryItem {
  id: string;
  name: string;
  headline: string;
  bio: string;
  specialties: string[];
  hourly_rate_toman: number;
  experience_years: number;
  response_time_minutes: number;
  is_teacher_verified: boolean;
  avatar_url?: string | null;
  social_proof: TeacherSocialProof;
}

export interface TeacherMethodologyStep {
  step_number: number;
  title: string;
  description: string;
  icon?: string;
}

export interface TeacherCourseMaterial {
  title: string;
  category: string;
  description?: string;
  badge?: string;
}

export interface TeacherFAQItem {
  question: string;
  answer: string;
}

export interface TeacherPublicProfile extends TeacherDirectoryItem {
  video_intro_url?: string | null;
  education?: string | null;
  certifications?: string[] | null;
  city?: string | null;
  languages?: string[] | null;
  reviews: TeacherReview[];
  methodology?: TeacherMethodologyStep[];
  course_materials?: TeacherCourseMaterial[];
  faqs?: TeacherFAQItem[];
  highlight_tags?: string[];
  trial_discount_percent?: number;
  package_5_discount_percent?: number;
  package_10_discount_percent?: number;
}

export interface TeacherReview {
  id: string;
  booking_id?: string;
  teacher_id?: string;
  teacher_name?: string;
  teacher_email?: string;
  learner_display_name?: string;
  masked_display_name?: string;
  overall_rating: number;
  teaching_quality: number;
  rating_teaching?: number;
  punctuality: number;
  rating_punctuality?: number;
  communication: number;
  rating_communication?: number;
  comment: string;
  teacher_reply?: string | null;
  teacher_replied_at?: string | null;
  created_at: string;
  status: "published" | "pending_moderation" | "flagged" | "rejected" | "removed";
  flag_reason?: string;
}

export interface SubmitReviewPayload {
  overall_rating: number;
  teaching_quality: number;
  punctuality: number;
  communication: number;
  comment: string;
}

export interface TeacherDirectoryResponse {
  count: number;
  page: number;
  page_size: number;
  teachers: TeacherDirectoryItem[];
}

export interface TeacherReviewsResponse {
  count: number;
  page: number;
  page_size: number;
  reviews: TeacherReview[];
}

export async function fetchPublicTeachers(params?: {
  search?: string;
  skill?: string;
  min_rating?: number;
  max_rate?: number;
  sort_by?: string;
  page?: number;
}): Promise<TeacherDirectoryResponse> {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.skill) query.set("skill", params.skill);
  if (params?.min_rating !== undefined && params.min_rating > 0)
    query.set("min_rating", String(params.min_rating));
  if (params?.max_rate !== undefined && params.max_rate > 0)
    query.set("max_rate", String(params.max_rate));
  if (params?.sort_by) query.set("sort_by", params.sort_by);
  if (params?.page) query.set("page", String(params.page));

  const qs = query.toString();
  const url = `/api/marketplace/teachers/${qs ? `?${qs}` : ""}`;
  return endooraApi<TeacherDirectoryResponse>(url);
}

export async function fetchTeacherPublicProfile(teacherId: string): Promise<TeacherPublicProfile> {
  return endooraApi<TeacherPublicProfile>(`/marketplace/teachers/${teacherId}/`);
}

export async function fetchTeacherReviews(teacherId: string, page = 1): Promise<TeacherReviewsResponse> {
  return endooraApi<TeacherReviewsResponse>(`/marketplace/teachers/${teacherId}/reviews/?page=${page}`);
}

export async function fetchBookingReview(
  bookingId: string
): Promise<{ review: TeacherReview | null; can_review: boolean; is_completed: boolean }> {
  return await endooraApi<{ review: TeacherReview | null; can_review: boolean; is_completed: boolean }>(
    `/api/marketplace/bookings/${bookingId}/review/`
  );
}

export async function submitBookingReview(
  bookingId: string,
  payload: SubmitReviewPayload
): Promise<TeacherReview> {
  return await endooraApi<TeacherReview>(
    `/api/marketplace/bookings/${bookingId}/review/`,
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function replyToTeacherReview(
  reviewId: string,
  reply: string
): Promise<TeacherReview> {
  return await endooraApi<TeacherReview>(
    `/api/marketplace/reviews/${reviewId}/reply/`,
    {
      method: "POST",
      json: { reply },
    }
  );
}

export async function flagTeacherReview(
  reviewId: string,
  reason: string
): Promise<{ id: string; status: string; message: string }> {
  return await endooraApi<{ id: string; status: string; message: string }>(
    `/api/marketplace/reviews/${reviewId}/flag/`,
    {
      method: "POST",
      json: { reason },
    }
  );
}

// ---------------------------------------------------------------------------
// Day 40: Teacher Availability Calendar, Recurring Slots & Time-Off Types & APIs
// ---------------------------------------------------------------------------

export type PersianDayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface TeacherAvailabilitySlot {
  id: string;
  day_of_week: number;
  day_name: string;
  start_time: string;
  end_time: string;
  start_time_str: string;
  end_time_str: string;
  is_active: boolean;
}

export interface TeacherTimeOff {
  id: string;
  start_datetime: string;
  end_datetime: string;
  start_display: string;
  end_display: string;
  reason: string;
  is_full_day: boolean;
  created_at: string;
}

export interface TeacherAvailabilitySetting {
  notice_lead_time_hours: number;
  max_booking_ahead_days: number;
  default_session_duration_minutes: number;
  default_buffer_minutes: number;
  buffer_minutes?: number;
  session_duration_minutes?: number;
  auto_accept_bookings: boolean;
}

export interface BookableSlot {
  start_utc: string;
  end_utc: string;
  start_time_tehran: string;
  end_time_tehran: string;
  start_tehran?: string;
  end_tehran?: string;
  duration_minutes: number;
  is_bookable: boolean;
  date?: string;
  day_of_week?: number;
  day_name_fa?: string;
  jalali_date?: string;
}

export interface DayAvailableSlots {
  date: string;
  day_of_week: number;
  day_name: string;
  day_name_fa: string;
  jalali_date: string;
  slots_count: number;
  slots: BookableSlot[];
}

export interface TeacherAvailabilityResponse {
  schedule: TeacherAvailabilitySlot[];
  settings: TeacherAvailabilitySetting;
  is_verified: boolean;
  marketplace_eligible: boolean;
}

export interface PublicAvailableSlotsResponse {
  success: boolean;
  teacher_id: string;
  days: DayAvailableSlots[];
  slots: BookableSlot[];
  total_slots: number;
}

export async function fetchTeacherAvailability(): Promise<TeacherAvailabilityResponse> {
  return await endooraApi<TeacherAvailabilityResponse>("/api/marketplace/teacher/availability/");
}

export async function saveTeacherWeeklySchedule(
  slots: Array<{
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_active?: boolean;
  }>
): Promise<{ message: string; schedule: TeacherAvailabilitySlot[] }> {
  return await endooraApi<{ message: string; schedule: TeacherAvailabilitySlot[] }>(
    "/api/marketplace/teacher/availability/",
    {
      method: "PUT",
      json: { slots },
    }
  );
}

export async function fetchTeacherTimeOff(): Promise<{ time_offs: TeacherTimeOff[] }> {
  return await endooraApi<{ time_offs: TeacherTimeOff[] }>(
    "/api/marketplace/teacher/availability/time-off/"
  );
}

export async function addTeacherTimeOff(payload: {
  start_datetime: string;
  end_datetime: string;
  reason?: string;
  is_full_day?: boolean;
}): Promise<{ message: string; time_off: TeacherTimeOff; id?: string }> {
  return await endooraApi<{ message: string; time_off: TeacherTimeOff; id?: string }>(
    "/api/marketplace/teacher/availability/time-off/",
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function deleteTeacherTimeOff(timeOffId: string): Promise<{ message?: string; deleted?: boolean }> {
  return await endooraApi<{ message?: string; deleted?: boolean }>(
    `/api/marketplace/teacher/availability/time-off/${timeOffId}/`,
    {
      method: "DELETE",
    }
  );
}

export async function fetchTeacherAvailabilitySettings(): Promise<TeacherAvailabilitySetting> {
  return await endooraApi<TeacherAvailabilitySetting>(
    "/api/marketplace/teacher/availability/settings/"
  );
}

export async function updateTeacherAvailabilitySettings(
  payload: Partial<TeacherAvailabilitySetting>
): Promise<{ message: string; settings: TeacherAvailabilitySetting } & TeacherAvailabilitySetting> {
  return await endooraApi<{ message: string; settings: TeacherAvailabilitySetting } & TeacherAvailabilitySetting>(
    "/api/marketplace/teacher/availability/settings/",
    {
      method: "PATCH",
      json: payload,
    }
  );
}

export async function fetchTeacherAvailableSlots(
  teacherId: string,
  params?: {
    start_date?: string;
    end_date?: string;
    duration?: number;
  }
): Promise<PublicAvailableSlotsResponse> {
  const query = new URLSearchParams();
  if (params?.start_date) query.set("start_date", params.start_date);
  if (params?.end_date) query.set("end_date", params.end_date);
  if (params?.duration) query.set("duration", String(params.duration));

  const qs = query.toString();
  const url = `/api/marketplace/teachers/${teacherId}/available-slots/${qs ? `?${qs}` : ""}`;
  return endooraApi<PublicAvailableSlotsResponse>(url);
}

// ---------------------------------------------------------------------------
// Day 41: Marketplace Admin Moderation, Teacher Onboarding & Dispute Resolution
// ---------------------------------------------------------------------------

export type DisputeReasonCategory =
  | "teacher_absent"
  | "learner_absent"
  | "technical_difficulties"
  | "poor_quality"
  | "unprofessional_behavior"
  | "payment_disagreement"
  | "other";

export type DisputeStatus =
  | "open"
  | "under_review"
  | "resolved_full_refund"
  | "resolved_partial_refund"
  | "resolved_pay_teacher"
  | "dismissed";

export interface BookingDispute {
  id: string;
  booking_id: string;
  opened_by_id: string;
  opened_by_name: string;
  reason_category: DisputeReasonCategory;
  reason_display: string;
  description: string;
  evidence_notes?: string;
  status: DisputeStatus;
  status_display: string;
  refund_percentage: number;
  resolution_notes?: string;
  resolved_by_name?: string;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
  booking_summary?: {
    id: string;
    learner_name: string;
    teacher_name: string;
    scheduled_start: string;
    scheduled_end: string;
    rate_toman: number;
    target_skill: string;
    status: string;
    status_display: string;
  };
}

export type TeacherOnboardingStatus =
  | "pending"
  | "in_review"
  | "approved"
  | "rejected"
  | "revision_requested"
  | "suspended";

export type VerificationStageStatus =
  | "locked"
  | "not_started"
  | "submitted"
  | "revision_requested"
  | "approved"
  | "rejected";

export type CefrLevelCode = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type AgeGroupCode = "kids" | "teens" | "adults";

export interface VerificationReviewHistoryItem {
  id: string;
  timestamp: string;
  actor: string;
  actor_role?: string;
  action: string;
  stage: number;
  notes?: string;
}

export interface TeacherScopeUpgradeRequest {
  id: string;
  application_id: string;
  teacher_id: string;
  teacher_email: string;
  teacher_name: string;
  requested_levels: CefrLevelCode[];
  requested_age_groups: AgeGroupCode[];
  current_approved_levels: CefrLevelCode[];
  current_approved_age_groups: AgeGroupCode[];
  reason: string;
  status: "pending" | "scheduled" | "approved" | "rejected";
  status_display: string;
  interview_scheduled_at?: string | null;
  interview_meeting_url?: string;
  admin_notes?: string;
  reviewed_by_name?: string;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeacherVerificationQueueStats {
  total: number;
  stage_1_pending: number;
  stage_2_pending: number;
  stage_3_pending: number;
  approved: number;
  revision_requested: number;
  rejected: number;
  suspended: number;
  upgrade_pending: number;
}

export interface TeacherOnboardingApplication {
  id: string;
  teacher_id: string;
  teacher_email: string;
  teacher_phone?: string | null;
  teacher_name: string;
  teacher_city?: string;
  teacher_experience_years?: number | null;
  teacher_bio?: string;
  status: TeacherOnboardingStatus;
  status_display: string;
  current_stage: number;
  stage_1_status: VerificationStageStatus;
  stage_1_status_display?: string;
  stage_2_status: VerificationStageStatus;
  stage_2_status_display?: string;
  stage_3_status: VerificationStageStatus;
  stage_3_status_display?: string;
  stage_1_feedback?: string;
  stage_2_feedback?: string;
  stage_3_feedback?: string;
  stage_1_submitted_at?: string | null;
  stage_1_reviewed_at?: string | null;
  stage_2_submitted_at?: string | null;
  stage_2_reviewed_at?: string | null;
  stage_3_reviewed_at?: string | null;
  has_uploaded_video?: boolean;
  has_uploaded_id_card?: boolean;
  intro_video_media_url?: string;
  id_card_media_url?: string;
  video_notes?: string;
  national_id_number: string;
  id_document_url: string;
  degree_document_url: string;
  celta_tesol_document_url: string;
  sample_teaching_url: string;
  preferred_interview_slots?: string[];
  interview_scheduled_at?: string | null;
  interview_meeting_url?: string;
  interview_notes?: string;
  approved_levels?: CefrLevelCode[];
  approved_age_groups?: AgeGroupCode[];
  assigned_badges?: string[];
  commission_rate_percent?: number;
  reapply_available_at?: string | null;
  admin_notes?: string;
  rejection_reason?: string;
  review_history?: VerificationReviewHistoryItem[];
  reviewed_by_name?: string;
  reviewed_at?: string | null;
  is_teacher_verified: boolean;
  marketplace_eligible: boolean;
  paid_class_eligible?: boolean;
  upgrade_requests?: TeacherScopeUpgradeRequest[];
  created_at: string;
  updated_at: string;
}

export type PricingProductFamily =
  | "high_school"
  | "self_study"
  | "ielts"
  | "ielts_pack"
  | "ielts_service"
  | "all_access"
  | "b2b_seat"
  | "teacher_saas";

export interface PlatformPricingPlan {
  id: string;
  code: string;
  product_family?: PricingProductFamily;
  product_family_display?: string;
  name_fa: string;
  name_en: string;
  duration_days: number;
  fixed_expires_at?: string | null;
  price_toman: number | string;
  price_toman_number: number;
  promo_price_toman?: number | string | null;
  promo_price_toman_number?: number | null;
  promo_ends_at?: string | null;
  is_promo_active?: boolean;
  effective_price_toman?: number;
  entitlement_scopes?: string[];
  credit_type?: string;
  credits_granted?: number;
  ai_daily_limit?: number;
  badge_fa?: string;
  sort_order?: number;
  is_active: boolean;
  is_featured: boolean;
  features_fa: string[];
  note_fa: string;
  note_en: string;
  created_at: string;
  updated_at: string;
}

export interface EntitlementSnapshot {
  is_authenticated: boolean;
  is_premium: boolean;
  scopes: string[];
  active_entitlements: Array<{
    id: string;
    scope: string;
    source_type: string;
    plan_code: string;
    plan_name_fa: string;
    starts_at: string;
    ends_at: string;
    ai_daily_limit: number;
  }>;
  credits: {
    ielts_mock: number;
    ielts_human_review: number;
  };
  ai_quota: {
    daily_limit: number;
    used_today: number;
    remaining_today: number;
    resets_at: string | null;
  };
  limits: {
    leitner_card_limit: number | null;
    tamrin20_free_questions_per_skill: number | null;
  };
  referral_code: string;
}

export interface VoucherValidationResult {
  valid: boolean;
  code: string;
  voucher_kind: string;
  discount_percent: number;
  original_amount_toman: number;
  discount_toman: number;
  final_amount_toman: number;
}

export interface VoucherBatchRecord {
  id: string;
  name: string;
  organization_name: string;
  batch_type: string;
  plan_code: string;
  plan_name_fa: string;
  total_codes: number;
  used_codes: number;
  remaining_codes: number;
  expires_at: string | null;
  created_at: string;
}

export async function fetchBookingDispute(bookingId: string): Promise<{ has_dispute: boolean; dispute: BookingDispute | null }> {
  return await endooraApi<{ has_dispute: boolean; dispute: BookingDispute | null }>(
    `/api/marketplace/bookings/${bookingId}/dispute/`
  );
}

export async function openBookingDispute(
  bookingId: string,
  payload: {
    reason_category: DisputeReasonCategory | string;
    description: string;
    evidence_notes?: string;
  }
): Promise<{ message: string; dispute: BookingDispute }> {
  return await endooraApi<{ message: string; dispute: BookingDispute }>(
    `/api/marketplace/bookings/${bookingId}/dispute/`,
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function fetchAdminDisputes(params?: {
  status?: string;
  category?: string;
}): Promise<{ disputes: BookingDispute[]; count: number }> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.category) query.set("category", params.category);
  const qs = query.toString();
  return await endooraApi<{ disputes: BookingDispute[]; count: number }>(
    `/api/marketplace/admin/disputes/${qs ? `?${qs}` : ""}`
  );
}

export async function resolveAdminDispute(
  disputeId: string,
  payload: {
    resolution_status: DisputeStatus | string;
    resolution_notes: string;
    refund_percentage?: number;
  }
): Promise<{ message: string; dispute: BookingDispute }> {
  return await endooraApi<{ message: string; dispute: BookingDispute }>(
    `/api/marketplace/admin/disputes/${disputeId}/resolve/`,
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function fetchTeacherOnboardingApplication(): Promise<TeacherOnboardingApplication> {
  return await endooraApi<TeacherOnboardingApplication>(
    "/api/marketplace/teacher/onboarding/"
  );
}

export async function submitTeacherOnboardingApplication(payload: {
  national_id_number?: string;
  id_document_url?: string;
  degree_document_url?: string;
  celta_tesol_document_url?: string;
  sample_teaching_url?: string;
}): Promise<{ message: string; application: TeacherOnboardingApplication }> {
  return await endooraApi<{ message: string; application: TeacherOnboardingApplication }>(
    "/api/marketplace/teacher/onboarding/",
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function submitTeacherVerificationStage1(payload: {
  videoFile?: File | null;
  sample_teaching_url?: string;
  video_notes?: string;
  degree_document_url?: string;
  celta_tesol_document_url?: string;
}): Promise<{ message: string; application: TeacherOnboardingApplication }> {
  const formData = new FormData();
  if (payload.videoFile) formData.append("video_file", payload.videoFile);
  if (payload.sample_teaching_url) formData.append("sample_teaching_url", payload.sample_teaching_url);
  if (payload.video_notes !== undefined) formData.append("video_notes", payload.video_notes);
  if (payload.degree_document_url) formData.append("degree_document_url", payload.degree_document_url);
  if (payload.celta_tesol_document_url) formData.append("celta_tesol_document_url", payload.celta_tesol_document_url);

  return await endooraApi<{ message: string; application: TeacherOnboardingApplication }>(
    "/api/marketplace/teacher/verification/stage-1/",
    {
      method: "POST",
      body: formData,
    }
  );
}

export async function submitTeacherVerificationStage2(payload: {
  national_id_number: string;
  idCardFile?: File | null;
  id_document_url?: string;
}): Promise<{ message: string; application: TeacherOnboardingApplication }> {
  const formData = new FormData();
  formData.append("national_id_number", payload.national_id_number);
  if (payload.idCardFile) formData.append("id_card_file", payload.idCardFile);
  if (payload.id_document_url) formData.append("id_document_url", payload.id_document_url);

  return await endooraApi<{ message: string; application: TeacherOnboardingApplication }>(
    "/api/marketplace/teacher/verification/stage-2/",
    {
      method: "POST",
      body: formData,
    }
  );
}

export async function submitTeacherVerificationStage3Slots(
  preferred_interview_slots: string[]
): Promise<{ message: string; application: TeacherOnboardingApplication }> {
  return await endooraApi<{ message: string; application: TeacherOnboardingApplication }>(
    "/api/marketplace/teacher/verification/stage-3/slots/",
    {
      method: "POST",
      json: { preferred_interview_slots },
    }
  );
}

export async function submitTeacherScopeUpgradeRequest(payload: {
  requested_levels: CefrLevelCode[];
  requested_age_groups: AgeGroupCode[];
  reason: string;
}): Promise<{
  message: string;
  upgrade_request: TeacherScopeUpgradeRequest;
  application: TeacherOnboardingApplication;
}> {
  return await endooraApi<{
    message: string;
    upgrade_request: TeacherScopeUpgradeRequest;
    application: TeacherOnboardingApplication;
  }>("/api/marketplace/teacher/verification/upgrade-request/", {
    method: "POST",
    json: payload,
  });
}

export async function fetchAdminTeacherApplications(params?: {
  status?: string;
}): Promise<{ applications: TeacherOnboardingApplication[]; count: number }> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  const qs = query.toString();
  return await endooraApi<{ applications: TeacherOnboardingApplication[]; count: number }>(
    `/api/marketplace/admin/teachers/${qs ? `?${qs}` : ""}`
  );
}

export async function reviewAdminTeacherApplication(
  applicationId: string,
  payload: {
    action: "approve" | "reject" | "request_revision";
    admin_notes?: string;
    reason?: string;
  }
): Promise<{ message: string; application: TeacherOnboardingApplication }> {
  return await endooraApi<{ message: string; application: TeacherOnboardingApplication }>(
    `/api/marketplace/admin/teachers/${applicationId}/review/`,
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function toggleAdminTeacherEligibility(
  teacherId: string,
  eligible: boolean,
  reason?: string
): Promise<{ message: string; result: Record<string, unknown> }> {
  return await endooraApi<{ message: string; result: Record<string, unknown> }>(
    `/api/marketplace/admin/teachers/${teacherId}/eligibility/`,
    {
      method: "POST",
      json: { eligible, reason },
    }
  );
}

export async function fetchAdminModerationReviews(params?: {
  status?: string;
}): Promise<{ reviews: TeacherReview[]; count: number }> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  const qs = query.toString();
  return await endooraApi<{ reviews: TeacherReview[]; count: number }>(
    `/api/marketplace/admin/reviews/${qs ? `?${qs}` : ""}`
  );
}

export async function moderateAdminReview(
  reviewId: string,
  action: "approve" | "remove",
  notes?: string
): Promise<{ message: string; review: TeacherReview }> {
  return await endooraApi<{ message: string; review: TeacherReview }>(
    `/api/marketplace/admin/reviews/${reviewId}/moderate/`,
    {
      method: "POST",
      json: { action, notes },
    }
  );
}

export async function fetchPublicPricingPlans(): Promise<{ plans: PlatformPricingPlan[]; count: number; subscription_sales_open: boolean }> {
  return await endooraApi<{ plans: PlatformPricingPlan[]; count: number; subscription_sales_open: boolean }>(
    "/api/marketplace/plans/"
  );
}

export async function fetchAdminPricingPlans(): Promise<{ plans: PlatformPricingPlan[] }> {
  return await endooraApi<{ plans: PlatformPricingPlan[] }>(
    "/api/marketplace/admin/plans/"
  );
}

export async function updateAdminPricingPlan(
  planId: string,
  payload: Partial<PlatformPricingPlan>
): Promise<{ message: string; plan: PlatformPricingPlan }> {
  return await endooraApi<{ message: string; plan: PlatformPricingPlan }>(
    `/api/marketplace/admin/plans/${planId}/`,
    {
      method: "PATCH",
      json: payload,
    }
  );
}

// ---------------------------------------------------------------------------
// Day 42: Payment Gateway, Wallet Balance & Escrow Client Library (MKT-008)
// ---------------------------------------------------------------------------

export interface WalletTransaction {
  id: string;
  transaction_type: "deposit" | "booking_payment" | "subscription_payment" | "escrow_hold" | "escrow_release" | "refund" | "payout" | "commission_deduction";
  transaction_type_display: string;
  amount_toman: number;
  balance_after_toman: number;
  tracking_code: string;
  reference_id: string;
  description: string;
  created_at: string;
}

export interface UserWallet {
  id: string;
  balance_toman: number;
  locked_toman: number;
  available_balance_toman: number;
  recent_transactions?: WalletTransaction[];
  updated_at: string;
}

export interface PaymentTransaction {
  id: string;
  order_type: "booking_session" | "subscription_plan" | "wallet_topup";
  order_type_display: string;
  booking_id?: string | null;
  plan_id?: string | null;
  gateway_provider: "zarinpal" | "sandbox" | "wallet";
  gateway_provider_display: string;
  amount_toman: number;
  amount_rial: number;
  authority?: string | null;
  ref_id?: string | null;
  card_pan?: string | null;
  status: "initiated" | "pending" | "paid" | "failed" | "refunded";
  status_display: string;
  description: string;
  is_sandbox: boolean;
  verified_at?: string | null;
  created_at: string;
}

export interface BookingEscrow {
  id: string;
  booking_id: string;
  total_amount_toman: number;
  platform_commission_rate: string | number;
  platform_commission_toman: number;
  teacher_net_toman: number;
  status: "held" | "released_to_teacher" | "refunded_to_learner" | "partially_settled";
  status_display: string;
  refund_amount_toman: number;
  settlement_notes: string;
  funded_at: string;
  settled_at?: string | null;
}

export interface TeacherPayoutRequest {
  id: string;
  teacher_id: string;
  teacher_email: string;
  teacher_name: string;
  amount_toman: number;
  bank_shaba_number: string;
  bank_name: string;
  account_holder_name: string;
  status: "pending" | "approved" | "paid" | "rejected";
  status_display: string;
  admin_notes: string;
  rejection_reason: string;
  processed_by_name: string;
  processed_at?: string | null;
  created_at: string;
}

export interface TeacherEarningsSummary {
  wallet_balance_toman: number;
  available_to_withdraw_toman: number;
  held_in_escrow_toman: number;
  settled_net_toman: number;
  settled_gross_toman: number;
  platform_fee_toman: number;
  paid_payouts_toman: number;
  pending_payouts_toman: number;
  completed_session_count: number;
}

export interface CheckoutInitiateResult {
  transaction_id: string;
  order_type: string;
  amount_toman: number;
  amount_rial: number;
  status: string;
  authority?: string;
  payment_url?: string;
  is_sandbox?: boolean;
  paid_via_wallet?: boolean;
  tracking_code?: string;
}

export interface CheckoutVerifyResult {
  transaction_id: string;
  status: string;
  ref_id?: string;
  card_pan?: string;
  amount_toman: number;
  order_type: string;
  booking_id?: string | null;
  public_class_id?: string | null;
  public_class_title?: string | null;
  classroom_url?: string | null;
  already_verified?: boolean;
  error?: string;
}

export async function initiateCheckout(payload: {
  order_type:
    | "booking_session"
    | "subscription_plan"
    | "product_pass"
    | "credit_pack"
    | "session_package"
    | "ielts_human_review"
    | "wallet_topup";
  order_id?: string;
  amount_toman?: number;
  gateway_provider?: "zarinpal" | "sandbox" | "wallet";
  callback_url?: string;
  idempotency_key?: string;
  voucher_code?: string;
}): Promise<{ checkout: CheckoutInitiateResult }> {
  return await endooraApi<{ checkout: CheckoutInitiateResult }>(
    "/api/marketplace/checkout/initiate/",
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function fetchMyEntitlements(): Promise<EntitlementSnapshot> {
  return await endooraApi<EntitlementSnapshot>("/api/marketplace/entitlements/me/");
}

export async function validateVoucherCode(payload: {
  code: string;
  plan_id?: string;
  amount_toman?: number;
}): Promise<VoucherValidationResult> {
  return await endooraApi<VoucherValidationResult>("/api/marketplace/vouchers/validate/", {
    method: "POST",
    json: payload,
  });
}

export async function redeemVoucherCode(code: string): Promise<{
  success: boolean;
  message: string;
  redemption: {
    code: string;
    plan_name_fa: string;
    organization_name: string;
    granted_scopes: string[];
    ends_at: string | null;
    entitlements: EntitlementSnapshot;
  };
}> {
  return await endooraApi("/api/marketplace/vouchers/redeem/", {
    method: "POST",
    json: { code },
  });
}

export async function fetchAdminVoucherBatches(): Promise<{ batches: VoucherBatchRecord[]; count: number }> {
  return await endooraApi("/api/marketplace/admin/vouchers/batches/");
}

export async function createAdminVoucherBatch(payload: {
  name: string;
  organization_name?: string;
  plan_code: string;
  count: number;
  prefix?: string;
  notes?: string;
}): Promise<{
  success: boolean;
  batch_id: string;
  name: string;
  organization_name: string;
  plan_code: string;
  total_codes: number;
  codes: string[];
}> {
  return await endooraApi("/api/marketplace/admin/vouchers/batches/", {
    method: "POST",
    json: payload,
  });
}

export async function fetchAdminVoucherBatchCodes(batchId: string): Promise<{
  batch_id: string;
  name: string;
  organization_name: string;
  plan_code: string;
  codes: Array<{
    code: string;
    used_count: number;
    max_uses: number;
    is_active: boolean;
    is_redeemed: boolean;
  }>;
  count: number;
}> {
  return await endooraApi(`/api/marketplace/admin/vouchers/batches/${encodeURIComponent(batchId)}/codes/`);
}

export async function verifyCheckoutPayment(payload: {
  authority: string;
  status?: string;
}): Promise<{ result: CheckoutVerifyResult }> {
  return await endooraApi<{ result: CheckoutVerifyResult }>(
    "/api/marketplace/checkout/verify/",
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function simulateSandboxPayment(
  authority: string,
  status: string = "OK"
): Promise<{ result: CheckoutVerifyResult }> {
  return await endooraApi<{ result: CheckoutVerifyResult }>(
    "/api/marketplace/checkout/sandbox/simulate/",
    {
      method: "POST",
      json: { authority, status },
    }
  );
}

interface WalletResponse {
  wallet: UserWallet;
  booking_sales_open: boolean;
  wallet_topups_open: boolean;
}

export async function fetchUserWallet(): Promise<WalletResponse> {
  return await endooraApi<WalletResponse>("/api/marketplace/wallet/");
}

export async function fetchWalletTransactions(): Promise<{
  transactions: WalletTransaction[];
  count: number;
}> {
  return await endooraApi<{ transactions: WalletTransaction[]; count: number }>(
    "/api/marketplace/wallet/transactions/"
  );
}

export async function fetchBillingInvoices(): Promise<{
  invoices: PaymentTransaction[];
  count: number;
}> {
  return await endooraApi<{ invoices: PaymentTransaction[]; count: number }>(
    "/api/marketplace/billing/invoices/"
  );
}

export async function fetchTeacherEarningsSummary(): Promise<{
  earnings: TeacherEarningsSummary;
}> {
  return await endooraApi<{ earnings: TeacherEarningsSummary }>(
    "/api/marketplace/teacher/earnings/"
  );
}

export async function fetchTeacherPayoutRequests(): Promise<{
  payouts: TeacherPayoutRequest[];
  count: number;
}> {
  return await endooraApi<{ payouts: TeacherPayoutRequest[]; count: number }>(
    "/api/marketplace/teacher/payouts/"
  );
}

export async function requestTeacherPayout(payload: {
  amount_toman: number;
  bank_shaba_number: string;
  bank_name?: string;
  account_holder_name?: string;
}): Promise<{ message: string; payout: TeacherPayoutRequest }> {
  return await endooraApi<{ message: string; payout: TeacherPayoutRequest }>(
    "/api/marketplace/teacher/payouts/",
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function fetchAdminPayoutRequests(params?: {
  status?: string;
}): Promise<{ payouts: TeacherPayoutRequest[]; count: number }> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  const qs = query.toString();
  return await endooraApi<{ payouts: TeacherPayoutRequest[]; count: number }>(
    `/api/marketplace/admin/payouts/${qs ? `?${qs}` : ""}`
  );
}

export async function processAdminPayoutRequest(
  payoutId: string,
  payload: {
    action: "approve" | "pay" | "reject";
    admin_notes?: string;
    rejection_reason?: string;
  }
): Promise<{ message: string; payout: TeacherPayoutRequest }> {
  return await endooraApi<{ message: string; payout: TeacherPayoutRequest }>(
    `/api/marketplace/admin/payouts/${payoutId}/process/`,
    {
      method: "POST",
      json: payload,
    }
  );
}

// ---------------------------------------------------------------------------
// Day 43: Teacher Earnings Ledger, Dispute Windows, Finance & Dual-Control Operations
// ---------------------------------------------------------------------------

export interface CommissionRule {
  id: string;
  name: string;
  product_type: string;
  product_type_display: string;
  rate_percentage: string | number;
  fixed_fee_toman: number;
  effective_from: string;
  effective_to?: string | null;
  priority: number;
  is_active: boolean;
  description: string;
  created_at?: string;
  updated_at?: string;
}

export interface TeacherLedgerBalance {
  pending_toman: number;
  available_toman: number;
  paid_toman: number;
  reversed_toman: number;
  total_earned_gross_toman: number;
  total_commission_toman: number;
  minimum_payout_toman: number;
  can_request_payout: boolean;
}

export interface TeacherStatementItem {
  id: string;
  reference_code: string;
  entry_type: string;
  entry_type_display: string;
  description: string;
  gross_amount_toman: number;
  commission_amount_toman: number;
  net_amount_toman: number;
  amount_toman: number;
  is_matured: boolean;
  status_label: string;
  dispute_window_ends_at?: string | null;
  created_at: string;
}

export interface TeacherTaxIdentity {
  id?: string;
  national_id_masked: string;
  tax_file_number: string;
  is_tax_exempt: boolean;
  withholding_tax_rate: string | number;
  bank_shaba_number: string;
  bank_shaba_masked: string;
  bank_name: string;
  account_holder_name: string;
  is_verified: boolean;
  verified_at?: string | null;
}

export interface TeacherStatement {
  statement_period: {
    from_date?: string | null;
    to_date?: string | null;
  };
  teacher_name: string;
  teacher_email: string;
  tax_identity: {
    national_id_masked: string;
    is_verified: boolean;
    sheba_masked: string;
  };
  balances: TeacherLedgerBalance;
  items: TeacherStatementItem[];
  generated_at: string;
}

export interface PayoutAuditTrailItem {
  id: string;
  action: string;
  action_display: string;
  performed_by_name: string;
  bank_transfer_reference: string;
  transfer_date?: string | null;
  notes: string;
  created_at: string;
}

export interface LedgerPayoutRequestItem extends TeacherPayoutRequest {
  bank_shaba_masked?: string;
  audit_trail?: PayoutAuditTrailItem[];
}

export interface ReconciliationReport {
  report_period: {
    from_date?: string | null;
    to_date?: string | null;
  };
  escrow_metrics: {
    total_held_toman: number;
    total_settled_toman: number;
    total_refunded_toman: number;
  };
  ledger_metrics: {
    total_pending_payables_toman: number;
    total_matured_payables_toman: number;
    total_platform_commission_toman: number;
    total_refund_reversals_toman: number;
    total_payouts_completed_toman: number;
    total_payouts_in_flight_toman: number;
    current_teacher_payable_liability_toman: number;
  };
  dual_control_summary: {
    pending_review_count: number;
    approved_ready_to_pay_count: number;
    completed_count: number;
    rejected_count: number;
  };
  reconciliation_status: string;
  generated_at: string;
}

export interface AdminPayoutActionPayload {
  action: "review" | "approve" | "dual_signoff" | "pay" | "reject";
  bank_transfer_reference?: string;
  transfer_date?: string;
  notes?: string;
  rejection_reason?: string;
}

export async function fetchTeacherLedgerBalances(): Promise<TeacherLedgerBalance> {
  return await endooraApi<TeacherLedgerBalance>("/api/ledger/teacher/balance/");
}

export async function fetchTeacherStatement(params?: {
  from_date?: string;
  to_date?: string;
}): Promise<TeacherStatement> {
  const query = new URLSearchParams();
  if (params?.from_date) query.set("from_date", params.from_date);
  if (params?.to_date) query.set("to_date", params.to_date);
  const qs = query.toString();
  return await endooraApi<TeacherStatement>(
    `/api/ledger/teacher/statement/${qs ? `?${qs}` : ""}`
  );
}

export async function fetchTeacherTaxIdentity(): Promise<TeacherTaxIdentity> {
  return await endooraApi<TeacherTaxIdentity>("/api/ledger/teacher/tax-identity/");
}

export async function updateTeacherTaxIdentity(
  payload: Partial<TeacherTaxIdentity> & { national_id?: string }
): Promise<TeacherTaxIdentity> {
  return await endooraApi<TeacherTaxIdentity>("/api/ledger/teacher/tax-identity/", {
    method: "PUT",
    json: payload,
  });
}

export async function submitLedgerPayoutRequest(payload: {
  amount_toman: number;
  bank_shaba_number: string;
  bank_name?: string;
  account_holder_name?: string;
}): Promise<LedgerPayoutRequestItem> {
  return await endooraApi<LedgerPayoutRequestItem>("/api/ledger/teacher/payouts/", {
    method: "POST",
    json: payload,
  });
}

export async function fetchTeacherLedgerPayouts(): Promise<LedgerPayoutRequestItem[]> {
  return await endooraApi<LedgerPayoutRequestItem[]>("/api/ledger/teacher/payouts/");
}

export async function fetchAdminReconciliationReport(params?: {
  from_date?: string;
  to_date?: string;
}): Promise<ReconciliationReport> {
  const query = new URLSearchParams();
  if (params?.from_date) query.set("from_date", params.from_date);
  if (params?.to_date) query.set("to_date", params.to_date);
  const qs = query.toString();
  return await endooraApi<ReconciliationReport>(
    `/api/ledger/admin/reconciliation/${qs ? `?${qs}` : ""}`
  );
}

export async function fetchAdminPayoutQueue(params?: {
  status?: string;
}): Promise<LedgerPayoutRequestItem[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  const qs = query.toString();
  return await endooraApi<LedgerPayoutRequestItem[]>(
    `/api/ledger/admin/payouts/${qs ? `?${qs}` : ""}`
  );
}

export async function processAdminPayoutAction(
  payoutId: string,
  payload: AdminPayoutActionPayload
): Promise<LedgerPayoutRequestItem> {
  return await endooraApi<LedgerPayoutRequestItem>(
    `/api/ledger/admin/payouts/${payoutId}/action/`,
    {
      method: "POST",
      json: payload,
    }
  );
}

export async function fetchCommissionRules(): Promise<CommissionRule[]> {
  return await endooraApi<CommissionRule[]>("/api/ledger/admin/commission-rules/");
}

export async function createCommissionRule(
  rule: Partial<CommissionRule>
): Promise<CommissionRule> {
  return await endooraApi<CommissionRule>("/api/ledger/admin/commission-rules/", {
    method: "POST",
    json: rule,
  });
}

export async function updateCommissionRule(
  id: string,
  rule: Partial<CommissionRule>
): Promise<CommissionRule> {
  return await endooraApi<CommissionRule>(
    `/api/ledger/admin/commission-rules/${id}/`,
    {
      method: "PATCH",
      json: rule,
    }
  );
}

export async function deleteCommissionRule(
  id: string
): Promise<{ success: boolean }> {
  return await endooraApi<{ success: boolean }>(
    `/api/ledger/admin/commission-rules/${id}/`,
    {
      method: "DELETE",
    }
  );
}

// ---------------------------------------------------------------------------
// Dynamic Commission Engine, Anti-Abuse First-Session Waiver & Teacher Preview
// ---------------------------------------------------------------------------

export interface PlatformCommissionConfig {
  default_commission_rate_percent: string | number;
  first_session_waiver_enabled: boolean;
  max_teacher_cancel_waiver_releases: number;
  dispute_window_hours: number;
  minimum_payout_toman: string | number;
  split_payment_enabled: boolean;
  split_payment_provider: "zarinpal" | "zibal" | "vandar" | "manual_paya";
  split_payment_provider_display?: string;
  updated_by_name?: string;
  updated_at?: string;
}

export interface TeacherCommissionOverrideItem {
  id: string;
  teacher: string;
  teacher_name: string;
  teacher_email: string;
  rate_percentage: string | number;
  fixed_fee_toman: number;
  effective_from: string;
  effective_to: string | null;
  is_active: boolean;
  reason: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface FirstSessionWaiverItem {
  id: string;
  teacher: string;
  teacher_name: string;
  teacher_email: string;
  learner: string;
  learner_name: string;
  learner_email: string;
  booking_id: string | null;
  status: "active" | "consumed" | "released_by_teacher_cancel";
  status_display: string;
  waived_commission_toman: number;
  notes: string;
  consumed_at: string | null;
  released_at: string | null;
  created_at: string;
}

export interface FirstSessionWaiverReport {
  summary: {
    total_count: number;
    active_count: number;
    consumed_count: number;
    released_count: number;
    total_waived_toman: number;
    flagged_pairs_count: number;
  };
  items: FirstSessionWaiverItem[];
}

export interface CommissionAuditLogItem {
  id: string;
  actor_name: string;
  target_type: "platform_config" | "commission_rule" | "teacher_override";
  target_type_display: string;
  target_id: string;
  action: "created" | "updated" | "quick_adjusted" | "toggled" | "deleted";
  action_display: string;
  previous_value: Record<string, unknown>;
  new_value: Record<string, unknown>;
  reason: string;
  created_at: string;
}

export interface AdminTeacherLookupItem {
  id: string;
  name: string;
  email: string;
}

export interface TeacherCommissionPreview {
  gross_toman: number;
  rate_percentage: number;
  standard_rate_percentage: number;
  fixed_fee_toman: number;
  commission_toman: number;
  teacher_net_toman: number;
  commission_source: string;
  commission_source_label: string;
  is_first_session_waiver: boolean;
  waived_commission_toman: number;
  first_session_waiver_enabled: boolean;
  dispute_window_hours: number;
  split_payment_metadata: {
    split_enabled: boolean;
    provider: string;
    teacher_shaba_verified: boolean;
    teacher_shaba_masked: string;
    teacher_bank_name: string;
    gross_amount_toman: number;
    platform_commission_toman: number;
    teacher_net_toman: number;
    ready_for_auto_split: boolean;
  };
}

export async function fetchAdminCommissionConfig(): Promise<PlatformCommissionConfig> {
  return await endooraApi<PlatformCommissionConfig>("/api/ledger/admin/config/");
}

export async function updateAdminCommissionConfig(
  payload: Partial<PlatformCommissionConfig> & { reason?: string }
): Promise<PlatformCommissionConfig> {
  return await endooraApi<PlatformCommissionConfig>("/api/ledger/admin/config/", {
    method: "PATCH",
    json: payload,
  });
}

export async function quickAdjustCommissionRate(payload: {
  delta?: number;
  rate_percentage?: number;
  reason?: string;
}): Promise<PlatformCommissionConfig> {
  return await endooraApi<PlatformCommissionConfig>("/api/ledger/admin/config/quick-adjust/", {
    method: "POST",
    json: payload,
  });
}

export async function fetchTeacherCommissionOverrides(): Promise<TeacherCommissionOverrideItem[]> {
  return await endooraApi<TeacherCommissionOverrideItem[]>("/api/ledger/admin/teacher-overrides/");
}

export async function createTeacherCommissionOverride(payload: {
  teacher: string;
  rate_percentage: number;
  fixed_fee_toman?: number;
  effective_from?: string;
  effective_to?: string | null;
  is_active?: boolean;
  reason?: string;
}): Promise<TeacherCommissionOverrideItem> {
  return await endooraApi<TeacherCommissionOverrideItem>("/api/ledger/admin/teacher-overrides/", {
    method: "POST",
    json: payload,
  });
}

export async function updateTeacherCommissionOverride(
  id: string,
  payload: Partial<TeacherCommissionOverrideItem>
): Promise<TeacherCommissionOverrideItem> {
  return await endooraApi<TeacherCommissionOverrideItem>(
    `/api/ledger/admin/teacher-overrides/${id}/`,
    {
      method: "PATCH",
      json: payload,
    }
  );
}

export async function deleteTeacherCommissionOverride(id: string): Promise<void> {
  await endooraApi<void>(`/api/ledger/admin/teacher-overrides/${id}/`, {
    method: "DELETE",
  });
}

export async function fetchCommissionAuditLogs(): Promise<CommissionAuditLogItem[]> {
  return await endooraApi<CommissionAuditLogItem[]>("/api/ledger/admin/audit-logs/");
}

export async function fetchFirstSessionWaiverReport(
  status?: string
): Promise<FirstSessionWaiverReport> {
  const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return await endooraApi<FirstSessionWaiverReport>(`/api/ledger/admin/waivers/${qs}`);
}

export async function searchAdminTeachers(q = ""): Promise<AdminTeacherLookupItem[]> {
  const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return await endooraApi<AdminTeacherLookupItem[]>(`/api/ledger/admin/teachers-lookup/${qs}`);
}

export async function fetchTeacherCommissionPreview(params: {
  gross_toman?: number;
  product_type?: string;
  learner_id?: string;
  request_id?: string;
}): Promise<TeacherCommissionPreview> {
  const query = new URLSearchParams();
  if (params.gross_toman !== undefined) query.set("gross_toman", String(params.gross_toman));
  if (params.product_type) query.set("product_type", params.product_type);
  if (params.learner_id) query.set("learner_id", params.learner_id);
  if (params.request_id) query.set("request_id", params.request_id);
  const qs = query.toString();
  return await endooraApi<TeacherCommissionPreview>(
    `/api/ledger/teacher/commission-preview/${qs ? `?${qs}` : ""}`
  );
}

// ---------------------------------------------------------------------------
// Phase 4: Teacher Invite Links, 4/8/12 Session Packages & IELTS Human Review
// ---------------------------------------------------------------------------

export interface TeacherInviteLinkInfo {
  code: string;
  teacher_id: string;
  share_path: string;
  register_path: string;
  invited_learners_count: number;
  platform_learners_count: number;
  rates: {
    teacher_invite_percent: number;
    tier1_percent: number;
    tier2_percent: number;
    tier3_percent: number;
    tiered_commission_enabled: boolean;
  };
}

export async function fetchTeacherInviteLink(): Promise<TeacherInviteLinkInfo> {
  return await endooraApi<TeacherInviteLinkInfo>("/api/ledger/teacher/invite-link/");
}

export async function claimTeacherInviteCode(inviteCode: string): Promise<{
  channel: "teacher_invite" | "platform_lead";
  teacher_id: string;
  teacher_name: string;
  commission_rate_percent: number;
  created: boolean;
  anti_gaming_blocked: boolean;
  message: string;
}> {
  return await endooraApi("/api/ledger/teacher/invite-link/claim/", {
    method: "POST",
    json: { invite_code: inviteCode },
  });
}

export interface SessionPackageQuote {
  teacher_id: string;
  teacher_name: string;
  total_sessions: number;
  duration_minutes: number;
  unit_price_toman: number;
  gross_subtotal_toman: number;
  volume_discount_percent: number;
  subscriber_bonus_discount_percent: number;
  total_discount_percent: number;
  discount_toman: number;
  total_price_toman: number;
  per_session_price_toman: number;
  validity_days: number;
  escrow_policy: string;
}

export interface SessionPackageItem {
  id: string;
  teacher_id: string | null;
  teacher_name: string;
  total_sessions: number;
  remaining_sessions: number;
  duration_minutes: number;
  unit_price_toman: number;
  discount_percent: number;
  subscriber_bonus_discount_percent: number;
  total_price_toman: number;
  per_session_settled_toman: number;
  status: string;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export async function fetchSessionPackageQuote(params: {
  teacher_id: string;
  sessions: 4 | 8 | 12;
  duration?: number;
}): Promise<SessionPackageQuote> {
  const query = new URLSearchParams({
    teacher_id: params.teacher_id,
    sessions: String(params.sessions),
    duration: String(params.duration ?? 45),
  });
  return await endooraApi<SessionPackageQuote>(
    `/api/marketplace/packages/quote/?${query.toString()}`
  );
}

export async function createSessionPackageOrder(payload: {
  teacher_id: string;
  total_sessions: 4 | 8 | 12;
  duration_minutes?: number;
}): Promise<{
  success: boolean;
  package: SessionPackageItem;
  checkout_url: string;
}> {
  return await endooraApi("/api/marketplace/packages/create/", {
    method: "POST",
    json: payload,
  });
}

export async function fetchSessionPackageDetail(
  packageId: string
): Promise<{ package: SessionPackageItem }> {
  return await endooraApi<{ package: SessionPackageItem }>(
    `/api/marketplace/packages/${packageId}/`
  );
}

export async function fetchMySessionPackages(): Promise<{ packages: SessionPackageItem[] }> {
  return await endooraApi<{ packages: SessionPackageItem[] }>("/api/marketplace/packages/me/");
}

export interface IeltsHumanReviewAvailability {
  enabled: boolean;
  week_key: string;
  weekly_cap: number;
  used_this_week: number;
  remaining_this_week: number;
  can_order: boolean;
  price_toman: number;
  examiner_share_percent: number;
  platform_share_percent: number;
  turnaround_hours: string;
}

export interface IeltsHumanReviewOrderItem {
  id: string;
  skill: string;
  skill_display: string;
  status: string;
  status_display: string;
  price_toman: number;
  examiner_share_percent: number;
  platform_share_percent: number;
  week_key: string;
  band_score: number | null;
  rubric_scores: Record<string, number>;
  feedback_fa: string;
  submitted_at: string;
  completed_at: string | null;
}

export async function fetchIeltsHumanReviewAvailability(): Promise<IeltsHumanReviewAvailability> {
  return await endooraApi<IeltsHumanReviewAvailability>(
    "/api/marketplace/ielts/human-review/availability/"
  );
}

export async function fetchIeltsHumanReviewOrderDetail(
  orderId: string
): Promise<{ order: IeltsHumanReviewOrderItem }> {
  return await endooraApi<{ order: IeltsHumanReviewOrderItem }>(
    `/api/marketplace/ielts/human-review/orders/${orderId}/`
  );
}

// ---------------------------------------------------------------------------
// Phase 5: Teacher Pro / Institute SaaS Quotas & Monthly Parent/School Reports
// ---------------------------------------------------------------------------

export interface TeacherSaasQuota {
  tier: "free" | "teacher_pro" | "institute_pro";
  tier_label_fa: string;
  active_students_count: number;
  active_students_limit: number | null;
  active_students_remaining: number | null;
  active_exams_count: number;
  active_exams_limit: number | null;
  active_exams_remaining: number | null;
  can_export_parent_reports: boolean;
  can_use_institute_branding: boolean;
  upgrade_url: string;
}

export interface MonthlyStudentProgressRow {
  learner_id: string;
  learner_name: string;
  learner_email: string;
  class_id: string;
  class_title: string;
  class_level: string;
  sessions_completed: number;
  assignments_completed: number;
  exams_taken: number;
  avg_exam_percent: number | null;
  latest_exam_title: string;
  latest_exam_percent: number | null;
  status_fa: string;
  status_level: "excellent" | "good" | "needs_attention" | "pending";
  parent_message_fa: string;
}

export interface TeacherMonthlyProgressReport {
  generated_at: string;
  period_days: number;
  teacher_name: string;
  saas_quota: TeacherSaasQuota;
  classes: Array<{
    id: string;
    title: string;
    code: string;
    level: string;
    subject: string;
  }>;
  summary: {
    total_students: number;
    total_sessions_completed: number;
    total_assignments_completed: number;
    class_avg_exam_percent: number | null;
    needs_attention_count: number;
  };
  students: MonthlyStudentProgressRow[];
}

export async function fetchTeacherSaasStatus(): Promise<TeacherSaasQuota> {
  return await endooraApi<TeacherSaasQuota>("/api/marketplace/teacher/saas-status/");
}

export async function fetchTeacherMonthlyProgressReport(params?: {
  class_id?: string;
  days?: number;
}): Promise<TeacherMonthlyProgressReport> {
  const query = new URLSearchParams();
  if (params?.class_id) query.set("class_id", params.class_id);
  if (params?.days) query.set("days", String(params.days));
  const qs = query.toString();
  return await endooraApi<TeacherMonthlyProgressReport>(
    `/api/marketplace/teacher/monthly-progress-report/${qs ? `?${qs}` : ""}`
  );
}

