import { useTranslations } from "next-intl";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import { WhatsAppForm, type WahaInfo } from "@/components/admin/WhatsAppForm";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11f · Pengaturan – WhatsApp
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim. Data: `getAllSettings().whatsapp` + `wahaStatus()` (PRD §10.4, §11.7).
 */
export type TD11fProps = { whatsapp: Settings["whatsapp"]; waha: WahaInfo; canUpdate: boolean; side: SettingsSideData };

export default function TD11fPengaturanWhatsApp({ whatsapp, waha, canUpdate, side }: TD11fProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="whatsapp" side={side} info={t("whatsapp.info")}>
      <WhatsAppForm initial={whatsapp} waha={waha} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
