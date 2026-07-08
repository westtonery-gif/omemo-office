"use client";

import { useOfficeUI } from "./office-ui-context";
import { DirectorChatModal } from "./DirectorChatModal";
import { RoomDirectorChatModal } from "./RoomDirectorChatModal";
import { AgentProfileModal } from "./AgentProfileModal";
import { BoardModal } from "./BoardModal";
import { TeamModal } from "./TeamModal";

/** Рендерит активную модалку офисного мира. */
export function OfficeModals() {
  const { modal, close } = useOfficeUI();
  if (modal.kind === "director") return <DirectorChatModal onClose={close} />;
  if (modal.kind === "room") return <RoomDirectorChatModal deptId={modal.deptId} onClose={close} />;
  if (modal.kind === "agent") return <AgentProfileModal employeeId={modal.employeeId} onClose={close} />;
  if (modal.kind === "board") return <BoardModal onClose={close} />;
  if (modal.kind === "team") return <TeamModal onClose={close} />;
  return null;
}
