import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OMEMO World",
  description: "Виртуальный AI-офис поверх ядра оркестрации OMEMO (MissionRun · DirectorReport · ExecutorResult).",
};

/**
 * Минимальный корневой layout — без navbar/контейнеров. Хром для классических
 * страниц живёт в группе (site); fullscreen-офис рендерится на весь экран.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
