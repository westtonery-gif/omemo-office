"use client";

import { Modal } from "./Modal";
import { useOffice } from "./office-context";
import { eventEmoji, eventEmployeeName, projectEvents, type HistoryEvent } from "@/lib/events";
import { messagesFromEvents, type TimelineMessage } from "@/lib/timeline";
import { Loader2, MessagesSquare } from "lucide-react";

/**
 * «Коммуникация сотрудников» — журнал производственной коммуникации как рабочий чат.
 * НЕ чат (пользователь ничего не вводит): детерминированная проекция поверх
 * MissionRun.history (lib/timeline). Во время миссии сообщения раскрываются синхронно
 * с Live Office (через уже раскрываемые liveEvents); после — полная лента из history.
 */
const TYPE_LABEL: Record<TimelineMessage["type"], string> = {
  working: "в работе",
  review: "проверка",
  handoff: "передача",
  revision_request: "на доработку",
  approval: "принято",
};

export function EmployeeCommunicationModal({ onClose }: { onClose: () => void }) {
  const { running, liveEvents, run } = useOffice();
  const missionId = (run?.state?.mission_id as string | undefined) ?? run?.run_id ?? "mission";

  // Live: из liveEvents (раскрываются по таймеру) → синхрон с Live Office.
  // Иначе: полная лента из history завершённой миссии.
  const messages: TimelineMessage[] = running
    ? messagesFromEvents(liveEvents, missionId)
    : run
      ? messagesFromEvents(projectEvents(run.history as unknown as HistoryEvent[]), missionId)
      : [];

  return (
    <Modal title="Коммуникация сотрудников" subtitle="Журнал производственной коммуникации" onClose={onClose} width={480}>
      {messages.length === 0 ? (
        <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          {running ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Команда приступает к работе…
            </>
          ) : (
            <>
              <MessagesSquare className="h-4 w-4" /> Запусти миссию — здесь появится живой рабочий диалог команды.
            </>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {messages.map((m, i) => (
            <div key={m.id} className="relative">
              {i > 0 && <div className="absolute -top-2 left-5 h-2 w-px bg-border" aria-hidden />}
              <div className="rounded-lg border bg-card p-2.5">
                <div className="mb-0.5 flex items-center gap-2 text-xs">
                  <span className="text-base leading-none">{eventEmoji(m.from)}</span>
                  <span className="font-semibold">{eventEmployeeName(m.from)}</span>
                  <span className="rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    {TYPE_LABEL[m.type]}
                  </span>
                  {m.to !== "team" && (
                    <span className="text-[10px] text-muted-foreground">→ {eventEmployeeName(m.to)}</span>
                  )}
                </div>
                <div className="pl-6 text-sm">{m.text}</div>
              </div>
            </div>
          ))}
          {running && (
            <div className="flex items-center gap-2 pl-2 pt-1 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> идёт работа…
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
