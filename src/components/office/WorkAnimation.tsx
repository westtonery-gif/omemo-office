/**
 * Оборачивает персонажа в «рабочую» анимацию: правая рука печатает
 * (класс work-typing → .arm-r), характер сидит за компьютером.
 */
export function WorkAnimation({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return <div className={active ? "work-typing" : ""}>{children}</div>;
}
