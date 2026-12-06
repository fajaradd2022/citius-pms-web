import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD11gPengaturanUmum";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11g");

export default async function Page() {
  const v = await requireScreen("T-D11g");
  const { settings, canUpdate, side } = await settingsPageData(v);
  return <Screen general={settings.general} canUpdate={canUpdate} side={side} />;
}
