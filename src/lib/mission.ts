/**
 * Слой Human → Director: постановка задачи и её сериализация в понятный core «brief».
 *
 * Чистые функции (без React/Next) — их дёргают и CEO-модалка (клиент), и /api/mission
 * (сервер). Никакой backend-логики/агентов: только форма задачи и текст брифа, который
 * уже понимает существующий serve_mission (поля brief/product). Тестируется отдельно.
 */

export type FactoryKind = "video" | "ozon_analysis" | "content";

export interface MissionConstraints {
  platform?: string;
  style?: string;
  duration_sec?: number;
}

/** Структурированный заказ от человека (то, что уходит в /api/mission). */
export interface MissionInput {
  project_id?: string; // проект-«папка» компании; отсутствует → "default"
  factory: FactoryKind;
  goal: string;
  constraints?: MissionConstraints;
}

export const FACTORY_OPTIONS = [
  { value: "video", label: "video", ready: true },
  { value: "ozon_analysis", label: "ozon_analysis", ready: false },
  { value: "content", label: "content", ready: false },
] as const;

export const PLATFORM_OPTIONS = [
  { value: "tiktok", label: "TikTok" },
  { value: "reels", label: "Reels" },
  { value: "ozon", label: "Ozon" },
  { value: "shorts", label: "YouTube Shorts" },
] as const;

export const STYLE_OPTIONS = [
  { value: "viral", label: "viral" },
  { value: "expert", label: "expert" },
  { value: "selling", label: "selling" },
] as const;

export const DURATION_OPTIONS = [15, 30, 60] as const;

export function platformLabel(value?: string): string {
  return PLATFORM_OPTIONS.find((p) => p.value === value)?.label ?? (value ?? "");
}

/** Можно ли отправлять: цель не пустая (пустая задача не уходит). */
export function isSubmittable(goal: string): boolean {
  return goal.trim().length > 0;
}

/**
 * Собрать человекочитаемый brief для core из структурированного заказа.
 * Video → «Создай {Platform} видео. Цель: … Стиль: … Длина: … секунд.»
 * Прочие фабрики пока просто передают цель как есть.
 */
export function buildBrief(input: MissionInput): string {
  const goal = input.goal.trim();
  if (input.factory !== "video" || !input.constraints) return goal;
  const c = input.constraints;
  const head = c.platform ? `Создай ${platformLabel(c.platform)} видео.` : "Создай видео.";
  const style = c.style ? `\nСтиль: ${c.style}.` : "";
  const duration = c.duration_sec ? `\nДлина: ${c.duration_sec} секунд.` : "";
  return `${head}\nЦель: ${goal}.${style}${duration}`;
}

/**
 * Нормализовать тело /api/mission в цель для core ({brief, product}) — единая точка
 * сериализации. Возвращает undefined, если цели нет (пустая задача → core берёт дефолт,
 * прежнее поведение не ломается).
 */
export function toCoreGoal(
  body: unknown,
): { brief: string; product: string; project_id: string } | undefined {
  if (!body || typeof body !== "object") return undefined;
  const b = body as Record<string, unknown>;
  const goal = typeof b.goal === "string" ? b.goal.trim() : "";
  if (!goal) return undefined; // пустая задача не отправляется
  // проект-«папка»: доходит до core (в summary памяти); отсутствует → "default"
  const project_id = typeof b.project_id === "string" && b.project_id.trim() ? b.project_id.trim() : "default";
  if (typeof b.factory === "string") {
    const constraints =
      b.constraints && typeof b.constraints === "object" ? (b.constraints as MissionConstraints) : undefined;
    const input: MissionInput = { factory: b.factory as FactoryKind, goal, constraints };
    return { brief: buildBrief(input), product: goal, project_id };
  }
  return { brief: goal, product: goal, project_id }; // legacy: просто строка-цель
}

/** Короткие «чипы» заказа для OMEMO Board (platform / style / duration). */
export function orderChips(order: MissionInput): string[] {
  const c = order.constraints;
  if (!c) return [];
  const chips: string[] = [];
  if (c.platform) chips.push(platformLabel(c.platform));
  if (c.style) chips.push(c.style);
  if (c.duration_sec) chips.push(`${c.duration_sec}s`);
  return chips;
}
