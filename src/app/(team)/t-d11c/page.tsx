import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD11cPengaturanMoU";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11c");

export default async function Page() {
  const v = await requireScreen("T-D11c");
  const { settings, canUpdate, side } = await settingsPageData(v);
  return <Screen mou={settings.mou} canUpdate={canUpdate} side={side} />;
}
