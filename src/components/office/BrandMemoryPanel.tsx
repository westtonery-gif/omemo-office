"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { emptyBrand, joinList, parseList, type Brand } from "@/lib/brand";
import { Check, Loader2 } from "lucide-react";

/**
 * Brand Memory проекта — простое редактирование контекста бренда (имя, описание,
 * аудитория, тон, правила). successful_patterns — только чтение (их дописывает core
 * после удачных миссий). Минимальный UI, только чтение/запись brand.json.
 */
const field = "w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const label = "mb-1 block text-xs font-medium text-muted-foreground";

export function BrandMemoryPanel({ projectId }: { projectId: string }) {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [audienceText, setAudienceText] = useState("");
  const [rulesText, setRulesText] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/projects/${projectId}/brand`)
      .then((r) => r.json())
      .then((b: Brand) => {
        setBrand(b);
        setAudienceText(joinList(b.target_audience));
        setRulesText(joinList(b.rules));
      })
      .catch(() => setBrand(emptyBrand()));
  }, [projectId]);

  if (brand === null) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Загружаю бренд…
      </div>
    );
  }

  const set = <K extends keyof Brand>(k: K, v: Brand[K]) => setBrand({ ...brand, [k]: v });

  const save = async () => {
    setSaving(true);
    setSaved(false);
    // successful_patterns не редактируем — сохраняем как есть (их пишет core).
    const payload: Brand = {
      ...brand,
      target_audience: parseList(audienceText),
      rules: parseList(rulesText),
    };
    try {
      const res = await fetch(`/api/projects/${projectId}/brand`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const b: Brand = await res.json();
      setBrand(b);
      setSaved(true);
    } catch {
      // сеть — тихо остаёмся с текущим стейтом
    }
    setSaving(false);
  };

  return (
    <div className="space-y-3">
      <div>
        <label className={label}>Название бренда</label>
        <input value={brand.brand_name} onChange={(e) => set("brand_name", e.target.value)} className={field} placeholder="Напр.: Inuvolit" />
      </div>
      <div>
        <label className={label}>Описание</label>
        <textarea value={brand.description} onChange={(e) => set("description", e.target.value)} rows={2} className={field} />
      </div>
      <div>
        <label className={label}>Аудитория (по строке на пункт)</label>
        <textarea value={audienceText} onChange={(e) => setAudienceText(e.target.value)} rows={2} className={field} placeholder="45+&#10;активные пенсионеры" />
      </div>
      <div>
        <label className={label}>Тон</label>
        <input value={brand.tone} onChange={(e) => set("tone", e.target.value)} className={field} placeholder="expert / friendly / viral" />
      </div>
      <div>
        <label className={label}>Правила (по строке на пункт)</label>
        <textarea value={rulesText} onChange={(e) => setRulesText(e.target.value)} rows={3} className={field} placeholder="не обещать лечение&#10;без агрессивных продаж" />
      </div>

      {brand.successful_patterns.length > 0 && (
        <div>
          <label className={label}>Удачные паттерны (пишет OMEMO после миссий)</label>
          <ul className="space-y-1">
            {brand.successful_patterns.map((p, i) => (
              <li key={i} className="rounded border bg-secondary/30 p-1.5 text-xs text-muted-foreground">✅ {p}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button onClick={save} disabled={saving} variant="accent" size="sm">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Сохранить
        </Button>
        {saved && <span className="text-xs text-emerald-600">сохранено</span>}
      </div>
    </div>
  );
}
