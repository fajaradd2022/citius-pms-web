import { useTranslations } from "next-intl";
import { SettingsShell, type SettingsSideData } from "@/components/admin/SettingsShell";
import { TicketSettingsForm } from "@/components/admin/TicketSettingsForm";
import type { Settings } from "@/lib/settings-schema";

/**
 * T-D11e · Pengaturan – Tiket
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim. Data: `getAllSettings().ticket` (PRD §8.2, §8.6, §11.7).
 */
export type TD11eProps = { ticket: Settings["ticket"]; canUpdate: boolean; side: SettingsSideData };

export default function TD11ePengaturanTiket({ ticket, canUpdate, side }: TD11eProps) {
  const t = useTranslations("TD11");
  return (
    <SettingsShell active="ticket" side={side} info={t("ticket.info")}>
      <TicketSettingsForm initial={ticket} canUpdate={canUpdate} />
    </SettingsShell>
  );
}
