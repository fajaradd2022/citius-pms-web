import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { MOU_FILTERS, customerOrgs, listQueryFrom, mouKpis, mouListTeam, pageRows, type MouFilter } from "@/server/services/docs-extra";
import Screen from "@/screens/tim-desktop/TD07aDaftarMoUTim";
import { getLabels } from "@/i18n/labels-server";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D07a");

/** `/t-d07a?status=draft|waiting_sign|signed|revision|expired&q=&page=&size=&sort=&dir=` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D07a");
  const sp = await searchParams;
  const raw = one(sp.status);
  const status = raw && raw in MOU_FILTERS ? (raw as MouFilter) : null;
  const [all, cfg, orgs, L] = await Promise.all([mouListTeam(v), getSetting("mou"), customerOrgs(), getLabels()]);
  const kpi = await mouKpis(v, all);
  const inFilter = (f: MouFilter) => all.filter((m) => (MOU_FILTERS[f] as readonly string[]).includes(m.status));
  const counts = {
    all: all.length,
    draft: inFilter("draft").length,
    waiting_sign: inFilter("waiting_sign").length,
    signed: inFilter("signed").length,
    revision: inFilter("revision").length,
    expired: inFilter("expired").length,
  };
  const data = pageRows(
    status ? inFilter(status) : all,
    listQueryFrom(sp),
    (m) => [m.number, m.tickets.join(" "), m.modules.join(" "), m.createdByName ?? "", L.mouStatus(m.status)].join(" "),
    { number: (m) => m.number, createdAt: (m) => +new Date(m.createdAt), total: (m) => m.totalMandays },
  );
  return (
    <Screen
      {...data}
      status={status}
      counts={counts}
      kpi={kpi}
      orgName={orgs.length === 1 ? orgs[0].name : ""}
      orgShort={orgs.length === 1 ? orgs[0].shortName : "customer"}
      picMaxMandays={cfg.picMaxMandays}
      canCreate={can(v, "mou", "create")}
      canEdit={can(v, "mou", "create") || can(v, "mou", "update")}
      canExport={can(v, "mou", "export")}
    />
  );
}
