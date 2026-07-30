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
    if (!config) {
      return NextResponse.json(
        { error: "Unknown provider" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const isDeepSeek = provider === "deepseek";
    const openAICompatible = isDeepSeek;

    if (openAICompatible) {
      const chatMessages = messages.map((m: { role: string; content: string }) => ({
        role: m.role === "system" ? "system" : m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));

      const response = await fetch(`${config.baseUrl}${config.chatEndpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          messages: chatMessages,
          model: config.chatModel,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        return NextResponse.json(
          { error: `Chat API error: ${response.status}`, details: errorBody },
          { status: response.status }
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";

      const isEvaluation =
        content.includes("overallScore") && content.includes("verdict");

      return NextResponse.json({ content, isEvaluation });
    }

    // Proxy-style providers
    const response = await fetch(`${config.baseUrl}${config.chatEndpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        messages,
        model: config.chatModel,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      return NextResponse.json(
        { error: `Chat API error: ${response.status}`, details: errorBody },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content =
      data.choices?.[0]?.message?.content || data.content || data.result || "";

    const isEvaluation =
      content.includes("overallScore") && content.includes("verdict");

    return NextResponse.json({ content, isEvaluation });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
