import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { ticketsCreatedThisMonth, uatInfo } from "@/server/services/customer-extra";
import { listMous } from "@/server/services/mou";
import { listReleases } from "@/server/services/release";
import { customerHome } from "@/server/services/reports";
import { listTickets, type TicketQuery } from "@/server/services/ticket-query";
import Screen, { type HomeTab } from "@/screens/customer-desktop/CD01BerandaCustomer";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-D01");

const TAB_QUERY: Record<HomeTab, TicketQuery> = {
  all: { view: "active" },
  action: { view: "action" },
  dev: { view: "active", status: ["IN_DEVELOPMENT"] },
  release: { view: "active", status: ["READY_RELEASE"] },
};

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-D01");
  const t = one((await searchParams).tab);
  const tab: HomeTab = t && t in TAB_QUERY ? (t as HomeTab) : "all";
  const [home, mous, createdThisMonth, active, releases] = await Promise.all([
    customerHome(v),
    can(v, "mou", "view") ? listMous(v, { status: ["waiting_sign"] }) : Promise.resolve([]),
    ticketsCreatedThisMonth(v),
    listTickets(v, { ...TAB_QUERY[tab], size: 8 }),
    can(v, "release", "view") ? listReleases(v) : Promise.resolve([]),
  ]);
  const uat = await uatInfo(
    v,
    home.awaiting.filter((x) => x.status === "UAT").map((x) => x.id),
  );
  return <Screen userName={v.name} home={home} mous={mous} uat={uat} createdThisMonth={createdThisMonth} tab={tab} active={active.rows} release={releases[0] ?? null} />;
}
