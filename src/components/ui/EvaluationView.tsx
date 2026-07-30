"use client";

import type { Evaluation } from "@/types";
import { Button } from "./Button";

interface EvaluationViewProps {
  evaluation: Evaluation;
  onRestart: () => void;
}

function getVerdictColor(verdict: string) {
  switch (verdict) {
    case "hire":
      return "text-green-600 bg-green-50 border-green-500";
    case "consider":
      return "text-yellow-600 bg-yellow-50 border-yellow-500";
    case "reject":
      return "text-red-600 bg-red-50 border-red-500";
    default:
      return "text-gray-600 bg-gray-50 border-gray-500";
  }
}

function getVerdictLabel(verdict: string) {
  switch (verdict) {
    case "hire":
      return "Рекомендован к найму";
    case "consider":
      return "Рассмотреть дополнительно";
    case "reject":
      return "Не рекомендован";
    default:
      return verdict;
  }
}

export function EvaluationView({
  evaluation,
  onRestart,
}: EvaluationViewProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Результаты собеседования
        </h2>
        <div className="inline-flex items-center gap-2">
          <span className="text-3xl font-bold text-blue-600">
            {evaluation.overallScore}
          </span>
          <span className="text-gray-400">/ 10</span>
        </div>
      </div>

      <div
        className={`rounded-lg border-2 p-4 text-center font-semibold ${getVerdictColor(
          evaluation.verdict
        )}`}
      >
        {getVerdictLabel(evaluation.verdict)}
      </div>

      <Section title="Сильные стороны" items={evaluation.strengths} />
      <Section title="Слабые стороны" items={evaluation.weaknesses} />
      <Section
        title="Рекомендации по развитию"
        items={evaluation.recommendations}
      />

      <div className="flex justify-center pt-4">
        <Button variant="primary" size="lg" onClick={onRestart}>
          Пройти ещё раз
        </Button>
      </div>
    </div>
  );
}

function Section({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-2">{title}</h3>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm text-gray-600"
          >
            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
