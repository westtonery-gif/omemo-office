"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/button";
import { useOffice } from "./office-context";
import { getDepartment } from "@/lib/company";
import { Send } from "lucide-react";

type Msg = { from: "user" | "director"; text: string };

/**
 * Чат с Room Director. Человек ставит задачи начальнику комнаты:
 *   Human → Room Director → AI Agents.
 * Директор строит план и делегирует своим AI-исполнителям (DirectorCore →
 * Executor → Agent). Запуск — существующая mission-механика (startMission).
 */
export function RoomDirectorChatModal({ deptId, onClose }: { deptId: string; onClose: () => void }) {
  const dept = getDepartment(deptId);
  const { startMission, running } = useOffice();
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>(
    dept
      ? [{ from: "director", text: `Я ${dept.directorName}. Дайте цель — распределю по агентам комнаты.` }]
      : []
  );

  if (!dept) return null;
  const agents = dept.employees.map((e) => e.role).join(", ");

  const send = () => {
    if (!text.trim() || running) return;
    const goal = text.trim();
    setMsgs((m) => [
      ...m,
      { from: "user", text: goal },
      {
        from: "director",
        text: `Цель «${goal}» разбита на подзадачи для: ${agents}. Делегирую и контролирую выполнение.`,
      },
    ]);
    setText("");
    startMission(goal);
    setTimeout(onClose, 1100);
  };

  return (
    <Modal
      title={`${dept.directorName} · ${dept.name}`}
      subtitle="Human → Room Director → AI Agents"
      onClose={onClose}
    >
      <div className="mb-3 max-h-64 space-y-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <div key={i} className={m.from === "user" ? "text-right" : ""}>
            <span
              className={
                "inline-block rounded-lg px-3 py-1.5 text-sm " +
                (m.from === "user" ? "bg-primary text-primary-foreground" : "bg-secondary")
              }
            >
              {m.text}
            </span>
          </div>
        ))}
      </div>
      <div className="mb-2 text-xs text-muted-foreground">Команда: {agents}</div>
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
          {running ? "…" : "Директору"}
        </Button>
      </div>
    </Modal>
  );
}
