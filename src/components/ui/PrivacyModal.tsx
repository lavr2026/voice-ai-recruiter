"use client";

import { Button } from "./Button";

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyModal({ isOpen, onClose }: PrivacyModalProps) {
  if (!isOpen) return null;

  const handleDeleteData = () => {
    localStorage.removeItem("voice-ai-recruiter-settings");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl max-h-[80vh] overflow-y-auto">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Политика конфиденциальности
        </h2>

        <div className="space-y-4 text-sm text-gray-600">
          <section>
            <h3 className="font-semibold text-gray-800 mb-1">
              Какие данные мы собираем
            </h3>
            <p>
              Мы собираем запись вашего голоса во время собеседования, а также
              текстовые ответы, которые вы даёте в процессе интервью.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-1">
              Как мы используем данные
            </h3>
            <p>
              Аудиозаписи используются исключительно для распознавания речи
              (STT) через выбранного API-провайдера. Текстовые ответы
              анализируются AI-рекрутером для оценки кандидата. Данные не
              используются ни для каких других целей.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-1">
              С кем мы делим данные
            </h3>
            <p>
              Данные передаются только выбранному вами API-провайдеру (RouterAI,
              ProxyAPI или KodikRouter) для обработки речи и генерации ответов.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-1">
              Как удалить данные
            </h3>
            <p>
              Вы можете удалить все сохранённые данные, нажав кнопку «Удалить
              мои данные» ниже. Это удалит ваш API-ключ и настройки из
              локального хранилища.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-1">
              Контактная информация
            </h3>
            <p>
              По вопросам, связанным с обработкой данных, обращайтесь по
              адресу: privacy@voice-ai-recruiter.example.com
            </p>
          </section>
        </div>

        <div className="mt-6 flex justify-between">
          <Button variant="danger" size="sm" onClick={handleDeleteData}>
            Удалить мои данные
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Закрыть
          </Button>
        </div>
      </div>
    </div>
  );
}
