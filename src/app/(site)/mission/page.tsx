"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PixelAvatar } from "@/components/pixel-avatar";
import { StatusBadge } from "@/components/status-badge";
import { ActivityFeed } from "@/components/activity-feed";
import { buildActivity, type ActivityEvent } from "@/lib/activity";
import { DEPARTMENTS, type EmployeeStatus } from "@/lib/company";
import type { ExecutorResult, MissionRun } from "@/lib/types";
import { Rocket, Loader2, CheckCircle2 } from "lucide-react";

const GOAL = "Launch Ozon Product · «Запустить новый товар на Ozon: эко-кружка для кофе»";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function allAvailable(): Record<string, EmployeeStatus> {
  const map: Record<string, EmployeeStatus> = {};
  for (const d of DEPARTMENTS) for (const e of d.employees) map[e.id] = "available";
  return map;
}

export default function MissionPage() {
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState<MissionRun | null>(null);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [team, setTeam] = useState<Record<string, EmployeeStatus>>(allAvailable);

  const setDept = (deptId: string, status: EmployeeStatus) =>
    setTeam((prev) => {
      const next = { ...prev };
      const dept = DEPARTMENTS.find((d) => d.id === deptId);
      dept?.employees.forEach((e) => (next[e.id] = status));
      return next;
    });

  const start = async () => {
    setRunning(true);
    setRun(null);
    setEvents([]);
    setTeam(allAvailable());

    const res = await fetch("/api/mission", { method: "POST" });
    const mission: MissionRun = await res.json();
    setRun(mission);

    const evs = buildActivity(mission);
    for (let i = 0; i < evs.length; i++) {
      await sleep(i === 0 ? 350 : 750);
      const e = evs[i];
      setEvents((prev) => [...prev, e]);
      if (e.kind === "agent_working" && e.deptId) setDept(e.deptId, "working");
      else if (e.kind === "artifact_created" && e.deptId) setDept(e.deptId, "waiting_review");
      else if (e.kind === "completed") setTeam(allAvailable());
    }
    setRunning(false);
  };

  const deptPhase = (deptId: string): "idle" | "running" | "done" => {
    const dept = DEPARTMENTS.find((d) => d.id === deptId)!;
    const statuses = dept.employees.map((e) => team[e.id]);
    if (statuses.includes("working")) return "running";
    if (running && statuses.every((s) => s === "waiting_review")) return "done";
    return "idle";
  };

  const results = useMemo(() => {
    if (!run) return [];
    return ["market_result", "content_result", "ads_result"]
      .map((k) => run.state[k] as ExecutorResult | undefined)
      .filter((r): r is ExecutorResult => Boolean(r));
  }, [run]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Rocket className="h-6 w-6 text-accent" /> Mission
          </h1>
          <p className="mt-1 text-muted-foreground">{GOAL}</p>
        </div>
        <Button variant="accent" size="lg" onClick={start} disabled={running}>
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
          {running ? "Running…" : "Start Mission"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-secondary/40 px-4 py-3 text-sm">
        <Badge>Global Director</Badge>
        <span className="text-muted-foreground">→</span>
        <Badge variant="secondary">SMM</Badge>
        <span className="text-muted-foreground">→</span>
        <Badge variant="secondary">Video</Badge>
        <span className="text-muted-foreground">→</span>
        <Badge variant="secondary">Creator</Badge>
        {run && (
          <code className="ml-auto rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            MissionRun {run.run_id}
          </code>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Team right now */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">Команда сейчас</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            {DEPARTMENTS.map((dept) => {
              const phase = deptPhase(dept.id);
              return (
                <div key={dept.id}>
                  <div className="mb-2 flex items-center gap-2 text-sm">
                    <span>{dept.emoji}</span>
                    <span className="font-medium">{dept.name}</span>
                    {phase === "running" && <Badge variant="accent">running</Badge>}
                    {phase === "done" && <Badge variant="success">done</Badge>}
                    <span className="ml-auto text-xs text-muted-foreground">{dept.directorName}</span>
                  </div>
                  <div className="space-y-1.5">
                    {dept.employees.map((e) => (
                      <div key={e.id} className="flex items-center gap-2">
                        <PixelAvatar seed={e.id} size={24} />
                        <Link
                          href={`/employee/${e.id}`}
                          className="text-sm hover:underline underline-offset-2"
                        >
                          {e.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">{e.role}</span>
                        <span className="ml-auto">
                          <StatusBadge status={team[e.id]} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Activity feed */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2 text-base">
              Activity Feed
              {running && <Loader2 className="h-4 w-4 animate-spin text-accent" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <ActivityFeed events={events} />
          </CardContent>
        </Card>
      </div>

      {/* Results / artifacts */}
      {results.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {results.map((r, i) => (
            <Card key={i}>
              <CardContent className="space-y-1 p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {r.artifacts[0]?.kind}
                </div>
                <div className="text-sm">{r.artifacts[0]?.content}</div>
                <code className="text-[11px] text-muted-foreground">{String(r.metadata.run_id)}</code>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {run && !running && (
        <div className="flex items-center gap-2 rounded-lg border bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Mission <strong>completed</strong> — команда отработала, отчёт собран (mock API; форма
          данных = реальный MissionRun).
        </div>
      )}
    </div>
  );
}
