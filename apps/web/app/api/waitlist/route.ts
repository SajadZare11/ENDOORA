import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid JSON payload." }, { status: 400 });
  }

  const apiBase = (process.env.ENDOORA_API_INTERNAL_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const powHeader = request.headers.get("x-endoora-pow");
  if (powHeader) {
    headers["X-Endoora-PoW"] = powHeader;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    headers["X-Real-IP"] = realIp;
  }
  try {
    const response = await fetch(`${apiBase}/api/waitlist/`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const text = await response.text();
    const payload = text ? JSON.parse(text) : {};
    return NextResponse.json(payload, { status: response.status });
  } catch {
    return NextResponse.json(
      { detail: "Endoora API is temporarily unavailable." },
      { status: 503 },
    );
  }
}
