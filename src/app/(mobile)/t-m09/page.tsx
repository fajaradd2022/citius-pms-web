import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { draftableTickets, listMous } from "@/server/services/mou";
import Screen, { OPEN_STATUSES, type MouFilter } from "@/screens/tim-mobile/TM09DaftarMoUTim";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M09");

/** `/t-m09?f=action|signed|all` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M09");
  const f = one((await searchParams).f);
  const filter: MouFilter = f === "signed" || f === "all" ? f : "action";
  const [all, draftable] = await Promise.all([listMous(v), can(v, "mou", "create") ? draftableTickets(v) : Promise.resolve(null)]);
  const open = all.filter((m) => OPEN_STATUSES.includes(m.status));
  const mous = filter === "action" ? open : filter === "signed" ? all.filter((m) => m.status === "signed") : all;
  return (
    <Screen
      mous={mous}
      filter={filter}
      actionCount={open.length}
      draftable={draftable?.map((t) => ({ id: t.id, number: t.number, title: t.title, module: t.module, orgId: t.orgId })) ?? null}
    />
  );
}
