import { NextResponse } from "next/server";
import { readMaintenanceStatus } from "@/lib/maintenance-status";

export const dynamic = "force-dynamic";

export async function GET() {
  const isEnabled = await readMaintenanceStatus();
  return NextResponse.json({ success: isEnabled !== null, isEnabled }, {
    status: isEnabled === null ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
