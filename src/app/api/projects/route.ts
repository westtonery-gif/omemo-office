import { NextResponse } from "next/server";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildProjects, slugify, type StoredProject } from "@/lib/projects";
import { toListItem, type MissionListItem, type MissionMemory } from "@/lib/memory";

/**
 * Проекты компании — папки, объединяющие миссии (локальный JSON, НЕ БД/CRM).
 * GET  → список проектов (файлы + встреченные в миссиях + default), со статистикой.
 * POST → создать проект {name, description}. Пишет <storage>/projects/<id>/project.json.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE = process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage");
const PROJECTS_DIR = path.resolve(STORAGE, "projects");
const MISSIONS_DIR = path.resolve(STORAGE, "memory", "missions");

function readStoredProjects(): StoredProject[] {
  if (!existsSync(PROJECTS_DIR)) return [];
  const out: StoredProject[] = [];
  for (const name of readdirSync(PROJECTS_DIR)) {
    const file = path.join(PROJECTS_DIR, name, "project.json");
    if (!existsSync(file)) continue;
    try {
      const data = JSON.parse(readFileSync(file, "utf-8"));
      if (data && typeof data === "object" && typeof data.id === "string") out.push(data as StoredProject);
    } catch {
      // битый project.json — пропускаем
    }
  }
  return out;
}

function readMissionItems(): MissionListItem[] {
  if (!existsSync(MISSIONS_DIR)) return [];
  const out: MissionListItem[] = [];
  for (const name of readdirSync(MISSIONS_DIR)) {
    if (!name.endsWith(".json")) continue;
    try {
      const data = JSON.parse(readFileSync(path.join(MISSIONS_DIR, name), "utf-8"));
      if (data && typeof data === "object") out.push(toListItem(data as MissionMemory));
    } catch {
      // битый файл истории — пропускаем
    }
  }
  return out;
}

export async function GET() {
  return NextResponse.json({ projects: buildProjects(readStoredProjects(), readMissionItems()) });
}

export async function POST(req: Request) {
  let name = "";
  let description = "";
  try {
    const body = await req.json();
    name = typeof body?.name === "string" ? body.name.trim() : "";
    description = typeof body?.description === "string" ? body.description : "";
  } catch {
    // тело не JSON
  }
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });

  const id = slugify(name);
  const dir = path.join(PROJECTS_DIR, id);
  const file = path.join(dir, "project.json");
  if (!existsSync(file)) {
    const data = {
      id,
      name,
      created_at: new Date().toISOString(),
      description,
      stats: { missions: 0, videos: 0 },
    };
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
  }
  // Возвращаем актуальный проект (со статистикой из миссий).
  const project = buildProjects(readStoredProjects(), readMissionItems()).find((p) => p.id === id);
  return NextResponse.json(project ?? { id, name, stats: { missions: 0, videos: 0 } });
}
