"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "./Modal";
import { MissionCard, MissionDetail } from "./MissionViews";
import type { MissionListItem } from "@/lib/memory";
import { buildProjects, filterByProject, PROJECT_ALL, type Project } from "@/lib/projects";
import { ChevronLeft, Loader2 } from "lucide-react";

/**
 * История компании (OMEMO Board → «История компании»).
 * Список прошлых миссий из /api/memory/missions с фильтром по проекту; по клику —
 * детали миссии. Только ЧТЕНИЕ памяти. Старые миссии без project_id → default.
 */
export function HistoryModal({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<MissionListItem[] | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState<string>(PROJECT_ALL);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/memory/missions")
      .then((r) => r.json())
      .then((d) => {
        const missions: MissionListItem[] = d.missions ?? [];
        setList(missions);
        // Опции фильтра — из проектов, встреченных в истории (+ default).
        setProjects(buildProjects([], missions));
      })
      .catch(() => setList([]));
  }, []);

  const filtered = useMemo(() => filterByProject(list ?? [], filter), [list, filter]);

  return (
    <Modal title="История компании" subtitle="Что OMEMO сделал раньше" onClose={onClose} width={480}>
      {openId ? (
        <div className="space-y-3">
          <button
            onClick={() => setOpenId(null)}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> к списку
          </button>
          <MissionDetail id={openId} />
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">Проект:</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-md border bg-background px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value={PROJECT_ALL}>Все проекты</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.stats.missions})
                </option>
              ))}
            </select>
          </div>

          {list === null && (
            <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Загружаю историю…
            </div>
          )}
          {list?.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Пока пусто — запусти первую миссию, и компания её запомнит.
            </div>
          )}
          {filtered.map((m) => (
            <MissionCard key={m.mission_id} item={m} onOpen={setOpenId} />
          ))}
        </div>
      )}
    </Modal>
  );
}
