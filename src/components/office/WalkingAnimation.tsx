/**
 * Оборачивает персонажа в анимацию ходьбы: он «входит» к рабочему месту
 * (walk-in) и покачивается (walk-bob), пока active.
 */
export function WalkingAnimation({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return <div className={active ? "anim-walk-in" : ""}>{<div className={active ? "anim-walk" : ""}>{children}</div>}</div>;
}
