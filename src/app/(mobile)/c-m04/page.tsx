import { redirect } from "next/navigation";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { loadCreateTicketSetup } from "@/server/services/create-ticket-extra";
import Screen from "@/screens/customer-mobile/CM04BuatTiketKartuRingkasan";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M04");

/** `/c-m04` · `/c-m04?ganti=C-2612/0014` (Ubah Permintaan CR, PRD §11.5). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M04");
  const setup = await loadCreateTicketSetup(v, one((await searchParams).ganti));
  if (!setup.canCreate && !setup.replace) redirect("/c-m06");
  return <Screen setup={setup} />;
}
