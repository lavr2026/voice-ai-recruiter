"use client";

import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { AudioRecorder } from "./AudioRecorder";
import { Button } from "@/components/ui/Button";
import { RoleSelect } from "@/components/ui/RoleSelect";
import { COPY } from "@/constants";
import type { InterviewStatus } from "@/types";

interface InterviewControlsProps {
  status: InterviewStatus;
  role: string;
  isProcessing: boolean;
  isApiKeySet: boolean;
  hasMicrophoneError: boolean;
  useBrowserSpeech: boolean;
  onRoleChange: (role: string) => void;
  onStartInterview: () => void;
  onSendResponse: (blob: Blob | null, transcript: string) => void;
}

export function InterviewControls({
  status,
  role,
  isProcessing,
  isApiKeySet,
  hasMicrophoneError,
  useBrowserSpeech,
  onRoleChange,
  onStartInterview,
  onSendResponse,
}: InterviewControlsProps) {
  const {
    isRecording,
    audioBlob,
    transcript,
    recordingTime,
    error: recorderError,
    startRecording,
    stopRecording,
    clearRecording,
  } = useAudioRecorder(useBrowserSpeech);

  const handleStartRecording = async () => {
    await startRecording();
  };

  const handleStopRecording = () => {
    stopRecording();
  };

  const handleSendResponse = () => {
    if (useBrowserSpeech) {
      if (transcript.trim()) {
        onSendResponse(null, transcript.trim());
        clearRecording();
      }
    } else if (audioBlob) {
      onSendResponse(audioBlob, "");
      clearRecording();
    }
  };

  const canStartInterview =
    status === "idle" && role && isApiKeySet && !isProcessing;

  const isInterviewActive =
    status === "greeting" || status === "in-progress";

  const canAnswer = useBrowserSpeech
    ? transcript.trim().length > 0
    : !!audioBlob;

  return (
    <div className="space-y-4">
      {status === "idle" && (
        <>
          <RoleSelect value={role} onChange={onRoleChange} />
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={onStartInterview}
            disabled={!canStartInterview}
          >
            {COPY.startInterview}
          </Button>
        </>
      )}

      {isInterviewActive && (
        <div className="space-y-3">
          <AudioRecorder
            isRecording={isRecording}
            recordingTime={recordingTime}
            onStartRecording={handleStartRecording}
            onStopRecording={handleStopRecording}
            onSendResponse={handleSendResponse}
            disabled={isProcessing || hasMicrophoneError || !canAnswer}
          />
          {recorderError && (
            <p className="text-sm text-red-500">{recorderError}</p>
          )}
          {useBrowserSpeech && transcript && (
            <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700 italic">
              {transcript}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
