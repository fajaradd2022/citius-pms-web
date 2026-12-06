import { useTranslations } from "next-intl";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import { HolidayList, WorkHoursForm, type Holiday } from "@/components/admin/WorkHoursForm";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11b · Pengaturan – Jam Kerja
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node U9koZL), 1440x1342 px.
 * Data: `getAllSettings().workHours` + `listHolidays()` (PRD §11.7: master hari libur dikelola di tab ini).
 */
export type TD11bProps = { workHours: Settings["workHours"]; holidays: Holiday[]; canUpdate: boolean; side: SettingsSideData };

export default function TD11bPengaturanJamKerja({ workHours, holidays, canUpdate, side }: TD11bProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="workHours" side={side} info={t("workHours.info")}>
      <WorkHoursForm initial={workHours} canUpdate={canUpdate} />
      <HolidayList holidays={holidays} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
