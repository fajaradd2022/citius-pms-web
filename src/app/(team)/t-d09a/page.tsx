import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listQueryFrom, pageRows, releaseKpis, releaseListTeam } from "@/server/services/docs-extra";
import Screen from "@/screens/tim-desktop/TD09aDaftarReleaseTim";
import { getLabels } from "@/i18n/labels-server";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D09a");

/** `/t-d09a?status=draft|published&v=<versi disorot>&q=&page=&size=&sort=&dir=` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D09a");
  const sp = await searchParams;
  const raw = one(sp.status);
  const status = raw === "draft" || raw === "published" ? raw : null;
  const [all, L] = await Promise.all([releaseListTeam(v), getLabels()]);
  const kpi = await releaseKpis(v, all);
  const data = pageRows(
    status ? all.filter((r) => r.status === status) : all,
    listQueryFrom(sp),
    (r) => [r.version, r.summary, r.createdByName ?? "", r.publishedByName ?? "", L.releaseStatus(r.status)].join(" "),
    { version: (r) => r.version, releaseDate: (r) => r.releaseDate, mandays: (r) => r.mandays },
  );
  return (
    <Screen
      {...data}
      status={status}
      counts={{ all: all.length, draft: all.filter((r) => r.status === "draft").length, published: all.filter((r) => r.status === "published").length }}
      kpi={kpi}
      highlight={one(sp.v) ?? null}
      canCreate={can(v, "release", "create")}
      canEdit={can(v, "release", "update")}
      canDelete={can(v, "release", "delete")}
      canExport={can(v, "release", "export")}
    />
  );
}
