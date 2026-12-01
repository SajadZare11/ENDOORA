import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";

export function getDjangoInternalBaseUrl(): string {
  return (process.env.ENDOORA_API_INTERNAL_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");
}

export function buildForwardedAdminHeaders(
  req: NextRequest,
  extraHeaders?: Record<string, string>,
): Headers {
  const headers = new Headers();
  headers.set("Accept", "application/json");

  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("Cookie", cookie);

  const csrfToken =
    req.headers.get("x-csrftoken") ||
    req.headers.get("X-CSRFToken") ||
    req.cookies.get("endoora_csrftoken")?.value ||
    req.cookies.get("csrftoken")?.value;
  if (csrfToken) headers.set("X-CSRFToken", csrfToken);

  headers.set(
    "X-Forwarded-Proto",
    req.headers.get("x-forwarded-proto") ||
      (process.env.NODE_ENV === "production" ? "https" : "http"),
  );

  const origin = req.headers.get("origin");
  if (origin) headers.set("Origin", origin);

  const referer = req.headers.get("referer");
  if (referer) headers.set("Referer", referer);

  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, v);
    }
  }
  return headers;
}

export async function proxyAdminRequestToDjango(
  req: NextRequest,
  djangoPath: string,
  options: {
    method?: string;
    body?: BodyInit | null;
    contentType?: string;
  } = {},
): Promise<{ authError?: NextResponse; response?: Response }> {
  const auth = await verifyAdminSession(req);
  if (!auth.authorized) {
    return {
      authError: NextResponse.json(
        { success: false, error: auth.error },
        { status: auth.status },
      ),
    };
  }

  const normalizedPath = djangoPath.startsWith("/") ? djangoPath : `/${djangoPath}`;
  const targetUrl = `${getDjangoInternalBaseUrl()}${normalizedPath}`;
  const extra: Record<string, string> = {};
  if (options.contentType) {
    extra["Content-Type"] = options.contentType;
  }

  const response = await fetch(targetUrl, {
    method: options.method || req.method,
    headers: buildForwardedAdminHeaders(req, extra),
    body: options.body,
    cache: "no-store",
  });

  return { response };
}
