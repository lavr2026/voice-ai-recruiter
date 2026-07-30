"use client";

import { Button } from "./Button";

interface ConsentModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function ConsentModal({
  isOpen,
  onAccept,
  onDecline,
}: ConsentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          Согласие на запись
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          Нажимая «Принять», вы даёте согласие на запись вашего голоса для
          проведения собеседования. Аудио не сохраняется после обработки. Вы
          можете отказаться в любой момент.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" size="md" onClick={onDecline}>
            Отказаться
          </Button>
          <Button variant="primary" size="md" onClick={onAccept}>
            Принять
          </Button>
        </div>
      </div>
    </div>
  );
}
