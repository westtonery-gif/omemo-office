/**
 * Company Projects — «проекты» как папки компании (office-сторона).
 *
 * Зеркало JSON, который пишет/читает core (company_projects). Чистые хелперы без
 * React/Next: слаг, синтез списка проектов из файлов + миссий, фильтр истории по
 * проекту. Никакой backend-логики/CRM/пользователей — только папки и статистика.
 */

import type { MissionListItem } from "./memory";

export const DEFAULT_PROJECT_ID = "default";
export const PROJECT_ALL = "all";

export interface Project {
  id: string;
  name: string;
  created_at: string | null;
  description?: string;
  stats: { missions: number; videos: number };
  last_activity?: string | null;
}

/** Хранимая запись project.json (без вычисленной статистики). */
export interface StoredProject {
  id: string;
  name?: string;
  created_at?: string | null;
  description?: string;
}

/** Имя проекта → id-слаг (ascii). Должен совпадать со слагом core. */
export function slugify(name: string): string {
  const slug = (name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "project";
}

/** Слаг → человеческое имя (для синтезированных проектов). */
export function humanize(id: string): string {
  const s = (id ?? "").replace(/[-_]+/g, " ").trim();
  return s ? s.replace(/\b\w/g, (c) => c.toUpperCase()) : id || "project";
}

export function missionProjectId(m: { project_id?: string }): string {
  return m.project_id || DEFAULT_PROJECT_ID;
}

/** Фильтр миссий по проекту ("all" → всё; иначе по project_id, отсутствие → default). */
export function filterByProject<T extends { project_id?: string }>(items: T[], projectId: string): T[] {
  if (!projectId || projectId === PROJECT_ALL) return items;
  return items.filter((m) => missionProjectId(m) === projectId);
}

/**
 * Собрать список проектов: файлы project.json + проекты, встреченные в миссиях, +
 * всегда default. Статистика (missions/videos/last_activity) считается из миссий.
 * Свежие сверху (по last_activity).
 */
export function buildProjects(stored: StoredProject[], missions: MissionListItem[]): Project[] {
  const byId = new Map<string, StoredProject>();
  for (const s of stored) if (s?.id) byId.set(s.id, s);

  const ids: string[] = [];
  for (const s of stored) if (s?.id && !ids.includes(s.id)) ids.push(s.id);
  for (const m of missions) {
    const pid = missionProjectId(m);
    if (!ids.includes(pid)) ids.push(pid);
  }
  if (!ids.includes(DEFAULT_PROJECT_ID)) ids.push(DEFAULT_PROJECT_ID);

  const projects = ids.map((id) => {
    const related = missions.filter((m) => missionProjectId(m) === id);
    const videos = related.filter((m) => m.has_video).length;
    const last = related.reduce<string | null>((acc, m) => (m.created_at > (acc ?? "") ? m.created_at : acc), null);
    const s = byId.get(id);
    return {
      id,
      name: s?.name || humanize(id),
      created_at: s?.created_at ?? null,
      description: s?.description,
      stats: { missions: related.length, videos },
      last_activity: last,
    };
  });

  projects.sort((a, b) => String(b.last_activity ?? "").localeCompare(String(a.last_activity ?? "")));
  return projects;
}
