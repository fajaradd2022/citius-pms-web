import { can } from "@/server/access";
import { ticketQueryFrom, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { countTicketViews, listTickets } from "@/server/services/ticket-query";
import Screen from "@/screens/customer-mobile/CM06DaftarTiketKartu";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M06");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M06");
  const query = ticketQueryFrom(await searchParams, { view: "active" });
  const [data, counts] = await Promise.all([listTickets(v, query), countTicketViews(v)]);
  return <Screen {...data} view={query.view ?? "active"} q={query.q ?? ""} counts={counts} canImport={can(v, "ticket_import", "create")} />;
}
