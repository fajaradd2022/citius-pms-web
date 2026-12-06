import { useTranslations } from "next-intl";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import { SlaForm } from "@/components/admin/SlaForm";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11 · Pengaturan (Super Admin) – tab SLA
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node zdD7H), 1440x1021 px.
 * Data: `getAllSettings().sla` (PRD §11.7); simpan → `updateSettingAction("sla", …)` (zod + Audit Log).
 */
export type TD11Props = { sla: Settings["sla"]; canUpdate: boolean; side: SettingsSideData };

export default function TD11PengaturanSuperAdmin({ sla, canUpdate, side }: TD11Props) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="sla" side={side} info={t("sla.info")}>
      <SlaForm initial={sla} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
