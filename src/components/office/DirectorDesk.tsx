import { PixelCharacter, type Pose } from "./PixelCharacter";
import { EmotionBubble } from "./EmotionBubble";
import type { Emotion } from "./pixel-status";

export type DirectorState = "idle" | "thinking" | "planning" | "delegating" | "done";

const STATE: Record<DirectorState, { bubble: string | null; emotion: Emotion; pose: Pose; anim: string }> = {
  idle: { bubble: null, emotion: "neutral", pose: "stand", anim: "anim-idle" },
  thinking: { bubble: "Думаю…", emotion: "focused", pose: "walk", anim: "anim-walk" },
  planning: { bubble: "Планирую у доски…", emotion: "focused", pose: "stand", anim: "" },
  delegating: { bubble: "Задачи → отделам", emotion: "focused", pose: "stand", anim: "" },
  done: { bubble: "Отчёт готов!", emotion: "happy", pose: "stand", anim: "anim-celebrate" },
};

function Crown() {
  return (
    <svg width={22} height={11} viewBox="0 0 12 6" className="pixelated absolute -top-3 left-1/2 -translate-x-1/2" aria-hidden>
      <rect x={0} y={3} width={12} height={3} fill="#f5c518" />
      <rect x={0} y={0} width={2} height={4} fill="#f5c518" />
      <rect x={5} y={1} width={2} height={3} fill="#f5c518" />
      <rect x={10} y={0} width={2} height={4} fill="#f5c518" />
      <rect x={0} y={2} width={12} height={1} fill="#d4a017" />
    </svg>
  );
}

/**
 * Стол директора: пиксельный персонаж-руководитель + табличка с именем.
 * state управляет анимацией/репликой (для CEO — thinking/planning/delegating).
 */
export function DirectorDesk({
  name,
  role,
  seed,
  crown = false,
  state = "idle",
  size = 88,
}: {
  name: string;
  role: string;
  seed: string;
  crown?: boolean;
  state?: DirectorState;
  size?: number;
}) {
  const s = STATE[state];
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-6 w-full">
        {s.bubble && <EmotionBubble text={s.bubble} tone={state === "done" ? "emerald" : "neutral"} />}
      </div>
      <div className="relative">
        {crown && <Crown />}
        <div className={s.anim}>
          <PixelCharacter seed={seed} emotion={s.emotion} pose={s.pose} size={size} suit />
        </div>
      </div>
      <div className="mt-1 rounded-sm bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-100">{name}</div>
      <div className="text-[11px] text-muted-foreground">{role}</div>
    </div>
  );
}
