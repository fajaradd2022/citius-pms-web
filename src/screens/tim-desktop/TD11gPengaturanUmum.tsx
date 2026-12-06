import { useTranslations } from "next-intl";
import { GeneralForm } from "@/components/admin/GeneralAiForms";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11g · Pengaturan – Umum
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim. Data: `getAllSettings().general` (PRD §11.7).
 */
export type TD11gProps = { general: Settings["general"]; canUpdate: boolean; side: SettingsSideData };

export default function TD11gPengaturanUmum({ general, canUpdate, side }: TD11gProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="general" side={side} info={t("general.info")}>
      <GeneralForm initial={general} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
