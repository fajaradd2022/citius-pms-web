import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD11ePengaturanTiket";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11e");

export default async function Page() {
  const v = await requireScreen("T-D11e");
  const { settings, canUpdate, side } = await settingsPageData(v);
  return <Screen ticket={settings.ticket} canUpdate={canUpdate} side={side} />;
}
