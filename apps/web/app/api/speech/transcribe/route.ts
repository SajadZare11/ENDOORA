import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function resolveSttServiceBase(): string {
  const base =
    process.env.ENDOORA_STT_SERVICE_URL ||
    process.env.ENDOORA_TTS_SERVICE_URL ||
    "";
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
 * Domestic Speech-to-Text (faster-whisper) Proxy Route.
 * 100% Net Melli compliant — never sends learner voice data to Google or external APIs.
 */
export async function POST(request: NextRequest) {
  const sttBase = resolveSttServiceBase();
  if (!sttBase) {
    return NextResponse.json(
      {
        error: "سرویس رونویسی صوتی تنظیم نشده است. لطفاً بعداً دوباره تلاش کنید.",
        code: "stt_not_configured",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_UPLOAD_BYTES + 65536) {
      return NextResponse.json(
        { error: "حجم فایل صوتی بیش از حد مجاز (۱۰ مگابایت) است.", code: "file_too_large" },
        { status: 413 }
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "فرمت درخواست صوتی نامعتبر است.", code: "invalid_form" },
      { status: 400 }
    );
  }

  const fileField = formData.get("file") ?? formData.get("audio") ?? formData.get("audio_file");
  if (!(fileField instanceof Blob) || fileField.size === 0) {
    return NextResponse.json(
      { error: "فایل صوتی ارسال نشده یا خالی است.", code: "missing_audio" },
      { status: 400 }
    );
  }
  if (fileField.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "حجم فایل صوتی بیش از حد مجاز (۱۰ مگابایت) است.", code: "file_too_large" },
      { status: 413 }
    );
  }

  const language = String(formData.get("language") || "en").slice(0, 16);
  const prompt = formData.get("prompt");

  const upstreamForm = new FormData();
  const filename = fileField instanceof File && fileField.name ? fileField.name : "recording.webm";
  upstreamForm.append("file", fileField, filename);
  upstreamForm.append("language", language);
  if (typeof prompt === "string" && prompt.trim()) {
    upstreamForm.append("prompt", prompt.trim().slice(0, 200));
  }

  try {
    const clientIp = getClientIp(request);
    const upstream = await fetch(`${sttBase}/transcribe`, {
      method: "POST",
      body: upstreamForm,
      headers: {
        "X-Real-IP": clientIp,
        "X-Forwarded-For": clientIp,
      },
      signal: AbortSignal.timeout(45000),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "");
      if (upstream.status === 429) {
        return NextResponse.json(
          { error: "تعداد درخواست‌های رونویسی بیش از حد مجاز است. چند لحظه صبر کنید.", code: "rate_limited" },
          { status: 429, headers: { "Cache-Control": "no-store" } }
        );
      }
      if (upstream.status === 413) {
        return NextResponse.json(
          { error: "مدت یا حجم فایل صوتی بیش از حد مجاز است (حداکثر ۹۰ ثانیه).", code: "audio_too_long" },
          { status: 413, headers: { "Cache-Control": "no-store" } }
        );
      }
      return NextResponse.json(
        {
          error: "سرویس رونویسی صوتی پاسخ نداد. لطفاً دوباره تلاش کنید.",
          detail: errText.slice(0, 200),
          code: "stt_upstream_error",
        },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const payload = await upstream.json();
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Domestic STT transcription error:", error);
    return NextResponse.json(
      {
        error: "سرویس رونویسی صوتی در دسترس نیست. لطفاً دوباره تلاش کنید.",
        code: "stt_unavailable",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
