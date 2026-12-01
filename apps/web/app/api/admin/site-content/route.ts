import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";

export async function GET(req: NextRequest) {
  try {
    const { authError, response } = await proxyAdminRequestToDjango(req, "/api/admin-ops/cms/");
    if (authError) return authError;
    const data = await response!.json();
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در دریافت اطلاعات محتوای سایت";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const bodyText = await req.text();
    const { authError, response } = await proxyAdminRequestToDjango(req, "/api/admin-ops/cms/", {
      method: "POST",
      contentType: "application/json",
      body: bodyText,
    });
    if (authError) return authError;
    const data = await response!.json();
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در ثبت تغییرات محتوای سایت";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
