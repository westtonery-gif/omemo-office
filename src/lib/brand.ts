/**
 * Brand Memory — контекст бренда проекта (office-сторона).
 *
 * Зеркало brand.json, который читает/пишет core (company_brand). Чистые хелперы без
 * React/Next: пустой дефолт, нормализация, парсинг списков из textarea. Это НЕ
 * RAG/embeddings/БД — просто локальный JSON-контекст проекта.
 */

export interface Brand {
  brand_name: string;
  description: string;
  target_audience: string[];
  tone: string;
  rules: string[];
  successful_patterns: string[];
}

export function emptyBrand(): Brand {
  return { brand_name: "", description: "", target_audience: [], tone: "", rules: [], successful_patterns: [] };
}

/** Привести произвольные данные к схеме Brand (строки/списки), лишнее отбросить. */
export function normalizeBrand(data: unknown): Brand {
  const b = emptyBrand();
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const k of ["brand_name", "description", "tone"] as const) {
      if (typeof d[k] === "string") b[k] = d[k] as string;
    }
    for (const k of ["target_audience", "rules", "successful_patterns"] as const) {
      if (Array.isArray(d[k])) b[k] = (d[k] as unknown[]).map((x) => String(x));
    }
  }
  return b;
}

/** textarea (по строке на пункт) → массив без пустых строк. */
export function parseList(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** массив → textarea (по строке на пункт). */
export function joinList(list: string[]): string {
  return (list ?? []).join("\n");
}
