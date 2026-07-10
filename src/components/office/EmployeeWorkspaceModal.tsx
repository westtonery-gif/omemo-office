"use client";

import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { useOffice } from "./office-context";
import { getEmployee } from "@/lib/company";
import { employeeName, messageIcon } from "@/lib/conversations";
import type { EmployeeWorkspace } from "@/lib/workspace";
import { Inbox, Send, Brain, AlertTriangle, Package, Loader2 } from "lucide-react";

/**
 * Employee Workspace — «рабочий стол» AI-сотрудника (только просмотр).
 * Read-only проекция из /api/projects/<project>/employees/<id>/workspace:
 * входящие/отправленные (журналы), память (паттерны/ошибки), последние работы.
 * Никакого чата/ввода/real-time. Проект — из последнего заказа (order), иначе default.
 */
const head = "mb-1 flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground";

export function EmployeeWorkspaceModal({ employeeId, onClose }: { employeeId: string; onClose: () => void }) {
  const { order, team } = useOffice();
  const emp = getEmployee(employeeId);
  const wsId = (emp?.name ?? employeeId).toLowerCase();
  const projectId = order?.project_id ?? "default";
  const status = team[employeeId] === "working" ? "Working" : "Idle";

  const [ws, setWs] = useState<EmployeeWorkspace | null>(null);
  useEffect(() => {
    let ok = true;
    fetch(`/api/projects/${projectId}/employees/${wsId}/workspace`)
      .then((r) => r.json())
      .then((d) => ok && setWs(d))
      .catch(() => ok && setWs(null));
    return () => {
      ok = false;
    };
  }, [projectId, wsId]);

  const title = ws?.name ?? emp?.name ?? wsId;
  const role = ws?.role ?? emp?.role ?? "";

  return (
    <Modal title={title} subtitle={`${role} · рабочий стол`} onClose={onClose} width={480}>
      <div className="mb-3 flex items-center gap-2 text-xs">
        <span
          className={
            "rounded-full border px-2 py-0.5 " +
            (status === "Working" ? "border-sky-200 bg-sky-100 text-sky-700" : "bg-muted text-muted-foreground")
          }
        >
          {status === "Working" ? "● Working" : "○ Idle"}
        </span>
        <span className="text-muted-foreground">проект: {projectId}</span>
      </div>

      {ws === null ? (
        <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Открываю рабочий стол…
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <div>
            <div className={head}>
              <Inbox className="h-3.5 w-3.5" /> Входящие
            </div>
            {ws.inbox.length ? (
              <div className="space-y-1">
                {ws.inbox.map((m, i) => (
                  <div key={i} className="rounded border bg-secondary/30 p-1.5 text-xs">
                    {messageIcon(m.from)} <span className="font-medium">{employeeName(m.from)}</span>: {m.message}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">нет сообщений</div>
            )}
          </div>

          <div>
            <div className={head}>
              <Send className="h-3.5 w-3.5" /> Отправлено
            </div>
            {ws.outbox.length ? (
              <div className="space-y-1">
                {ws.outbox.map((m, i) => (
                  <div key={i} className="rounded border bg-secondary/30 p-1.5 text-xs">
                    → <span className="font-medium">{employeeName(m.to)}</span>: {m.message}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">нет сообщений</div>
            )}
          </div>

          <div>
            <div className={head}>
              <Brain className="h-3.5 w-3.5" /> Память
            </div>
            {ws.learned_patterns.length || ws.mistakes.length ? (
              <div className="space-y-0.5">
                {ws.learned_patterns.map((p, i) => (
                  <div key={`p${i}`} className="rounded border bg-secondary/30 p-1 text-xs">✅ {p}</div>
                ))}
                {ws.mistakes.map((m, i) => (
                  <div key={`m${i}`} className="flex items-start gap-1 rounded border bg-secondary/30 p-1 text-xs">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" /> {m}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">пока ничего не запомнил</div>
            )}
          </div>

          <div>
            <div className={head}>
              <Package className="h-3.5 w-3.5" /> Последние работы
            </div>
            {ws.recent_artifacts.length ? (
              <div className="space-y-1">
                {ws.recent_artifacts.map((a, i) => (
                  <div key={i} className="rounded border bg-secondary/30 p-1.5 text-xs">
                    <span className="font-medium">{a.kind}</span>
                    {a.uri && <span className="text-muted-foreground"> · {a.uri}</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">нет работ в этом проекте</div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
