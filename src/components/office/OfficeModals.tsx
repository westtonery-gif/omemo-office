"use client";

import { useOfficeUI } from "./office-ui-context";
import { CeoTaskModal } from "./CeoTaskModal";
import { RoomDirectorChatModal } from "./RoomDirectorChatModal";
import { EmployeeWorkspaceModal } from "./EmployeeWorkspaceModal";
import { BoardModal } from "./BoardModal";
import { HistoryModal } from "./HistoryModal";
import { ProjectsModal } from "./ProjectsModal";
import { EmployeeCommunicationModal } from "./EmployeeCommunicationModal";
import { TeamModal } from "./TeamModal";

/** Рендерит активную модалку офисного мира. */
export function OfficeModals() {
  const { modal, close } = useOfficeUI();
  if (modal.kind === "director") return <CeoTaskModal onClose={close} />;
  if (modal.kind === "room") return <RoomDirectorChatModal deptId={modal.deptId} onClose={close} />;
  if (modal.kind === "agent") return <EmployeeWorkspaceModal employeeId={modal.employeeId} onClose={close} />;
  if (modal.kind === "board") return <BoardModal onClose={close} />;
  if (modal.kind === "history") return <HistoryModal onClose={close} />;
  if (modal.kind === "projects") return <ProjectsModal onClose={close} />;
  if (modal.kind === "comms") return <EmployeeCommunicationModal onClose={close} />;
  if (modal.kind === "team") return <TeamModal onClose={close} />;
  return null;
}
