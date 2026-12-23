import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function resolveApiBase(): string {
  const base = process.env.ENDOORA_API_INTERNAL_URL || "http://127.0.0.1:8000";
  return base.trim().replace(/\/+$/, "");
}

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return "127.0.0.1";
}

/**
 * Domestic 3-Layer Hybrid Writing Evaluator Proxy Route ($0 API cost).
 * Forwards to Django `/api/evaluation/writing/` with a 35s timeout for local CPU/Ollama evaluation.
 */
export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "فرمت درخواست ارزیابی نگارش نامعتبر است." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const apiBase = resolveApiBase();
  const clientIp = getClientIp(request);

  try {
    const upstream = await fetch(`${apiBase}/api/evaluation/writing/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Real-IP": clientIp,
        "X-Forwarded-For": clientIp,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(35000),
    });

    const data = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return NextResponse.json(
        data && typeof data === "object"
          ? data
          : { error: "خطا در سرویس ارزیابی نگارش. لطفاً دوباره تلاش کنید." },
        { status: upstream.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "اتصال به موتور ارزیابی داخلی برقرار نشد یا زمان پاسخ به پایان رسید. لطفاً چند لحظه بعد دوباره تلاش کنید.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
