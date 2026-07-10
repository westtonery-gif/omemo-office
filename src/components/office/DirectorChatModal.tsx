"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/button";
import { useOffice } from "./office-context";
import { CEO } from "@/lib/company";
import { Send } from "lucide-react";

type Msg = { from: "user" | "director"; text: string };

/**
 * Reserved for future CEO Chat Mode.
 *
 * CEO задуман с двумя режимами: Task Mode (постановка задач компании, сейчас активен
 * через CeoTaskModal) и Chat Mode (разговор с директором / анализ состояния компании).
 * Этот компонент — зарезервированный UI под Chat Mode: НЕ подключён к клику по CEO,
 * оставлен намеренно. Не удалять.
 *
 * Чат с CEO (GlobalDirector): User → GlobalDirector → MissionRun. Отправка запускает
 * существующую mission-механику (startMission), CEO проходит thinking → planning →
 * delegating (см. office-context).
 */
export function DirectorChatModal({ onClose }: { onClose: () => void }) {
  const { startMission, running, ceoState } = useOffice();
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "director", text: "Я Global Director. Опишите цель — распределю по комнатам и запущу MissionRun." },
  ]);

  const send = () => {
    if (!text.trim() || running) return;
    const goal = text.trim();
    setMsgs((m) => [
      ...m,
      { from: "user", text: goal },
      {
        from: "director",
        text: `Принял цель: «${goal}». Строю план и делегирую комнатам (SMM → Video → Creator). Запускаю MissionRun.`,
      },
    ]);
    setText("");
    startMission(goal);
    // закрываем чат, чтобы человек увидел, как офис выполняет задачу
    setTimeout(onClose, 1100);
  };

  const status = running
    ? ceoState === "thinking"
      ? "CEO думает…"
      : ceoState === "planning"
        ? "CEO у доски, планирует…"
        : ceoState === "delegating"
          ? "CEO делегирует комнатам…"
          : "выполняется…"
    : "готов принять цель";

  return (
    <Modal title={`${CEO.name} · CEO`} subtitle="User → GlobalDirector → MissionRun" onClose={onClose}>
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
      <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
        <span className={"h-1.5 w-1.5 rounded-full " + (running ? "bg-sky-500 animate-pulse" : "bg-emerald-500")} />
        {status}
      </div>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Напр.: Запусти новый товар на Ozon"
          className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button size="sm" onClick={send} disabled={running}>
          <Send className="h-4 w-4" />
          {running ? "…" : "Отправить"}
        </Button>
      </div>
    </Modal>
  );
}
