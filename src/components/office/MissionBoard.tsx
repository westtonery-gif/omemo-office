"use client";

import { useOffice } from "./office-context";
import { Button } from "@/components/ui/button";
import { DEPARTMENTS } from "@/lib/company";
import { Rocket, Loader2, ClipboardList } from "lucide-react";

const TASKS = [
  { deptId: "smm", title: "SMM · контент" },
  { deptId: "video", title: "Video · ролик" },
  { deptId: "creator", title: "Creator · креатив" },
];

/** OMEMO Board — доска задач компании. Start Mission запускает офисную сцену. */
export function MissionBoard() {
  const { running, startMission, team, activeDept, run } = useOffice();

  const taskState = (deptId: string) => {
    const dept = DEPARTMENTS.find((d) => d.id === deptId)!;
    const statuses = dept.employees.map((e) => team[e.id]);
    if (activeDept === deptId || statuses.includes("working"))
      return { label: "in progress", cls: "border-sky-200 bg-sky-100 text-sky-700" };
    if (run && statuses.every((s) => s === "waiting_review" || s === "completed"))
      return { label: "done", cls: "border-emerald-200 bg-emerald-100 text-emerald-700" };
    return { label: "queued", cls: "border-transparent bg-muted text-muted-foreground" };
  };

  return (
    <div className="w-60 shrink-0 rounded-lg border-4 border-amber-900/30 bg-amber-50 p-3 shadow-sm">
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-amber-900">
        <ClipboardList className="h-4 w-4" /> OMEMO Board
      </div>
      <div className="mb-3 text-xs text-amber-900/70">Mission: Launch Ozon Product</div>
      <div className="space-y-1.5">
        {TASKS.map((t) => {
          const s = taskState(t.deptId);
          return (
            <div
              key={t.deptId}
              className="flex items-center justify-between gap-2 rounded-sm border bg-card px-2 py-1 text-xs"
            >
              <span className="truncate">{t.title}</span>
              <span className={"shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] " + s.cls}>{s.label}</span>
            </div>
          );
        })}
      </div>
      <Button onClick={() => startMission()} disabled={running} variant="accent" size="sm" className="mt-3 w-full">
        {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
        {running ? "Running…" : "Start Mission"}
      </Button>
    </div>
  );
}
