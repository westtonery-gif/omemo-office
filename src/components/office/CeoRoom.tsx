"use client";

import { OfficeScene, Placed } from "./OfficeScene";
import { RoomBox, type Door } from "./RoomBox";
import {
  Window,
  Plant,
  Bookshelf,
  Sofa,
  CeoDesk,
  Rug,
  Painting,
  Clock,
  Lamp,
  CoffeeCup,
  Papers,
  BooksStack,
  WallBoardMini,
  Server,
} from "./office-furniture";
import { RoamingCharacter, type Spot } from "./RoamingCharacter";
import { useOffice } from "./office-context";
import { useOfficeUI } from "./office-ui-context";
import { CEO } from "@/lib/company";

// CEO стоит ПЕРЕД столом (стол позади) — виден целиком и легко кликается.
const SPOT: Spot = { x: 470, y: 356, facing: "down" };

const CEO_UI: Record<string, { emotion: "neutral" | "focused" | "happy"; bubble: string | null }> = {
  idle: { emotion: "neutral", bubble: null },
  thinking: { emotion: "focused", bubble: "Думаю…" },
  planning: { emotion: "focused", bubble: "Планирую…" },
  delegating: { emotion: "focused", bubble: "Задачи → комнатам" },
  done: { emotion: "happy", bubble: "Отчёт готов!" },
};

export function CeoRoom({
  active,
  openDoors = ["bottom"],
  onFocus,
}: {
  active: boolean;
  openDoors?: Door[];
  onFocus: () => void;
}) {
  const { ceoState } = useOffice();
  const { open } = useOfficeUI();
  const ceo = CEO_UI[ceoState] ?? CEO_UI.idle;

  return (
    <RoomBox active={active} openDoors={openDoors} onFocus={onFocus}>
      <OfficeScene floor="wood" framed={false} evening>
        <Placed x={110} y={32} z={2}><Window night /></Placed>
        <Placed x={300} y={36} z={2}><Painting /></Placed>
        <Placed x={470} y={30} z={3} className="cursor-pointer transition-transform hover:-translate-y-0.5">
          <div onClick={() => open({ kind: "board" })} title="OMEMO Board"><WallBoardMini /></div>
        </Placed>
        <Placed x={580} y={36} z={2}><Clock /></Placed>
        <Placed x={800} y={32} z={2}><Window night /></Placed>

        <Placed x={30} y={175} z={2}><Bookshelf /></Placed>
        <Placed x={46} y={285} z={2}><BooksStack /></Placed>
        <Placed x={30} y={472} z={4}><Plant /></Placed>

        <Placed x={150} y={410} z={4}><Server /></Placed>
        <Placed x={138} y={496} z={4}>
          <span className="rounded bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-medium text-sky-200">OMEMO Server</span>
        </Placed>

        {/* ковёр + стол СЗАДИ (низкий z), CEO стоит перед ним */}
        <Placed x={360} y={300} z={1}><Rug /></Placed>
        <Placed x={404} y={300} z={10}><CeoDesk /></Placed>
        <Placed x={414} y={272} z={11}><Lamp /></Placed>
        <Placed x={500} y={286} z={11}><Papers /></Placed>
        <Placed x={482} y={288} z={11}><CoffeeCup /></Placed>

        <Placed x={800} y={300} z={2}><Sofa /></Placed>
        <Placed x={952} y={300} z={4}><Plant /></Placed>

        <RoamingCharacter
          seed="global-director"
          name={CEO.name}
          role={CEO.role}
          crown
          size={48}
          restPose="stand"
          spot={SPOT}
          emotion={ceo.emotion}
          bubble={ceo.bubble}
          onClick={() => open({ kind: "director" })}
        />
      </OfficeScene>
    </RoomBox>
  );
}
