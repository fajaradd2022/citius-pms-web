import { can } from "@/server/access";
import { ticketQueryFrom, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { countTicketViews, listTickets } from "@/server/services/ticket-query";
import Screen from "@/screens/customer-desktop/CD03DaftarTiketTabelStandar";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D03");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D03");
  const query = ticketQueryFrom(await searchParams, { view: "active" });
  const [data, counts] = await Promise.all([listTickets(v, query), countTicketViews(v)]);
  return (
    <Screen
      {...data}
      view={query.view ?? "active"}
      counts={counts}
      canCreate={can(v, "tickets", "create")}
      canImport={can(v, "ticket_import", "create")}
      canExport={can(v, "tickets", "export")}
      orgName={v.orgName}
    />
  );
}
