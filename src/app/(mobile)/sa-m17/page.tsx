import { FEATURE_KEYS, FEATURES } from "@/lib/rbac";
import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { listRoles } from "@/server/services/admin";
import Screen from "@/screens/superadmin-mobile/SAM17RoleHakAkses";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M17");

export default async function Page() {
  const v = await requireScreen("SA-M17");
  const roles = await listRoles(v);
  // Super Admin (terkunci) memegang semua izin termasuk menu Role & Hak Akses - sama dengan hitungan SA-M18.
  const all = FEATURE_KEYS.reduce((n, f) => n + FEATURES[f].applicable.length, 0);
  return (
    <Screen
      roles={roles.map((r) => ({ id: r.id, name: r.name, systemKey: r.systemKey, orgType: r.orgType, isSystem: r.isSystem, isLocked: r.isLocked, users: r.users, granted: r.isLocked ? all : Math.min(r.granted, r.total), total: r.isLocked ? all : r.total }))}
      canCreate={can(v, "roles", "create")}
    />
  );
}
