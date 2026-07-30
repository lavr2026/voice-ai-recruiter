"use client";

import { useState, useRef, useCallback } from "react";

const MAX_RECORDING_TIME = 120_000;

export function useAudioRecorder(useSpeech: boolean = false) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);
  const stopRecordingRef = useRef<() => void>(() => {});

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  }, []);

  stopRecordingRef.current = stopRecording;

  const startSpeechRecording = useCallback(async () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Браузер не поддерживает распознавание речи");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "ru-RU";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (e: any) => {
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalText += e.results[i][0].transcript + " ";
        }
      }
      if (finalText) {
        setTranscript((prev) => prev + finalText);
      }
    };

    recognition.onerror = () => {
      setError("Ошибка распознавания речи. Попробуйте ещё раз.");
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, []);

  const startMediaRecording = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm",
    });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioBlob(blob);
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(100);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setAudioBlob(null);
      setTranscript("");
      setRecordingTime(0);
      chunksRef.current = [];

      if (useSpeech) {
        await startSpeechRecording();
      } else {
        await startMediaRecording();
      }

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= MAX_RECORDING_TIME) {
            stopRecordingRef.current();
            return prev;
          }
          return prev + 100;
        });
      }, 100);

      setIsRecording(true);
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Не удалось получить доступ к микрофону. Разрешите доступ в настройках браузера."
          : "Не удалось запустить запись. Проверьте микрофон.";
      setError(message);
      setIsRecording(false);
    }
  }, [useSpeech, startSpeechRecording, startMediaRecording]);

  const clearRecording = useCallback(() => {
    setAudioBlob(null);
    setTranscript("");
    setRecordingTime(0);
    setError(null);
  }, []);

  return {
    isRecording,
    audioBlob,
    transcript,
    recordingTime,
    error,
    startRecording,
    stopRecording,
    clearRecording,
  };
}
