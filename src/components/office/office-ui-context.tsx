"use client";

import { createContext, useCallback, useContext, useState } from "react";

/** Какая модалка открыта в офисном мире (взаимодействие через персонажей). */
export type OfficeModal =
  | { kind: "none" }
  | { kind: "director" } // клик по CEO → DirectorChatModal
  | { kind: "room"; deptId: string } // клик по Room Director → RoomDirectorChatModal
  | { kind: "agent"; employeeId: string } // клик по AI Worker → AgentProfileModal
  | { kind: "board" } // клик по доске на стене → BoardModal (Tasks / Missions)
  | { kind: "history" } // OMEMO Board → «История компании» (память миссий)
  | { kind: "projects" } // OMEMO Board → «Проекты» (папки компании)
  | { kind: "comms" } // «Коммуникация сотрудников» (журнал производственного диалога)
  | { kind: "team" }; // меню → TeamModal (все агенты)

interface UICtx {
  modal: OfficeModal;
  open: (m: OfficeModal) => void;
  close: () => void;
}

const Ctx = createContext<UICtx | null>(null);

export function useOfficeUI(): UICtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useOfficeUI must be used within <OfficeUIProvider>");
  return c;
}

export function OfficeUIProvider({ children }: { children: React.ReactNode }) {
  const [modal, setModal] = useState<OfficeModal>({ kind: "none" });
  const open = useCallback((m: OfficeModal) => setModal(m), []);
  const close = useCallback(() => setModal({ kind: "none" }), []);
  return <Ctx.Provider value={{ modal, open, close }}>{children}</Ctx.Provider>;
}
