"use client";

import { useEffect, useState } from "react";
import { factoryEmoji, relativeTime, videoUri, type MissionListItem, type MissionMemory } from "@/lib/memory";
import { groupMessages, type Conversation } from "@/lib/conversations";
import { CheckCircle2, Clock, Loader2, MessagesSquare, Users } from "lucide-react";

/** Карточка миссии в списке истории (переиспользуется History/Projects). */
export function MissionCard({ item, onOpen }: { item: MissionListItem; onOpen: (id: string) => void }) {
  const statusIcon = item.status === "completed" ? "✅" : item.status === "failed" ? "❌" : "⏳";
  return (
    <button
      onClick={() => onOpen(item.mission_id)}
      className="w-full rounded-md border bg-card p-3 text-left text-sm transition hover:bg-secondary/40"
    >
      <div className="mb-1 flex items-center gap-2">
        <span className="truncate font-medium">
          {factoryEmoji(item.factory)} {item.goal || item.mission_id}
        </span>
        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
          {statusIcon} {item.status}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Users className="h-3 w-3" /> {item.employees.join(" + ") || "—"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" /> {relativeTime(item.created_at)}
        </span>
        {item.has_video && <span className="text-emerald-600">🎬 video</span>}
      </div>
    </button>
  );
}

/** Детали одной миссии из памяти: заказ, участники, QA, артефакты, video-плеер. */
export function MissionDetail({ id }: { id: string }) {
  const [detail, setDetail] = useState<MissionMemory | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    let ok = true;
    setDetail(null);
    setConversation(null);
    fetch(`/api/memory/missions/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => ok && setDetail(d))
      .catch(() => ok && setDetail(null));
    fetch(`/api/memory/missions/${id}/conversation`)
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => ok && setConversation(c))
      .catch(() => ok && setConversation(null));
    return () => {
      ok = false;
    };
  }, [id]);

  if (detail === null) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Открываю миссию…
      </div>
    );
  }

  return (
    <div className="space-y-3 text-sm">
      <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Заказ</div>
        <div className="rounded-md border bg-secondary/30 p-2">
          <span className="font-medium">
            {factoryEmoji(detail.factory)} {detail.goal}
          </span>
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

      {conversation && conversation.messages.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <MessagesSquare className="h-3.5 w-3.5" /> Обсуждение команды
          </div>
          <div className="space-y-1.5">
            {groupMessages(conversation.messages).map((g, i) => (
              <div key={i} className="rounded-md border bg-secondary/30 p-2">
                <div className="mb-0.5 text-xs font-medium">
                  {g.icon} {g.name}
                </div>
                {g.messages.map((m, j) => (
                  <div key={j} className="text-xs text-muted-foreground">
                    {m.message}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
