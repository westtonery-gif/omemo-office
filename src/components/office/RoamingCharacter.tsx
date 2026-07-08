"use client";

import { useEffect, useState } from "react";
import { PixelCharacter, type Facing } from "./PixelCharacter";
import { EmotionBubble } from "./EmotionBubble";
import type { Emotion } from "./pixel-status";

export interface Spot {
  x: number;
  y: number;
  facing?: Facing;
}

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
 * Персонаж, который ХОДИТ по комнате: при смене spot плавно перемещается
 * (CSS-transition по left/top), покачивается при ходьбе, поворачивает взгляд
 * по направлению, показывает эмоцию над головой. Для CEO / Room Director.
 */
export function RoamingCharacter({
  seed,
  name,
  role,
  spot,
  emotion = "neutral",
  bubble,
  crown = false,
  suit = true,
  size = 84,
  onClick,
  restPose = "stand",
}: {
  seed: string;
  name: string;
  role: string;
  spot: Spot;
  emotion?: Emotion;
  bubble?: string | null;
  crown?: boolean;
  suit?: boolean;
  size?: number;
  onClick?: () => void;
  restPose?: "stand" | "sit";
}) {
  const [pos, setPos] = useState<Spot>(spot);
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    if (spot.x === pos.x && spot.y === pos.y) return;
    setWalking(true);
    const raf = requestAnimationFrame(() => setPos(spot));
    const t = setTimeout(() => setWalking(false), 1300);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot.x, spot.y]);

  const facing: Facing = spot.facing ?? (spot.x < pos.x ? "left" : spot.x > pos.x ? "right" : "down");

  return (
    <div
      className={
        "absolute z-30 transition-[left,top] duration-[1300ms] ease-linear " +
        (onClick ? "cursor-pointer" : "")
      }
      style={{ left: pos.x, top: pos.y }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      title={onClick ? `${name} · ${role}` : `${name} · ${role}`}
    >
      <div
        className={
          "relative flex flex-col items-center " +
          (onClick ? "transition-transform hover:-translate-y-0.5" : "")
        }
      >
        <div className="relative mb-0.5 flex h-6 items-end justify-center">
          {bubble ? (
            <EmotionBubble text={bubble} tone="neutral" />
          ) : (
            <span className="whitespace-nowrap rounded bg-slate-900/85 px-1.5 py-0.5 text-[10px] font-medium text-slate-100 shadow-sm">
              {name}
            </span>
          )}
        </div>
        <div className="relative">
          {crown && <Crown />}
          <div className={walking ? "anim-walk" : "anim-idle"}>
            <PixelCharacter
              seed={seed}
              emotion={emotion}
              pose={walking ? "walk" : restPose}
              facing={facing}
              size={size}
              suit={suit}
            />
          </div>
        </div>
        <div className="mt-0.5 h-1 rounded-full bg-black/25 blur-[1px]" style={{ width: size * 0.35 }} />
      </div>
    </div>
  );
}
