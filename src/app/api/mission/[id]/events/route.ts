import { NextResponse } from "next/server";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { projectEvents, type HistoryEvent } from "@/lib/events";

/**
 * События миссии для live-визуализации (polling, БЕЗ WebSocket/real-time).
 * GET /api/mission/<id>/events → события, спроецированные из сохранённой миссии
 * (memory/missions/<id>.json → timeline). Только чтение; ничего не пишет.
 * Live-прогон офис проецирует на клиенте из свежего MissionRun; этот роут — реплей.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MISSIONS_DIR = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "memory",
  "missions",
);

type Timeline = { ts?: number; step?: string; signal?: string | null }[];

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const target = path.resolve(MISSIONS_DIR, `${params.id}.json`);
  if (target !== MISSIONS_DIR && !target.startsWith(MISSIONS_DIR + path.sep)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!existsSync(target)) {
    return NextResponse.json({ mission_id: params.id, status: "unknown", events: [] });
  }
  let summary: { status?: string; timeline?: Timeline; artifacts?: { kind?: string; uri?: string }[] } = {};
  try {
    summary = JSON.parse(readFileSync(target, "utf-8"));
  } catch {
    return NextResponse.json({ mission_id: params.id, status: "unknown", events: [] });
  }

  // timeline (шаги завершения) → псевдо-history для общей проекции
  const history: HistoryEvent[] = (summary.timeline ?? []).map((t) => ({
    type: "step_finished",
    node: t.step,
    signal: t.signal,
    ts: t.ts,
  }));
  const videoUri = (summary.artifacts ?? []).find((a) => a.kind === "video" && a.uri)?.uri ?? null;

  return NextResponse.json({
    mission_id: params.id,
    status: summary.status ?? "unknown",
    events: projectEvents(history, { videoUri }),
  });
}
