import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listRoles } from "@/server/services/admin";
import { userNames } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD10dMasterDataRoleHakAkses";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D10d");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("T-D10d");
  const sp = await searchParams;
  const roles = await listRoles(v);
  const names = await userNames(roles.map((r) => r.updatedBy ?? ""));
  return (
    <Screen
      roles={roles.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        orgType: r.orgType,
        systemKey: r.systemKey,
        isSystem: r.isSystem,
        isLocked: r.isLocked,
        users: r.users,
        matrix: r.matrix,
        granted: r.granted,
        total: r.total,
        updatedAt: r.updatedAt,
        updatedByName: r.updatedBy ? (names[r.updatedBy] ?? null) : null,
      }))}
      initialRoleId={Number(one(sp.role)) || undefined}
      canCreate={can(v, "roles", "create")}
      canUpdate={can(v, "roles", "update")}
      canDelete={can(v, "roles", "delete")}
    />
  );
}
