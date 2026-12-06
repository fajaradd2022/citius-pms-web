import { requireScreen } from "@/server/screen";
import { settingsPageData } from "@/server/services/admin-extra";
import { wahaStatus } from "@/server/services/integrations";
import Screen from "@/screens/tim-desktop/TD11fPengaturanWhatsApp";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11f");

export default async function Page() {
  const v = await requireScreen("T-D11f");
  const [{ settings, canUpdate, side }, waha] = await Promise.all([settingsPageData(v), wahaStatus(v)]);
  return <Screen whatsapp={settings.whatsapp} waha={waha} canUpdate={canUpdate} side={side} />;
}
