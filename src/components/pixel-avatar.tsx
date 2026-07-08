import { cn } from "@/lib/utils";

/**
 * Детерминированный «пиксельный» аватар-плейсхолдер (identicon) из seed.
 * 5×5 симметричная сетка, цвет — из хэша. Без сети, чистый inline-SVG.
 */
function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function PixelAvatar({
  seed,
  size = 48,
  className,
}: {
  seed: string;
  size?: number;
  className?: string;
}) {
  const h = hash(seed);
  const hue = h % 360;
  const fg = `hsl(${hue} 55% 45%)`;
  const bg = `hsl(${hue} 45% 92%)`;
  const grid = 5;

  const cells: boolean[] = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < Math.ceil(grid / 2); x++) {
      cells.push(((h >> (y * 3 + x)) & 1) === 1);
    }
  }
  const filled = (x: number, y: number) => {
    const mx = x < Math.ceil(grid / 2) ? x : grid - 1 - x;
    return cells[y * Math.ceil(grid / 2) + mx];
  };

  const rects = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      if (filled(x, y)) {
        rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fg} />);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      className={cn("pixelated rounded-md border", className)}
      role="img"
      aria-label={`avatar ${seed}`}
    >
      <rect x={0} y={0} width={grid} height={grid} fill={bg} />
      {rects}
    </svg>
  );
}
