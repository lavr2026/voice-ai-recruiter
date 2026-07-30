import { MessageSchema, EvaluationSchema, SettingsSchema } from "@/types";

export function validateMessage(data: unknown) {
  return MessageSchema.safeParse(data);
}

export function validateEvaluation(data: unknown) {
  return EvaluationSchema.safeParse(data);
}

export function validateSettings(data: unknown) {
  return SettingsSchema.safeParse(data);
}

export function isValidApiKeyFormat(key: string): boolean {
  return key.length >= 8 && /^[A-Za-z0-9_-]+$/.test(key);
}
