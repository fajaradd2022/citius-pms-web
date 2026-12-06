import { requireScreen } from "@/server/screen";
import { listHolidays } from "@/server/services/admin";
import { settingsPageData } from "@/server/services/admin-extra";
import Screen from "@/screens/tim-desktop/TD11bPengaturanJamKerja";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("T-D11b");

export default async function Page() {
  const v = await requireScreen("T-D11b");
  const year = Number(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).slice(0, 4));
  const [{ settings, canUpdate, side }, holidays] = await Promise.all([settingsPageData(v), listHolidays()]);
  return <Screen workHours={settings.workHours} holidays={holidays.filter((h) => h.date >= `${year}-01-01`)} canUpdate={canUpdate} side={side} />;
}
