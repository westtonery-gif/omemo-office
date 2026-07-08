import Link from "next/link";

/**
 * Дверь в отдел. Клик → /office/departments/[id].
 * active === true (директор делегирует в этот отдел) → свечение + «влетающая» задача.
 */
export function OfficeDoor({
  deptId,
  name,
  emoji,
  active = false,
}: {
  deptId: string;
  name: string;
  emoji: string;
  active?: boolean;
}) {
  return (
    <Link href={`/office/departments/${deptId}`} className="group flex flex-col items-center gap-1.5">
      <div className="text-[11px] font-medium text-muted-foreground">
        <span className="mr-1">🚪</span>
        {emoji} {name}
      </div>
      <div className={"relative rounded-t-lg " + (active ? "anim-door" : "")}>
        <div className="relative h-20 w-14 rounded-t-lg border-4 border-amber-900 bg-amber-700 transition-colors group-hover:bg-amber-600">
          <div className="absolute inset-1.5 grid grid-rows-2 gap-1.5">
            <div className="rounded-sm border border-amber-900/40 bg-amber-800/50" />
            <div className="rounded-sm border border-amber-900/40 bg-amber-800/50" />
          </div>
          <span className="absolute right-1.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-yellow-300" />
        </div>
        {active && (
          <span
            className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-sm border border-sky-300 bg-sky-100 px-1 text-[9px] font-medium text-sky-800"
            style={
              {
                animation: "ticket-fly 1.1s ease-in infinite",
                "--tx": "0px",
                "--ty": "28px",
              } as React.CSSProperties
            }
          >
            task
          </span>
        )}
      </div>
    </Link>
  );
}
