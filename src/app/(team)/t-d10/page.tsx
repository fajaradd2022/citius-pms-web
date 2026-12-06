import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listUsers, organizationsList, rolesForSelect } from "@/server/services/admin";
import { roleSystemKeys, userSessionCounts } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD10MasterDataUserModul";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D10");

const SORTS = { name: "name", org: "orgName", role: "roleName" } as const;

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D10");
  const sp = await searchParams;
  const q = one(sp.q) ?? undefined;
  const size = Math.min(Math.max(Number(one(sp.size) ?? 10) || 10, 5), 100);
  const sortKey = SORTS[(one(sp.sort) ?? "") as keyof typeof SORTS];
  const dir = one(sp.dir) === "asc" ? 1 : -1;

  const [users, sessions, orgs, roles, sysKeys] = await Promise.all([listUsers(v, q), userSessionCounts(v), organizationsList(), rolesForSelect(), roleSystemKeys()]);
  const all = sortKey ? [...users].sort((a, b) => dir * String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? ""), "id")) : users;
  const total = all.length;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(Number(one(sp.page) ?? 1) || 1, 1), pageCount);
  const rows = all.slice((page - 1) * size, page * size).map((u) => ({ ...u, sessions: sessions[u.id] ?? 0, roleSystemKey: sysKeys[u.roleId] ?? null }));

  return (
    <Screen
      rows={rows}
      total={total}
      page={page}
      size={size}
      pageCount={pageCount}
      orgs={orgs.map((o) => ({ id: o.id, name: o.name, shortName: o.shortName, type: o.type }))}
      roles={roles.map((r) => ({ ...r, systemKey: sysKeys[r.id] ?? null }))}
      canCreate={can(v, "md_users", "create")}
      canUpdate={can(v, "md_users", "update")}
      canExport={can(v, "md_users", "export")}
    />
  );
}
