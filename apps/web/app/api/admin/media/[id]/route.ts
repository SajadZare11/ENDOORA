import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      `/api/admin-ops/media/${encodeURIComponent(id)}/`,
      { method: "DELETE" },
    );
    if (authError) return authError;

    const data = await response!.json();
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در حذف فایل";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
