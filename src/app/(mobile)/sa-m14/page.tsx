import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import Screen from "@/screens/superadmin-mobile/SAM14PengaturanAIOpsional";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M14");

export default async function Page() {
  await requireScreen("SA-M14");
  const settings = await getSetting("ai");
  return <Screen settings={settings} />;
}
