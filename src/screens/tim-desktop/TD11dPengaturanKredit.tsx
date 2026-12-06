import { useTranslations } from "next-intl";
import { CreditForm, type TopUpRow } from "@/components/admin/CreditForm";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11d · Pengaturan – Kredit
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim. Data: `getAllSettings().credit` + top-up terakhir dari ledger (PRD §11.4, §11.7).
 */
export type TD11dProps = { credit: Settings["credit"]; topUps: TopUpRow[] | null; canTopUp: boolean; canUpdate: boolean; side: SettingsSideData };

export default function TD11dPengaturanKredit({ credit, topUps, canTopUp, canUpdate, side }: TD11dProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="credit" side={side} info={t("credit.info")}>
      <CreditForm initial={credit} canUpdate={canUpdate} topUps={topUps} canTopUp={canTopUp} />
    </SettingsShell>
  );
}
