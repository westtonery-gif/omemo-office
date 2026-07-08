import { redirect } from "next/navigation";

/** Главный экран — виртуальный офис. */
export default function Home() {
  redirect("/office");
}
