import { NextRequest, NextResponse } from "next/server";
import { PROVIDER_CONFIGS } from "@/utils/providers";

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("x-api-key");
    const provider = request.headers.get("x-provider") || "routerai";

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    const config = PROVIDER_CONFIGS[provider as keyof typeof PROVIDER_CONFIGS];
    if (!config?.hasSTT) {
      return NextResponse.json(
        { error: "STT not supported", useBrowserFallback: true },
        { status: 501 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get("file");

    if (!audioFile || !(audioFile instanceof Blob)) {
      return NextResponse.json(
        { error: "Audio file is required" },
        { status: 400 }
      );
    }

    const proxyFormData = new FormData();
    proxyFormData.append("file", audioFile);
    proxyFormData.append("model", "whisper-1");

    const response = await fetch(`${config.baseUrl}/stt`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: proxyFormData,
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `STT API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({
      text: data.text || data.result || "",
      confidence: data.confidence || data.score || 0,
    });
  } catch (error) {
    console.error("STT error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
