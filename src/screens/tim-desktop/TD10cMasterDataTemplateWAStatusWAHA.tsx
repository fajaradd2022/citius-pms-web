import { SmartphoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MasterDataTabs } from "@/components/admin/AdminTabs";
import { RefreshButton, TemplateEditor, type TemplateItem } from "@/components/admin/TemplateEditor";
import { WahaBadge, type WahaInfo } from "@/components/admin/WhatsAppForm";
import { fmtDate, fmtTime } from "@/lib/labels";

/**
 * T-D10c · Master Data – Template WA & Status WAHA
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node pZFWK), 1840x618 px.
 * Data: `listTemplates(v)` (event × ID/EN), `wahaStatus(v)` + `outboxLog(v)` 100 pesan terakhir (PRD §10.2–10.4).
 */
export type OutboxItem = {
  id: number;
  event: string;
  /** Nama event bawaan (cadangan bila belum ada di katalog `admin.events`). */
  eventName: string;
  isGroup: boolean;
  recipient: string | null;
  status: string;
  attempts: number;
  lastError: string | null;
  createdAt: Date | string;
};

export type TD10cProps = {
  templates: TemplateItem[];
  canUpdate: boolean;
  /** null bila tidak punya izin Lihat Pengaturan. */
  waha: null | { info: WahaInfo; groupChatId: string; rateSeconds: number; reminderStart: string; reminderEnd: string; outbox: OutboxItem[] };
};

const STATUS: Record<string, { tone: BadgeTone; className?: string }> = {
  sent: { tone: "green" },
  queued: { tone: "gray" },
  failed: { tone: "red", className: "text-danger-dark" },
};

function InfoLine({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
      <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{label}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      <div className="min-w-0 truncate text-right text-[13px] text-ink font-semibold">{value}</div>
    </div>
  );
}

export default function TD10cMasterDataTemplateWAStatusWAHA({ templates, canUpdate, waha }: TD10cProps) {
  const t = useTranslations("TD10c");
  const te = useTranslations("admin.events");
  const tw = useTranslations("admin.waha");
  const f = useFmt();
  const eventName = (m: OutboxItem) => (te.has(m.event) ? te(m.event) : m.eventName);
  const hhmm = (s: string) => (f.locale === "id" ? s.replace(":", ".") : s);
  const statusLabel = (m: OutboxItem) => (m.status === "failed" ? t("outbox.failed", { n: m.attempts }) : m.status === "queued" && m.attempts > 0 ? t("outbox.retry", { n: m.attempts }) : t.has(`outbox.status.${m.status}`) ? t(`outbox.status.${m.status}`) : m.status);
  const today = fmtDate(new Date());
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[32px] items-start">
        <MasterDataTabs active="template" />
        <div className="w-full h-fit shrink-0 flex flex-wrap gap-[20px] items-start max-xl:flex-col">
          <TemplateEditor items={templates} canUpdate={canUpdate} />
          {waha && (
            <div id="status-waha" className="w-full max-w-[340px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-2xl:w-full max-2xl:grid max-2xl:grid-cols-2 max-xl:grid-cols-1 scroll-mt-[90px]">
              <Card as="div" className="h-fit shrink-0 gap-[12px]">
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <SmartphoneIcon className="size-[16px] shrink-0 text-ink-2" />
                  <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("wahaStatus")}</div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <WahaBadge state={waha.info.state} size="md" />
                </div>
                <InfoLine label={t("sender")} value={waha.info.state === "connected" ? waha.info.detail || "—" : "—"} />
                <InfoLine label={t("session")} value={waha.info.session} />
                <InfoLine label={t("supportGroup")} value={waha.groupChatId || t("notSet")} />
                <InfoLine label={t("rateLimit")} value={t("rateValue", { seconds: f.number(waha.rateSeconds) })} />
                <InfoLine label={t("reminderHours")} value={t("reminderValue", { start: hhmm(waha.reminderStart), end: hhmm(waha.reminderEnd) })} />
                {waha.info.state !== "connected" && <div className="w-full rounded-[8px] bg-canvas p-[10px] text-[12px] leading-[17px] text-ink-2">{waha.info.state === "scan_qr" ? tw("scanQrDetail") : waha.info.state === "dry-run" ? tw("dryRunDetail") : waha.info.detail}</div>}
                <RefreshButton className={buttonClass("secondary", "sm", "w-full disabled:opacity-60")} />
              </Card>
              <Card as="div" className="h-fit shrink-0 gap-[10px]">
                <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("outbox.title")}</div>
                {waha.outbox.length === 0 && <div className="text-[12px] text-ink-3">{t("outbox.empty")}</div>}
                <div className="w-full max-h-[420px] overflow-y-auto flex flex-col gap-[10px] pr-[2px]">
                  {waha.outbox.map((m) => {
                    const st = STATUS[m.status] ?? STATUS.queued;
                    const d = fmtDate(m.createdAt);
                    const label = statusLabel(m);
                    return (
                      <div key={m.id} className="w-full h-fit shrink-0 flex gap-[8px] items-start" title={m.lastError ?? undefined}>
                        <div className="pt-[2px] text-[11px] text-ink-3 font-['JetBrains_Mono',system-ui,sans-serif] font-normal whitespace-nowrap">{d === today ? fmtTime(m.createdAt) : d.slice(0, 5)}</div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="text-[12px] leading-[18px] text-ink font-normal">
                            {m.isGroup ? t("outbox.group") : t("outbox.dm", { name: m.recipient?.split(" ")[0] ?? "" }).trim()} · {eventName(m)}
                          </div>
                          {m.lastError && m.status !== "sent" && <div className="truncate text-[11px] text-danger-dark">{m.lastError}</div>}
                        </div>
                        <Badge tone={st.tone} size="sm" className={st.className}>
                          {label}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
