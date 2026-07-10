import { NextResponse } from "next/server";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

/**
 * История компании — одна прошлая миссия целиком (заказ, участники, таймлайн,
 * артефакты, video uri). Читает <OMEMO_STORAGE_DIR>/memory/missions/<id>.json.
 * Защита от traversal; битый/отсутствующий файл → 404.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DIR = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "memory",
  "missions",
);

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const target = path.resolve(DIR, `${params.id}.json`);
  if (target !== DIR && !target.startsWith(DIR + path.sep)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!existsSync(target) || !statSync(target).isFile()) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  try {
    return NextResponse.json(JSON.parse(readFileSync(target, "utf-8")));
  } catch {
    return NextResponse.json({ error: "corrupted" }, { status: 404 });
  }
}
