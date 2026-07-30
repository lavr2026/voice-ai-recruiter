"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DialogHistory } from "@/components/ui/DialogHistory";
import { SettingsModal } from "@/components/ui/SettingsModal";
import { ConsentModal } from "@/components/ui/ConsentModal";
import { PrivacyModal } from "@/components/ui/PrivacyModal";
import { EvaluationView } from "@/components/ui/EvaluationView";
import { InterviewControls } from "@/components/interview/InterviewControls";
import { useSettings } from "@/hooks/useSettings";
import { useTTS } from "@/hooks/useTTS";
import { decrypt } from "@/utils/encryption";
import { COPY, getSystemPrompt, ROLES } from "@/constants";
import type {
  Message,
  InterviewSession,
  InterviewStatus,
  Evaluation,
} from "@/types";

const STORAGE_KEY = "voice-ai-recruiter-settings";

export default function Home() {
  const {
    settings,
    isLoaded,
    isValidating,
    isValid,
    updateProvider,
    updateApiKey,
    saveSettings,
    validateKey,
    clearSettings,
  } = useSettings();

  const { isPlaying, speak } = useTTS();

  const [session, setSession] = useState<InterviewSession>({
    id: uuidv4(),
    role: "",
    status: "idle",
    messages: [],
    currentQuestionIndex: 0,
    totalQuestions: 5,
    startedAt: new Date(),
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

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

  const handleStartInterview = useCallback(async () => {
    if (!session.role) {
      setErrorMessage("Пожалуйста, выберите должность");
      return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      setErrorMessage("Сначала добавьте API-ключ в ⚙️ Настройки.");
      setShowSettings(true);
      return;
    }

    setSession((prev) => ({
      ...prev,
      id: uuidv4(),
      status: "greeting",
      messages: [],
      currentQuestionIndex: 0,
      startedAt: new Date(),
    }));

    setShowConsent(true);

    const roleObj = ROLES.find((r) => r.value === session.role);
    const roleType = roleObj?.type || "non-technical";
    const greeting = COPY.getGreeting(session.role, roleType);

    addMessage("assistant", greeting);

    setTimeout(async () => {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const decrypted = await decrypt(stored);
        const parsed = JSON.parse(decrypted);
        if (parsed.provider === "deepseek") {
          browserTTS(greeting);
          return;
        }
      }
      speak(greeting);
    }, 100);
  }, [session.role, addMessage, speak, setShowConsent]);

  function browserTTS(text: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ru-RU";
      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);
      window.speechSynthesis.speak(utterance);
    });
  }

  const handleSendResponse = useCallback(
    async (audioBlob: Blob | null, transcript: string) => {
      setIsProcessing(true);
      setErrorMessage(null);

      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
          setErrorMessage("Сначала добавьте API-ключ в ⚙️ Настройки.");
          setIsProcessing(false);
          return;
        }

        const decrypted = await decrypt(stored);
        const parsedSettings = JSON.parse(decrypted);

        let userText = transcript;

        // STT — only if no transcript (media mode)
        if (!userText && audioBlob) {
          const sttFormData = new FormData();
          sttFormData.append("file", audioBlob, "recording.webm");

          const sttResponse = await fetch("/api/stt", {
            method: "POST",
            headers: {
              "x-api-key": parsedSettings.apiKey,
              "x-provider": parsedSettings.provider,
            },
            body: sttFormData,
          });

          if (sttResponse.ok) {
            const sttData = await sttResponse.json();
            userText = sttData.text;
          } else {
            throw new Error("STT failed");
          }
        }

        if (!userText) {
          setErrorMessage(
            "Не удалось распознать речь. Попробуйте говорить чётче или нажмите «Ответить» ещё раз."
          );
          setIsProcessing(false);
          return;
        }

        addMessage("user", userText);

        // Chat
        const chatMessages = [
          { role: "system", content: getSystemPrompt(session.role) },
          ...session.messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          { role: "user", content: userText },
        ];

        const chatResponse = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": parsedSettings.apiKey,
            "x-provider": parsedSettings.provider,
          },
          body: JSON.stringify({
            messages: chatMessages,
            role: session.role,
          }),
        });

        if (!chatResponse.ok) {
          throw new Error("Chat failed");
        }

        const chatData = await chatResponse.json();
        const assistantContent = chatData.content;

        if (!assistantContent) {
          throw new Error("Empty response");
        }

        const playAudio = async (text: string) => {
          if (parsedSettings.provider === "deepseek") {
            browserTTS(text);
            return;
          }
          const ttsResponse = await fetch("/api/tts", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": parsedSettings.apiKey,
              "x-provider": parsedSettings.provider,
            },
            body: JSON.stringify({ text }),
          });

          if (ttsResponse.ok) {
            const audioBlobResp = await ttsResponse.blob();
            const url = URL.createObjectURL(audioBlobResp);
            const audio = new Audio(url);
            audio.play().catch(() => browserTTS(text));
            URL.revokeObjectURL(url);
          } else {
            const ttsError = await ttsResponse.json().catch(() => ({}));
            if (ttsError.useBrowserFallback) {
              browserTTS(text);
            }
          }
        };

        if (chatData.isEvaluation) {
          try {
            const evaluation: Evaluation = JSON.parse(assistantContent);
            setSession((prev) => ({
              ...prev,
              status: "completed",
              evaluation,
              completedAt: new Date(),
            }));
          } catch {
            addMessage("assistant", assistantContent);
            setSession((prev) => ({
              ...prev,
              currentQuestionIndex: prev.currentQuestionIndex + 1,
            }));
            playAudio(assistantContent);
          }
        } else {
          addMessage("assistant", assistantContent);
          setSession((prev) => ({
            ...prev,
            currentQuestionIndex: prev.currentQuestionIndex + 1,
          }));
          playAudio(assistantContent);
        }
      } catch (error) {
        console.error("Send response error:", error);
        setErrorMessage(
          "Рекрутер задумался... Секунду. Попробуйте ещё раз."
        );
      } finally {
        setIsProcessing(false);
      }
    },
    [session, addMessage]
  );

  const handleResetInterview = useCallback(() => {
    setSession({
      id: uuidv4(),
      role: "",
      status: "idle",
      messages: [],
      currentQuestionIndex: 0,
      totalQuestions: 5,
      startedAt: new Date(),
    });
    setErrorMessage(null);
  }, []);

  const handleRoleChange = useCallback((role: string) => {
    setSession((prev) => ({ ...prev, role }));
  }, []);

  const progressPercent =
    session.status === "in-progress" && session.totalQuestions > 0
      ? Math.round(
          (session.currentQuestionIndex / session.totalQuestions) * 100
        )
      : session.status === "completed"
      ? 100
      : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Header onOpenSettings={() => setShowSettings(true)} />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-6">
        {/* Progress bar */}
        {session.status !== "idle" && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>
                {session.status === "greeting"
                  ? "Приветствие"
                  : session.status === "in-progress"
                  ? `Идёт собеседование (вопрос ${session.currentQuestionIndex + 1}/${session.totalQuestions})`
                  : "Завершение"}
              </span>
              <span>{progressPercent}%</span>
            </div>
            <div
              ref={progressRef}
              className="h-2 rounded-full bg-gray-200 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {errorMessage}
            <button
              onClick={() => setErrorMessage(null)}
              className="ml-2 text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}

        {/* Content */}
        <div className="space-y-6">
          {/* Evaluation */}
          {session.status === "completed" && session.evaluation && (
            <div className="rounded-xl bg-white border border-gray-200 p-6">
              <EvaluationView
                evaluation={session.evaluation}
                onRestart={handleResetInterview}
              />
            </div>
          )}

          {/* Dialog history */}
          {(session.status === "greeting" ||
            session.status === "in-progress" ||
            (session.status === "completed" && !session.evaluation)) && (
            <div className="rounded-xl bg-white border border-gray-200 p-4 max-h-[60vh] overflow-y-auto scrollbar-thin">
              <DialogHistory
                messages={session.messages}
                isLoading={isProcessing}
              />
            </div>
          )}

          {/* Controls */}
          {(session.status === "idle" ||
            session.status === "greeting" ||
            session.status === "in-progress") && (
            <div className="rounded-xl bg-white border border-gray-200 p-6">
              <InterviewControls
                status={session.status}
                role={session.role}
                isProcessing={isProcessing}
                isApiKeySet={!!settings.apiKey}
                hasMicrophoneError={false}
                useBrowserSpeech={settings.provider === "deepseek"}
                onRoleChange={handleRoleChange}
                onStartInterview={handleStartInterview}
                onSendResponse={handleSendResponse}
              />
            </div>
          )}

          {/* Waiting states */}
          {session.status === "idle" && !settings.apiKey && (
            <div className="text-center text-sm text-gray-500">
              {COPY.waitingForKey}
            </div>
          )}
          {session.status === "idle" && !session.role && settings.apiKey && (
            <div className="text-center text-sm text-gray-500">
              {COPY.waitingForRole}
            </div>
          )}
        </div>
      </main>

      <Footer onOpenPrivacy={() => setShowPrivacy(true)} />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        provider={settings.provider}
        apiKey={settings.apiKey}
        isKeyValid={isValid}
        isValidating={isValidating}
        onValidateKey={validateKey}
        onSave={(p, k) => saveSettings({ ...settings, provider: p, apiKey: k, baseUrl: p === "deepseek" ? "https://api.deepseek.com" : p === "routerai" ? "https://routerai.ru/api" : p === "proxyapi" ? "https://proxyapi.ru/api" : "https://kodikrouter.ru/api" })}
        onClear={clearSettings}
      />

      <ConsentModal
        isOpen={showConsent}
        onAccept={() => {
          setIsConsentGiven(true);
          setShowConsent(false);
        }}
        onDecline={() => setShowConsent(false)}
      />

      <PrivacyModal
        isOpen={showPrivacy}
        onClose={() => setShowPrivacy(false)}
      />
    </div>
  );
}
