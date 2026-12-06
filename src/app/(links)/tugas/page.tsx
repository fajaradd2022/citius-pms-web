import { redirect } from "next/navigation";
import { requireViewerPage } from "@/server/dal";
import { isMobileRequest } from "@/server/screen";

/** Link "Tugas Saya" di ringkasan harian WA (PRD §10.2 no. 19). */
export default async function TasksLink() {
  await requireViewerPage("/tugas");
  redirect((await isMobileRequest()) ? "/t-m01" : "/t-d06");
}
