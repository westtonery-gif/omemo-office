"use client";

import { OfficeScene, Placed } from "./OfficeScene";
import { RoomBox } from "./RoomBox";
import { Reception, Sofa, Plant, WallSign, Clock, Rug, CoffeeTable, CoffeeCup } from "./office-furniture";

/**
 * Центральное лобби HQ. К нему вплотную примыкают 4 комнаты общими стенами;
 * проёмы (двери) открыты во все 4 стены — только к комнатам. Внутри: ресепшн,
 * диваны, растения по углам, вывески-указатели на отделы.
 */
export function LobbyRoom({ active, onFocus }: { active: boolean; onFocus: () => void }) {
  return (
    <RoomBox active={active} openDoors={["top", "bottom", "left", "right"]} onFocus={onFocus}>
      <OfficeScene floor="tile" framed={false} evening>
        {/* вывески-указатели у проёмов */}
        <Placed x={452} y={34} z={5}><WallSign text="👑 CEO ↑" /></Placed>
        <Placed x={430} y={520} z={5}><WallSign text="🎨 Creator ↓" /></Placed>
        <Placed x={20} y={266} z={5}><WallSign text="📱 SMM ←" /></Placed>
        <Placed x={880} y={266} z={5}><WallSign text="🎬 Video →" /></Placed>

        <Placed x={470} y={40} z={2}><Clock /></Placed>

        {/* центр: ковёр + ресепшн */}
        <Placed x={360} y={250} z={1}><Rug /></Placed>
        <Placed x={410} y={248} z={10}><Reception /></Placed>

        {/* зоны отдыха */}
        <Placed x={120} y={380} z={2}><Sofa /></Placed>
        <Placed x={772} y={380} z={2}><Sofa tone="rose" /></Placed>
        <Placed x={470} y={410} z={2}><CoffeeTable /></Placed>
        <Placed x={488} y={402} z={3}><CoffeeCup /></Placed>

        {/* растения по углам */}
        <Placed x={30} y={70} z={4}><Plant /></Placed>
        <Placed x={930} y={70} z={4}><Plant /></Placed>
        <Placed x={30} y={470} z={4}><Plant /></Placed>
        <Placed x={930} y={470} z={4}><Plant /></Placed>
      </OfficeScene>
    </RoomBox>
  );
}
