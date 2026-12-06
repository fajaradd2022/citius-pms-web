import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listLedger } from "@/server/services/credit";
import { customerOrgs, listQueryFrom, pageRows } from "@/server/services/docs-extra";
import Screen from "@/screens/tim-desktop/TD08KreditMandaysLedger";
import { getLabels } from "@/i18n/labels-server";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D08");

/** `/t-d08?org=&q=&page=&size=&sort=createdAt|mandays&dir=` */
export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D08");
  const sp = await searchParams;
  const orgParam = Number(one(sp.org));
  const [ledger, orgs, L] = await Promise.all([listLedger(v, Number.isInteger(orgParam) && orgParam > 0 ? orgParam : undefined), customerOrgs(), getLabels()]);
  const { rows: all, ...rest } = ledger;
  const periodStart = new Date(`${ledger.balance.period.start}T00:00:00+07:00`);
  const usedCount = all.filter((r) => r.kind === "consume" && r.createdAt >= periodStart).length;
  const query = listQueryFrom(sp);
  const data = pageRows(
    all,
    { ...query, sort: query.sort ?? "createdAt" },
    (r) => [L.creditKind(r.kind), r.reference, r.note, r.by ?? ""].join(" "),
    { createdAt: (r) => +r.createdAt, mandays: (r) => Number(r.mandays) },
  );
  return (
    <Screen
      {...data}
      ledger={rest}
      usedCount={usedCount}
      orgs={orgs}
      orgName={orgs.find((o) => o.id === ledger.orgId)?.name ?? ""}
      canTopUp={can(v, "credit", "create")}
      canExport={can(v, "credit", "export")}
    />
  );
}
