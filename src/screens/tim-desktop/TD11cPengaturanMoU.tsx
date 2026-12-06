import { useTranslations } from "next-intl";
import { MouForm } from "@/components/admin/MouForm";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11c · Pengaturan – MoU
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim. Data: `getAllSettings().mou` (PRD §11.7).
 */
export type TD11cProps = { mou: Settings["mou"]; canUpdate: boolean; side: SettingsSideData };

export default function TD11cPengaturanMoU({ mou, canUpdate, side }: TD11cProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="mou" side={side} info={t("mou.info")}>
      <MouForm initial={mou} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
