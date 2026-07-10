"use client";

import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { factoryEmoji, relativeTime, videoUri, type MissionListItem, type MissionMemory } from "@/lib/memory";
import { CheckCircle2, ChevronLeft, Clock, Loader2, Users } from "lucide-react";

/**
 * История компании (OMEMO Board → «История компании»).
 * Список прошлых миссий из /api/memory/missions; по клику — детали одной миссии
 * из /api/memory/missions/{id}: заказ, участники, QA-ревизии, артефакты, video-плеер.
 * Только ЧТЕНИЕ памяти компании — никакой backend-логики.
 */
export function HistoryModal({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<MissionListItem[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<MissionMemory | null>(null);

  useEffect(() => {
    fetch("/api/memory/missions")
      .then((r) => r.json())
      .then((d) => setList(d.missions ?? []))
      .catch(() => setList([]));
  }, []);

  useEffect(() => {
    if (!openId) return;
    setDetail(null);
    fetch(`/api/memory/missions/${openId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setDetail)
      .catch(() => setDetail(null));
  }, [openId]);

  const statusIcon = (s: string) =>
    s === "completed" ? "✅" : s === "failed" ? "❌" : "⏳";

  return (
    <Modal title="История компании" subtitle="Что OMEMO сделал раньше" onClose={onClose} width={480}>
      {!openId ? (
        <div className="space-y-2">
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
          {list?.map((m) => (
            <button
              key={m.mission_id}
              onClick={() => setOpenId(m.mission_id)}
              className="w-full rounded-md border bg-card p-3 text-left text-sm transition hover:bg-secondary/40"
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="truncate font-medium">
                  {factoryEmoji(m.factory)} {m.goal || m.mission_id}
                </span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">{statusIcon(m.status)} {m.status}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" /> {m.employees.join(" + ") || "—"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {relativeTime(m.created_at)}
                </span>
                {m.has_video && <span className="text-emerald-600">🎬 video</span>}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <button
            onClick={() => setOpenId(null)}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> к списку
          </button>

          {detail === null ? (
            <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Открываю миссию…
            </div>
          ) : (
            <>
              <div>
                <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Заказ</div>
                <div className="rounded-md border bg-secondary/30 p-2">
                  <span className="font-medium">{factoryEmoji(detail.factory)} {detail.goal}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{relativeTime(detail.created_at)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" /> {detail.employees.join(" + ") || "—"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> QA: {detail.metadata?.qa_result ?? "—"} · ревизий:{" "}
                  {detail.metadata?.revisions ?? 0}
                </span>
              </div>

              <div>
                <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Артефакты</div>
                <div className="space-y-1">
                  {detail.artifacts.map((a, i) => (
                    <div key={i} className="rounded border bg-secondary/30 p-1.5 text-xs">
                      <span className="font-medium">{a.kind}</span>
                      {a.created_by && <span className="text-muted-foreground"> · {a.created_by}</span>}
                      {a.uri && <span className="text-muted-foreground"> · {a.uri}</span>}
                    </div>
                  ))}
                </div>
              </div>

              {videoUri(detail) && (
                <div>
                  <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Видео</div>
                  <video controls src={videoUri(detail)!} className="max-h-56 w-full rounded" />
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
