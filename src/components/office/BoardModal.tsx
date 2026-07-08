"use client";

import { Modal } from "./Modal";
import { MissionBoard } from "./MissionBoard";
import { ActivityFeed } from "@/components/activity-feed";
import { useOffice } from "./office-context";
import { collectResults } from "@/lib/activity";
import { CheckCircle2 } from "lucide-react";

type ResultMeta = {
  factory?: string;
  package?: string;
  workflow_version_ref?: string;
  tasks?: { step: string; agent: string; status: string }[];
};

/** OMEMO Board (клик по доске на стене): Tasks / Missions + артефакты + активность. */
export function BoardModal({ onClose }: { onClose: () => void }) {
  const { events, run } = useOffice();
  const results = run ? collectResults(run) : [];

  return (
    <Modal title="OMEMO Board" subtitle="Tasks / Missions" onClose={onClose} width={460}>
      <div className="flex justify-center">
        <MissionBoard />
      </div>

      {results.length > 0 && (
        <div className="mt-4">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Артефакты</div>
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
                    {r.artifacts.map((a, j) => (
                      <div key={j} className="rounded border bg-secondary/30 p-1.5 text-xs">
                        <span className="font-medium">{a.kind}</span>
                        <span className="text-muted-foreground"> — {a.content}</span>
                      </div>
                    ))}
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
