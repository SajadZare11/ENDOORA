import { endooraApi } from "./endoora-api";

export type WatermarkMode = "floating_jump" | "diagonal_tiled" | "hybrid";
export type WatermarkField = "name" | "phone" | "user_id" | "timestamp" | "ip";

export interface MediaDrmPolicy {
  drm_kill_switch: boolean;
  watermark_enabled: boolean;
  watermark_mode: WatermarkMode;
  watermark_fields: WatermarkField[];
  watermark_opacity: number;
  watermark_jump_interval_sec: number;
  block_context_menu: boolean;
  block_download_controls: boolean;
  block_pip: boolean;
  signed_urls_required: boolean;
  signed_url_ttl_seconds: number;
  allowed_referers: string[];
  apply_to_video_player: boolean;
  apply_to_book_reader: boolean;
  apply_to_exams: boolean;
  updated_by?: string | null;
  updated_at?: string | null;
}

export const DEFAULT_MEDIA_DRM_POLICY: MediaDrmPolicy = {
  drm_kill_switch: false,
  watermark_enabled: true,
  watermark_mode: "hybrid",
  watermark_fields: ["name", "phone", "user_id", "timestamp"],
  watermark_opacity: 0.18,
  watermark_jump_interval_sec: 12,
  block_context_menu: true,
  block_download_controls: true,
  block_pip: true,
  signed_urls_required: false,
  signed_url_ttl_seconds: 900,
  allowed_referers: ["endoora.ir", "localhost", "127.0.0.1"],
  apply_to_video_player: true,
  apply_to_book_reader: true,
  apply_to_exams: true,
};

let cachedPolicy: { value: MediaDrmPolicy; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 30_000;

export function invalidateCachedMediaDrmPolicy(): void {
  cachedPolicy = null;
}

export async function fetchPublicMediaDrmPolicy(force = false): Promise<MediaDrmPolicy> {
  const now = Date.now();
  if (!force && cachedPolicy && now - cachedPolicy.fetchedAt < CACHE_TTL_MS) {
    return cachedPolicy.value;
  }

  try {
    const res = await endooraApi<{ success?: boolean; data?: Partial<MediaDrmPolicy> }>(
      "/admin/media-drm/policy/public/"
    );
    const merged: MediaDrmPolicy = {
      ...DEFAULT_MEDIA_DRM_POLICY,
      ...(res?.data || {}),
    };
    cachedPolicy = { value: merged, fetchedAt: now };
    return merged;
  } catch {
    return cachedPolicy?.value || DEFAULT_MEDIA_DRM_POLICY;
  }
}

export function resolveLearnerWatermarkIdentity(): {
  name: string;
  phone: string;
  userId: string;
} {
  if (typeof window === "undefined") {
    return { name: "کاربر اندورا", phone: "09••-•••-••••", userId: "END-GUEST" };
  }
  try {
    const rawUser =
      localStorage.getItem("endoora_user") ||
      localStorage.getItem("endoora_auth_user") ||
      sessionStorage.getItem("endoora_user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      const name = parsed.full_name || parsed.name || parsed.email || "کاربر اندورا";
      const rawPhone = String(parsed.phone || parsed.mobile || "");
      const maskedPhone =
        rawPhone.length >= 7
          ? `${rawPhone.slice(0, 4)}•••${rawPhone.slice(-4)}`
          : rawPhone || "09••-•••-••••";
      const userId = String(parsed.id || parsed.user_id || "END-USR").slice(0, 12);
      return { name, phone: maskedPhone, userId };
    }
  } catch {
    // fallback below
  }
  return { name: "کاربر اندورا", phone: "09••-•••-••••", userId: "END-LEARNER" };
}
