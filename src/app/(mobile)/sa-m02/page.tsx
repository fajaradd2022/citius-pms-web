import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listUsers } from "@/server/services/admin";
import Screen from "@/screens/superadmin-mobile/SAM02MasterUser";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M02");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("SA-M02");
  const sp = await searchParams;
  const q = (one(sp.q) ?? "").trim();
  const orgParam = one(sp.org);
  const org = orgParam === "customer" || orgParam === "vendor" ? orgParam : "all";
  const rows = await listUsers(v, q.length >= 3 ? q : undefined);
  const counts = { all: rows.length, customer: rows.filter((r) => r.orgType === "customer").length, vendor: rows.filter((r) => r.orgType === "vendor").length };
  const users = rows
    .filter((r) => org === "all" || r.orgType === org)
    .map((r) => ({ id: r.id, name: r.name, username: r.username, orgName: r.orgName, orgType: r.orgType, roleName: r.roleName, level: r.level, isActive: r.isActive }));
  return <Screen users={users} counts={counts} org={org} query={q.length >= 3 ? q : ""} canCreate={can(v, "md_users", "create")} />;
}
