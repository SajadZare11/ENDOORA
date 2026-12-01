import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * High-definition Native English Audio Proxy Route
 * Streams authentic, natural human pronunciation in audio/mpeg (MP3)
 * Provides studio-quality native speech with zero robotic artifacts.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rawText = searchParams.get("text") || "";
  const lang = searchParams.get("lang") || "en";

  if (!rawText.trim()) {
    return new NextResponse("Text parameter is required", { status: 400 });
  }

  // Sanitize text and truncate if abnormally long
  const text = rawText.trim().slice(0, 300);

  const tl = lang.toLowerCase().startsWith("en-gb") || lang.toLowerCase().includes("uk") ? "en-GB" : "en-US";
  const domesticTtsBase = (process.env.ENDOORA_TTS_SERVICE_URL || "").trim().replace(/\/+$/, "");

  if (!domesticTtsBase) {
    return NextResponse.json(
      {
        error: "Server-side TTS microservice is not configured; use browser Web Speech API fallback.",
        fallback: "web_speech",
        lang: tl,
      },
      {
        status: 501,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  try {
    const ttsUrl = `${domesticTtsBase}/synthesize?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(tl)}`;
    const response = await fetch(ttsUrl, {
      headers: {
        Accept: "audio/mpeg, audio/wav, */*",
      },
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      return new NextResponse(`Domestic TTS upstream error: ${response.statusText}`, { status: response.status });
    }

    const audioBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "audio/mpeg";

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=604800, immutable",
      },
    });
  } catch (error) {
    console.error("Domestic TTS synthesis error:", error);
    return new NextResponse("Failed to synthesize audio from domestic TTS service", { status: 502 });
  }
}
