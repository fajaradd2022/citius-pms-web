import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import Screen from "@/screens/superadmin-mobile/SAM13PengaturanUmum";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M13");

export default async function Page() {
  await requireScreen("SA-M13");
  const settings = await getSetting("general");
  return <Screen settings={settings} />;
}
