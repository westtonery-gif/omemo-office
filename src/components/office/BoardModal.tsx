"use client";

import { Modal } from "./Modal";
import { MissionBoard } from "./MissionBoard";
import { ActivityFeed } from "@/components/activity-feed";
import { useOffice } from "./office-context";
import { useOfficeUI } from "./office-ui-context";
import { collectResults } from "@/lib/activity";
import { orderChips } from "@/lib/mission";
import { CheckCircle2, ClipboardList, FolderClosed, History, MessagesSquare } from "lucide-react";

type ResultMeta = {
  factory?: string;
  package?: string;
  workflow_version_ref?: string;
  tasks?: { step: string; agent: string; status: string }[];
};

type MediaRef = { type: string; uri: string; metadata?: Record<string, unknown> };

/** Распознать media_ref в content артефакта (voice/visual/video кладут {type,uri} как JSON). */
function parseMediaRef(content: string | undefined): MediaRef | null {
  const s = content?.trim();
  if (!s || s[0] !== "{") return null;
  try {
    const o = JSON.parse(s) as Partial<MediaRef>;
    if (typeof o?.type === "string" && typeof o?.uri === "string" && o.uri.startsWith("/api/media/")) {
      return o as MediaRef;
    }
  } catch {
    // не JSON — обычный текстовый артефакт
  }
  return null;
}

/** Плеер медиа-артефакта: audio/image/video через /api/media (LocalMediaStorage). */
function MediaArtifact({ kind, media }: { kind: string; media: MediaRef }) {
  const provider = typeof media.metadata?.provider === "string" ? media.metadata.provider : null;
  return (
    <div className="rounded border bg-secondary/30 p-1.5 text-xs">
      <div className="mb-1 flex items-center gap-2">
        <span className="font-medium">{kind}</span>
        {provider && (
          <span className="rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground">{provider}</span>
        )}
      </div>
      {media.type === "audio" && <audio controls src={media.uri} className="w-full" />}
      {media.type === "image" && <img src={media.uri} alt={kind} className="max-h-40 rounded" />}
      {media.type === "video" && <video controls src={media.uri} className="max-h-48 w-full rounded" />}
      {!["audio", "image", "video"].includes(media.type) && (
        <a href={media.uri} className="text-muted-foreground underline">
          {media.uri}
        </a>
      )}
    </div>
  );
}

/** OMEMO Board (клик по доске на стене): Tasks / Missions + артефакты + активность. */
export function BoardModal({ onClose }: { onClose: () => void }) {
  const { events, run, order } = useOffice();
  const { open } = useOfficeUI();
  const results = run ? collectResults(run) : [];

  return (
    <Modal title="OMEMO Board" subtitle="Tasks / Missions" onClose={onClose} width={460}>
      <div className="flex justify-center">
        <MissionBoard />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => open({ kind: "projects" })}
          className="flex items-center justify-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium transition hover:bg-secondary/40"
        >
          <FolderClosed className="h-4 w-4" /> Проекты
        </button>
        <button
          onClick={() => open({ kind: "history" })}
          className="flex items-center justify-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium transition hover:bg-secondary/40"
        >
          <History className="h-4 w-4" /> История компании
        </button>
        <button
          onClick={() => open({ kind: "comms" })}
          className="col-span-2 flex items-center justify-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium transition hover:bg-secondary/40"
        >
          <MessagesSquare className="h-4 w-4" /> Коммуникация сотрудников
        </button>
      </div>

      {order && (
        <div className="mt-4">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Заказ</div>
          <div className="rounded-md border bg-secondary/30 p-3 text-sm">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
              <ClipboardList className="h-3.5 w-3.5 text-sky-600" />
              <span className="font-medium">{order.goal}</span>
              <code className="ml-auto text-muted-foreground">{order.factory}</code>
            </div>
            {orderChips(order).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {orderChips(order).map((c, i) => (
                  <span key={i} className="rounded-full border bg-card px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-4">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Производство</div>
          <div className="space-y-2">
            {results.map((r, i) => {
              const md = (r.metadata ?? {}) as ResultMeta;
              const header = md.package ? `🎬 ${md.package}` : r.artifacts[0]?.kind ?? "artifact";
              return (
                <div key={i} className="rounded-md border p-3 text-sm">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="font-medium">{header}</span>
                    <code className="ml-auto text-muted-foreground">{md.factory ?? ""}</code>
                  </div>
                  {md.tasks && md.tasks.length > 0 && (
                    <div className="mb-1.5 text-[11px] text-muted-foreground">
                      линия: {md.tasks.map((t) => t.agent).join(" → ")}
                    </div>
                  )}
                  <div className="space-y-1">
                    {r.artifacts.map((a, j) => {
                      const media = parseMediaRef(a.content);
                      return media ? (
                        <MediaArtifact key={j} kind={a.kind ?? "media"} media={media} />
                      ) : (
                        <div key={j} className="rounded border bg-secondary/30 p-1.5 text-xs">
                          <span className="font-medium">{a.kind}</span>
                          <span className="text-muted-foreground"> — {a.content}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4">
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Activity</div>
        <ActivityFeed events={events} />
      </div>
    </Modal>
  );
}
