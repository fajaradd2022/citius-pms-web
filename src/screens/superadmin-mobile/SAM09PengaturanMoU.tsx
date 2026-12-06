import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { MouForm } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M09 · Pengaturan – MoU (PRD §11.7). Batas mandays tanda tangan PIC vs Approver + ketentuan dokumen.
 * Simpan → `updateSettingAction("mou", nilai)` (validasi & Audit Log di server).
 */
export default function SAM09PengaturanMoU({ settings }: { settings: Settings["mou"] }) {
  const t = useTranslations("SAM09");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <MouForm initial={settings} />
    </div>
  );
}
