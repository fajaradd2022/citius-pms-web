import { getLocale } from "next-intl/server";
import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { listTickets } from "@/server/services/ticket-query";
import { actionItems } from "@/server/services/customer-mobile-extra";
import Screen from "@/screens/customer-mobile/CM00MenuCustomer";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M00");

export default async function Page() {
  const v = await requireScreen("C-M00");
  const [actions, active] = await Promise.all([
    actionItems(v),
    can(v, "tickets", "view") ? listTickets(v, { view: "active", size: 3, sort: "updatedAt", dir: "desc" }) : Promise.resolve({ rows: [] }),
  ]);
  const locale = await getLocale();
  const today = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "id-ID", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Jakarta" }).format(new Date());
  return <Screen today={today} firstName={v.name.split(/\s+/)[0]} actions={actions} active={active.rows} />;
}
