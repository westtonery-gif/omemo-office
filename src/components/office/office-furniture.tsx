import Link from "next/link";

/* ==== Крупная мебель (компактная) ==== */

export function Window({ w = 88, h = 56, night = false }: { w?: number; h?: number; night?: boolean }) {
  return (
    <div className="relative rounded-sm ring-[3px] ring-amber-900/50" style={{ width: w, height: h }}>
      {night ? (
        <>
          <div className="absolute inset-0 rounded-sm bg-gradient-to-b from-[#1b2340] to-[#0d1226]" />
          <div className="absolute right-2 top-2 h-3 w-3 rounded-full bg-slate-100/90 shadow-[0_0_8px_rgba(226,232,240,.7)]" />
          <div className="absolute bottom-2 left-2 h-1 w-1 bg-amber-300" />
          <div className="absolute bottom-3 left-4 h-1 w-1 bg-amber-200" />
          <div className="absolute bottom-2 right-3 h-1 w-1 bg-amber-300" />
          <div className="absolute bottom-4 right-6 h-1 w-1 bg-sky-200" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 rounded-sm bg-gradient-to-b from-sky-300 to-sky-100" />
          <div className="absolute left-2 top-2 h-3 w-3 rounded-full bg-yellow-200/90" />
        </>
      )}
      <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-amber-900/40" />
      <div className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 bg-amber-900/40" />
    </div>
  );
}

export function Plant({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 22 30" className="pixelated" aria-hidden>
      <ellipse cx="11" cy="9" rx="9" ry="8" fill="#3f9d5a" />
      <ellipse cx="6" cy="12" rx="5" ry="6" fill="#348a4c" />
      <ellipse cx="16" cy="12" rx="5" ry="6" fill="#48ab63" />
      <rect x="6" y="18" width="10" height="2" fill="#2b6b3a" />
      <path d="M6 20 H16 L14 30 H8 Z" fill="#b96a3a" />
      <rect x="6" y="20" width="10" height="2" fill="#8a4e2a" />
    </svg>
  );
}

export function Bookshelf({ w = 64, h = 86 }: { w?: number; h?: number }) {
  return (
    <svg width={w} height={h} viewBox="0 0 42 55" className="pixelated" aria-hidden>
      <rect x="0" y="0" width="42" height="55" rx="2" fill="#7a4b25" />
      <rect x="3" y="3" width="36" height="14" fill="#5c3618" />
      <rect x="3" y="20" width="36" height="14" fill="#5c3618" />
      <rect x="3" y="37" width="36" height="14" fill="#5c3618" />
      {[3, 20, 37].map((sy) =>
        [0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={`${sy}-${i}`}
            x={5 + i * 6}
            y={sy + 2}
            width={5}
            height={12}
            fill={["#c94f4f", "#4f7fc9", "#4fae7a", "#d1a13a", "#8a5cc9", "#d06ba0"][i % 6]}
          />
        ))
      )}
    </svg>
  );
}

export function Sofa({ w = 108, tone = "teal" }: { w?: number; tone?: "teal" | "rose" }) {
  const c =
    tone === "rose"
      ? { back: "bg-rose-400", seat: "bg-rose-300", arm: "bg-rose-500" }
      : { back: "bg-teal-700", seat: "bg-teal-600", arm: "bg-teal-800" };
  return (
    <div style={{ width: w }} className="relative">
      <div className={"h-7 rounded-t-lg " + c.back} />
      <div className="-mt-2 flex gap-1 px-1">
        <div className={"h-6 flex-1 rounded-md " + c.seat} />
        <div className={"h-6 flex-1 rounded-md " + c.seat} />
      </div>
      <div className="-mt-1 flex justify-between">
        <div className={"h-8 w-3 rounded-md " + c.arm} />
        <div className={"h-8 w-3 rounded-md " + c.arm} />
      </div>
    </div>
  );
}

export function Rug({ w = 210, h = 116 }: { w?: number; h?: number }) {
  return (
    <div style={{ width: w, height: h }} className="rounded-2xl border-4 border-rose-300/60 bg-rose-200/30">
      <div className="m-2 h-[calc(100%-16px)] rounded-xl border-2 border-rose-300/40" />
    </div>
  );
}

export function CeoDesk({ w = 132 }: { w?: number }) {
  return (
    <div style={{ width: w }} className="relative">
      {/* монитор (светится в темноте) */}
      <div className="absolute -top-8 left-5 h-7 w-10 rounded-sm border-2 border-slate-700 bg-slate-800 p-0.5 shadow-[0_0_12px_rgba(56,189,248,.55)]">
        <div className="h-1.5 w-full rounded-sm bg-sky-400/90" />
        <div className="mt-0.5 h-1 w-2/3 rounded-sm bg-sky-400/50" />
      </div>
      {/* столешница */}
      <div className="h-5 rounded-md bg-amber-800 shadow" />
      <div className="mx-2 h-1 rounded-b bg-amber-900" />
      <div className="mt-0.5 flex justify-between px-2">
        <div className="h-7 w-3 bg-amber-900/80" />
        <div className="h-7 w-3 bg-amber-900/80" />
      </div>
    </div>
  );
}

/* ==== Маленькая дверь ==== */

export function RoomDoor({
  id,
  name,
  emoji,
  active = false,
  onFocus,
}: {
  id: string;
  name: string;
  emoji: string;
  active?: boolean;
  onFocus?: () => void;
}) {
  const body = (
    <>
      <div className="whitespace-nowrap rounded-sm bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-medium text-slate-100">
        {emoji} {name}
      </div>
      <div className={"rounded-t-md " + (active ? "anim-door" : "")}>
        <div className="relative h-14 w-10 rounded-t-md border-[3px] border-amber-950 bg-amber-700 transition-colors group-hover:bg-amber-600">
          <div className="absolute inset-1 grid grid-rows-2 gap-1">
            <div className="rounded-sm bg-amber-800/60" />
            <div className="rounded-sm bg-amber-800/60" />
          </div>
          <span className="absolute right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-yellow-300" />
        </div>
      </div>
    </>
  );
  if (onFocus) {
    return (
      <button onClick={onFocus} className="group flex flex-col items-center gap-0.5">
        {body}
      </button>
    );
  }
  return (
    <Link href={`/office/${id}`} className="group flex flex-col items-center gap-0.5">
      {body}
    </Link>
  );
}

/* ==== Мелкий декор (не интерактивный) ==== */

export function Painting({ w = 46, h = 34 }: { w?: number; h?: number }) {
  return (
    <div style={{ width: w, height: h }} className="overflow-hidden rounded-sm border-[3px] border-amber-900/70">
      <div className="relative h-1/2 bg-gradient-to-b from-sky-300 to-sky-100">
        <div className="absolute right-1.5 top-1 h-2 w-2 rounded-full bg-yellow-200" />
      </div>
      <div className="h-1/2 bg-green-500" />
    </div>
  );
}

export function Clock({ size = 28 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size }} className="relative rounded-full border-[3px] border-amber-900 bg-white">
      <span className="absolute left-1/2 top-1/2 h-[32%] w-[2px] origin-bottom -translate-x-1/2 -translate-y-full bg-slate-800" style={{ transform: "translate(-50%,-100%) rotate(-30deg)", transformOrigin: "bottom" }} />
      <span className="absolute left-1/2 top-1/2 h-[42%] w-[2px] origin-bottom -translate-x-1/2 -translate-y-full bg-slate-600" style={{ transform: "translate(-50%,-100%) rotate(60deg)", transformOrigin: "bottom" }} />
      <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-800" />
    </div>
  );
}

export function Lamp() {
  return (
    <div className="relative" style={{ width: 20, height: 30 }}>
      <div className="absolute -top-2 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full bg-amber-300/40 blur-[3px]" />
      <div className="absolute bottom-0 left-1/2 h-1 w-5 -translate-x-1/2 rounded bg-slate-700" />
      <div className="absolute bottom-1 left-1/2 h-5 w-0.5 -translate-x-1/2 bg-slate-600" />
      <div className="absolute top-0 left-1/2 h-3 w-5 -translate-x-1/2 rounded-t-md bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,.7)]" />
    </div>
  );
}

/** Серверная стойка OMEMO (вечерний хаб здания). */
export function Server() {
  return (
    <div className="relative" style={{ width: 46, height: 78 }}>
      <div className="absolute -inset-2 rounded-lg bg-sky-400/10 blur-md" />
      <div className="relative h-full w-full rounded-md border-2 border-slate-700 bg-slate-900 p-1 shadow-lg">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="mb-1 flex items-center gap-1 rounded-sm bg-slate-800 px-1 py-0.5">
            <span className={"h-1 w-1 rounded-full bg-emerald-400 " + (i % 2 ? "animate-pulse" : "")} />
            <span className="h-1 w-1 rounded-full bg-amber-400" />
            <span className="ml-auto h-0.5 w-4 bg-slate-600" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CoffeeCup() {
  return (
    <div className="relative" style={{ width: 12, height: 10 }}>
      <div className="absolute inset-0 rounded-b bg-white ring-1 ring-slate-300" />
      <div className="absolute -right-1 top-1 h-2.5 w-2 rounded-full border-2 border-slate-300" />
      <div className="absolute inset-x-0.5 top-0 h-1 rounded bg-amber-800" />
    </div>
  );
}

export function Papers() {
  return (
    <div className="relative" style={{ width: 16, height: 12 }}>
      <div className="absolute inset-0 rotate-3 rounded-[1px] bg-white ring-1 ring-slate-200" />
      <div className="absolute inset-0 -rotate-2 rounded-[1px] bg-white ring-1 ring-slate-200" />
      <div className="absolute left-1 right-1 top-2 h-[1px] bg-slate-300" />
      <div className="absolute left-1 right-2 top-3.5 h-[1px] bg-slate-300" />
    </div>
  );
}

export function CoffeeTable({ w = 58 }: { w?: number }) {
  return (
    <div style={{ width: w }} className="relative">
      <div className="h-2 rounded bg-amber-700" />
      <div className="mx-2 flex justify-between">
        <div className="h-4 w-1.5 bg-amber-900" />
        <div className="h-4 w-1.5 bg-amber-900" />
      </div>
    </div>
  );
}

export function BooksStack() {
  return (
    <div className="relative" style={{ width: 22, height: 16 }}>
      <div className="absolute bottom-0 h-2 w-full rounded-sm bg-red-600" />
      <div className="absolute bottom-2 h-2 w-5/6 rounded-sm bg-blue-600" />
      <div className="absolute bottom-4 h-2 w-3/4 rounded-sm bg-emerald-600" />
    </div>
  );
}

/** Ресепшн-стойка (центр лобби). */
export function Reception({ w = 180 }: { w?: number }) {
  return (
    <div style={{ width: w }} className="relative">
      <div className="absolute right-4 -top-5 h-6 w-8 rounded-sm border border-slate-700 bg-slate-800 p-0.5 shadow-[0_0_10px_rgba(56,189,248,.5)]">
        <div className="h-1 w-full rounded-sm bg-sky-400/80" />
      </div>
      <div className="h-11 rounded-t-md bg-amber-800 shadow" />
      <div className="h-3 rounded-b bg-amber-950" />
      <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded bg-slate-900/80 px-2 py-0.5 text-[10px] font-medium text-amber-100">
        Reception
      </div>
    </div>
  );
}

/** Табличка-указатель на стене. */
export function WallSign({ text }: { text: string }) {
  return (
    <span className="whitespace-nowrap rounded bg-slate-900/85 px-1.5 py-0.5 text-[10px] font-medium text-amber-200 shadow">
      {text}
    </span>
  );
}

/** Маленькая доска на стене (OMEMO Board object). Клик обрабатывается снаружи. */
export function WallBoardMini() {
  return (
    <div className="relative rounded-sm border-4 border-amber-800 bg-amber-100 shadow-sm" style={{ width: 48, height: 36 }}>
      <div className="absolute left-1 top-1 h-2 w-3 rotate-[-4deg] bg-yellow-300" />
      <div className="absolute right-1 top-2 h-2 w-3 rotate-3 bg-pink-300" />
      <div className="absolute bottom-1 left-2 h-2 w-4 bg-sky-300" />
      <div className="absolute bottom-1 right-1 h-2 w-2 bg-emerald-300" />
    </div>
  );
}
