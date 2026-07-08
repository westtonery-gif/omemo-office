/**
 * Речевой «пузырь» над персонажем. Показывает реплику текущего состояния.
 */
export function EmotionBubble({ text, tone = "neutral" }: { text: string; tone?: "neutral" | "sky" | "amber" | "red" | "emerald" }) {
  const tones: Record<string, string> = {
    neutral: "bg-card text-foreground border",
    sky: "bg-sky-50 text-sky-800 border-sky-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    red: "bg-red-50 text-red-800 border-red-200",
    emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };
  return (
    <div
      className={`anim-bubble absolute -top-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium shadow-sm ${tones[tone]}`}
    >
      {text}
      <span
        className={`absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r ${tones[tone]}`}
      />
    </div>
  );
}
