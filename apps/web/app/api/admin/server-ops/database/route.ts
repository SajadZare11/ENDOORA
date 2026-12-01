import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";
import { errorMessage } from "../../../../../lib/error-message.ts";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tableId = encodeURIComponent(searchParams.get("table") || "users");
    const query = encodeURIComponent(searchParams.get("q") || "");

    const [tablesProxy, rowsProxy] = await Promise.all([
      proxyAdminRequestToDjango(req, "/api/admin-ops/server-ops/tables/", { method: "GET" }),
      proxyAdminRequestToDjango(req, `/api/admin-ops/server-ops/tables/${tableId}/rows/?q=${query}`, {
        method: "GET",
      }),
    ]);

    if (tablesProxy.authError) return tablesProxy.authError;
    if (rowsProxy.authError) return rowsProxy.authError;

    const tablesRes = tablesProxy.response!;
    const rowsRes = rowsProxy.response!;
    if (!tablesRes.ok || !rowsRes.ok) {
      const errData = await (tablesRes.ok ? rowsRes : tablesRes).json().catch(() => ({}));
      return NextResponse.json(
        { success: false, error: errData.error || "خطا در دریافت اطلاعات پایگاه داده" },
        { status: tablesRes.ok ? rowsRes.status : tablesRes.status },
      );
    }

    const [tablesData, rowsData] = await Promise.all([tablesRes.json(), rowsRes.json()]);
    return NextResponse.json({
      success: true,
      tables: tablesData.tables,
      currentTable: rowsData.currentTable,
      rows: rowsData.rows,
      totalCount: rowsData.totalCount,
      source: "database",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: errorMessage(err) || "خطا در واکشی رکوردهای پایگاه داده" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { table, rowId, updates, reason, pin } = body;

    if (!table || !rowId || !updates) {
      return NextResponse.json(
        { success: false, error: "پارامترهای جدول، شناسه رکورد و تغییرات الزامی هستند." },
        { status: 400 },
      );
    }

    if (!pin || typeof pin !== "string") {
      return NextResponse.json(
        { success: false, error: "تأیید پین امنیتی مدیر ارشد الزامی است." },
        { status: 403 },
      );
    }

    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      `/api/admin-ops/server-ops/tables/${encodeURIComponent(String(table))}/mutate/`,
      {
        method: "POST",
        contentType: "application/json",
        body: JSON.stringify({
          table,
          row_id: rowId,
          updates,
          reason: reason || "ویرایش مستقیم سطر توسط مدیر ارشد",
          pin,
        }),
      },
    );
    if (authError) return authError;

    const data = await response!.json().catch(() => ({}));
    return NextResponse.json(data, { status: response!.status });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: errorMessage(err) || "خطا در اعمال تغییرات در رکورد" },
      { status: 500 },
    );
  }
}
