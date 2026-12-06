import { redirect } from "next/navigation";
import { requireViewerPage } from "@/server/dal";
import { isMobileRequest } from "@/server/screen";

/** `/tiket` → Daftar Tiket (customer) / Inbox Tiket (tim). */
export default async function TicketsLink() {
  const v = await requireViewerPage("/tiket");
  const mobile = await isMobileRequest();
  redirect(v.orgType === "customer" ? (mobile ? "/c-m06" : "/c-d03") : mobile ? "/t-m02" : "/t-d02");
}
