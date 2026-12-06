import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { SlaForm } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M07 · Pengaturan – SLA (PRD §11.7). Batas tiap tahap tiket + target perbaikan Bug per prioritas.
 * Simpan → `updateSettingAction("sla", nilai)` (validasi & Audit Log di server).
 */
export default function SAM07PengaturanSLA({ settings }: { settings: Settings["sla"] }) {
  const t = useTranslations("SAM07");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <SlaForm initial={settings} />
    </div>
  );
}
