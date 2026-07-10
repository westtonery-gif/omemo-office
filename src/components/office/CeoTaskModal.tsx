"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import { Button } from "@/components/ui/button";
import { useOffice } from "./office-context";
import { CEO } from "@/lib/company";
import {
  DURATION_OPTIONS,
  FACTORY_OPTIONS,
  PLATFORM_OPTIONS,
  STYLE_OPTIONS,
  isSubmittable,
  type FactoryKind,
  type MissionInput,
} from "@/lib/mission";
import { Rocket } from "lucide-react";

/**
 * CEO task modal — структурированная постановка задачи (Human → Director).
 * Заменяет свободный чат: человек выбирает тип/платформу/стиль/длину, жмёт «Запустить
 * производство» → startMission(payload). Реально работает video; остальные типы — заглушки.
 * Никакой backend-логики/агентов: собираем MissionInput и отдаём существующей механике.
 */
const field = "w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const label = "mb-1 block text-xs font-medium text-muted-foreground";

export function CeoTaskModal({ onClose }: { onClose: () => void }) {
  const { startMission, running } = useOffice();
  const [goal, setGoal] = useState("");
  const [factory, setFactory] = useState<FactoryKind>("video");
  const [platform, setPlatform] = useState<string>(PLATFORM_OPTIONS[0].value);
  const [style, setStyle] = useState<string>(STYLE_OPTIONS[0].value);
  const [duration, setDuration] = useState<number>(DURATION_OPTIONS[0]);

  const isVideo = factory === "video";
  const canSubmit = isSubmittable(goal) && isVideo && !running;

  const submit = () => {
    if (!canSubmit) return;
    const input: MissionInput = isVideo
      ? { factory, goal: goal.trim(), constraints: { platform, style, duration_sec: duration } }
      : { factory, goal: goal.trim() };
    startMission(input);
    onClose(); // закрываем окно — человек видит, как офис берёт заказ в производство
  };

  return (
    <Modal title={`${CEO.name} · CEO`} subtitle="Постановка задачи · Human → Director" onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className={label}>Название задачи / цель</label>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            rows={2}
            placeholder="Напр.: эко-кружка для кофе, аудитория 25–40"
            className={field}
          />
        </div>

        <div>
          <label className={label}>Тип задачи</label>
          <select value={factory} onChange={(e) => setFactory(e.target.value as FactoryKind)} className={field}>
            {FACTORY_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
                {f.ready ? "" : " (скоро)"}
              </option>
            ))}
          </select>
          {!isVideo && (
            <p className="mt-1 text-xs text-amber-600">Пока реально работает только <b>video</b>.</p>
          )}
        </div>

        {isVideo && (
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={label}>Платформа</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={field}>
                {PLATFORM_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Стиль</label>
              <select value={style} onChange={(e) => setStyle(e.target.value)} className={field}>
                {STYLE_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Длина</label>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className={field}>
                {DURATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} сек
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <Button onClick={submit} disabled={!canSubmit} variant="accent" size="sm" className="w-full">
          <Rocket className="h-4 w-4" />
          {running ? "Производство идёт…" : "Запустить производство"}
        </Button>
      </div>
    </Modal>
  );
}
