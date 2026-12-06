import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { TicketForm } from "@/components/sa/SettingsForms";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M11 · Pengaturan – Tiket (PRD §11.7). Kata kunci jenis permintaan + sinonim normalisasi (PRD §8.2, §8.6).
 * Simpan → `updateSettingAction("ticket", nilai)` (validasi & Audit Log di server).
 */
export default function SAM11PengaturanTiket({ settings }: { settings: Settings["ticket"] }) {
  const t = useTranslations("SAM11");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <TicketForm initial={settings} />
    </div>
  );
}
