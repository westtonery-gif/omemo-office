import { NextResponse } from "next/server";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { EMPLOYEE_ROSTER, defaultEmployee, normalizeEmployee, type EmployeeMemory } from "@/lib/employees";

/**
 * Команда проекта — память сотрудников (только чтение, локальный JSON, НЕ БД).
 * GET → память ростера (leo/zed/nova/mia); отсутствует файл → дефолт.
 * Читает <storage>/projects/<id>/employees/<eid>.json. Защита от traversal.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROJECTS_DIR = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "projects",
);

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const dir = path.resolve(PROJECTS_DIR, params.id, "employees");
  if (dir !== PROJECTS_DIR && !dir.startsWith(PROJECTS_DIR + path.sep)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const employees: EmployeeMemory[] = EMPLOYEE_ROSTER.map((id) => {
    const file = path.join(dir, `${id}.json`);
    if (!existsSync(file)) return defaultEmployee(id);
    try {
      return normalizeEmployee(id, JSON.parse(readFileSync(file, "utf-8")));
    } catch {
      return defaultEmployee(id); // битый файл → дефолт (не роняем)
    }
  });
  return NextResponse.json({ employees });
}
