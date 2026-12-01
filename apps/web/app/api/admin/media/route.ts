import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      `/api/admin-ops/media/?${searchParams.toString()}`,
      { method: "GET" },
    );
    if (authError) return authError;

    const data = await response!.json();
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در واکشی رسانه‌ها";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const { authError, response } = await proxyAdminRequestToDjango(req, "/api/admin-ops/media/", {
      method: "POST",
      body: formData,
    });
    if (authError) return authError;

    const data = await response!.json();
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در بارگذاری فایل";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
