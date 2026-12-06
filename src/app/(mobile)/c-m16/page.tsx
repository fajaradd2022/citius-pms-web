import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { getRelease, listReleases } from "@/server/services/release";
import Screen from "@/screens/customer-mobile/CM16RiwayatRilis";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("C-M16");

const iso = (d: Date | string | null) => (d == null ? null : d instanceof Date ? d.toISOString() : d);

/** `/c-m16` atau `/c-m16?v=v1.1` (link WA `/rilis/v1.1`). */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("C-M16");
  const version = one((await searchParams).v) ?? null;
  const [list, rel] = await Promise.all([
    listReleases(v),
    version
      ? getRelease(v, version).catch((e) => {
          if (e instanceof NotFoundError) return null;
          throw e;
        })
      : null,
  ]);
  const rows = list.map((r) => ({ id: r.id, version: r.version, releaseDate: iso(r.releaseDate), summary: r.summary, publishedAt: iso(r.publishedAt), ticketCount: r.ticketCount, mandays: r.mandays }));
  const items = (rel?.items ?? []).map((i) => ({ id: i.id, number: i.number, title: i.title, module: i.module, classification: i.classification, changeNote: i.changeNote }));
  return <Screen rows={rows} selected={rel ? rel.version : null} items={items} />;
}
