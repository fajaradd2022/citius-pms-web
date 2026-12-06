import { redirect } from "next/navigation";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { loadCreateTicketSetup } from "@/server/services/create-ticket-extra";
import Screen from "@/screens/customer-desktop/CD02BuatTiketChatKartuRingkasan";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D02");

/** `/c-d02` (tiket baru, lanjut dari draft) · `/c-d02?ganti=C-2612/0014` (Ubah Permintaan CR, PRD §11.5). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D02");
  const setup = await loadCreateTicketSetup(v, one((await searchParams).ganti));
  if (!setup.canCreate && !setup.replace) redirect("/c-d03");
  return <Screen setup={setup} />;
}
