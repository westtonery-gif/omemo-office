import Link from "next/link";

/**
 * Хром классических страниц (Mission / Employee / Departments) — верхняя
 * навигация + контейнер. Fullscreen-офис (/office) сюда НЕ входит: у него
 * свой layout без navbar.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/office" className="flex items-center gap-2 font-semibold">
            <span className="text-xl">🏢</span>
            <span>OMEMO Office</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/office" className="text-muted-foreground hover:text-foreground">
              ← В офис
            </Link>
            <Link href="/mission" className="text-muted-foreground hover:text-foreground">
              Mission
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground">
        OMEMO Office · классический вид поверх ядра (MissionRun · DirectorReport · ExecutorResult)
      </footer>
    </>
  );
}
