/**
 * Agent Communication — журнал рабочей коммуникации миссии (office-сторона, чтение).
 *
 * Зеркало conversations/<mission_id>.json, который пишет core (company_communication).
 * Чистые хелперы без React/Next. НЕ чат/WebSocket/real-time — просто просмотр журнала,
 * спроецированного из Workflow.
 */

export interface ConversationMessage {
  timestamp: string;
  from: string;
  to: string;
  type: string;
  message: string;
}

export interface Conversation {
  mission_id: string;
  messages: ConversationMessage[];
}

const NAMES: Record<string, string> = { rin: "Rin", leo: "Leo", zed: "Zed", nova: "Nova", mia: "Mia", ceo: "CEO" };
const ICONS: Record<string, string> = { rin: "🔎", leo: "✍️", zed: "✅", nova: "🎨", mia: "🎬", ceo: "👔" };

export function employeeName(id: string): string {
  return NAMES[id] ?? (id ? id.charAt(0).toUpperCase() + id.slice(1) : id);
}

/** Эмодзи сотрудника-отправителя (иконка сообщения в ленте). */
export function messageIcon(from: string): string {
  return ICONS[from] ?? "💬";
}

export interface MessageGroup {
  from: string;
  name: string;
  icon: string;
  messages: ConversationMessage[];
}

/** Сгруппировать подряд идущие сообщения одного отправителя (для ленты). */
export function groupMessages(messages: ConversationMessage[]): MessageGroup[] {
  const groups: MessageGroup[] = [];
  for (const m of messages ?? []) {
    const last = groups[groups.length - 1];
    if (last && last.from === m.from) {
      last.messages.push(m);
    } else {
      groups.push({ from: m.from, name: employeeName(m.from), icon: messageIcon(m.from), messages: [m] });
    }
  }
  return groups;
}
