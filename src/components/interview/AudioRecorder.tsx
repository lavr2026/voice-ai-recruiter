"use client";

import { Button } from "@/components/ui/Button";
import { COPY } from "@/constants";

interface AudioRecorderProps {
  isRecording: boolean;
  recordingTime: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onSendResponse: () => void;
  disabled?: boolean;
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export function AudioRecorder({
  isRecording,
  recordingTime,
  onStartRecording,
  onStopRecording,
  onSendResponse,
  disabled,
}: AudioRecorderProps) {
  return (
    <div className="flex items-center gap-3">
      {!isRecording ? (
        <Button
          variant="primary"
          size="lg"
          onClick={onStartRecording}
          disabled={disabled}
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
            />
          </svg>
          {COPY.startRecording}
        </Button>
      ) : (
        <div className="flex items-center gap-3">
          <Button
            variant="danger"
            size="lg"
            onClick={onStopRecording}
          >
            <span className="w-3 h-3 bg-white rounded-sm mr-2" />
            {COPY.stopRecording}
          </Button>
          <span className="text-sm font-mono text-red-500 animate-pulse">
            {formatTime(recordingTime)}
          </span>
        </div>
      )}
      <Button
        variant="secondary"
        size="lg"
        onClick={onSendResponse}
        disabled={disabled}
      >
        {COPY.answer}
      </Button>
    </div>
  );
}
