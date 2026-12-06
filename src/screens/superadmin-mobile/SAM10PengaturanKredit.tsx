import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { CreditForm } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M10 · Pengaturan – Kredit (PRD §11.7). Saldo awal, periode, dan sisa kredit akhir periode.
 * Simpan → `updateSettingAction("credit", nilai)` (validasi & Audit Log di server).
 */
export default function SAM10PengaturanKredit({ settings }: { settings: Settings["credit"] }) {
  const t = useTranslations("SAM10");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <CreditForm initial={settings} />
    </div>
  );
}
