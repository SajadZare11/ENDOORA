import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "./lib/admin-auth";
import { publicationEvidence } from "./data/downloads/publications";
import { readMaintenanceStatus } from "./lib/maintenance-status";

const DJANGO_BACKED_ADMIN_PATHS = [
  /^\/api\/admin\/forms(?:\/|$)/,
  /^\/api\/admin\/media(?:\/|$)/,
  /^\/api\/admin\/site-content(?:\/|$)/,
  /^\/api\/admin\/users(?:\/|$)/,
  /^\/api\/admin\/security\/pin(?:\/|$)/,
  /^\/api\/admin\/server-ops\/(?:database|cache|maintenance)(?:\/|$)/,
];

export async function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/api/admin") && !request.nextUrl.pathname.startsWith("/book-data/")) {
    // Only the public entry points listed in config are checked. Active work and callbacks stay reachable.
    if (await readMaintenanceStatus()) {
      return NextResponse.redirect(new URL("/maintenance", request.url), {
        status: 307,
        headers: { "Cache-Control": "no-store" },
      });
    }
    return NextResponse.next();
  }
  if (request.nextUrl.pathname.startsWith("/book-data/")) {
    const id = /^\/book-data\/([a-zA-Z0-9_-]+)\.json$/.exec(request.nextUrl.pathname)?.[1];
    if (process.env.NODE_ENV === "production" && (!id || !Object.hasOwn(publicationEvidence, id) || !publicationEvidence[id].trim())) {
      return new NextResponse(null, { status: 404 });
    }
    return NextResponse.next();
  }
  const auth = await verifyAdminSession(request);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });

  // Unbacked preview endpoints stay disabled in production; use Django /admin/ or /operations/.
  const isBacked = DJANGO_BACKED_ADMIN_PATHS.some((re) => re.test(request.nextUrl.pathname));
  if (process.env.NODE_ENV === "production" && !isBacked) {
    return NextResponse.json({ error: "این بخش به پنل مدیریت جنگو (/admin/) یا عملیات زنده منتقل شده است." }, { status: 503 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*", "/book-data/:path*", "/", "/en", "/auth/register", "/pricing", "/checkout"],
};
