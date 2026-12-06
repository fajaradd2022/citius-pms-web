import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listReleases, releasableTickets } from "@/server/services/release";
import Screen from "@/screens/tim-mobile/TM11DaftarRelease";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-M11");

/** `/t-m11` (juga `/t-m11?v=v1.1` dari link WA `/rilis/v1.1` - kartu versi itu disorot). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-M11");
  const highlight = one((await searchParams).v);
  const canCreate = can(v, "release", "create");
  const [releases, ready] = await Promise.all([listReleases(v), canCreate ? releasableTickets(v) : Promise.resolve(null)]);
  return (
    <Screen
      releases={releases}
      readyCount={ready?.length ?? null}
      canCreate={canCreate}
      canContinue={can(v, "release", "update") || can(v, "release", "approve")}
      highlight={highlight}
    />
  );
}
