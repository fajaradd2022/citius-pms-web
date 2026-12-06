import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import Screen from "@/screens/superadmin-mobile/SAM10PengaturanKredit";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M10");

export default async function Page() {
  await requireScreen("SA-M10");
  const settings = await getSetting("credit");
  return <Screen settings={settings} />;
}
