import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function resolveTtsServiceBase(): string {
  return (process.env.ENDOORA_TTS_SERVICE_URL || "").trim().replace(/\/+$/, "");
}

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return "127.0.0.1";
}

/**
 * High-definition Native English Audio Proxy Route
 * Streams studio-quality Kokoro-82M MP3 speech from the domestic Endoora Speech Microservice.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rawText = searchParams.get("text") || "";
  const lang = searchParams.get("lang") || "en-US";
  const voice = (searchParams.get("voice") || "").trim();
  const speed = (searchParams.get("speed") || "").trim();

  if (!rawText.trim()) {
    return NextResponse.json({ error: "Text parameter is required" }, { status: 400 });
  }

  const text = rawText.trim().slice(0, 300);
  const tl =
    lang.toLowerCase().startsWith("en-gb") || lang.toLowerCase().includes("uk")
      ? "en-GB"
      : "en-US";

  const domesticTtsBase = resolveTtsServiceBase();
  if (!domesticTtsBase) {
    return NextResponse.json(
      {
        error: "Server-side TTS microservice is not configured; use browser Web Speech API fallback.",
        fallback: "web_speech",
        lang: tl,
      },
      {
        status: 501,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  try {
    const qs = new URLSearchParams({ text, lang: tl });
    if (voice) qs.set("voice", voice);
    if (speed) qs.set("speed", speed);

    const ttsUrl = `${domesticTtsBase}/synthesize?${qs.toString()}`;
    const clientIp = getClientIp(request);
    const response = await fetch(ttsUrl, {
      headers: {
        Accept: "audio/mpeg, audio/wav, */*",
        "X-Real-IP": clientIp,
        "X-Forwarded-For": clientIp,
      },
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Domestic TTS upstream error: ${response.statusText}` },
        { status: response.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";
    const cacheStatus = response.headers.get("x-endoora-tts-cache") || "MISS";
    const engineName = response.headers.get("x-endoora-tts-engine") || "kokoro-82m";

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=604800, immutable",
        "X-Endoora-TTS-Cache": cacheStatus,
        "X-Endoora-TTS-Engine": engineName,
      },
    });
  } catch (error) {
    console.error("Domestic TTS synthesis error:", error);
    return NextResponse.json(
      { error: "Failed to synthesize audio from domestic TTS service" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
