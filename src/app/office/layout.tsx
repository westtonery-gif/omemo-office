"use client";

import { OfficeProvider } from "@/components/office/office-context";
import { OfficeUIProvider } from "@/components/office/office-ui-context";
import { WorldProvider } from "@/components/office/world-context";
import { GameHUD } from "@/components/office/GameHUD";
import { OfficeModals } from "@/components/office/OfficeModals";
import { MissionStatus } from "@/components/office/MissionStatus";

/**
 * OMEMO HQ shell. Провайдеры (миссия, модалки, камера здания) живут здесь,
 * поэтому состояние сохраняется, а HUD и модалки — единый оверлей над зданием.
 */
export default function OfficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <OfficeProvider>
      <OfficeUIProvider>
        <WorldProvider>
          {children}
          <GameHUD />
          <MissionStatus />
          <OfficeModals />
        </WorldProvider>
      </OfficeUIProvider>
    </OfficeProvider>
  );
}
