import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { listModules } from "@/server/services/admin";
import Screen from "@/screens/superadmin-mobile/SAM04ModulKataKunci";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M04");

export default async function Page() {
  const v = await requireScreen("SA-M04");
  const rows = await listModules(v);
  const modules = rows.map(({ module: m, tickets }) => ({ id: m.id, name: m.name, keywords: m.keywords, isActive: m.isActive, tickets }));
  return <Screen modules={modules} canCreate={can(v, "md_modules", "create")} canUpdate={can(v, "md_modules", "update")} canDelete={can(v, "md_modules", "delete")} />;
}
