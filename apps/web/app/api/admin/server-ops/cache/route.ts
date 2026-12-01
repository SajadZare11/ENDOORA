import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";
import { errorMessage } from "../../../../../lib/error-message.ts";

export async function GET(req: NextRequest) {
  try {
    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      "/api/observability/overview/",
      { method: "GET" },
    );
    if (authError) return authError;
    if (!response!.ok) {
      const errData = await response!.json().catch(() => ({}));
      return NextResponse.json(
        { success: false, error: errData.detail || errData.error || "خطا در واکشی وضعیت کش Redis" },
        { status: response!.status },
      );
    }
    const overview = await response!.json();
    return NextResponse.json({
      success: true,
      telemetry: overview.redis_cache || null,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: errorMessage(err) || "خطا در واکشی وضعیت کش و Redis" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { target, namespaceOrPath } = body;

    if (!target) {
      return NextResponse.json(
        { success: false, error: "هدف پاکسازی (target) مشخص نشده است." },
        { status: 400 },
      );
    }

    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      "/api/admin-ops/server-ops/cache/flush/",
      {
        method: "POST",
        contentType: "application/json",
        body: JSON.stringify({ namespace: namespaceOrPath || target }),
      },
    );
    if (authError) return authError;

    const data = await response!.json().catch(() => ({}));
    return NextResponse.json(data, { status: response!.status });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: errorMessage(err) || "خطا در پاکسازی کش" },
      { status: 500 },
    );
  }
}
