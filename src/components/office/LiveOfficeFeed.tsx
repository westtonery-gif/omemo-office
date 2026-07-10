"use client";

import { useOffice } from "./office-context";
import { eventEmoji, eventEmployeeName, statusLabel } from "@/lib/events";
import { Radio } from "lucide-react";

/**
 * «Живой офис» — лента событий во время миссии (idle → working → done).
 * Раскрывается по таймеру из спроецированной MissionRun.history (office-context).
 * Только визуализация: без WebSocket/real-time/ввода. После миссии — скрывается
 * (детали и журнал доступны в истории/детали миссии).
 */
export function LiveOfficeFeed() {
  const { running, liveEvents } = useOffice();
  if (!running || liveEvents.length === 0) return null;

  const recent = liveEvents.slice(-6);
  return (
    <div className="fixed right-4 top-16 z-40 w-64 rounded-lg border bg-card/95 p-2 shadow-lg backdrop-blur">
      <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-muted-foreground">
        <Radio className="h-3.5 w-3.5 animate-pulse text-accent" /> Живой офис
      </div>
      <div className="space-y-1">
        {recent.map((e, i) => (
          <div key={i} className="rounded border bg-secondary/30 p-1.5 text-xs">
            <div>
              {eventEmoji(e.employee_id)} <span className="font-medium">{eventEmployeeName(e.employee_id)}</span>
              <span className="text-muted-foreground"> · {statusLabel(e.status)}</span>
            </div>
            <div className="text-muted-foreground">{e.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
