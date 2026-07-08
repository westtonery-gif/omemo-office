import type { Emotion } from "./pixel-status";

/**
 * Пиксельный человечек — чистый SVG-компонент (не картинка, не canvas).
 * Палитра детерминирована из seed; лицо зависит от emotion; поза — от pose.
 * Анимации навешиваются снаружи (WalkingAnimation / WorkAnimation / PixelAgent)
 * через CSS-классы.
 */

const HAIR = ["#2b2320", "#6b4423", "#111111", "#8a5a2b", "#b5651d", "#d9b370", "#4a2f1b"];
const SHIRT = ["#2f6fed", "#e2574c", "#2fb37a", "#7c5cf0", "#f59e0b", "#ec4899", "#0ea5e9", "#14b8a6"];
const SKIN = ["#f2c9a0", "#e7b48a", "#cf9b6c", "#b07a4e"];
const PANTS = ["#3a4a5a", "#4a3a2a", "#33415c", "#2f3e46"];

function h32(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type Pose = "stand" | "sit" | "walk";
export type Facing = "down" | "left" | "right";

export function PixelCharacter({
  seed,
  emotion = "neutral",
  pose = "stand",
  size = 72,
  suit = false,
  facing = "down",
}: {
  seed: string;
  emotion?: Emotion;
  pose?: Pose;
  size?: number;
  suit?: boolean;
  facing?: Facing;
}) {
  const eyeShift = facing === "left" ? -1 : facing === "right" ? 1 : 0;
  const h = h32(seed);
  const skin = SKIN[h % SKIN.length];
  const hair = HAIR[(h >> 3) % HAIR.length];
  const shirt = suit ? "#334155" : SHIRT[(h >> 7) % SHIRT.length];
  const pants = suit ? "#1e293b" : PANTS[(h >> 11) % PANTS.length];
  const eye = "#26221f";
  const mouth = "#9c5a4a";
  const showLegs = pose !== "sit";
  const w = Math.round((size * 16) / 24);

  return (
    <svg
      width={w}
      height={size}
      viewBox="0 0 16 24"
      shapeRendering="crispEdges"
      className="pixelated overflow-visible"
      role="img"
      aria-label={`character ${seed}`}
    >
      {/* hair */}
      <rect x={4} y={1} width={8} height={2} fill={hair} />
      <rect x={4} y={3} width={1} height={3} fill={hair} />
      <rect x={11} y={3} width={1} height={3} fill={hair} />
      {/* head */}
      <rect x={4} y={2} width={8} height={7} fill={skin} />
      {/* face */}
      <g className={pose === "stand" ? "anim-look" : undefined} style={{ transformOrigin: "8px 6px" }}>
        <rect x={6 + eyeShift} y={5} width={1} height={1} fill={eye} />
        <rect x={9 + eyeShift} y={5} width={1} height={1} fill={eye} />
        {(emotion === "focused" || emotion === "sad") && (
          <>
            <rect x={6} y={4} width={1} height={1} fill={hair} />
            <rect x={9} y={4} width={1} height={1} fill={hair} />
          </>
        )}
        {emotion === "happy" && (
          <>
            <rect x={6} y={7} width={1} height={1} fill={mouth} />
            <rect x={9} y={7} width={1} height={1} fill={mouth} />
            <rect x={7} y={8} width={2} height={1} fill={mouth} />
          </>
        )}
        {emotion === "sad" && (
          <>
            <rect x={6} y={8} width={1} height={1} fill={mouth} />
            <rect x={9} y={8} width={1} height={1} fill={mouth} />
            <rect x={7} y={7} width={2} height={1} fill={mouth} />
          </>
        )}
        {emotion === "neutral" && <rect x={7} y={7} width={2} height={1} fill={mouth} />}
        {emotion === "focused" && <rect x={7} y={7} width={2} height={1} fill={mouth} />}
        {emotion === "waiting" && <rect x={7} y={7} width={1} height={1} fill={mouth} />}
      </g>
      {/* neck */}
      <rect x={7} y={9} width={2} height={1} fill={skin} />
      {/* torso */}
      <rect x={3} y={10} width={10} height={7} fill={shirt} />
      {/* arms */}
      <rect x={2} y={10} width={1} height={6} fill={shirt} />
      <rect className="arm-r" x={13} y={10} width={1} height={6} fill={shirt} />
      <rect x={2} y={16} width={1} height={1} fill={skin} />
      <rect className="arm-r" x={13} y={16} width={1} height={1} fill={skin} />
      {/* legs */}
      {showLegs && (
        <>
          <rect x={4} y={17} width={3} height={4} fill={pants} />
          <rect x={9} y={17} width={3} height={4} fill={pants} />
          <rect x={4} y={21} width={3} height={2} fill="#222" />
          <rect x={9} y={21} width={3} height={2} fill="#222" />
        </>
      )}
      {pose === "sit" && <rect x={3} y={17} width={10} height={2} fill={shirt} />}
    </svg>
  );
}
