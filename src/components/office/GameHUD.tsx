"use client";

import { useState } from "react";
import Link from "next/link";
import { useOffice } from "./office-context";
import { useOfficeUI } from "./office-ui-context";
import { useWorld, type RoomId } from "./world-context";
import { Menu, X, MessageSquare, MessagesSquare, ClipboardList, Users, Rocket } from "lucide-react";

const ROOMS: { id: RoomId; label: string }[] = [
  { id: "lobby", label: "🏢 Лобби" },
  { id: "ceo", label: "👑 CEO" },
  { id: "smm", label: "📱 SMM" },
  { id: "video", label: "🎬 Video" },
  { id: "creator", label: "🎨 Creator" },
];

/**
 * Игровой HUD: статус (слева) + компактное меню (справа). Меню открывает
 * ТОЛЬКО модалки/переходы камеры — никаких панелей поверх мира.
 */
export function GameHUD() {
  const [open, setOpen] = useState(false);
  const { running } = useOffice();
  const { open: openModal } = useOfficeUI();
  const { focus } = useWorld();

  const item = "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary text-left";

  return (
    <>
      <div className="fixed left-4 top-4 z-40 flex items-center gap-2 rounded-lg border bg-card/90 px-3 py-2 text-sm shadow backdrop-blur">
        <span className="text-lg">🏢</span>
        <span className="font-medium">OMEMO World</span>
        <span
          className={
            "ml-1 rounded-full px-2 py-0.5 text-xs " +
            (running ? "bg-sky-100 text-sky-700" : "bg-emerald-100 text-emerald-700")
          }
        >
          {running ? "working" : "idle"}
        </span>
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg border bg-card/90 px-3 py-2 text-sm font-medium shadow backdrop-blur hover:bg-card"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />} Menu
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="fixed right-4 top-16 z-50 w-60 overflow-hidden rounded-lg border bg-card shadow-xl">
            <div className="p-1.5">
              <button className={item} onClick={() => { setOpen(false); openModal({ kind: "director" }); }}>
                <MessageSquare className="h-4 w-4 text-accent" /> Поговорить с CEO
              </button>
              <button className={item} onClick={() => { setOpen(false); openModal({ kind: "board" }); }}>
                <ClipboardList className="h-4 w-4 text-amber-600" /> OMEMO Board
              </button>
              <button className={item} onClick={() => { setOpen(false); openModal({ kind: "comms" }); }}>
                <MessagesSquare className="h-4 w-4 text-violet-600" /> Коммуникация сотрудников
              </button>
              <button className={item} onClick={() => { setOpen(false); openModal({ kind: "team" }); }}>
                <Users className="h-4 w-4 text-sky-600" /> Команда
              </button>
            </div>
            <div className="border-t px-3 py-2">
              <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Комнаты</div>
              <div className="flex flex-wrap gap-1.5">
                {ROOMS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => { setOpen(false); focus(r.id); }}
                    className="rounded-full border px-2.5 py-1 text-xs hover:bg-secondary"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="border-t p-1.5">
              <Link href="/mission" onClick={() => setOpen(false)} className={item}>
                <Rocket className="h-4 w-4 text-muted-foreground" /> Mission (классическая)
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
