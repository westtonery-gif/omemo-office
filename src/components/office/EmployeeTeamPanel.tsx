"use client";

import { useEffect, useState } from "react";
import { employeeCard, type EmployeeMemory } from "@/lib/employees";
import { Loader2, Brain, AlertTriangle } from "lucide-react";

/**
 * Команда проекта — что запомнил каждый AI-сотрудник (только просмотр).
 * Читает /api/projects/<id>/employees. Никакого редактирования/backend-логики.
 */
export function EmployeeTeamPanel({ projectId }: { projectId: string }) {
  const [team, setTeam] = useState<EmployeeMemory[] | null>(null);

  useEffect(() => {
    fetch(`/api/projects/${projectId}/employees`)
      .then((r) => r.json())
      .then((d) => setTeam(d.employees ?? []))
      .catch(() => setTeam([]));
  }, [projectId]);

  if (team === null) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Загружаю команду…
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {team.map((e) => {
        const c = employeeCard(e);
        return (
          <div key={e.employee_id} className="rounded-md border bg-card p-3 text-sm">
            <div className="mb-1 flex items-center gap-2">
              <span className="font-medium">{c.name}</span>
              <span className="text-xs text-muted-foreground">{c.role}</span>
              <span className="ml-auto rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                паттернов: {c.patternCount}
              </span>
            </div>

            {c.learned.length > 0 && (
              <div className="mt-1">
                <div className="mb-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Brain className="h-3 w-3" /> запомнил
                </div>
                <ul className="space-y-0.5">
                  {c.learned.map((p, i) => (
                    <li key={i} className="rounded border bg-secondary/30 p-1 text-xs">• {p}</li>
                  ))}
                </ul>
              </div>
            )}

            {c.mistakes.length > 0 && (
              <div className="mt-1">
                <div className="mb-0.5 flex items-center gap-1 text-xs text-amber-600">
                  <AlertTriangle className="h-3 w-3" /> ошибки
                </div>
                <ul className="space-y-0.5">
                  {c.mistakes.map((m, i) => (
                    <li key={i} className="rounded border bg-secondary/30 p-1 text-xs">• {m}</li>
                  ))}
                </ul>
              </div>
            )}

            {c.learned.length === 0 && c.mistakes.length === 0 && (
              <div className="text-xs text-muted-foreground">пока ничего не запомнил</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
