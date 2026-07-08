"use client";

import { useState } from "react";
import Link from "next/link";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useOfficeUI } from "./office-ui-context";
import { useOffice } from "./office-context";
import { getEmployee } from "@/lib/company";
import { STATUS_LABEL } from "./pixel-status";
import type { ExecutorResult } from "@/lib/types";
import { MessageCircle, Send, ExternalLink, Loader2 } from "lucide-react";

/**
 * Профиль AI-исполнителя. МОЖНО: спросить вопрос, увидеть prompt / personality /
 * history / status. НЕЛЬЗЯ: создать задачу напрямую — попытка показывает
 * «Передам через директора комнаты» и ведёт к Room Director.
 */
export function AgentProfileModal({ employeeId, onClose }: { employeeId: string; onClose: () => void }) {
  const emp = getEmployee(employeeId);
  const { open } = useOfficeUI();
  const { team, run } = useOffice();
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  if (!emp) return null;
  const st = team[emp.id] ?? emp.status; // живой статус из текущего прогона
  const label = STATUS_LABEL[st];
  const latest =
    emp.realAgentRef && run
      ? (Object.values(run.state).find(
          (v) =>
            !!v &&
            typeof v === "object" &&
            (v as { metadata?: { factory?: string } }).metadata?.factory === emp.realAgentRef,
        ) as ExecutorResult | undefined)
      : undefined;

  const ask = () => {
    if (!q.trim()) return;
    setBlocked(false);
    setAnswer(
      `«${emp.name}» (${emp.role}): могу ответить про статус, причину решения и историю. Новую задачу ставит директор комнаты.`
    );
  };

  return (
    <Modal title={`${emp.name} · ${emp.role}`} subtitle={`AI Worker · manager: ${emp.managerName}`} onClose={onClose} width={520}>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className={"inline-flex items-center gap-1 " + label.text}>
          <span className={"h-1.5 w-1.5 rounded-full " + label.dot} /> {label.label}
        </span>
        {st === "working" && (
          <span className="inline-flex items-center gap-1 text-sky-700">
            <Loader2 className="h-3 w-3 animate-spin" /> выполняет задачу…
          </span>
        )}
        {emp.realAgentRef && <Badge variant="success">real · {emp.realAgentRef}</Badge>}
        <span className="text-muted-foreground">· {emp.daysInCompany} дней · success {emp.successRate}%</span>
      </div>

      {latest && (
        <div className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 p-2 text-sm">
          <div className="text-xs font-medium text-emerald-700">Последний результат · {latest.artifacts[0]?.kind}</div>
          <div className="mt-0.5 text-emerald-900">{latest.artifacts[0]?.content}</div>
        </div>
      )}

      <div className="space-y-3 text-sm">
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">System prompt</div>
          <pre className="whitespace-pre-wrap rounded-md border bg-muted/50 p-2 font-mono text-xs text-muted-foreground">
            {emp.systemPrompt}
          </pre>
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Personality: </span>
          <span className="text-muted-foreground">{emp.personality}</span>
        </div>
        {emp.currentTask && (
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Current task: </span>
            <span>{emp.currentTask}</span>
          </div>
        )}
        {emp.workHistory.length > 0 && (
          <div>
            <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">History</div>
            <div className="space-y-1">
              {emp.workHistory.map((w, i) => (
                <div key={i} className="rounded-md border p-2 text-xs">
                  <span className="font-medium">{w.title}</span> — <span className="text-muted-foreground">{w.result}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ask / task */}
      <div className="mt-4 space-y-2 border-t pt-3">
        <textarea
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Спросите ${emp.name}: статус, почему так решено, история…`}
          className="min-h-16 w-full resize-none rounded-md border bg-background p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={ask}>
            <MessageCircle className="h-4 w-4" /> Спросить
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setAnswer(null); setBlocked(true); }}>
            <Send className="h-4 w-4" /> Поставить задачу
          </Button>
          <Link href={`/employee/${emp.id}`} className="ml-auto text-xs text-muted-foreground underline underline-offset-2">
            <span className="inline-flex items-center gap-1">
              <ExternalLink className="h-3 w-3" /> полный профиль
            </span>
          </Link>
        </div>
        {answer && <div className="rounded-md border bg-secondary/50 p-2 text-sm text-muted-foreground">{answer}</div>}
        {blocked && (
          <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <div className="font-medium">Передам через директора комнаты</div>
            <p className="text-xs">
              Человек не ставит задачу AI-исполнителю напрямую (DirectorCore → Executor → Agent). Задачу примет{" "}
              <span className="font-medium">{emp.managerName}</span>.
            </p>
            <Button size="sm" variant="accent" onClick={() => open({ kind: "room", deptId: emp.departmentId })}>
              Открыть чат с {emp.managerName}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
