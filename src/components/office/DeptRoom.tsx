"use client";

import { OfficeScene, Placed } from "./OfficeScene";
import { RoomBox, type Door } from "./RoomBox";
import { Window, Plant, Bookshelf, Sofa, CoffeeTable, CoffeeCup, Painting, WallBoardMini, Lamp } from "./office-furniture";
import { RoamingCharacter, type Spot } from "./RoamingCharacter";
import { RoomWorker } from "./RoomWorker";
import { useOffice } from "./office-context";
import { useOfficeUI } from "./office-ui-context";
import { getDepartment } from "@/lib/company";

// Директор стоит на месте (легко кликнуть), не блуждает.
const DIR_SPOT: Spot = { x: 470, y: 200, facing: "down" };
const WORKER_X = [140, 380, 620, 860];

export function DeptRoom({
  deptId,
  active,
  openDoors = ["top"],
  onFocus,
}: {
  deptId: string;
  active: boolean;
  openDoors?: Door[];
  onFocus: () => void;
}) {
  const dept = getDepartment(deptId);
  const { team, activeDept } = useOffice();
  const { open } = useOfficeUI();

  const working = !!dept && (activeDept === dept.id || dept.employees.some((e) => team[e.id] === "working"));

  if (!dept) {
    return (
      <RoomBox active={active} openDoors={openDoors} onFocus={onFocus}>
        <OfficeScene floor="carpet" framed={false} evening>{null}</OfficeScene>
      </RoomBox>
    );
  }

  return (
    <RoomBox active={active} openDoors={openDoors} onFocus={onFocus}>
      <OfficeScene floor="carpet" framed={false} evening>
        <Placed x={110} y={32} z={2}><Window night /></Placed>
        <Placed x={430} y={36} z={2}><Painting /></Placed>
        <Placed x={560} y={30} z={3} className="cursor-pointer transition-transform hover:-translate-y-0.5">
          <div onClick={() => open({ kind: "board" })} title="OMEMO Board"><WallBoardMini /></div>
        </Placed>
        <Placed x={820} y={32} z={2}><Window night /></Placed>

        <Placed x={30} y={172} z={2}><Bookshelf /></Placed>
        <Placed x={906} y={172} z={2}><Bookshelf /></Placed>

        <Placed x={300} y={205} z={2}><Plant size={30} /></Placed>
        <Placed x={650} y={205} z={2}><Plant size={30} /></Placed>
        <Placed x={30} y={470} z={4}><Plant /></Placed>
        <Placed x={820} y={392} z={2}><Sofa tone="rose" /></Placed>
        <Placed x={832} y={470} z={2}><CoffeeTable /></Placed>
        <Placed x={850} y={462} z={3}><CoffeeCup /></Placed>
        <Placed x={904} y={430} z={4}><Lamp /></Placed>

        <RoamingCharacter
          seed={`${dept.id}-director`}
          name={dept.directorName}
          role="Room Director"
          size={48}
          spot={DIR_SPOT}
          emotion={working ? "focused" : "neutral"}
          bubble={working ? "Распределяю задачи" : null}
          onClick={() => open({ kind: "room", deptId: dept.id })}
        />

        {dept.employees.map((e, i) => (
          <Placed key={e.id} x={WORKER_X[i] ?? 200 + i * 250} y={315} z={20}>
            <RoomWorker employee={e} status={team[e.id]} onClick={() => open({ kind: "agent", employeeId: e.id })} />
          </Placed>
        ))}
      </OfficeScene>
    </RoomBox>
  );
}
