import crypto from "node:crypto";
import path from "node:path";
import type { NextRequest } from "next/server.js";

export interface StreamDrmPolicySnapshot {
  drm_kill_switch: boolean;
  signed_urls_required: boolean;
  allowed_referers: string[];
}

const DEFAULT_STREAM_POLICY: StreamDrmPolicySnapshot = {
  drm_kill_switch: false,
  signed_urls_required: false,
  allowed_referers: ["endoora.ir", "localhost", "127.0.0.1"],
};

let serverPolicyCache: { value: StreamDrmPolicySnapshot; fetchedAt: number } | null = null;
const SERVER_POLICY_TTL_MS = 15_000;

function resolveBackendApiBase(): string {
  const base =
    process.env.ENDOORA_INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://127.0.0.1:8000/api";
  return base.replace(/\/+$/, "");
}

export async function getServerStreamDrmPolicy(force = false): Promise<StreamDrmPolicySnapshot> {
  const now = Date.now();
  if (!force && serverPolicyCache && now - serverPolicyCache.fetchedAt < SERVER_POLICY_TTL_MS) {
    return serverPolicyCache.value;
  }

  // Env kill-switch override always takes precedence for emergency ops
  if (process.env.ENDOORA_MEDIA_DRM_KILL_SWITCH === "1") {
    return {
      ...DEFAULT_STREAM_POLICY,
      drm_kill_switch: true,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${resolveBackendApiBase()}/admin/media-drm/policy/public/`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { data?: Partial<StreamDrmPolicySnapshot> };
      const merged: StreamDrmPolicySnapshot = {
        drm_kill_switch: Boolean(json?.data?.drm_kill_switch ?? false),
        signed_urls_required: Boolean(json?.data?.signed_urls_required ?? false),
        allowed_referers: Array.isArray(json?.data?.allowed_referers)
          ? json.data!.allowed_referers
          : DEFAULT_STREAM_POLICY.allowed_referers,
      };
      serverPolicyCache = { value: merged, fetchedAt: now };
      return merged;
    }
  } catch {
    // Backend unavailable; fall back to last known or safe default
  }

  return serverPolicyCache?.value || DEFAULT_STREAM_POLICY;
}

export function verifyStreamHmacSignature(params: {
  series: string;
  level: string;
  file: string;
  uid: string;
  exp: string | number;
  sig: string;
  secret?: string;
  nowEpochSeconds?: number;
}): { ok: boolean; reason: string } {
  const expNum = Number(params.exp);
  const nowSec = params.nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  if (!Number.isFinite(expNum) || expNum < nowSec) {
    return { ok: false, reason: "Stream playback link has expired." };
  }

  const secret =
    params.secret ||
    process.env.ENDOORA_MEDIA_DRM_SECRET ||
    process.env.DJANGO_SECRET_KEY ||
    "endoora-dev-drm-secret";

  const cleanSeries = (params.series || "speakout").toLowerCase().trim();
  const cleanLevel = (params.level || "").toLowerCase().trim();
  const cleanFile = path.basename((params.file || "").trim());
  const cleanUid = String(params.uid || "guest").trim();

  const canonical = `${cleanSeries}|${cleanLevel}|${cleanFile}|${cleanUid}|${expNum}`;
  const expected = crypto.createHmac("sha256", secret).update(canonical, "utf8").digest("hex");

  const sigStr = String(params.sig || "").trim();
  if (sigStr.length !== expected.length) {
    return { ok: false, reason: "Invalid stream playback signature." };
  }

  const valid = crypto.timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(sigStr, "utf8"));
  if (!valid) {
    return { ok: false, reason: "Invalid stream playback signature." };
  }

  return { ok: true, reason: "valid" };
}

export function isRefererAllowed(refererHeader: string | null, allowedHosts: string[]): boolean {
  if (!refererHeader || !allowedHosts || allowedHosts.length === 0) {
    return true;
  }
  try {
    const parsed = new URL(refererHeader);
    const host = parsed.hostname.toLowerCase();
    return allowedHosts.some((allowed) => {
      const clean = allowed.toLowerCase().trim();
      return clean && (host === clean || host.endsWith(`.${clean}`));
    });
  } catch {
    return false;
  }
}

export async function enforceVideoStreamDrm(
  request: NextRequest,
  meta: { series: string; level: string; file: string }
): Promise<{ allowed: boolean; status: number; reason: string }> {
  const policy = await getServerStreamDrmPolicy();

  if (policy.drm_kill_switch) {
    return {
      allowed: false,
      status: 503,
      reason: "پخش ویدیوها به دلیل فعال شدن کلید اضطراری ضدسرقت (DRM Kill-Switch) موقتاً متوقف شده است.",
    };
  }

  const referer = request.headers.get("referer");
  if (referer && !isRefererAllowed(referer, policy.allowed_referers)) {
    return {
      allowed: false,
      status: 403,
      reason: "دسترسی مستقیم از دامنه غیرمجاز (Hotlink) مسدود است.",
    };
  }

  const { searchParams } = new URL(request.url);
  const sig = searchParams.get("sig") || "";
  const exp = searchParams.get("exp") || "";
  const uid = searchParams.get("uid") || "guest";

  if (policy.signed_urls_required || sig) {
    if (!sig || !exp) {
      return {
        allowed: false,
        status: 403,
        reason: "امضای امنیتی موقت (Signed Stream Token) برای پخش این محتوا الزامی است.",
      };
    }
    const check = verifyStreamHmacSignature({
      series: meta.series,
      level: meta.level,
      file: meta.file,
      uid,
      exp,
      sig,
    });
    if (!check.ok) {
      return {
        allowed: false,
        status: 403,
        reason: check.reason,
      };
    }
  }

  return { allowed: true, status: 200, reason: "ok" };
}
