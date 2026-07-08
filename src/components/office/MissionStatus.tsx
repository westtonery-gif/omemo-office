"use client";

import { useOffice } from "./office-context";
import { useOfficeUI } from "./office-ui-context";
import { collectResults } from "@/lib/activity";
import { DEPARTMENTS } from "@/lib/company";
import { Loader2, CheckCircle2, ClipboardList } from "lucide-react";

/**
 * Живой статус миссии поверх мира: пока выполняется — что именно сейчас делает
 * команда; когда готово — результат + кнопка «детали». Главная обратная связь:
 * человек всегда видит, идёт задача или выполнена.
 */
export function MissionStatus() {
  const { running, ceoState, activeDept, events, run } = useOffice();
  const { open } = useOfficeUI();

  if (!running && !run) return null;

  if (running) {
    let text = "Выполняется…";
    if (ceoState === "thinking") text = "CEO обдумывает задачу…";
    else if (ceoState === "planning") text = "CEO распределяет задачи…";
    else if (activeDept) {
      const d = DEPARTMENTS.find((x) => x.id === activeDept);
      const working = [...events].reverse().find((e) => e.kind === "agent_working" && e.deptId === activeDept);
      text = working ? `${d?.emoji ?? ""} ${working.title.replace(" · working", "")} — работает…` : `${d?.emoji ?? ""} ${d?.name}: выполняется…`;
    }
    return (
      <div className="fixed left-1/2 top-4 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-card/95 px-4 py-2 text-sm font-medium shadow-lg backdrop-blur">
        <Loader2 className="h-4 w-4 animate-spin text-accent" />
        {text}
      </div>
    );
  }

  const results = run ? collectResults(run) : [];
  const first = results[0]?.artifacts?.[0]?.content;
  return (
    <button
      onClick={() => open({ kind: "board" })}
      className="fixed left-1/2 top-4 z-40 flex max-w-[80vw] -translate-x-1/2 items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50/95 px-4 py-2 text-sm text-emerald-900 shadow-lg backdrop-blur hover:bg-emerald-100"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
      <span className="truncate font-medium">Готово{first ? `: ${first}` : " · задача выполнена"}</span>
      <ClipboardList className="h-4 w-4 shrink-0 opacity-70" />
    </button>
  );
}
