/**
 * OfficeScene — многослойная top-down RPG-комната (Stardew/Habbo style).
 * Слои: стена → пол → мебель/персонажи (Placed, z-index) → интеракции.
 * Только absolute-позиционирование и CSS (без Canvas/Phaser/Three).
 *
 * framed=false — без карточной обёртки (для fullscreen-мира v3).
 */
export function OfficeScene({
  children,
  floor = "wood",
  width = 1000,
  height = 560,
  wallH = 150,
  framed = true,
  evening = false,
}: {
  children: React.ReactNode;
  floor?: "wood" | "carpet" | "tile";
  width?: number;
  height?: number;
  wallH?: number;
  framed?: boolean;
  evening?: boolean;
}) {
  const floorClass = floor === "wood" ? "floor-wood" : floor === "carpet" ? "floor-carpet" : "floor-tile";
  const stage = (
    <div className="relative" style={{ width, height }}>
      {/* dark wall (RPG interior) */}
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: wallH, background: "linear-gradient(#201b18 0%, #2c2622 68%, #38302b 100%)" }}
      />
      {/* light band near ceiling */}
      <div className="absolute inset-x-0" style={{ top: 12, height: 18, background: "rgba(255,255,255,0.06)" }} />
      {/* baseboard shadow */}
      <div className="absolute inset-x-0" style={{ top: wallH - 4, height: 4, background: "rgba(0,0,0,0.55)" }} />
      <div className={"absolute inset-x-0 bottom-0 " + floorClass} style={{ top: wallH }} />
      {children}
      {evening && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(130% 95% at 50% 38%, rgba(0,0,0,0) 42%, rgba(8,6,16,0.5) 100%), linear-gradient(rgba(18,14,30,0.22), rgba(9,7,18,0.42))",
          }}
        />
      )}
    </div>
  );

  if (!framed) return stage;

  return (
    <div className="w-full overflow-x-auto rounded-xl border shadow-sm">
      <div className="mx-auto" style={{ width }}>
        {stage}
      </div>
    </div>
  );
}

/** Помещает объект в сцену по координатам стадии. */
export function Placed({
  x,
  y,
  z = 2,
  children,
  className,
}: {
  x: number;
  y: number;
  z?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={"absolute " + (className ?? "")} style={{ left: x, top: y, zIndex: z }}>
      {children}
    </div>
  );
}
