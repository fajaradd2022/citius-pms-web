import { useTranslations } from "next-intl";
import { ArrowLeftIcon, FileTextIcon, ImageIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/customer-mobile/cards";
import { TicketActionsButton } from "@/components/customer-mobile/ticket-actions";
import { CustomerActionCard } from "@/components/tickets/CustomerActionCard";
import { ReplyBox } from "@/components/tickets/ReplyBox";
import { ScopeStatusChip } from "@/components/tickets/ScopeCard";
import { SCOPE_ANCHOR, activeScopeVersion, scopeChip } from "@/components/tickets/scope-utils";
import { TicketStepper } from "@/components/tickets/TicketStepper";
import { TicketThread } from "@/components/tickets/TicketThread";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * C-M07 · Detail Tiket
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node VWe2Z), 390x866 px.
 * Data: `getTicketDetail` - customer tidak pernah menerima Status Respon, SLA, Analisis Developer, komentar internal.
 */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-start">
      <div className="text-[12px] w-[70px] shrink-0 text-ink-2 font-normal pt-[1px]">{label}</div>
      <div className="text-[13px] leading-[20px] flex-1 min-w-0 text-ink font-medium whitespace-pre-wrap break-words">{children}</div>
    </div>
  );
}

export default function CM07DetailTiket({ detail: t }: { detail: TicketDetail }) {
  const tr = useTranslations("CM07");
  const tc = useTranslations("common");
  const tq = useTranslations("tickets.reply");
  const L = useLabels();
  const sys = useSystemText();
  const f = useFmt();
  const isCR = t.classification === "CR" || t.typeSuggested === "CR";
  const kind = t.classification ? L.classification(t.classification) : t.typeSuggested ? L.requestType(t.typeSuggested) : null;
  const ticketFiles = t.attachments.filter((a) => a.ownerType === "ticket");
  const msgCount = t.messages.filter((m) => m.kind !== "system").length;
  const scopeVersion = activeScopeVersion(t.scope);
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/c-m06" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold whitespace-nowrap">{t.number}</h1>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{[t.module, kind].filter(Boolean).join(" · ")}</div>
        </div>
        <TicketActionsButton
          info={{ id: t.id, number: t.number, title: t.title, canReply: t.actions.reply, canCancel: t.actions.cancel }}
          className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative"
        />
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[16px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* Title Block */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
          <StatusPill status={t.status} />
          <div className="text-[20px] leading-[26px] w-full text-ink font-bold break-words">{t.title}</div>
          <div className="text-[12px] text-ink-2">
            {tr("reportedBy", { name: t.reporter.name, date: f.dateTime(t.reportedAt) })}
          </div>
        </div>
        {/* Stepper Card */}
        <Card as="div" className="h-fit shrink-0 flex-row gap-0 py-[14px] px-[4px] rounded-[14px]">
          <TicketStepper status={t.status} isCR={isCR} compact />
        </Card>
        {/* Status Now + aksi (Ubah, Batalkan, Batalkan CR, Tutup CR, Ubah Permintaan, UAT, Setujui Ruang Lingkup) */}
        <CustomerActionCard detail={t} mobile />
        {/* Summary */}
        <Card as="div" className="h-fit shrink-0 gap-[10px] p-[14px] rounded-[14px]">
          <Row label={tr("problem")}>{t.description}</Row>
          {t.expectedResult && <Row label={tr("expected")}>{t.expectedResult}</Row>}
          {t.baselineRef && <Row label={tr("baseline")}>{t.baselineRef}</Row>}
          {t.followUpNote && <Row label={tr("followUp")}>{sys(t.followUpNote)}</Row>}
          {t.scope && scopeVersion && (
            <Row label={tr("scope")}>
              <a href={`#${SCOPE_ANCHOR}`} className="inline-flex flex-wrap items-center gap-[6px] text-primary hover:underline">
                {tr("scopeVersion", { version: scopeVersion.version })}
                <ScopeStatusChip chip={scopeChip(t.scope, scopeVersion)} />
              </a>
            </Row>
          )}
          {t.scope?.mandays != null && (
            <Row label={tr("mandays")}>
              {f.mandays(t.scope.mandays)}
              {t.scope.scheduleStart && t.scope.scheduleEnd ? ` · ${f.longDate(t.scope.scheduleStart)} – ${f.longDate(t.scope.scheduleEnd)}` : ""}
            </Row>
          )}
          {t.release && <Row label={tr("release")}>{t.release.version}</Row>}
          {t.legacyNumber && <Row label={tr("legacy")}>{t.legacyNumber}</Row>}
          {t.replaces && <Row label={tr("replaces")}>{t.replaces}</Row>}
          {ticketFiles.length > 0 && (
            <div className="w-full flex flex-wrap gap-[8px] pt-[2px]">
              {ticketFiles.map((f) => (
                <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex max-w-full items-center gap-[8px] rounded-[10px] px-[10px] py-[7px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas">
                  {f.mime.startsWith("image/") ? <ImageIcon className="size-[15px] shrink-0 text-ink-2" /> : <FileTextIcon className="size-[15px] shrink-0 text-ink-2" />}
                  <span className="truncate text-[12px] font-semibold text-ink">{f.fileName}</span>
                </a>
              ))}
            </div>
          )}
        </Card>
        {/* Thread */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] items-start">
          <div className="w-full flex items-center gap-[8px]">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("discussion")}</div>
            <div className="flex-1" />
            <div className="text-[12px] text-ink-2">{tr("messages", { count: msgCount })}</div>
          </div>
          <TicketThread detail={t} audience="customer" compact />
        </div>
      </div>
      {/* Reply Bar */}
      {t.actions.reply && (
        <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex pt-[10px] px-[12px] pb-[16px] items-center bg-surface border-t border-line">
          <ReplyBox ticketId={t.id} compact placeholder={t.status === "NEED_INFO" ? tq("placeholderNeedInfo") : tq("placeholder")} />
        </div>
      )}
    </div>
  );
}
