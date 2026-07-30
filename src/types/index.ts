import { z } from "zod";

export const MessageSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  timestamp: z.date(),
  isAudioPlayed: z.boolean().optional(),
});

export const EvaluationSchema = z.object({
  overallScore: z.number().min(0).max(10),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  recommendations: z.array(z.string()),
  verdict: z.enum(["hire", "consider", "reject"]),
});

export const InterviewSessionSchema = z.object({
  id: z.string().uuid(),
  role: z.string(),
  status: z.enum(["idle", "greeting", "in-progress", "completed", "error"]),
  messages: z.array(MessageSchema),
  currentQuestionIndex: z.number(),
  totalQuestions: z.number().min(5).max(10),
  evaluation: EvaluationSchema.optional(),
  startedAt: z.date(),
  completedAt: z.date().optional(),
});

export const SettingsSchema = z.object({
  provider: z.enum(["routerai", "proxyapi", "kodikrouter", "deepseek"]),
  apiKey: z.string().min(1),
  baseUrl: z.string().url(),
});

export type Message = z.infer<typeof MessageSchema>;
export type Evaluation = z.infer<typeof EvaluationSchema>;
export type InterviewSession = z.infer<typeof InterviewSessionSchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type Provider = "routerai" | "proxyapi" | "kodikrouter" | "deepseek";
export type InterviewStatus = "idle" | "greeting" | "in-progress" | "completed" | "error";
export type Verdict = "hire" | "consider" | "reject";
