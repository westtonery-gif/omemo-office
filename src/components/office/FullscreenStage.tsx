"use client";

import { useEffect, useState } from "react";

/**
 * Делает офис полноэкранным «миром»: fixed 100vw×100vh, а фиксированная
 * дизайн-стадия (860×480) масштабируется, чтобы заполнить экран (cover),
 * и центрируется. Фон = цвет пола, чтобы края бесшовно сливались.
 */
export function FullscreenStage({
  children,
  floor = "wood",
  width = 1000,
  height = 560,
}: {
  children: React.ReactNode;
  floor?: "wood" | "carpet";
  width?: number;
  height?: number;
}) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fit = () => setScale(Math.max(window.innerWidth / width, window.innerHeight / height));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [width, height]);

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{ zIndex: 0, background: floor === "wood" ? "#caa06a" : "#3f5f7e" }}
    >
      <div
        className="absolute left-1/2 top-1/2"
        style={{ width, height, transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: "center" }}
      >
        {children}
      </div>
    </div>
  );
}
