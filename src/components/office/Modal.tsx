"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

/** Базовая модалка офисного мира (оверлей + панель, Esc/бэкдроп закрывают). */
export function Modal({
  title,
  subtitle,
  onClose,
  children,
  width = 460,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className="relative z-10 max-h-[85vh] w-full overflow-y-auto rounded-xl border bg-card shadow-xl"
        style={{ maxWidth: width }}
      >
        <div className="flex items-start justify-between gap-3 border-b p-4">
          <div>
            <div className="font-semibold">{title}</div>
            {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
          </div>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-secondary" aria-label="Закрыть">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
