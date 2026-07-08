import type { ActivityEvent, ActivityKind } from "@/lib/activity";
import { ClipboardList, Building2, Hammer, FileCheck2, CheckCircle2, Activity } from "lucide-react";

const META: Record<ActivityKind, { Icon: typeof Activity; ring: string; dot: string }> = {
  assigned: { Icon: ClipboardList, ring: "bg-primary/10 text-primary", dot: "bg-primary" },
  department_started: { Icon: Building2, ring: "bg-sky-100 text-sky-700", dot: "bg-sky-500" },
  agent_working: { Icon: Hammer, ring: "bg-sky-100 text-sky-700", dot: "bg-sky-500" },
  artifact_created: { Icon: FileCheck2, ring: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  completed: { Icon: CheckCircle2, ring: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
};

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
        <Activity className="h-5 w-5" />
        Лента пуста. Нажмите <span className="font-medium text-foreground">Start Mission</span> —
        и здесь пойдёт живая активность команды.
      </div>
    );
  }

  return (
    <ol className="space-y-0">
      {events.map((e, i) => {
        const { Icon, ring, dot } = META[e.kind];
        const last = i === events.length - 1;
        return (
          <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
            {/* connector */}
            {i < events.length - 1 && (
              <span className="absolute left-[15px] top-8 h-full w-px bg-border" aria-hidden />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${ring}`}
            >
              <Icon className="h-4 w-4" />
              {last && (
                <span className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ${dot} animate-ping`} />
              )}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="text-sm font-medium leading-tight">{e.title}</div>
              <div className="truncate text-xs text-muted-foreground">{e.detail}</div>
            </div>
            {last && <span className="pt-1 text-[11px] font-medium text-accent">just now</span>}
          </li>
        );
      })}
    </ol>
  );
}
