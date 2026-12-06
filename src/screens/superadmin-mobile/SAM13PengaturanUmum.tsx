import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { GeneralForm } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M13 · Pengaturan – Umum (PRD §11.7): bahasa default, versi & link APK.
 * Simpan → `updateSettingAction("general")`. Masa sesi hanya informasi (diatur Better Auth, §11.6).
 */
export default function SAM13PengaturanUmum({ settings }: { settings: Settings["general"] }) {
  const t = useTranslations("SAM13");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <GeneralForm initial={settings} sessionDays={90} />
    </div>
  );
}
