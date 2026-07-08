/**
 * Комната офиса: стена + пол в клетку. Обёртка сцены.
 */
export function OfficeRoom({
  title,
  right,
  children,
  minH = 360,
}: {
  title?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
  minH?: number;
}) {
  return (
    <div className="overflow-hidden rounded-xl border shadow-sm">
      {(title || right) && (
        <div className="office-wall flex items-center justify-between border-b px-4 py-2">
          <div className="text-sm font-medium">{title}</div>
          <div>{right}</div>
        </div>
      )}
      <div className="office-floor relative p-6" style={{ minHeight: minH }}>
        {children}
      </div>
    </div>
  );
}
