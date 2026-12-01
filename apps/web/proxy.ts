import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "./lib/admin-auth";

const DJANGO_BACKED_ADMIN_PATHS = [
  /^\/api\/admin\/media(?:\/|$)/,
  /^\/api\/admin\/site-content(?:\/|$)/,
  /^\/api\/admin\/users(?:\/|$)/,
  /^\/api\/admin\/security\/pin(?:\/|$)/,
  /^\/api\/admin\/server-ops\/(?:database|cache|maintenance)(?:\/|$)/,
];

export async function proxy(request: NextRequest) {
  const auth = await verifyAdminSession(request);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });

  // Unbacked preview endpoints stay disabled in production; use Django /admin/ or /operations/.
  const isBacked = DJANGO_BACKED_ADMIN_PATHS.some((re) => re.test(request.nextUrl.pathname));
  if (process.env.NODE_ENV === "production" && !isBacked) {
    return NextResponse.json({ error: "این بخش به پنل مدیریت جنگو (/admin/) یا عملیات زنده منتقل شده است." }, { status: 503 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/api/admin/:path*"] };
