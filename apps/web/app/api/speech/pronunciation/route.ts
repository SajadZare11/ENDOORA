import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function resolveSpeechServiceBase(): string {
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
 * Domestic Acoustic Phoneme Forced-Alignment & GOP Proxy Route ($0 API cost).
 * Forwards learner audio + target_text directly to local wav2vec2 XLS-R 300M ONNX in `apps/speech/`.
 */
export async function POST(request: NextRequest) {
  const speechBase = resolveSpeechServiceBase();
  if (!speechBase) {
    return NextResponse.json(
      {
        error: "سرویس تحلیل آوایی تلفظ تنظیم نشده است. لطفاً بعداً دوباره تلاش کنید.",
        code: "pronunciation_not_configured",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "فرمت درخواست صوتی نامعتبر است.", code: "invalid_form" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const fileField = formData.get("file") ?? formData.get("audio") ?? formData.get("audio_file");
  if (!(fileField instanceof Blob) || fileField.size === 0) {
    return NextResponse.json(
      { error: "فایل صوتی برای تحلیل تلفظ الزامی است.", code: "missing_audio" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (fileField.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "حجم فایل صوتی بیش از حد مجاز (۱۰ مگابایت) است.", code: "file_too_large" },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const targetText = String(formData.get("target_text") || "").trim();
  if (!targetText) {
    return NextResponse.json(
      { error: "متن هدف (target_text) برای هم‌ترازی واجی الزامی است.", code: "missing_target_text" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const accent = String(formData.get("accent") || "en-US").slice(0, 16);
  const includeTranscript = String(formData.get("include_transcript") || "false");

  const upstreamForm = new FormData();
  const filename = fileField instanceof File && fileField.name ? fileField.name : "recording.webm";
  upstreamForm.append("file", fileField, filename);
  upstreamForm.append("target_text", targetText.slice(0, 500));
  upstreamForm.append("accent", accent);
  upstreamForm.append("include_transcript", includeTranscript);

  try {
    const clientIp = getClientIp(request);
    const upstream = await fetch(`${speechBase}/pronunciation/score`, {
      method: "POST",
      body: upstreamForm,
      headers: {
        "X-Real-IP": clientIp,
        "X-Forwarded-For": clientIp,
      },
      signal: AbortSignal.timeout(35000),
    });

    const data = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return NextResponse.json(
        data && typeof data === "object"
          ? data
          : { error: "خطا در تحلیل آوایی تلفظ. لطفاً دوباره تلاش کنید." },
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
        error: "ارتباط با سرویس تحلیل آوایی داخلی برقرار نشد. لطفاً لحظاتی بعد دوباره تلاش کنید.",
        code: "pronunciation_unreachable",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
