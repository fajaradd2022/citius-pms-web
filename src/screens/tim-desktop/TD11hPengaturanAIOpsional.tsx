import { useTranslations } from "next-intl";
import { AiForm } from "@/components/admin/GeneralAiForms";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11h · Pengaturan – AI (opsional)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node j1LzDq). Data: `getAllSettings().ai` (PRD §11.7).
 */
export type TD11hProps = { ai: Settings["ai"]; canUpdate: boolean; side: SettingsSideData };

export default function TD11hPengaturanAIOpsional({ ai, canUpdate, side }: TD11hProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="ai" side={side} info={t("ai.info")}>
      <AiForm initial={ai} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
