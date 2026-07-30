export interface RoleOption {
  value: string;
  label: string;
  type: "technical" | "non-technical";
}

export const ROLES: RoleOption[] = [
  { value: "python-developer", label: "Python-разработчик", type: "technical" },
  { value: "sales-manager", label: "Менеджер по продажам", type: "non-technical" },
  { value: "hr-manager", label: "HR-менеджер", type: "non-technical" },
  { value: "marketer", label: "Маркетолог", type: "non-technical" },
  { value: "analyst", label: "Аналитик", type: "technical" },
  { value: "custom", label: "Другое (ввести вручную)", type: "non-technical" },
];

export const DEFAULT_TOTAL_QUESTIONS = 5;
