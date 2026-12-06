import { SendIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { buttonClass } from "@/components/ui/button";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { WhatsappForm } from "@/components/sa/SettingsForms";
import { WaTestButton } from "@/components/sa/TemplateManager";
import type { Settings } from "@/lib/settings-schema";

/**
 * SA-M12 · Pengaturan – WhatsApp (PRD §10.4, §11.7): status WAHA, ID grup WA Support, jam reminder,
 * penggabungan balasan, batas laju kirim. Simpan → `updateSettingAction("whatsapp")`.
 */
export type WahaState = "connected" | "scan_qr" | "disconnected" | "error" | "dry-run";

/** `key` = kunci katalog `sa.waha.<key>`. */
const BADGE: Record<WahaState, { key: string; box: string; dot: string; text: string }> = {
  connected: { key: "connected", box: "bg-success-tint", dot: "bg-success-dark", text: "text-success-dark" },
  scan_qr: { key: "scan_qr", box: "bg-warning-tint", dot: "bg-warning-dark", text: "text-warning-dark" },
  disconnected: { key: "disconnected", box: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  error: { key: "error", box: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" },
  "dry-run": { key: "dryRun", box: "bg-line-2", dot: "bg-ink-soft", text: "text-ink-soft" },
};

export default function SAM12PengaturanWhatsApp({ settings, waha, canTest }: { settings: Settings["whatsapp"]; waha: { state: WahaState; detail: string }; canTest: boolean }) {
  const b = BADGE[waha.state];
  const t = useTranslations("SAM12");
  const ts = useTranslations("sa");
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader eyebrow={ts("settings")} title={t("title")} back="/sa-m06" />
      <WhatsappForm
        initial={settings}
        status={
          <div title={waha.state === "dry-run" ? ts("waha.dryRunDetail") : waha.detail} className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${b.box}`}>
            <div className={`size-[6px] shrink-0 rounded-[50%] ${b.dot}`} />
            <div className={`text-[11px] font-semibold whitespace-nowrap ${b.text}`}>{ts(`waha.${b.key}.short`)}</div>
          </div>
        }
        testButton={
          canTest && (
            <WaTestButton className={buttonClass("secondary", "sm", "h-[44px] text-left disabled:opacity-50")}>
              <SendIcon className="size-[14px] shrink-0 text-ink" />
              {ts("waTest.button")}
            </WaTestButton>
          )
        }
      />
    </div>
  );
}
