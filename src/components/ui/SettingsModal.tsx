"use client";

import { useState } from "react";
import { Button } from "./Button";
import type { Provider } from "@/types";
import { PROVIDER_LIST } from "@/utils/providers";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: Provider;
  apiKey: string;
  isKeyValid: boolean | null;
  isValidating: boolean;
  onValidateKey: (provider?: Provider, key?: string) => Promise<boolean>;
  onSave: (provider: Provider, apiKey: string) => void;
  onClear: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  provider,
  apiKey,
  isKeyValid,
  isValidating,
  onValidateKey,
  onSave,
  onClear,
}: SettingsModalProps) {
  const [localApiKey, setLocalApiKey] = useState(apiKey);
  const [localProvider, setLocalProvider] = useState(provider);

  if (!isOpen) return null;

  const handleValidate = async () => {
    await onValidateKey(localProvider, localApiKey);
  };

  const handleSave = () => {
    onSave(localProvider, localApiKey);
    onClose();
  };

  const handleClear = () => {
    onClear();
    setLocalApiKey("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          ⚙️ Настройки
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Провайдер
            </label>
            <select
              value={localProvider}
              onChange={(e) =>
                setLocalProvider(e.target.value as Provider)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {PROVIDER_LIST.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API-ключ
            </label>
            <input
              type="password"
              value={localApiKey}
              onChange={(e) => setLocalApiKey(e.target.value)}
              placeholder="Введите API-ключ"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {isKeyValid !== null && (
            <div
              className={`text-sm px-3 py-2 rounded-lg ${
                isKeyValid
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {isKeyValid
                ? "API-ключ валиден"
                : "API-ключ невалиден. Проверьте его в настройках."}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleValidate}
              isLoading={isValidating}
            >
              Проверить ключ
            </Button>
          </div>
        </div>

        <div className="mt-6 flex justify-between">
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Очистить
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Отмена
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              Сохранить
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
