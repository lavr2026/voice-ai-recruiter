"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/types";

interface DialogHistoryProps {
  messages: Message[];
  isLoading?: boolean;
}

export function DialogHistory({ messages, isLoading }: DialogHistoryProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400 text-sm">
        Начните собеседование, чтобы увидеть историю диалога
      </div>
    );
  }

  function getRoleStyles(role: Message["role"]) {
    switch (role) {
      case "assistant":
        return "bg-blue-50 border-l-4 border-blue-500";
      case "user":
        return "bg-green-50 border-l-4 border-green-500";
      case "system":
        return "bg-yellow-50 border-l-4 border-yellow-500 text-gray-600 italic";
    }
  }

  function getRoleLabel(role: Message["role"]) {
    switch (role) {
      case "assistant":
        return "Рекрутер";
      case "user":
        return "Вы";
      case "system":
        return "Система";
    }
  }

  return (
    <div className="space-y-3">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`rounded-lg p-3 ${getRoleStyles(msg.role)}`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-gray-500">
              {getRoleLabel(msg.role)}
            </span>
            <span className="text-xs text-gray-400">
              {msg.timestamp instanceof Date
                ? msg.timestamp.toLocaleTimeString()
                : new Date(msg.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <p className="text-sm text-gray-800 whitespace-pre-wrap">
            {msg.content}
          </p>
        </div>
      ))}
      {isLoading && (
        <div className="flex items-center gap-2 p-3 text-gray-400 text-sm">
          <div className="flex gap-1">
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            <span
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            />
            <span
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            />
          </div>
          Рекрутер печатает...
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
