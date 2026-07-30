"use client";

import { useState, useEffect, useCallback } from "react";
import type { Settings, Provider } from "@/types";
import { encrypt, decrypt } from "@/utils/encryption";

const STORAGE_KEY = "voice-ai-recruiter-settings";

const DEFAULT_SETTINGS: Settings = {
  provider: "deepseek",
  apiKey: "",
  baseUrl: "https://api.deepseek.com",
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored);
          const parsed = JSON.parse(decrypted);
          setSettings(parsed);
        }
      } catch {
        // corrupted data, ignore
      }
      setIsLoaded(true);
    }
    load();
  }, []);

  const saveSettings = useCallback(async (newSettings: Settings) => {
    const encrypted = await encrypt(JSON.stringify(newSettings));
    localStorage.setItem(STORAGE_KEY, encrypted);
    setSettings(newSettings);
  }, []);

  const updateProvider = useCallback(
    async (provider: Provider) => {
      const baseUrls: Record<Provider, string> = {
        routerai: "https://routerai.ru/api",
        proxyapi: "https://proxyapi.ru/api",
        kodikrouter: "https://kodikrouter.ru/api",
        deepseek: "https://api.deepseek.com",
      };
      const newSettings = {
        ...settings,
        provider,
        baseUrl: baseUrls[provider],
      };
      await saveSettings(newSettings);
    },
    [settings, saveSettings]
  );

  const updateApiKey = useCallback(
    async (apiKey: string) => {
      const newSettings = { ...settings, apiKey };
      await saveSettings(newSettings);
    },
    [settings, saveSettings]
  );

  const validateKey = useCallback(async (provider?: Provider, key?: string) => {
    setIsValidating(true);
    try {
      const response = await fetch("/api/validate-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: provider || settings.provider,
          apiKey: key || settings.apiKey,
        }),
      });
      const data = await response.json();
      setIsValid(data.valid);
      return data.valid;
    } catch {
      setIsValid(false);
      return false;
    } finally {
      setIsValidating(false);
    }
  }, [settings.provider, settings.apiKey]);

  const clearSettings = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    setSettings(DEFAULT_SETTINGS);
    setIsValid(null);
  }, []);

  return {
    settings,
    isLoaded,
    isValidating,
    isValid,
    updateProvider,
    updateApiKey,
    saveSettings,
    validateKey,
    clearSettings,
  };
}
