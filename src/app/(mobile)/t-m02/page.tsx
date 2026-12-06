import { ticketQueryFrom, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { countTicketViews, listTickets } from "@/server/services/ticket-query";
import Screen from "@/screens/tim-mobile/TM02InboxTiketKartu";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M02");

/** `/t-m02?view=action&q=…&sort=priority` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M02");
  const query = ticketQueryFrom(await searchParams, { view: "action", size: 20 });
  const [data, counts] = await Promise.all([listTickets(v, query), countTicketViews(v)]);
  return <Screen {...data} counts={counts} view={query.view ?? "action"} q={query.q ?? ""} sort={query.sort} />;
}
