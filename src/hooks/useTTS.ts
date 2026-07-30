"use client";

import { useState, useRef, useCallback } from "react";

export function useTTS() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const speak = useCallback(async (text: string): Promise<boolean> => {
    try {
      setIsPlaying(true);
      setError(null);

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error("TTS request failed");
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);

      return new Promise((resolve) => {
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => {
          URL.revokeObjectURL(url);
          setIsPlaying(false);
          resolve(true);
        };

        audio.onerror = () => {
          URL.revokeObjectURL(url);
          setError("Не удалось озвучить вопрос. Текст отображён в истории диалога.");
          setIsPlaying(false);
          resolve(false);
        };

        // Timeout 3 seconds for TTS
        const timeout = setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }
          URL.revokeObjectURL(url);
          setError("Не удалось озвучить вопрос. Текст отображён в истории диалога.");
          setIsPlaying(false);
          resolve(false);
        }, 3000);

        audio.oncanplaythrough = () => {
          clearTimeout(timeout);
          audio.play().catch(() => {
            clearTimeout(timeout);
            setError("Не удалось озвучить вопрос. Текст отображён в истории диалога.");
            setIsPlaying(false);
            resolve(false);
          });
        };
      });
    } catch {
      setError("Не удалось озвучить вопрос. Текст отображён в истории диалога.");
      setIsPlaying(false);
      return false;
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  return { isPlaying, error, speak, stop };
}
