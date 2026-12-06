import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import Screen from "@/screens/superadmin-mobile/SAM09PengaturanMoU";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M09");

export default async function Page() {
  await requireScreen("SA-M09");
  const settings = await getSetting("mou");
  return <Screen settings={settings} />;
}
