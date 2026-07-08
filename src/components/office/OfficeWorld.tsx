"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWorld, type RoomId } from "./world-context";
import { useOffice } from "./office-context";
import { CeoRoom } from "./CeoRoom";
import { DeptRoom } from "./DeptRoom";
import { LobbyRoom } from "./LobbyRoom";
import type { Door } from "./RoomBox";

const IW = 1000;
const IH = 560;
const T = 30;
const FW = IW + 2 * T; // 1060
const FH = IH + 2 * T; // 620

// Комнаты вплотную к лобби (общие стены), без коридоров.
const POS: Record<RoomId, { x: number; y: number }> = {
  lobby: { x: 0, y: 0 },
  ceo: { x: 0, y: -FH },
  smm: { x: -FW, y: 0 },
  video: { x: FW, y: 0 },
  creator: { x: 0, y: FH },
};
const ROOMS: { id: Exclude<RoomId, "lobby">; open: Door[]; label: string }[] = [
  { id: "ceo", open: ["bottom"], label: "👑 CEO Office" },
  { id: "smm", open: ["right"], label: "📱 SMM Office" },
  { id: "video", open: ["left"], label: "🎬 Video Office" },
  { id: "creator", open: ["top"], label: "🎨 Creator Office" },
];

export function OfficeWorld() {
  const { activeRoom, focus } = useWorld();
  const { activeDept } = useOffice();
  const [vp, setVp] = useState({ w: 1200, h: 700 });
  const [cam, setCam] = useState({ cx: 0, cy: 0, zoom: 1 });
  const [animate, setAnimate] = useState(true);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  useEffect(() => {
    const p = POS[activeRoom];
    const fit = Math.min(vp.w / FW, vp.h / FH) * 0.92;
    setAnimate(true);
    setCam({ cx: p.x, cy: p.y, zoom: Math.max(0.4, Math.min(fit, 1.4)) });
  }, [activeRoom, vp.w, vp.h]);

  // Камера сама едет в комнату, которая сейчас выполняет задачу.
  useEffect(() => {
    if (activeDept) focus(activeDept as RoomId);
  }, [activeDept, focus]);

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      setAnimate(false);
      setCam((c) => {
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        const nz = Math.max(0.25, Math.min(2.2, c.zoom * factor));
        const sx = e.clientX - vp.w / 2;
        const sy = e.clientY - vp.h / 2;
        const wx = c.cx + sx / c.zoom;
        const wy = c.cy + sy / c.zoom;
        return { cx: wx - sx / nz, cy: wy - sy / nz, zoom: nz };
      });
    },
    [vp.w, vp.h]
  );

  const onMove = useCallback((e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
    setAnimate(false);
    setCam((c) => ({ ...c, cx: d.cx - dx / c.zoom, cy: d.cy - dy / c.zoom }));
  }, []);

  const onUp = useCallback(() => {
    drag.current = null;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  }, [onMove]);

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy };
    moved.current = false;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (moved.current) {
      e.stopPropagation();
      e.preventDefault();
      moved.current = false;
    }
  };

  const panX = vp.w / 2 - cam.cx * cam.zoom;
  const panY = vp.h / 2 - cam.cy * cam.zoom;

  return (
    <div
      className="fixed inset-0 cursor-grab overflow-hidden active:cursor-grabbing"
      style={{ background: "#0f0c14", touchAction: "none" }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
    >
      <div
        className="absolute left-0 top-0"
        style={{
          transformOrigin: "0 0",
          transform: `translate(${panX}px, ${panY}px) scale(${cam.zoom})`,
          transition: animate ? "transform 700ms ease" : "none",
        }}
      >
        {/* лобби (центр) */}
        <div className="absolute" style={{ left: POS.lobby.x - FW / 2, top: POS.lobby.y - FH / 2 }}>
          <LobbyRoom active={activeRoom === "lobby"} onFocus={() => focus("lobby")} />
          <div className="pointer-events-none absolute left-1/2 -top-8 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-sm font-medium text-slate-100">
            🏢 Lobby
          </div>
        </div>

        {/* комнаты вплотную к лобби */}
        {ROOMS.map((r) => {
          const p = POS[r.id];
          return (
            <div key={r.id} className="absolute" style={{ left: p.x - FW / 2, top: p.y - FH / 2 }}>
              {r.id === "ceo" ? (
                <CeoRoom active={activeRoom === "ceo"} openDoors={r.open} onFocus={() => focus("ceo")} />
              ) : (
                <DeptRoom deptId={r.id} active={activeRoom === r.id} openDoors={r.open} onFocus={() => focus(r.id)} />
              )}
              <div className="pointer-events-none absolute left-1/2 -top-8 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-sm font-medium text-slate-100">
                {r.label}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs text-white/80">
        тащи мышью · колесо — зум · клик по комнате — вход
      </div>
    </div>
  );
}
