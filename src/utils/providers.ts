import type { Provider } from "@/types";

export interface ProviderConfig {
  name: string;
  baseUrl: string;
  chatEndpoint: string;
  chatModel: string;
  hasSTT: boolean;
  hasTTS: boolean;
}

export const PROVIDER_CONFIGS: Record<Provider, ProviderConfig> = {
  routerai: {
    name: "RouterAI",
    baseUrl: "https://routerai.ru/api",
    chatEndpoint: "/chat",
    chatModel: "gpt-4o",
    hasSTT: true,
    hasTTS: true,
  },
  proxyapi: {
    name: "ProxyAPI",
    baseUrl: "https://proxyapi.ru/api",
    chatEndpoint: "/chat",
    chatModel: "gpt-4o",
    hasSTT: true,
    hasTTS: true,
  },
  kodikrouter: {
    name: "KodikRouter",
    baseUrl: "https://kodikrouter.ru/api",
    chatEndpoint: "/chat",
    chatModel: "gpt-4o",
    hasSTT: true,
    hasTTS: true,
  },
  deepseek: {
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    chatEndpoint: "/v1/chat/completions",
    chatModel: "deepseek-chat",
    hasSTT: false,
    hasTTS: false,
  },
};

export function getProviderConfig(provider: Provider): ProviderConfig {
  return PROVIDER_CONFIGS[provider];
}

export const PROVIDER_LIST: { value: Provider; label: string }[] = [
  { value: "routerai", label: "RouterAI" },
  { value: "proxyapi", label: "ProxyAPI" },
  { value: "kodikrouter", label: "KodikRouter" },
  { value: "deepseek", label: "DeepSeek" },
];
