import { NextResponse } from "next/server";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { sortMissions, toListItem, type MissionMemory } from "@/lib/memory";

/**
 * История компании — список прошлых миссий.
 * Читает <OMEMO_STORAGE_DIR>/memory/missions/*.json (пишет core company_memory).
 * НЕ БД: просто JSON-файлы. Битые файлы молча пропускаются.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DIR = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "memory",
  "missions",
);

export async function GET() {
  if (!existsSync(DIR)) return NextResponse.json({ missions: [] });
  const missions: MissionMemory[] = [];
  for (const name of readdirSync(DIR)) {
    if (!name.endsWith(".json")) continue;
    try {
      const data = JSON.parse(readFileSync(path.join(DIR, name), "utf-8"));
      if (data && typeof data === "object") missions.push(data as MissionMemory);
    } catch {
      // битый файл истории — пропускаем, список не ломаем
    }
  }
  return NextResponse.json({ missions: sortMissions(missions).map(toListItem) });
}
