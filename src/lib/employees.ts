/**
 * Employee Memory — память AI-сотрудников проекта (office-сторона, только чтение).
 *
 * Зеркало <project>/employees/<id>.json, который читает/пишет core (company_employees).
 * Чистые хелперы без React/Next. НЕ RAG/embeddings/БД — просто локальный JSON-опыт.
 */

export interface EmployeeMemory {
  employee_id: string;
  role: string;
  learned_patterns: string[];
  mistakes: string[];
  preferences: string[];
  updated_at: string;
}

export const EMPLOYEE_ROSTER = ["leo", "zed", "nova", "mia"] as const;

export const EMPLOYEE_ROLES: Record<string, string> = {
  leo: "Script Writer",
  zed: "QA Agent",
  nova: "Visual Creator",
  mia: "Video Producer",
};

export function employeeName(id: string): string {
  return id ? id.charAt(0).toUpperCase() + id.slice(1) : id;
}

export function defaultEmployee(id: string): EmployeeMemory {
  return {
    employee_id: id,
    role: EMPLOYEE_ROLES[id] ?? employeeName(id),
    learned_patterns: [],
    mistakes: [],
    preferences: [],
    updated_at: "",
  };
}

/** Привести произвольные данные к схеме EmployeeMemory (строки/списки). */
export function normalizeEmployee(id: string, data: unknown): EmployeeMemory {
  const e = defaultEmployee(id);
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const k of ["role", "updated_at"] as const) if (typeof d[k] === "string") e[k] = d[k] as string;
    for (const k of ["learned_patterns", "mistakes", "preferences"] as const) {
      if (Array.isArray(d[k])) e[k] = (d[k] as unknown[]).map((x) => String(x));
    }
  }
  e.employee_id = id;
  return e;
}

/** Данные карточки сотрудника (то, что рендерит вкладка «Команда»). */
export function employeeCard(e: EmployeeMemory) {
  return {
    name: employeeName(e.employee_id),
    role: e.role,
    learned: e.learned_patterns,
    mistakes: e.mistakes,
    patternCount: e.learned_patterns.length,
  };
}
