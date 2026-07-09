/**
 * Activity Feed — события компании, ВЫВЕДЕННЫЕ из MissionRun.history.
 * Никакой новой backend-логики: только маппинг существующих событий прогона
 * (run_started / step_started / step_finished / run_completed) в человеко-читаемую
 * ленту «кто что сейчас делает».
 */

import { FACTORY_LEAD_REF, FACTORY_TO_DEPARTMENT, getDepartment } from "./company";
import type { ExecutorResult, MissionRun } from "./types";

export type ActivityKind =
  | "assigned" // CEO assigned task
  | "department_started" // Department started
  | "agent_working" // Agent working
  | "artifact_created" // Artifact created
  | "completed";

export interface ActivityEvent {
  id: number;
  kind: ActivityKind;
  title: string;
  detail: string;
  deptId?: string;
}

/** Похоже ли значение state на ExecutorResult завода. */
function isExecutorResult(v: unknown): v is ExecutorResult {
  return !!v && typeof v === "object" && Array.isArray((v as ExecutorResult).artifacts);
}

/** Найти результат конкретной фабрики в MissionRun.state (по metadata.factory). */
function resultByFactory(run: MissionRun, factory: string): ExecutorResult | undefined {
  for (const v of Object.values(run.state)) {
    if (isExecutorResult(v) && (v.metadata as { factory?: string })?.factory === factory) return v;
  }
  return undefined;
}

/** Все результаты заводов из прогона (для панели «Артефакты»). */
export function collectResults(run: MissionRun): ExecutorResult[] {
  return Object.entries(run.state)
    .filter(([k, v]) => k.endsWith("_result") && isExecutorResult(v))
    .map(([, v]) => v as ExecutorResult);
}

export function buildActivity(run: MissionRun): ActivityEvent[] {
  const out: ActivityEvent[] = [];
  const startedDepts = new Set<string>();
  let id = 0;

  for (const ev of run.history) {
    if (ev.type === "run_started") {
      out.push({
        id: id++,
        kind: "assigned",
        title: "CEO assigned task",
        detail: `Global Director → ${run.workflow_name}`,
      });
    } else if (ev.type === "step_started" && typeof ev.agent === "string") {
      const deptId = FACTORY_TO_DEPARTMENT[ev.agent];
      const dept = deptId ? getDepartment(deptId) : undefined;
      if (dept) {
        if (!startedDepts.has(deptId)) {
          startedDepts.add(deptId);
          out.push({
            id: id++,
            kind: "department_started",
            title: `${dept.name} started`,
            detail: dept.mission,
            deptId,
          });
        }
        // работающий = «лицо» фабрики в комнате (по realAgentRef), иначе первый
        const ref = FACTORY_LEAD_REF[ev.agent] ?? ev.agent;
        const lead = dept.employees.find((e) => e.realAgentRef === ref) ?? dept.employees[0];
        out.push({
          id: id++,
          kind: "agent_working",
          title: `${lead.name} · working`,
          detail: `${lead.role} — ${dept.emoji} ${dept.name}`,
          deptId,
        });
      }
    } else if (ev.type === "step_finished" && typeof ev.agent === "string") {
      const deptId = FACTORY_TO_DEPARTMENT[ev.agent];
      const dept = deptId ? getDepartment(deptId) : undefined;
      if (dept) {
        const res = resultByFactory(run, ev.agent);
        const kind = res?.artifacts?.[0]?.kind ?? "artifact";
        out.push({
          id: id++,
          kind: "artifact_created",
          title: "Artifact created",
          detail: `${kind} · ${dept.name}`,
          deptId,
        });
      }
    } else if (ev.type === "run_completed") {
      out.push({
        id: id++,
        kind: "completed",
        title: "Mission completed",
        detail: "Global Director собрал отчёт",
      });
    }
  }
  return out;
}
