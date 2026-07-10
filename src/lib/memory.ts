/**
 * Company Memory — чтение истории компании (прошлые миссии) в office.
 *
 * Зеркало JSON, который пишет core (company_memory). Чистые хелперы (без React/Next)
 * — их дёргают и /api/memory-роуты, и HistoryModal. Никакой backend-логики: только
 * форма записи, сортировка и мелкие производные (video uri, «2 часа назад»).
 */

export interface MissionArtifact {
  kind?: string;
  uri?: string | null;
  created_by?: string | null;
}

export interface MissionTimelineStep {
  ts?: number;
  step?: string;
  employee?: string;
  signal?: string | null;
}

export interface MissionMemory {
  mission_id: string;
  created_at: string;
  project_id?: string;
  goal: string;
  factory: string;
  status: string;
  employees: string[];
  timeline?: MissionTimelineStep[];
  artifacts: MissionArtifact[];
  metadata?: { revisions?: number; qa_result?: string | null };
}

/** Компактный элемент для списка истории. */
export interface MissionListItem {
  mission_id: string;
  goal: string;
  factory: string;
  status: string;
  created_at: string;
  project_id: string;
  employees: string[];
  has_video: boolean;
}

/** Свежие сверху (по created_at, ISO-строки сравнимы лексикографически). */
export function sortMissions<T extends { created_at?: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")));
}

/** Первый video-артефакт с uri (для плеера), иначе null. */
export function videoUri(m: MissionMemory): string | null {
  return m.artifacts?.find((a) => a.kind === "video" && a.uri)?.uri ?? null;
}

export function toListItem(m: MissionMemory): MissionListItem {
  return {
    mission_id: m.mission_id,
    goal: m.goal,
    factory: m.factory,
    status: m.status,
    created_at: m.created_at,
    project_id: m.project_id || "default",
    employees: m.employees ?? [],
    has_video: videoUri(m) !== null,
  };
}

/** Человеко-читаемое «сколько назад» на русском (грубо, без i18n-библиотек). */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const sec = Math.max(0, Math.floor((now - t) / 1000));
  if (sec < 60) return "только что";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} мин назад`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.floor(hours / 24);
  return `${days} дн назад`;
}

const FACTORY_EMOJI: Record<string, string> = { video: "🎬", ozon_analysis: "📊", content: "✍️" };
export function factoryEmoji(factory: string): string {
  return FACTORY_EMOJI[factory] ?? "🗂️";
}
