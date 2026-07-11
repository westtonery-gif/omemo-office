/**
 * Conversation Timeline — единая проекция производственной коммуникации сотрудников.
 *
 * НЕ отдельный JSON, НЕ новая память, НЕ MessageBus: детерминированная проекция ПОВЕРХ
 * уже существующих данных (`MissionRun.history` через `lib/events.projectEvents`, которое
 * зеркалит core `company_events`). Это презентационный слой чат-окна (по ADR §14.3
 * «показ → Office»); main-core/Runtime/Workflow/Domain не затрагиваются.
 *
 * Каждое сообщение: id · timestamp · from · to · type · status · text · mission_id.
 * Порядок и количество — 1:1 с `projectEvents`, поэтому лента раскрывается синхронно с
 * Live Office (те же `liveEvents`), без отдельных таймеров.
 */

import type { EventStatus, MissionEvent } from "./events";

export type TimelineType = "working" | "review" | "handoff" | "revision_request" | "approval";

export interface TimelineMessage {
  id: string;
  timestamp: string;
  from: string;
  to: string;
  type: TimelineType;
  status: EventStatus;
  text: string;
  mission_id: string;
}

// Кому агент передаёт эстафету по умолчанию (следующая роль в конвейере).
const NEXT: Record<string, string> = { rin: "leo", leo: "zed", nova: "mia", mia: "ceo", ozzy: "rin" };

function isReject(e: MissionEvent): boolean {
  return e.status === "done" && /доработ|вернул/i.test(e.message);
}

function recipientAndType(e: MissionEvent): { to: string; type: TimelineType } {
  if (e.status === "working") return { to: "team", type: "working" };
  if (e.status === "reviewing") return { to: "team", type: "review" };
  // done:
  if (e.employee_id === "zed") {
    return isReject(e) ? { to: "leo", type: "revision_request" } : { to: "nova", type: "approval" };
  }
  return { to: NEXT[e.employee_id] ?? "team", type: "handoff" };
}

function chatText(e: MissionEvent, prior: MissionEvent[]): string {
  // Leo, начавший работу после reject Zed, отвечает как на ревизию (читается как чат).
  if (e.employee_id === "leo" && e.status === "working") {
    const revised = prior.some((p) => p.employee_id === "zed" && isReject(p));
    return revised ? "Исправил, отправляю повторно." : "Получил, начинаю писать сценарий.";
  }
  return e.message; // остальной текст уже «чатовый» (из company_events)
}

/**
 * Превратить (частичный) список событий в сообщения ленты. Единственный вход —
 * `MissionEvent[]` (из `lib/events.projectEvents`), поэтому и live-лента (из растущих
 * `liveEvents`), и полная лента (из `projectEvents(run.history)`) строятся одинаково и
 * совпадают по срезу — reveal синхронен с Live Office без отдельных таймеров.
 *
 * Композиция `projectEvents → messagesFromEvents` делается у потребителя (модалка/тест),
 * чтобы этот модуль оставался self-contained (без value-импорта соседних lib).
 */
export function messagesFromEvents(events: MissionEvent[], missionId: string): TimelineMessage[] {
  return (events ?? []).map((e, i) => {
    const { to, type } = recipientAndType(e);
    return {
      id: `${missionId}-${i}`,
      timestamp: e.timestamp,
      from: e.employee_id,
      to,
      type,
      status: e.status,
      text: chatText(e, events.slice(0, i)),
      mission_id: missionId,
    };
  });
}
