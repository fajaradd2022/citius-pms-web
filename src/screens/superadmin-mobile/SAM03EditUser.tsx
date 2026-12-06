import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { UserForm, type EditableUser } from "@/components/sa/UserForm";

/**
 * SA-M03 · Edit User (`?id=<userId>`) / Tambah User (`?new=1`).
 * Simpan → createUserAction / updateUserAction; Keamanan → resetPasswordAction / revokeUserSessionsAction.
 */
export default function SAM03EditUser({
  user,
  orgs,
  roles,
  canUpdate,
  isSelf,
}: {
  user: EditableUser | null;
  orgs: { id: number; name: string; type: "customer" | "vendor" }[];
  roles: { id: number; name: string; orgType: "customer" | "vendor" }[];
  canUpdate: boolean;
  isSelf: boolean;
}) {
  const t = useTranslations("SAM03");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader title={user ? t("titleEdit") : t("titleNew")} subtitle={user ? user.name : t("subtitleNew")} back="/sa-m02" />
      <UserForm key={user?.id ?? "new"} user={user} orgs={orgs} roles={roles} canUpdate={canUpdate} isSelf={isSelf} />
    </div>
  );
}
