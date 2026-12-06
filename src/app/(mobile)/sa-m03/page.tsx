import { notFound, redirect } from "next/navigation";
import { can } from "@/server/access";
import { NotFoundError } from "@/server/errors";
import { one, type SearchParams } from "@/server/params";
import { requireScreen } from "@/server/screen";
import { organizationsList, rolesForSelect } from "@/server/services/admin";
import { userDetail } from "@/server/services/sa-extra";
import Screen from "@/screens/superadmin-mobile/SAM03EditUser";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M03");

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const v = await requireScreen("SA-M03");
  const sp = await searchParams;
  const id = one(sp.id);
  const creating = one(sp.new) === "1";
  if (!id && !creating) redirect("/sa-m02");
  if (creating && !can(v, "md_users", "create")) redirect("/sa-m02");

  const [orgs, roles, detail] = await Promise.all([
    organizationsList(),
    rolesForSelect(),
    id && !creating
      ? userDetail(v, id).catch((e) => {
          if (e instanceof NotFoundError) return null;
          throw e;
        })
      : Promise.resolve(undefined),
  ]);
  if (detail === null) notFound();
  const user = detail
    ? {
        id: detail.id,
        name: detail.name,
        username: detail.username,
        orgId: detail.orgId,
        roleId: detail.roleId,
        level: detail.level,
        waNumber: detail.waNumber,
        waVerifiedAt: detail.waVerifiedAt ? detail.waVerifiedAt.toISOString() : null,
        isActive: detail.isActive,
        sessions: detail.sessions,
      }
    : null;
  return (
    <Screen
      user={user}
      orgs={orgs.map((o) => ({ id: o.id, name: o.name, type: o.type }))}
      roles={roles}
      canUpdate={can(v, "md_users", "update")}
      isSelf={user?.id === v.id}
    />
  );
}
