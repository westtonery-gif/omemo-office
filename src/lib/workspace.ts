/**
 * Employee Workspace — read-only «рабочий стол» сотрудника (office-сторона).
 *
 * Чистая агрегация уже существующих данных (память сотрудника + журналы коммуникации
 * + миссии) в одну структуру для UI. Зеркалит core company_workspace. Без backend-
 * логики/LLM/real-time — только проекция.
 */

import type { MissionMemory } from "./memory";
import type { Conversation, ConversationMessage } from "./conversations";
import type { EmployeeMemory } from "./employees";

// Имя сотрудника из id (leo → Leo); имена в миссиях/артефактах — с заглавной.
function employeeName(id: string): string {
  return id === "ceo" ? "CEO" : id ? id.charAt(0).toUpperCase() + id.slice(1) : id;
}

export interface WorkspaceMessage extends ConversationMessage {
  mission_id?: string;
}

export interface WorkspaceMission {
  mission_id: string;
  goal: string;
  status: string;
  created_at: string;
}

export interface WorkspaceArtifact {
  mission_id?: string;
  kind?: string;
  uri?: string | null;
  created_by?: string | null;
}

export interface EmployeeWorkspace {
  employee_id: string;
  name: string;
  role: string;
  missions: WorkspaceMission[];
  inbox: WorkspaceMessage[];
  outbox: WorkspaceMessage[];
  learned_patterns: string[];
  mistakes: string[];
  recent_artifacts: WorkspaceArtifact[];
}

export function buildWorkspace(
  employeeId: string,
  employee: EmployeeMemory,
  missions: MissionMemory[],
  conversations: Conversation[],
): EmployeeWorkspace {
  const name = employeeName(employeeId); // leo → Leo (имена в миссиях/артефактах — с заглавной)

  const mine = (missions ?? [])
    .filter((m) => (m.employees ?? []).includes(name))
    .sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")))
    .slice(0, 10);

  const inbox: WorkspaceMessage[] = [];
  const outbox: WorkspaceMessage[] = [];
  for (const conv of conversations ?? []) {
    for (const msg of conv.messages ?? []) {
      const entry: WorkspaceMessage = { ...msg, mission_id: conv.mission_id };
      if (msg.to === employeeId) inbox.push(entry);
      if (msg.from === employeeId) outbox.push(entry);
    }
  }
  inbox.sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)));
  outbox.sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)));

  const recent_artifacts: WorkspaceArtifact[] = [];
  for (const m of mine) {
    for (const a of m.artifacts ?? []) {
      if (a.created_by === name) {
        recent_artifacts.push({ mission_id: m.mission_id, kind: a.kind, uri: a.uri, created_by: name });
      }
    }
  }

  return {
    employee_id: employeeId,
    name,
    role: employee.role,
    missions: mine.map((m) => ({ mission_id: m.mission_id, goal: m.goal, status: m.status, created_at: m.created_at })),
    inbox,
    outbox,
    learned_patterns: employee.learned_patterns ?? [],
    mistakes: employee.mistakes ?? [],
    recent_artifacts,
  };
}
