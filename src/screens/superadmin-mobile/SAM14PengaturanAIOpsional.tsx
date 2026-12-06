import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { AiForm } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M14 · Pengaturan – AI (opsional) (PRD §11.7). Saklar AI intake + model.
 * Simpan → `updateSettingAction("ai", nilai)` (validasi & Audit Log di server).
 */
export default function SAM14PengaturanAIOpsional({ settings }: { settings: Settings["ai"] }) {
  const t = useTranslations("SAM14");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <AiForm initial={settings} />
    </div>
  );
}
