import { QrCodeIcon, WifiIcon, WifiOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBar } from "@/components/layout/StatusBar";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SAHeader, SCREEN_CLASS } from "@/components/sa/SAHeader";
import { useEventName } from "@/components/sa/sa-labels";
import { TemplateManager, WaTestButton, type TemplateItem } from "@/components/sa/TemplateManager";
import { useFmt } from "@/i18n/format";

/**
 * SA-M05 · Template WA & Status WAHA (PRD §10.3–10.4): status sesi WAHA + antrean outbox,
 * template per event & bahasa (ubah lewat `saveTemplateAction`), dan log pesan terakhir.
 */
export type WahaInfo = { state: "connected" | "scan_qr" | "disconnected" | "error" | "dry-run"; session: string; detail: string };
export type OutboxRow = { id: number; event: string; recipient: string | null; chatId: string; status: "queued" | "sent" | "failed"; attempts: number; lastError: string | null; createdAt: string };

/** `key` = kunci katalog `sa.waha.<key>`. */
const WAHA_UI: Record<WahaInfo["state"], { key: string; box: string; text: string; Icon: typeof WifiIcon }> = {
  connected: { key: "connected", box: "bg-success-tint", text: "text-success-dark", Icon: WifiIcon },
  scan_qr: { key: "scan_qr", box: "bg-warning-tint", text: "text-warning-dark", Icon: QrCodeIcon },
  disconnected: { key: "disconnected", box: "bg-primary-tint", text: "text-danger-dark", Icon: WifiOffIcon },
  error: { key: "error", box: "bg-primary-tint", text: "text-danger-dark", Icon: WifiOffIcon },
  "dry-run": { key: "dryRun", box: "bg-line-2", text: "text-ink", Icon: WifiOffIcon },
};

const OUTBOX_UI = {
  queued: "bg-info-tint text-info-dark",
  sent: "bg-success-tint text-success-dark",
  failed: "bg-primary-tint text-danger-dark",
} as const;

export default function SAM05TemplateWAStatusWAHA({
  waha,
  stats,
  templates,
  log,
  canUpdate,
  canTest,
}: {
  waha: WahaInfo | null;
  stats: { queued: number; failed: number; sentToday: number } | null;
  templates: TemplateItem[];
  log: OutboxRow[];
  canUpdate: boolean;
  canTest: boolean;
}) {
  const t = useTranslations("SAM05");
  const ts = useTranslations("sa");
  const f = useFmt();
  const eventName = useEventName();
  const ui = waha ? WAHA_UI[waha.state] : null;
  // Detail dry-run dari service berbahasa Indonesia → pakai teks katalog; detail lain teknis (nama/nomor WA, kode HTTP).
  const detail = waha ? (waha.state === "dry-run" ? ts("waha.dryRunDetail") : waha.detail || t("session", { session: waha.session })) : "";
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <SAHeader title={t("title")} subtitle={t("subtitle")} back="/sa-m01" />
      <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[4px] px-[16px] pb-[24px] items-start">
        {waha && ui && (
          <div className={`w-full h-fit shrink-0 flex gap-[12px] p-[14px] items-center rounded-[12px] ${ui.box}`}>
            <ui.Icon className={`size-[20px] shrink-0 ${ui.text}`} />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className={`text-[14px] font-bold whitespace-nowrap ${ui.text}`}>{ts(`waha.${ui.key}.title`)}</div>
              <div className={`text-[12px] font-normal w-full break-words ${ui.text}`}>
                {[detail, stats ? t("queue", { queued: stats.queued, failed: stats.failed }) : null].filter(Boolean).join(" · ")}
              </div>
            </div>
            {canTest && (
              <WaTestButton className={buttonClass("secondary", "sm", "text-left disabled:opacity-50")}>{ts("waTest.button")}</WaTestButton>
            )}
          </div>
        )}
        <TemplateManager templates={templates} canUpdate={canUpdate} />
        {log.length > 0 && (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <div className="text-[12px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("log")}</div>
            <Card as="div" padded={false} className="h-fit shrink-0">
              {log.map((m, i) => (
                <div key={m.id} className={`w-full flex flex-col gap-[3px] py-[10px] px-[14px] ${i < log.length - 1 ? "border-b border-line-2" : ""}`}>
                  <div className="w-full flex items-center gap-[8px]">
                    <div className="text-[13px] font-semibold text-ink truncate min-w-0">{m.recipient ?? (m.chatId.endsWith("@g.us") ? t("group") : m.chatId.replace(/@c\.us$/, ""))}</div>
                    <div className="flex-1" />
                    <span className={`shrink-0 rounded-full px-[8px] py-[2px] text-[11px] font-semibold ${OUTBOX_UI[m.status]}`}>{t(`status.${m.status}`)}</span>
                  </div>
                  <div className="text-[11px] text-ink-3">
                    {eventName(m.event)} · {f.dateTime(m.createdAt)}
                    {m.attempts > 1 ? ` · ${t("attempts", { count: m.attempts })}` : ""}
                  </div>
                  {m.status === "failed" && m.lastError && <div className="text-[11px] text-danger-dark break-words">{m.lastError}</div>}
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
