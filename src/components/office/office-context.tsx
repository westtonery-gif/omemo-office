"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { DEPARTMENTS } from "@/lib/company";
import { buildActivity, type ActivityEvent } from "@/lib/activity";
import { projectEvents, type HistoryEvent, type MissionEvent } from "@/lib/events";
import type { MissionRun } from "@/lib/types";
import type { MissionInput } from "@/lib/mission";
import type { PixelStatus } from "./pixel-status";
import type { DirectorState } from "./DirectorDesk";

/**
 * Общий UI-стейт офиса. НИКАКОЙ новой backend-логики и симуляции:
 * при Start Mission дёргаем существующий mock-API (форма MissionRun),
 * затем ПРОИГРЫВАЕМ его MissionRun.history, переводя Employee.status в
 * визуальные состояния персонажей. Стейт живёт в office/layout, поэтому
 * сохраняется при переходах между /office и /office/departments/[id].
 */

function mapAll(status: PixelStatus): Record<string, PixelStatus> {
  const m: Record<string, PixelStatus> = {};
  for (const d of DEPARTMENTS) for (const e of d.employees) m[e.id] = status;
  return m;
}
function baseTeam(): Record<string, PixelStatus> {
  const m: Record<string, PixelStatus> = {};
  for (const d of DEPARTMENTS) for (const e of d.employees) m[e.id] = e.status;
  return m;
}

interface OfficeCtx {
  running: boolean;
  ceoState: DirectorState;
  team: Record<string, PixelStatus>;
  activeDept: string | null;
  events: ActivityEvent[];
  liveEvents: MissionEvent[]; // «живые» события офиса (idle → working → done), раскрываются по таймеру
  run: MissionRun | null;
  order: MissionInput | null; // исходный заказ человека (для OMEMO Board «Заказ:»)
  startMission: (input?: string | MissionInput) => void;
}

const Ctx = createContext<OfficeCtx | null>(null);

export function useOffice(): OfficeCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useOffice must be used within <OfficeProvider>");
  return c;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function OfficeProvider({ children }: { children: React.ReactNode }) {
  const [running, setRunning] = useState(false);
  const [ceoState, setCeo] = useState<DirectorState>("idle");
  const [team, setTeam] = useState<Record<string, PixelStatus>>(baseTeam);
  const [activeDept, setActiveDept] = useState<string | null>(null);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [liveEvents, setLiveEvents] = useState<MissionEvent[]>([]);
  const [run, setRun] = useState<MissionRun | null>(null);
  const [order, setOrder] = useState<MissionInput | null>(null);
  const busy = useRef(false);
  const gen = useRef(0); // поколение прогона — чтобы reveal старой миссии не мешал новой

  const setDept = (deptId: string, status: PixelStatus) =>
    setTeam((prev) => {
      const next = { ...prev };
      DEPARTMENTS.find((d) => d.id === deptId)?.employees.forEach((e) => (next[e.id] = status));
      return next;
    });

  const startMission = useCallback(async (input?: string | MissionInput) => {
    if (busy.current) return;
    busy.current = true;
    const myGen = ++gen.current;

    // Нормализуем вход: строка/пусто — прежнее поведение; объект — структурированный заказ.
    let body: unknown;
    let ord: MissionInput | null;
    if (typeof input === "string") {
      body = { goal: input };
      ord = { factory: "video", goal: input };
    } else if (input && typeof input === "object") {
      body = input;
      ord = input;
    } else {
      body = {};
      ord = null;
    }

    setRunning(true);
    setRun(null);
    setOrder(ord);
    setEvents([]);
    setLiveEvents([]);
    setActiveDept(null);
    setTeam(mapAll("available"));

    // 1) CEO получает задачу и думает
    setCeo("thinking");
    await sleep(900);

    // Реальный прогон ядра; тело — заказ человека (payload или строка-цель), если есть.
    const res = await fetch("/api/mission", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const mission: MissionRun = await res.json();
    setRun(mission);
    const evs = buildActivity(mission);

    // Live-события: проекция MissionRun.history, раскрываем по одному (эффект «живого офиса»,
    // без WebSocket/real-time). Работает параллельно анимации комнат; рвётся при новой миссии.
    const videoUri = (mission.state?.video_ref as { uri?: string } | undefined)?.uri ?? null;
    const missionEvents = projectEvents(mission.history as unknown as HistoryEvent[], { videoUri });
    void (async () => {
      for (const ev of missionEvents) {
        if (gen.current !== myGen) return;
        setLiveEvents((prev) => [...prev, ev]);
        await sleep(1000);
      }
    })();

    // Отработавшие комнаты берём ИЗ прогона (в порядке появления), а не жёстко.
    const orderedDepts: string[] = [];
    for (const e of evs) if (e.deptId && !orderedDepts.includes(e.deptId)) orderedDepts.push(e.deptId);

    // 2) CEO у доски — создаёт задачи
    setCeo("planning");
    const assigned = evs.find((e) => e.kind === "assigned");
    if (assigned) setEvents([assigned]);
    await sleep(800);

    // 3) делегирует — работают только реально задействованные комнаты
    setCeo("delegating");
    for (const deptId of orderedDepts) {
      setActiveDept(deptId);
      setEvents((prev) => [
        ...prev,
        ...evs.filter((e) => e.deptId === deptId && (e.kind === "department_started" || e.kind === "agent_working")),
      ]);
      setDept(deptId, "working");
      await sleep(1300);

      setDept(deptId, "completed");
      const arts = evs.filter((e) => e.deptId === deptId && e.kind === "artifact_created");
      if (arts.length) setEvents((prev) => [...prev, ...arts]);
      await sleep(800);

      setDept(deptId, "waiting_review");
    }

    // 4) отчёт собран
    setActiveDept(null);
    const completed = evs.find((e) => e.kind === "completed");
    if (completed) setEvents((prev) => [...prev, completed]);
    setCeo("done");
    await sleep(1200);

    setCeo("idle");
    setRunning(false);
    busy.current = false;
  }, []);

  return (
    <Ctx.Provider value={{ running, ceoState, team, activeDept, events, liveEvents, run, order, startMission }}>
      {children}
    </Ctx.Provider>
  );
}
