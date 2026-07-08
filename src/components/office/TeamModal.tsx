"use client";

import { Modal } from "./Modal";
import { useOfficeUI } from "./office-ui-context";
import { useWorld, type RoomId } from "./world-context";
import { DEPARTMENTS } from "@/lib/company";
import { STATUS_LABEL } from "./pixel-status";

/** Команда: все AI-исполнители по комнатам. Клик → профиль; комната → камера. */
export function TeamModal({ onClose }: { onClose: () => void }) {
  const { open } = useOfficeUI();
  const { focus } = useWorld();

  return (
    <Modal title="Команда OMEMO" subtitle="Все AI-исполнители по комнатам" onClose={onClose} width={460}>
      <div className="space-y-4">
        {DEPARTMENTS.map((d) => (
          <div key={d.id}>
            <button
              onClick={() => {
                focus(d.id as RoomId);
                onClose();
              }}
              className="mb-1 flex items-center gap-1.5 text-sm font-medium hover:underline"
            >
              <span>{d.emoji}</span> {d.name} <span className="text-xs text-muted-foreground">→ в комнату</span>
            </button>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {d.employees.map((e) => (
                <button
                  key={e.id}
                  onClick={() => open({ kind: "agent", employeeId: e.id })}
                  className="flex items-center gap-2 rounded-md border px-2 py-1 text-left text-sm hover:bg-secondary"
                >
                  <span className={"h-1.5 w-1.5 shrink-0 rounded-full " + STATUS_LABEL[e.status].dot} />
                  <span className="flex-1 truncate">{e.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{e.role}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
