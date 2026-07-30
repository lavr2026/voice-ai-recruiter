import { describe, it, expect } from "vitest";
import { isValidApiKeyFormat, validateSettings } from "@/utils/validators";

describe("isValidApiKeyFormat", () => {
  it("should return true for valid key format", () => {
    expect(isValidApiKeyFormat("sk-12345678")).toBe(true);
    expect(isValidApiKeyFormat("sk_test_abcdef123456")).toBe(true);
  });

  it("should return false for invalid key format", () => {
    expect(isValidApiKeyFormat("")).toBe(false);
    expect(isValidApiKeyFormat("short")).toBe(false);
    expect(isValidApiKeyFormat("key with spaces")).toBe(false);
  });
});

describe("validateSettings", () => {
  it("should validate correct settings", () => {
    const result = validateSettings({
      provider: "routerai",
      apiKey: "sk-test-key",
      baseUrl: "https://routerai.ru/api",
    });
    expect(result.success).toBe(true);
  });

  it("should reject invalid provider", () => {
    const result = validateSettings({
      provider: "invalid",
      apiKey: "sk-test-key",
      baseUrl: "https://routerai.ru/api",
    });
    expect(result.success).toBe(false);
  });

  it("should reject empty api key", () => {
    const result = validateSettings({
      provider: "routerai",
      apiKey: "",
      baseUrl: "https://routerai.ru/api",
    });
    expect(result.success).toBe(false);
  });
});
