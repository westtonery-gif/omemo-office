"use client";

import { PixelCharacter } from "./PixelCharacter";
import { EmotionBubble } from "./EmotionBubble";
import { statusBubble, statusEmotion, type PixelStatus } from "./pixel-status";
import type { Employee } from "@/lib/company";

type Tone = "neutral" | "sky" | "amber" | "red" | "emerald";
const bubbleTone = (s: PixelStatus): Tone =>
  s === "working" ? "sky" : s === "waiting_review" ? "amber" : s === "error" ? "red" : s === "completed" ? "emerald" : "neutral";

/**
 * AI-исполнитель в комнате (референс-стиль): маленький спрайт за столом с
 * ноутбуком, тёмная пилюля-имя над головой, эмоция при работе. Клик → профиль.
 * Использует PixelCharacter (не меняем его). Web-UI в комнате нет.
 */
export function RoomWorker({
  employee,
  status,
  onClick,
  size = 42,
}: {
  employee: Employee;
  status?: PixelStatus;
  onClick?: () => void;
  size?: number;
}) {
  const st: PixelStatus = status ?? employee.status;
  const emotion = statusEmotion(st);
  const bubble = statusBubble(st, employee.role);
  const working = st === "working";

  return (
    <div
      className="relative flex cursor-pointer flex-col items-center transition-transform hover:-translate-y-0.5"
      onClick={onClick}
      role="button"
      title={`${employee.name} · ${employee.role}`}
    >
      <div className="relative mb-0.5 flex h-6 items-end justify-center">
        {bubble ? (
          <EmotionBubble text={bubble} tone={bubbleTone(st)} />
        ) : (
          <span className="whitespace-nowrap rounded bg-slate-900/85 px-1.5 py-0.5 text-[10px] font-medium text-slate-100 shadow-sm">
            {employee.name}
          </span>
        )}
      </div>

      <div className="relative">
        <div className={working ? "anim-idle" : st === "available" ? "anim-idle" : ""}>
          <PixelCharacter seed={employee.id} emotion={emotion} pose="sit" size={size} />
        </div>
        {/* стол с ноутбуком спереди */}
        <div className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2">
          <div
            className={
              "mx-auto mb-0.5 h-3 w-5 rounded-t-sm border border-slate-700 bg-slate-800 shadow-[0_0_8px_rgba(56,189,248,.5)] " +
              (working ? "anim-screen" : "")
            }
          >
            <div className="mx-0.5 mt-0.5 h-1 w-3 rounded-sm bg-sky-400/90" />
          </div>
          <div className="h-2 w-14 rounded-sm bg-amber-800" />
        </div>
      </div>

      <div className="mt-0.5 h-1 w-5 rounded-full bg-black/25 blur-[1px]" />
    </div>
  );
}
