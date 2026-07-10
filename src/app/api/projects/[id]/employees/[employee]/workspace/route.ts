import { NextResponse } from "next/server";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { buildWorkspace } from "@/lib/workspace";
import { defaultEmployee, normalizeEmployee } from "@/lib/employees";
import type { MissionMemory } from "@/lib/memory";
import type { Conversation } from "@/lib/conversations";

/**
 * Рабочий стол сотрудника — read-only проекция (память + журналы + миссии).
 * GET /api/projects/<id>/employees/<employee>/workspace → workspace JSON.
 * Читает уже существующие JSON проекта; ничего не пишет. Без БД/LLM/real-time.
 * Слаг проекта — [id] (единый с остальными /api/projects/[id]/...). Traversal-guard.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE = process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage");
const PROJECTS_DIR = path.resolve(STORAGE, "projects");
const MISSIONS_DIR = path.resolve(STORAGE, "memory", "missions");

function readJsonDir<T>(dir: string): T[] {
  if (!existsSync(dir)) return [];
  const out: T[] = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    try {
      const data = JSON.parse(readFileSync(path.join(dir, name), "utf-8"));
      if (data && typeof data === "object") out.push(data as T);
    } catch {
      // битый файл — пропускаем
    }
  }
  return out;
}

export async function GET(_req: Request, { params }: { params: { id: string; employee: string } }) {
  const projectDir = path.resolve(PROJECTS_DIR, params.id);
  if (projectDir !== PROJECTS_DIR && !projectDir.startsWith(PROJECTS_DIR + path.sep)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  // память сотрудника (дефолт, если нет/битый)
  const empFile = path.join(projectDir, "employees", `${params.employee}.json`);
  let employee = defaultEmployee(params.employee);
  if (existsSync(empFile)) {
    try {
      employee = normalizeEmployee(params.employee, JSON.parse(readFileSync(empFile, "utf-8")));
    } catch {
      // битый файл памяти → дефолт
    }
  }

  // миссии проекта + журналы коммуникации проекта
  const missions = readJsonDir<MissionMemory>(MISSIONS_DIR).filter((m) => (m.project_id || "default") === params.id);
  const conversations = readJsonDir<Conversation>(path.join(projectDir, "conversations"));

  return NextResponse.json(buildWorkspace(params.employee, employee, missions, conversations));
}
