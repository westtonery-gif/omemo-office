"use client";

import { createContext, useCallback, useContext, useState } from "react";

/** Комнаты OMEMO HQ (единое здание, все существуют одновременно). */
export type RoomId = "lobby" | "ceo" | "smm" | "video" | "creator";

interface WorldCtx {
  activeRoom: RoomId;
  focus: (r: RoomId) => void;
}

const Ctx = createContext<WorldCtx | null>(null);

export function useWorld(): WorldCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useWorld must be used within <WorldProvider>");
  return c;
}

export function WorldProvider({ children }: { children: React.ReactNode }) {
  const [activeRoom, setActiveRoom] = useState<RoomId>("lobby");
  const focus = useCallback((r: RoomId) => setActiveRoom(r), []);
  return <Ctx.Provider value={{ activeRoom, focus }}>{children}</Ctx.Provider>;
}
