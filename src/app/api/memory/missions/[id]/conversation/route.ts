import { NextResponse } from "next/server";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Conversation } from "@/lib/conversations";

/**
 * Журнал коммуникации миссии (только чтение). Ищет conversations/<mission_id>.json
 * среди проектов (project_id по mission_id не известен). Нет журнала → пустой список.
 * НЕ чат/real-time — просто отдаём спроецированный core-ом JSON. Защита от traversal.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROJECTS_DIR = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "projects",
);

function findConversation(missionId: string): Conversation | null {
  if (!existsSync(PROJECTS_DIR)) return null;
  const file = `${missionId}.json`;
  for (const project of readdirSync(PROJECTS_DIR)) {
    const target = path.resolve(PROJECTS_DIR, project, "conversations", file);
    // защита от traversal через mission_id
    if (!target.startsWith(PROJECTS_DIR + path.sep)) continue;
    if (!existsSync(target)) continue;
    try {
      const data = JSON.parse(readFileSync(target, "utf-8"));
      if (data && typeof data === "object") return data as Conversation;
    } catch {
      // битый журнал — пропускаем
    }
  }
  return null;
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const conv = findConversation(params.id);
  return NextResponse.json(conv ?? { mission_id: params.id, messages: [] });
}
