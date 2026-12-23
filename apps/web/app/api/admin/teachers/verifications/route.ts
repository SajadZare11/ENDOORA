import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";

const ACTION_PATHS: Record<string, (id: string) => string> = {
  review_stage_1: (id) => `/api/marketplace/admin/teachers/${id}/review-stage-1/`,
  review_stage_2: (id) => `/api/marketplace/admin/teachers/${id}/review-stage-2/`,
  schedule_interview: (id) => `/api/marketplace/admin/teachers/${id}/schedule-interview/`,
  review_stage_3: (id) => `/api/marketplace/admin/teachers/${id}/review-stage-3/`,
  update_privileges: (id) => `/api/marketplace/admin/teachers/${id}/privileges/`,
  review_upgrade: (id) => `/api/marketplace/admin/teacher-upgrades/${id}/review/`,
};

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { detail: text };
  }
}

function extractDjangoError(data: Record<string, unknown>, fallback: string): string {
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  for (const val of Object.values(data)) {
    if (typeof val === "string") return val;
    if (Array.isArray(val) && typeof val[0] === "string") return val[0];
  }
  return fallback;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const params = new URLSearchParams();
    const queue = searchParams.get("queue") || searchParams.get("status");
    const q = searchParams.get("q") || searchParams.get("search");
    if (queue && queue !== "all") params.set("queue", queue);
    if (q && q.trim()) params.set("q", q.trim());

    const qs = params.toString();
    const djangoPath = `/api/marketplace/admin/teachers/${qs ? `?${qs}` : ""}`;

    const { authError, response } = await proxyAdminRequestToDjango(req, djangoPath, {
      method: "GET",
    });
    if (authError) return authError;
    if (!response) {
      return NextResponse.json(
        { success: false, error: "عدم دریافت پاسخ از سرویس بک‌اند." },
        { status: 502 },
      );
    }

    const data = await parseJsonSafe(response);
    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: extractDjangoError(data, "خطا در دریافت صف تأیید معلم‌ها.") },
        { status: response.status },
      );
    }

    return NextResponse.json({
      success: true,
      applications: data.applications ?? [],
      count: data.count ?? 0,
      stats: data.stats ?? null,
      upgrade_requests: data.upgrade_requests ?? [],
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در ارتباط با سرور.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: string;
      applicationId?: string;
      upgradeId?: string;
      payload?: Record<string, unknown>;
    };

    const action = body.action || "";
    const pathBuilder = ACTION_PATHS[action];
    const targetId = action === "review_upgrade" ? body.upgradeId : body.applicationId;

    if (!pathBuilder || !targetId) {
      return NextResponse.json(
        { success: false, error: "عملیات یا شناسه پرونده نامعتبر است." },
        { status: 400 },
      );
    }

    const { authError, response } = await proxyAdminRequestToDjango(req, pathBuilder(targetId), {
      method: "POST",
      contentType: "application/json",
      body: JSON.stringify(body.payload ?? {}),
    });
    if (authError) return authError;
    if (!response) {
      return NextResponse.json(
        { success: false, error: "عدم دریافت پاسخ از سرویس بک‌اند." },
        { status: 502 },
      );
    }

    const data = await parseJsonSafe(response);
    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: extractDjangoError(data, "خطا در ثبت تصمیم مدیر.") },
        { status: response.status },
      );
    }

    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در ارتباط با سرور.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
