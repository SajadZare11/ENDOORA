import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";
import { errorMessage } from "../../../../../lib/error-message.ts";

export async function GET(req: NextRequest) {
  try {
    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      "/api/admin-ops/server-ops/maintenance/",
      { method: "GET" },
    );
    if (authError) return authError;
    const data = await response!.json().catch(() => ({}));
    return NextResponse.json(data, { status: response!.status });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: errorMessage(err) || "خطا در واکشی وضعیت حالت تعمیرات" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (typeof body?.isEnabled !== "boolean") {
      return NextResponse.json({ success: false, error: "Invalid maintenance status." }, { status: 400 });
    }
    if (!body.pin || typeof body.pin !== "string") {
      return NextResponse.json(
        { success: false, error: "تأیید پین امنیتی برای تغییر حالت تعمیرات الزامی است." },
        { status: 403 },
      );
    }

    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      "/api/admin-ops/server-ops/maintenance/",
      {
        method: "POST",
        contentType: "application/json",
        body: JSON.stringify({
          isEnabled: body.isEnabled,
          pin: body.pin,
        }),
      },
    );
    if (authError) return authError;
    const data = await response!.json().catch(() => ({}));
    return NextResponse.json(data, { status: response!.status });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: errorMessage(err) || "خطا در به‌روزرسانی تنظیمات حالت تعمیرات" },
      { status: 500 },
    );
  }
}
