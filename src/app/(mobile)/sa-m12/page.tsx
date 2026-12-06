import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { wahaStatus } from "@/server/services/integrations";
import Screen from "@/screens/superadmin-mobile/SAM12PengaturanWhatsApp";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M12");

export default async function Page() {
  const v = await requireScreen("SA-M12");
  const [settings, waha] = await Promise.all([getSetting("whatsapp"), wahaStatus(v)]);
  return <Screen settings={settings} waha={{ state: waha.state, detail: waha.detail }} canTest={!!v.waNumber} />;
}
