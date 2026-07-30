"use client";

import { useState, useCallback, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import type {
  Message,
  InterviewSession,
  InterviewStatus,
  Evaluation,
} from "@/types";
import { DEFAULT_TOTAL_QUESTIONS, getSystemPrompt } from "@/constants";

interface UseInterviewStateReturn {
  session: InterviewSession;
  isProcessing: boolean;
  addMessage: (role: Message["role"], content: string) => void;
  startInterview: (role: string) => void;
  sendUserResponse: (text: string) => Promise<void>;
  processEvaluation: (evaluation: Evaluation) => void;
  resetInterview: () => void;
  setStatus: (status: InterviewStatus) => void;
}

export function useInterviewState(): UseInterviewStateReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [session, setSession] = useState<InterviewSession>({
    id: uuidv4(),
    role: "",
    status: "idle",
    messages: [],
    currentQuestionIndex: 0,
    totalQuestions: DEFAULT_TOTAL_QUESTIONS,
    startedAt: new Date(),
  });

  const addMessage = useCallback(
    (role: Message["role"], content: string) => {
      const message: Message = {
        id: uuidv4(),
        role,
        content,
        timestamp: new Date(),
        isAudioPlayed: role === "assistant" ? false : undefined,
      };
      setSession((prev) => ({
        ...prev,
        messages: [...prev.messages, message],
      }));
    },
    []
  );

  const startInterview = useCallback(
    (role: string) => {
      const newSession: InterviewSession = {
        id: uuidv4(),
        role,
        status: "greeting",
        messages: [],
        currentQuestionIndex: 0,
        totalQuestions: DEFAULT_TOTAL_QUESTIONS,
        startedAt: new Date(),
      };
      setSession(newSession);
    },
    []
  );

  const sendUserResponse = useCallback(
    async (text: string) => {
      setIsProcessing(true);
      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              { role: "system", content: getSystemPrompt(session.role) },
              ...session.messages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
              { role: "user", content: text },
            ],
            role: session.role,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error("Chat request failed");
        }

        const data = await response.json();

        if (data.content) {
          addMessage("assistant", data.content);
          setSession((prev) => ({
            ...prev,
            currentQuestionIndex: prev.currentQuestionIndex + 1,
          }));

          // Check if interview should end
          if (
            data.content.includes("[EVALUATE]") ||
            data.isEvaluation
          ) {
            setSession((prev) => ({
              ...prev,
              status: "completed",
            }));
          }
        }
      } catch {
        addMessage(
          "system",
          "Рекрутер задумался... Секунду. Попробуйте ещё раз."
        );
      } finally {
        setIsProcessing(false);
      }
    },
    [session.messages, session.role, addMessage]
  );

  const processEvaluation = useCallback((evaluation: Evaluation) => {
    setSession((prev) => ({
      ...prev,
      status: "completed",
      evaluation,
      completedAt: new Date(),
    }));
  }, []);

  const resetInterview = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setSession({
      id: uuidv4(),
      role: "",
      status: "idle",
      messages: [],
      currentQuestionIndex: 0,
      totalQuestions: DEFAULT_TOTAL_QUESTIONS,
      startedAt: new Date(),
    });
  }, []);

  const setStatus = useCallback((status: InterviewStatus) => {
    setSession((prev) => ({ ...prev, status }));
  }, []);

  return {
    session,
    isProcessing,
    addMessage,
    startInterview,
    sendUserResponse,
    processEvaluation,
    resetInterview,
    setStatus,
  };
}
