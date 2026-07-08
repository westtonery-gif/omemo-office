/**
 * Визуальные состояния пиксельного сотрудника (Office Visual Mode).
 * Расширяет Employee.status двумя ЭФЕМЕРНЫМИ визуальными состояниями миссии
 * (error / completed) — это только UI-отображение, не новая backend-логика.
 */

export type PixelStatus =
  | "available"
  | "working"
  | "waiting_review"
  | "error"
  | "completed";

export type Emotion = "neutral" | "focused" | "happy" | "waiting" | "sad";

export function statusEmotion(s: PixelStatus): Emotion {
  switch (s) {
    case "working":
      return "focused";
    case "waiting_review":
      return "waiting";
    case "error":
      return "sad";
    case "completed":
      return "happy";
    default:
      return "neutral";
  }
}

/** Реплика в bubble для роли, когда сотрудник работает. */
export function workingPhrase(role: string): string {
  const r = role.toLowerCase();
  if (r.includes("ozon") || r.includes("озон")) return "Анализирую нишу Ozon…";
  if (r.includes("trend")) return "Ищу тренды…";
  if (r.includes("copy") || r.includes("writer")) return "Пишу тексты…";
  if (r.includes("analytic") || r.includes("analyst")) return "Проверяю данные…";
  if (r.includes("script")) return "Пишу сценарий…";
  if (r.includes("editor")) return "Монтирую…";
  if (r.includes("thumbnail")) return "Делаю обложку…";
  if (r.includes("idea")) return "Придумываю идеи…";
  if (r.includes("design")) return "Рисую макет…";
  if (r.includes("publish")) return "Публикую…";
  return "Работаю…";
}

export function statusBubble(status: PixelStatus, role: string): string | null {
  switch (status) {
    case "working":
      return workingPhrase(role);
    case "waiting_review":
      return "Жду проверки";
    case "error":
      return "Нужна помощь";
    case "completed":
      return "Готово!";
    default:
      return null;
  }
}

export const STATUS_LABEL: Record<PixelStatus, { label: string; dot: string; text: string }> = {
  available: { label: "available", dot: "bg-emerald-500", text: "text-emerald-700" },
  working: { label: "working", dot: "bg-sky-500", text: "text-sky-700" },
  waiting_review: { label: "waiting review", dot: "bg-amber-500", text: "text-amber-700" },
  error: { label: "needs help", dot: "bg-red-500", text: "text-red-700" },
  completed: { label: "done", dot: "bg-emerald-500", text: "text-emerald-700" },
};
