"use client";

import { useState } from "react";
import { useOffice } from "./office-context";
import { Button } from "@/components/ui/button";
import { Send, ShieldCheck } from "lucide-react";

/**
 * Human → Room Director. Человек ставит ЦЕЛЬ директору комнаты; директор строит
 * план и распределяет подзадачи по AI-исполнителям (DirectorCore → Executor →
 * Agent). Напрямую задача агенту НЕ уходит. Запуск использует существующую
 * mission-механику (startMission) — новой backend-логики не добавляем.
 */
export function DirectorTaskBox({ directorName }: { directorName: string }) {
  const { startMission, running } = useOffice();
  const [text, setText] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  const send = () => {
    if (!text.trim() || running) return;
    setSent(text.trim());
    setText("");
    startMission();
  };

  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="mb-1 flex items-center gap-2 text-sm font-medium">
        <ShieldCheck className="h-4 w-4 text-accent" /> Задача директору комнаты
      </div>
      <p className="mb-2 text-xs text-muted-foreground">
        Человек ставит цель директору (<span className="font-medium text-foreground">{directorName}</span>). Он
        распределит подзадачи по AI-исполнителям — напрямую агентам задачи не идут.
      </p>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Напр.: Подготовь контент-план"
          className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button size="sm" onClick={send} disabled={running}>
          <Send className="h-4 w-4" />
          {running ? "Working…" : "Директору"}
        </Button>
      </div>
      {sent && (
        <div className="mt-2 rounded-md border bg-secondary/50 p-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{directorName}</span> получил цель: «{sent}» → строит план и
          делегирует AI-исполнителям <code>(DirectorCore → Executor → Agent)</code>.
        </div>
      )}
    </div>
  );
}
