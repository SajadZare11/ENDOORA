import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequestToDjango } from "@/lib/admin-proxy";

const DJANGO_USER_ACTIONS = new Set([
  "adjust_wallet",
  "update_role",
  "toggle_active",
  "ban",
  "impersonate",
  "kill_sessions",
  "grant_subscription",
]);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const qs = searchParams.toString();
    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      `/api/admin-ops/users/${qs ? `?${qs}` : ""}`,
      { method: "GET" },
    );
    if (authError) return authError;

    const data = await response!.json().catch(() => ({}));
    return NextResponse.json(data, { status: response!.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در دریافت لیست کاربران";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "exit_impersonation") {
      const { authError, response } = await proxyAdminRequestToDjango(
        req,
        "/api/admin-ops/users/impersonate/exit/",
        { method: "POST", contentType: "application/json", body: "{}" },
      );
      if (authError) return authError;
      const data = await response!.json().catch(() => ({}));
      const resObj = NextResponse.json(data, { status: response!.status });
      if (response!.ok) {
        resObj.cookies.delete("endoora_impersonation");
      }
      const setCookieHeaders = response!.headers.getSetCookie?.() || [];
      for (const cookieStr of setCookieHeaders) {
        resObj.headers.append("Set-Cookie", cookieStr);
      }
      return resObj;
    }

    const userId = String(body.userId || "").trim();
    if (!userId) {
      return NextResponse.json({ success: false, error: "شناسه کاربر الزامی است." }, { status: 400 });
    }

    if (!DJANGO_USER_ACTIONS.has(action)) {
      return NextResponse.json(
        {
          success: false,
          error: `عملیات «${action}» در پنل مدیریت زنده جنگو (/admin/) پشتیبانی می‌شود.`,
        },
        { status: 400 },
      );
    }

    const { authError, response } = await proxyAdminRequestToDjango(
      req,
      `/api/admin-ops/users/${encodeURIComponent(userId)}/action/`,
      {
        method: "POST",
        contentType: "application/json",
        body: JSON.stringify(body),
      },
    );
    if (authError) return authError;

    const data = await response!.json().catch(() => ({}));
    const resObj = NextResponse.json(data, { status: response!.status });

    if (response!.ok && action === "impersonate" && data.impersonation) {
      resObj.cookies.set("endoora_impersonation", JSON.stringify(data.impersonation), {
        path: "/",
        maxAge: 3600,
        httpOnly: false,
        sameSite: "lax",
      });
    }

    const setCookieHeaders = response!.headers.getSetCookie?.() || [];
    for (const cookieStr of setCookieHeaders) {
      resObj.headers.append("Set-Cookie", cookieStr);
    }

    return resObj;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "خطا در پردازش عملیات کاربر";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
