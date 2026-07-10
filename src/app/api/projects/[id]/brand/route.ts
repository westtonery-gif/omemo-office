import { NextResponse } from "next/server";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { emptyBrand, normalizeBrand } from "@/lib/brand";

/**
 * Brand Memory проекта — контекст бренда (локальный JSON, НЕ БД/RAG).
 * GET → brand.json проекта (пустой дефолт, если нет). PUT → сохранить.
 * Пишет <storage>/projects/<id>/brand.json. Защита от traversal.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROJECTS_DIR = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "projects",
);

function brandPath(id: string): string | null {
  const dir = path.resolve(PROJECTS_DIR, id);
  if (dir !== PROJECTS_DIR && !dir.startsWith(PROJECTS_DIR + path.sep)) return null; // traversal
  return path.join(dir, "brand.json");
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const file = brandPath(params.id);
  if (!file) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!existsSync(file)) return NextResponse.json(emptyBrand());
  try {
    return NextResponse.json(normalizeBrand(JSON.parse(readFileSync(file, "utf-8"))));
  } catch {
    return NextResponse.json(emptyBrand()); // битый файл → пустой дефолт (не роняем)
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const file = brandPath(params.id);
  if (!file) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    // пустое/битое тело → пустой бренд
  }
  const brand = normalizeBrand(body);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(brand, null, 2), "utf-8");
  return NextResponse.json(brand);
}
