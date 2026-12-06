import { requireScreen } from "@/server/screen";
import { getSetting } from "@/server/settings";
import { listHolidays } from "@/server/services/admin";
import Screen from "@/screens/superadmin-mobile/SAM08PengaturanJamKerja";
import { screenMetadata } from "@/i18n/metadata";

export const generateMetadata = screenMetadata("SA-M08");

export default async function Page() {
  await requireScreen("SA-M08");
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const year = Number(today.slice(0, 4));
  const [settings, holidays] = await Promise.all([getSetting("workHours"), listHolidays()]);
  // Tahun lalu ke atas saja agar daftar tetap ringkas.
  const shown = holidays.filter((h) => Number(h.date.slice(0, 4)) >= year - 1).map((h) => ({ date: h.date, name: h.name }));
  return <Screen settings={settings} holidays={shown} today={today} />;
}
