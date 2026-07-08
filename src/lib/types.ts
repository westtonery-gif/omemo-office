/**
 * TypeScript-зеркала ЗАМОРОЖЕННЫХ backend-моделей (omemo-main-core).
 * UI только ЧИТАЕТ эти структуры — здесь ничего не «изобретается».
 *
 *   MissionRun     — orchestrator/run.py       (агрегат прогона оркестрации)
 *   DirectorReport — orchestrator/director.py  (отчёт директора)
 *   ExecutorResult — orchestrator/factory.py   (сводка работы фабрики)
 */

export type RunStatus = "pending" | "running" | "completed" | "failed";

export interface ExecutorResult {
  status: "completed" | "failed";
  artifacts: Array<{ kind?: string; content?: string; [k: string]: unknown }>;
  metadata: { run_id?: string; factory?: string; [k: string]: unknown };
  reason: string | null;
}

export interface HistoryEvent {
  type: string; // run_started | step_started | step_finished | run_completed | run_failed
  ts?: number;
  node?: string;
  agent?: string;
  signal?: string | null;
  [k: string]: unknown;
}

export interface MissionRun {
  run_id: string;
  workflow_name: string;
  state: Record<string, unknown>;
  status: RunStatus;
  current_node: string | null;
  history: HistoryEvent[];
  error: string | null;
}

export interface DirectorReport {
  director: string;
  status: string;
  goal: Record<string, unknown>;
  outputs: Record<string, unknown>;
  run_id: string;
  error: string | null;
}
