"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "./Modal";
import { MissionCard, MissionDetail } from "./MissionViews";
import type { MissionListItem } from "@/lib/memory";
import { relativeTime } from "@/lib/memory";
import { buildProjects, filterByProject, type Project } from "@/lib/projects";
import { ChevronLeft, FolderClosed, Loader2 } from "lucide-react";

/**
 * Проекты компании (OMEMO Board → «Проекты»). Минимальный UI:
 *   папки проектов (миссии/видео/последняя активность) → миссии проекта → детали.
 * Только ЧТЕНИЕ памяти/проектов; никакой backend-логики/CRM.
 */
export function ProjectsModal({ onClose }: { onClose: () => void }) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [missions, setMissions] = useState<MissionListItem[]>([]);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [openMission, setOpenMission] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/memory/missions").then((r) => r.json()),
    ])
      .then(([p, m]) => {
        setMissions(m.missions ?? []);
        setProjects(p.projects ?? buildProjects([], m.missions ?? []));
      })
      .catch(() => {
        setProjects([]);
      });
  }, []);

  const projectMissions = useMemo(
    () => (openProject ? filterByProject(missions, openProject) : []),
    [missions, openProject],
  );
  const current = projects?.find((p) => p.id === openProject);

  // Деталь миссии внутри проекта
  if (openMission) {
    return (
      <Modal title="Проект · миссия" subtitle={current?.name} onClose={onClose} width={480}>
        <button
          onClick={() => setOpenMission(null)}
          className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> к миссиям проекта
        </button>
        <MissionDetail id={openMission} />
      </Modal>
    );
  }

  // Миссии выбранного проекта
  if (openProject) {
    return (
      <Modal title={current?.name ?? openProject} subtitle="Миссии проекта" onClose={onClose} width={480}>
        <button
          onClick={() => setOpenProject(null)}
          className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> к проектам
        </button>
        <div className="space-y-2">
          {projectMissions.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">В проекте пока нет миссий.</div>
          )}
          {projectMissions.map((m) => (
            <MissionCard key={m.mission_id} item={m} onOpen={setOpenMission} />
          ))}
        </div>
      </Modal>
    );
  }

  // Список проектов (папки)
  return (
    <Modal title="Проекты" subtitle="Папки компании" onClose={onClose} width={480}>
      {projects === null ? (
        <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Загружаю проекты…
        </div>
      ) : (
        <div className="space-y-2">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setOpenProject(p.id)}
              className="w-full rounded-md border bg-card p-3 text-left text-sm transition hover:bg-secondary/40"
            >
              <div className="mb-1 flex items-center gap-2 font-medium">
                <FolderClosed className="h-4 w-4 text-amber-500" /> {p.name}
              </div>
              <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                <span>миссий: {p.stats.missions}</span>
                <span>видео: {p.stats.videos}</span>
                <span>{p.last_activity ? relativeTime(p.last_activity) : "нет активности"}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
