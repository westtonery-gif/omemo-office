"use client";

import type { ReactNode } from "react";

/**
 * Комната здания: интерьер (children) в рамке из 4 стен, по ОДНОЙ двери на
 * стену. Дверь к коридору — открыта (проём), остальные — закрыты. Неактивная
 * комната = свет выключен (тёмный оверлей), но агенты видны; клик → войти.
 */
export type Door = "top" | "bottom" | "left" | "right";
const T = 30; // толщина стены
const DOOR = 120; // проём двери

export function RoomBox({
  width = 1000,
  height = 560,
  active,
  openDoors = ["bottom"],
  onFocus,
  children,
}: {
  width?: number;
  height?: number;
  active: boolean;
  openDoors?: Door[];
  onFocus: () => void;
  children: ReactNode;
}) {
  const isOpen = (d: Door) => openDoors.includes(d);
  const FW = width + T * 2;
  const FH = height + T * 2;
  const wall = "#211c18";
  const seg = (style: React.CSSProperties) => (
    <div className="absolute" style={{ background: wall, ...style }} />
  );
  const door = (style: React.CSSProperties) => (
    <div className="absolute" style={{ background: "#7a4b25", boxShadow: "inset 0 0 0 2px #4a2f1b", ...style }}>
      <span className="absolute h-1.5 w-1.5 rounded-full bg-yellow-300" style={{ right: 3, top: "50%" }} />
    </div>
  );

  return (
    <div className="relative" style={{ width: FW, height: FH }}>
      {/* интерьер */}
      <div className="absolute overflow-hidden" style={{ left: T, top: T, width, height }}>
        {children}
        {!active && (
          <button
            onClick={onFocus}
            className="group absolute inset-0 z-40 bg-[#05040c]/62 transition hover:bg-[#05040c]/45"
            aria-label="Войти в комнату"
          >
            <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 opacity-0 transition group-hover:opacity-100">
              Войти →
            </span>
          </button>
        )}
      </div>

      {/* стены с центральными проёмами */}
      {seg({ left: 0, top: 0, width: (FW - DOOR) / 2, height: T })}
      {seg({ right: 0, top: 0, width: (FW - DOOR) / 2, height: T })}
      {seg({ left: 0, bottom: 0, width: (FW - DOOR) / 2, height: T })}
      {seg({ right: 0, bottom: 0, width: (FW - DOOR) / 2, height: T })}
      {seg({ left: 0, top: 0, width: T, height: (FH - DOOR) / 2 })}
      {seg({ left: 0, bottom: 0, width: T, height: (FH - DOOR) / 2 })}
      {seg({ right: 0, top: 0, width: T, height: (FH - DOOR) / 2 })}
      {seg({ right: 0, bottom: 0, width: T, height: (FH - DOOR) / 2 })}

      {/* закрытые двери (открыт — только проём к лобби) */}
      {!isOpen("top") && door({ left: (FW - DOOR) / 2, top: 3, width: DOOR, height: T - 5 })}
      {!isOpen("bottom") && door({ left: (FW - DOOR) / 2, bottom: 3, width: DOOR, height: T - 5 })}
      {!isOpen("left") && door({ left: 3, top: (FH - DOOR) / 2, width: T - 5, height: DOOR })}
      {!isOpen("right") && door({ right: 3, top: (FH - DOOR) / 2, width: T - 5, height: DOOR })}
    </div>
  );
}
