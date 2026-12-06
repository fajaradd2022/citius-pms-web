import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD11hPengaturanAIOpsional";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11h");

export default async function Page() {
  const v = await requireScreen("T-D11h");
  const { settings, canUpdate, side } = await settingsPageData(v);
  return <Screen ai={settings.ai} canUpdate={canUpdate} side={side} />;
}
