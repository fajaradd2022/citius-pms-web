import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { WorkHoursForm, type Holiday } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M08 · Pengaturan – Jam Kerja (PRD §11.7): hari & jam kerja (`updateSettingAction("workHours")`)
 * + master hari libur (`saveHolidayAction` / `deleteHolidayAction`, langsung tersimpan).
 */
export default function SAM08PengaturanJamKerja({ settings, holidays, today }: { settings: Settings["workHours"]; holidays: Holiday[]; today: string }) {
  const t = useTranslations("SAM08");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <WorkHoursForm initial={settings} holidays={holidays} today={today} />
    </div>
  );
}
