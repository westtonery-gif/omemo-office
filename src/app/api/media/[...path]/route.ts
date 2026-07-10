import { NextResponse } from "next/server";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

/**
 * Раздача медиа-артефактов из хранилища (LocalMediaStorage).
 * uri вида /api/media/<mission>/<file> → <OMEMO_STORAGE_DIR>/artifacts/<mission>/<file>.
 * Только ЧТЕНИЕ файлов; никаких TTS/image/video провайдеров. Защита от traversal.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROOT = path.resolve(
  process.env.OMEMO_STORAGE_DIR || path.resolve(process.cwd(), "..", "omemo-storage"),
  "artifacts",
);

const CONTENT_TYPE: Record<string, string> = {
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm",
};

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const target = path.resolve(ROOT, ...(params.path ?? []));
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!existsSync(target) || !statSync(target).isFile()) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const data = readFileSync(target);
  const ct = CONTENT_TYPE[path.extname(target).toLowerCase()] ?? "application/octet-stream";
  return new NextResponse(new Uint8Array(data), { status: 200, headers: { "content-type": ct } });
}
