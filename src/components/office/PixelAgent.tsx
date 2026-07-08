"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { EmotionBubble } from "./EmotionBubble";
import { WalkingAnimation } from "./WalkingAnimation";
import { WorkAnimation } from "./WorkAnimation";
import { STATUS_LABEL, statusBubble, statusEmotion, type PixelStatus } from "./pixel-status";
import type { Employee } from "@/lib/company";

type Tone = "neutral" | "sky" | "amber" | "red" | "emerald";
const bubbleTone = (s: PixelStatus): Tone =>
  s === "working" ? "sky" : s === "waiting_review" ? "amber" : s === "error" ? "red" : s === "completed" ? "emerald" : "neutral";

function Sparkles() {
  return (
    <>
      <span className="anim-sparkle absolute left-4 top-0 h-1.5 w-1.5 rotate-45 bg-amber-400" />
      <span className="anim-sparkle absolute right-4 top-1 h-1.5 w-1.5 rotate-45 bg-sky-400" style={{ animationDelay: "0.3s" }} />
      <span className="anim-sparkle absolute left-1/2 -top-1 h-1.5 w-1.5 rotate-45 bg-emerald-400" style={{ animationDelay: "0.6s" }} />
    </>
  );
}

function Desk({ active }: { active: boolean }) {
  return (
    <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2">
      <div className="mb-0.5 flex justify-center">
        <div className={"h-5 w-7 rounded-sm border border-slate-700 bg-slate-800 p-0.5 " + (active ? "anim-screen" : "")}>
          <div className="h-1 w-4 rounded-sm bg-sky-400/80" />
          <div className="mt-0.5 h-1 w-3 rounded-sm bg-sky-400/40" />
        </div>
      </div>
      <div className="h-2 w-16 rounded-sm bg-amber-800/80" />
    </div>
  );
}

/**
 * Пиксельный сотрудник на рабочем месте. status управляет анимацией:
 *  available → idle + осматривается; working → приходит и печатает (+bubble);
 *  waiting_review → ждёт (+bubble); error → грустит/трясётся (+bubble);
 *  completed → радуется + celebration.
 * Клик открывает Employee Profile (задачу напрямую НЕ создаёт).
 */
export function PixelAgent({
  employee,
  status,
  size = 76,
}: {
  employee: Employee;
  status?: PixelStatus;
  size?: number;
}) {
  const st: PixelStatus = status ?? employee.status;
  const emotion = statusEmotion(st);
  const bubble = statusBubble(st, employee.role);
  const label = STATUS_LABEL[st];

  const [phase, setPhase] = useState<"walking" | "typing">(st === "working" ? "walking" : "typing");
  useEffect(() => {
    if (st === "working") {
      setPhase("walking");
      const t = setTimeout(() => setPhase("typing"), 900);
      return () => clearTimeout(t);
    }
    setPhase("typing");
  }, [st]);

  const walking = st === "working" && phase === "walking";
  const typing = st === "working" && phase === "typing";
  const pose: Pose = typing ? "sit" : st === "working" ? "walk" : "stand";

  return (
    <Link href={`/employee/${employee.id}`} className="group block" title={`${employee.name} — открыть профиль`}>
      <div className="relative flex w-[108px] flex-col items-center">
        <div className="relative h-6 w-full">
          {bubble && <EmotionBubble text={bubble} tone={bubbleTone(st)} />}
          {st === "completed" && <Sparkles />}
        </div>

        <div className={"relative h-[92px] w-full " + (st === "error" ? "anim-shake" : "")}>
          <div
            className={
              "absolute bottom-[30px] left-1/2 -translate-x-1/2 " +
              (st === "available" ? "anim-idle" : "") +
              (st === "completed" ? " anim-celebrate" : "")
            }
          >
            <WalkingAnimation active={walking}>
              <WorkAnimation active={typing}>
                <PixelCharacter seed={employee.id} emotion={emotion} pose={pose} size={size} />
              </WorkAnimation>
            </WalkingAnimation>
          </div>
          <Desk active={typing} />
        </div>

        <div className="mt-1 text-center leading-tight">
          <div className="text-xs font-medium group-hover:underline">{employee.name}</div>
          <div className="text-[11px] text-muted-foreground">{employee.role}</div>
          <div className={"mt-0.5 inline-flex items-center gap-1 text-[10px] " + label.text}>
            <span className={"h-1.5 w-1.5 rounded-full " + label.dot + (st === "working" ? " animate-pulse" : "")} />
            {label.label}
          </div>
        </div>
      </div>
    </Link>
  );
}
