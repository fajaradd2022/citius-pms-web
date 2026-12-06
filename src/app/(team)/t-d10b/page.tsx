import { can } from "@/server/access";
import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { listModules } from "@/server/services/admin";
import Screen from "@/screens/tim-desktop/TD10bMasterDataModulKataKunci";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D10b");

export default async function Page() {
  const v = await requireScreen("T-D10b");
  const canSettings = can(v, "settings", "view");
  const [modules, ticket] = await Promise.all([listModules(v), canSettings ? getSetting("ticket") : Promise.resolve(null)]);
  return (
    <Screen
      rows={modules.map(({ module: m, tickets }) => ({ id: m.id, name: m.name, keywords: m.keywords, isActive: m.isActive, tickets }))}
      canCreate={can(v, "md_modules", "create")}
      canUpdate={can(v, "md_modules", "update")}
      canDelete={can(v, "md_modules", "delete")}
      typeKeywords={ticket?.typeKeywords ?? null}
    />
  );
}
