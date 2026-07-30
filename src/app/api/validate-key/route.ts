import { NextRequest, NextResponse } from "next/server";
import { PROVIDER_CONFIGS } from "@/utils/providers";

export async function POST(request: NextRequest) {
  try {
    const { provider, apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json({ valid: false, message: "API key is required" });
    }

    const config = PROVIDER_CONFIGS[provider as keyof typeof PROVIDER_CONFIGS];
    if (!config) {
      return NextResponse.json({ valid: false, message: "Unknown provider" });
    }

    const isOpenAICompatible = provider === "deepseek";

    if (isOpenAICompatible) {
      const response = await fetch(`${config.baseUrl}/v1/models`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });

      return NextResponse.json({
        valid: response.ok,
        message: response.ok ? "Key is valid" : "Key is invalid",
      });
    }

    const response = await fetch(`${config.baseUrl}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    return NextResponse.json({
      valid: response.ok,
      message: response.ok ? "Key is valid" : "Key is invalid",
    });
  } catch (error) {
    console.error("Validate key error:", error);
    return NextResponse.json({
      valid: false,
      message: "Failed to validate key",
    });
  }
}
