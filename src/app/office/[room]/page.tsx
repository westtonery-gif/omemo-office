import { redirect } from "next/navigation";

/**
 * Отдельных страниц-комнат больше нет — всё живёт в едином OfficeWorld (/office).
 * Старые ссылки на /office/[room] ведут в здание.
 */
export default function RoomRedirect() {
  redirect("/office");
}
