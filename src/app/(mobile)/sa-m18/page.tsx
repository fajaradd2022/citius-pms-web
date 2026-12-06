import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { listRoles } from "@/server/services/admin";
import Screen from "@/screens/superadmin-mobile/SAM18EditHakAkses";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M18");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("SA-M18");
  const id = Number(one((await searchParams).id));
  if (!id) redirect("/sa-m17");
  const roles = await listRoles(v);
  const r = roles.find((x) => x.id === id);
  if (!r) notFound();
  return (
    <Screen
      role={{ id: r.id, name: r.name, description: r.description, systemKey: r.systemKey, orgType: r.orgType, isSystem: r.isSystem, isLocked: r.isLocked, users: r.users, matrix: r.matrix }}
      others={roles.filter((x) => x.id !== r.id && x.orgType === r.orgType).map((x) => ({ id: x.id, name: x.name, matrix: x.matrix }))}
      canUpdate={can(v, "roles", "update")}
      canCreate={can(v, "roles", "create")}
      canDelete={can(v, "roles", "delete")}
    />
  );
}
