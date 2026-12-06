import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD11PengaturanSuperAdmin";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11");

export default async function Page() {
  const v = await requireScreen("T-D11");
  const { settings, canUpdate, side } = await settingsPageData(v);
  return <Screen sla={settings.sla} canUpdate={canUpdate} side={side} />;
}
