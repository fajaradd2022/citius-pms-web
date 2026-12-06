import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import Screen from "@/screens/superadmin-mobile/SAM11PengaturanTiket";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M11");

export default async function Page() {
  await requireScreen("SA-M11");
  const settings = await getSetting("ticket");
  return <Screen settings={settings} />;
}
