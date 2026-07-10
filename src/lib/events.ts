/**
 * Live events — проекция MissionRun.history в поток событий офиса (office-сторона).
 *
 * Зеркалит core company_events. Self-contained (без value-импортов соседних lib,
 * чтобы node --test со стрипом типов резолвил рантайм). Для live-визуализации:
 * сотрудники idle → working → done. Никакого WebSocket/real-time/бэкенда.
 */

export type EventStatus = "waiting" | "working" | "reviewing" | "done";

export interface MissionEvent {
  timestamp: string;
  employee_id: string;
  status: EventStatus;
  message: string;
  artifact?: { kind?: string; uri?: string | null };
}

export interface HistoryEvent {
  type?: string;
  node?: string;
  signal?: string | null;
  ts?: number;
}

// Узел → [employee_id, сообщение при старте, сообщение при завершении].
const NODE: Record<string, [string, string, string]> = {
  ozon_analysis: ["ozzy", "Анализирую нишу", "Анализ ниши готов"],
  research: ["rin", "Собираю исследование", "Исследование готово"],
  script: ["leo", "Пишу сценарий", "Сценарий готов"],
  visual: ["nova", "Рисую кадры", "Кадры готовы"],
  assemble: ["mia", "Собираю видео", "Видео собрано"],
  produce: ["mia", "Готовлю продакшн-план", "Продакшн-план готов"],
};

const EMOJI: Record<string, string> = { rin: "🔎", leo: "✍️", zed: "✅", nova: "🎨", mia: "🎬", ozzy: "📊", ceo: "👔" };
const NAMES: Record<string, string> = { rin: "Rin", leo: "Leo", zed: "Zed", nova: "Nova", mia: "Mia", ozzy: "Ozzy", ceo: "CEO" };
const STATUS_LABEL: Record<EventStatus, string> = { waiting: "ждёт", working: "работает", reviewing: "проверяет", done: "готово" };

export function eventEmoji(employeeId: string): string {
  return EMOJI[employeeId] ?? "💬";
}
export function eventEmployeeName(employeeId: string): string {
  return NAMES[employeeId] ?? (employeeId ? employeeId.charAt(0).toUpperCase() + employeeId.slice(1) : employeeId);
}
export function statusLabel(status: EventStatus): string {
  return STATUS_LABEL[status] ?? status;
}

function toIso(ts?: number): string {
  return typeof ts === "number" && Number.isFinite(ts) ? new Date(ts * 1000).toISOString() : new Date().toISOString();
}

export function projectEvents(history: HistoryEvent[], opts?: { videoUri?: string | null }): MissionEvent[] {
  const events: MissionEvent[] = [];
  for (const ev of history ?? []) {
    const { type, node, signal, ts } = ev;
    if (type !== "step_started" && type !== "step_finished") continue;

    if (node === "qa" || node === "final_qa") {
      if (type === "step_started") {
        events.push({ timestamp: toIso(ts), employee_id: "zed", status: "reviewing", message: node === "qa" ? "Проверяю сценарий" : "Финальная проверка" });
      } else if (signal === "rejected") {
        events.push({ timestamp: toIso(ts), employee_id: "zed", status: "done", message: "Вернул на доработку" });
      } else {
        events.push({ timestamp: toIso(ts), employee_id: "zed", status: "done", message: node === "qa" ? "Сценарий принят" : "Одобрено" });
      }
      continue;
    }

    const spec = NODE[node ?? ""];
    if (!spec) continue;
    const [employeeId, workingMsg, doneMsg] = spec;
    if (type === "step_started") {
      events.push({ timestamp: toIso(ts), employee_id: employeeId, status: "working", message: workingMsg });
    } else {
      const artifact =
        (node === "assemble" || node === "produce") && opts?.videoUri
          ? { kind: "video", uri: opts.videoUri }
          : undefined;
      events.push({ timestamp: toIso(ts), employee_id: employeeId, status: "done", message: doneMsg, ...(artifact ? { artifact } : {}) });
    }
  }
  return events;
}
