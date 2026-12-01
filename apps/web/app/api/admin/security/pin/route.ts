import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action === "change" ? "change" : "verify";
    const endpoint =
      action === "change"
        ? "/api/admin-ops/security/pin/change/"
        : "/api/admin-ops/security/pin/verify/";

    const { authError, response } = await proxyAdminRequestToDjango(req, endpoint, {
      method: "POST",
      contentType: "application/json",
      body: JSON.stringify(body),
    });
    if (authError) return authError;

    const data = await response!.json();
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در پردازش پین امنیتی";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
