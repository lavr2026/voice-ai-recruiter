export class ApiClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  private async request(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      ...(options.headers as Record<string, string>),
    };

    if (
      options.body &&
      !(options.body instanceof FormData) &&
      !(options.body instanceof ArrayBuffer)
    ) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response;
  }

  async stt(audioBlob: Blob): Promise<{ text: string; confidence: number }> {
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.webm");
    formData.append("model", "whisper-1");

    const response = await this.request("/stt", {
      method: "POST",
      body: formData,
    });

    return response.json();
  }

  async tts(text: string, voiceId?: string): Promise<ArrayBuffer> {
    const response = await this.request("/tts", {
      method: "POST",
      body: JSON.stringify({
        text,
        voice_id: voiceId || "default",
        model: "elevenlabs",
      }),
    });

    return response.arrayBuffer();
  }

  async chat(
    messages: { role: string; content: string }[],
    onToken: (token: string) => void,
    signal?: AbortSignal
  ): Promise<string> {
    const response = await this.request("/chat", {
      method: "POST",
      body: JSON.stringify({
        messages,
        model: "gpt-4o",
        stream: true,
      }),
      signal,
    });

    if (!response.body) {
      throw new Error("No response body");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            const token =
              parsed.choices?.[0]?.delta?.content ||
              parsed.content ||
              "";
            if (token) {
              fullContent += token;
              onToken(token);
            }
          } catch {
            // skip invalid JSON
          }
        }
      }
    }

    return fullContent;
  }

  async validateKey(): Promise<boolean> {
    try {
      const response = await this.request("/models", {
        method: "GET",
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
