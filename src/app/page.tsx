import { redirect } from "next/navigation";
import { getViewer } from "@/server/dal";
import { homeFor, isMobileRequest } from "@/server/screen";

/** `/` → beranda sesuai peran & perangkat, atau halaman login. */
export default async function Home() {
  const v = await getViewer();
  redirect(v ? homeFor(v, await isMobileRequest()) : "/login");
}
