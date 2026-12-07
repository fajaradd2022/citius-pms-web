import { FileTextIcon, ImageIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { CustomerActionCard } from "@/components/tickets/CustomerActionCard";
import { ReplyBox } from "@/components/tickets/ReplyBox";
import { ScopeStatusChip } from "@/components/tickets/ScopeCard";
import { SCOPE_ANCHOR, activeScopeVersion, scopeChip } from "@/components/tickets/scope-utils";
import { TicketStepper } from "@/components/tickets/TicketStepper";
import { TicketThread } from "@/components/tickets/TicketThread";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import type { TicketDetail } from "@/server/services/ticket-query";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

/**
 * C-D04 · Detail Tiket Customer
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node JdbQu), 1440x1455 px.
 * Data: `getTicketDetail` - customer tidak pernah menerima Status Respon, SLA, Analisis Developer, komentar internal.
 */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full items-center gap-[12px]">
      <div className="whitespace-nowrap text-[13px] text-ink-2">{label}</div>
      <div className="flex-1" />
      <div className="min-w-0 truncate text-right text-[13px] font-semibold text-ink">{children}</div>
    </div>
  );
}

export default function CD04DetailTiketCustomer({ detail: t }: { detail: TicketDetail }) {
  const tr = useTranslations("CD04");
  const tq = useTranslations("tickets.reply");
  const L = useLabels();
  const f = useFmt();
  const sys = useSystemText();
  const isCR = t.classification === "CR" || t.typeSuggested === "CR";
  const ticketFiles = t.attachments.filter((a) => a.ownerType === "ticket");
  const msgCount = t.messages.filter((m) => m.kind !== "system").length;
  const scopeVersion = activeScopeVersion(t.scope);
  // Label customer yang sama berturut-turut (mis. TRIAGE → ANALYSIS = "Sedang Ditinjau") cukup tampil sekali.
  const label = (s: string | null) => (s ? L.status(s) : "");
  const history = t.timeline.filter((e, i, all) => e.toStatus && e.toStatus !== "DRAFT" && (i === 0 || label(all[i - 1].toStatus) !== label(e.toStatus))).reverse();
  return (
    <>
      <DesktopTopbar breadcrumb={tr("breadcrumb")} title={t.number} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-w-full">
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start max-w-full">
          <div className="flex flex-wrap items-center gap-[8px]">
            <TicketStatusBadge status={t.status} audience="customer" />
            {t.classification && <Badge tone="blue">{L.classification(t.classification)}</Badge>}
            <Badge tone="gray">{t.module}</Badge>
            {t.replaces && <span className="text-[12px] text-ink-2">{tr("replaces", { number: t.replaces })}</span>}
          </div>
          <h1 className="max-w-full text-[26px] font-bold tracking-[-0.4px] text-ink">{t.title}</h1>
          <div className="text-[13px] text-ink-2">
            {tr("reportedBy", { name: t.reporter.name, date: f.dateTime(t.reportedAt), updated: f.dateTime(t.updatedAt) })}
          </div>
        </div>

        <Card as="div" className="px-[16px] py-[24px]">
          <TicketStepper status={t.status} isCR={isCR} />
        </Card>

        <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
          <div className="flex-1 h-fit flex flex-col gap-[24px] items-start max-xl:w-full min-w-0">
            <CustomerActionCard detail={t} />

            <Card>
              <h2 className="text-[15px] font-bold text-ink">{tr("summary")}</h2>
              <div className="flex w-full flex-col gap-[4px]">
                <div className="text-[12px] font-semibold text-ink-2">{tr("description")}</div>
                <p className="whitespace-pre-wrap text-[14px] leading-[21px] text-ink">{t.description}</p>
              </div>
              {t.expectedResult && (
                <div className="flex w-full flex-col gap-[4px]">
                  <div className="text-[12px] font-semibold text-ink-2">{tr("expected")}</div>
                  <p className="whitespace-pre-wrap text-[14px] leading-[21px] text-ink">{t.expectedResult}</p>
                </div>
              )}
              {t.baselineRef && (
                <div className="flex w-full flex-col gap-[4px]">
                  <div className="text-[12px] font-semibold text-ink-2">{tr("baseline")}</div>
                  <p className="text-[14px] leading-[21px] text-ink">{t.baselineRef}</p>
                </div>
              )}
              {t.followUpNote && (
                <div className="flex w-full flex-col gap-[4px]">
                  <div className="text-[12px] font-semibold text-ink-2">{tr("followUp")}</div>
                  <p className="text-[14px] leading-[21px] text-ink">{sys(t.followUpNote)}</p>
                </div>
              )}
              {ticketFiles.length > 0 && (
                <div className="flex flex-wrap gap-[10px]">
                  {ticketFiles.map((f) => (
                    <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex items-center gap-[10px] rounded-[10px] px-[12px] py-[8px] outline outline-offset-[-0.5px] outline-line hover:bg-canvas">
                      {f.mime.startsWith("image/") ? <ImageIcon className="size-[16px] text-ink-2" /> : <FileTextIcon className="size-[16px] text-ink-2" />}
                      <span className="text-[12px] font-semibold text-ink">{f.fileName}</span>
                    </a>
                  ))}
                </div>
              )}
            </Card>

            <Card className="max-w-full gap-[18px]">
              <div className="flex w-full items-center gap-[12px]">
                <h2 className="text-[16px] font-bold text-ink">{tr("discussion")}</h2>
                <div className="flex-1" />
                <div className="text-[12px] text-ink-2">{tr("messages", { count: msgCount })}</div>
              </div>
              <TicketThread detail={t} audience="customer" />
              {t.actions.reply && <ReplyBox ticketId={t.id} placeholder={t.status === "NEED_INFO" ? tq("placeholderNeedInfo") : tq("placeholder")} />}
            </Card>
          </div>

          <aside className="w-full max-w-[360px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full">
            <Card className="gap-[12px]">
              <h2 className="text-[15px] font-bold text-ink">{tr("details")}</h2>
              <Row label={tr("number")}>{t.number}</Row>
              <Row label={tr("module")}>{t.module}</Row>
              <Row label={tr("type")}>{t.classification ? L.classification(t.classification) : L.requestType(t.typeSuggested)}</Row>
              <Row label={tr("urgency")}>{L.urgency(t.urgency)}</Row>
              {t.scope && scopeVersion && (
                <Row label={tr("scope")}>
                  <a href={`#${SCOPE_ANCHOR}`} className="inline-flex items-center gap-[6px] text-primary hover:underline">
                    {tr("scopeVersion", { version: scopeVersion.version })}
                    <ScopeStatusChip chip={scopeChip(t.scope, scopeVersion)} />
                  </a>
                </Row>
              )}
              {t.scope?.mandays != null && <Row label={tr("mandays")}>{f.mandays(t.scope.mandays)}</Row>}
              {t.scope?.scheduleStart && t.scope.scheduleEnd && (
                <Row label={tr("schedule")}>
                  {f.longDate(t.scope.scheduleStart)} – {f.longDate(t.scope.scheduleEnd)}
                </Row>
              )}
              {t.release && <Row label={tr("release")}>{t.release.version}</Row>}
              {t.legacyNumber && <Row label={tr("legacy")}>{t.legacyNumber}</Row>}
              <Row label={tr("reporter")}>{t.reporter.name}</Row>
              <Row label={tr("reportedAt")}>
                {f.date(t.reportedAt)} · {f.time(t.reportedAt)}
              </Row>
            </Card>
            <Card className="gap-0">
              <h2 className="text-[15px] font-bold text-ink">{tr("history")}</h2>
              <ol className="flex w-full flex-col pt-[14px]">
                {history.map((e, i) => (
                  <li key={`${e.createdAt}-${i}`} className="flex w-full items-stretch gap-[12px]">
                    <div className="flex w-[12px] shrink-0 flex-col items-center">
                      <div className={`size-[10px] shrink-0 rounded-full ${i === 0 ? "bg-primary" : "bg-line-strong"}`} />
                      {i < history.length - 1 && <div className="w-[2px] flex-1 bg-line" />}
                    </div>
                    <div className="flex flex-col gap-[2px] pb-[16px]">
                      <div className={`text-[13px] ${i === 0 ? "font-bold text-ink" : "font-medium text-ink-2"}`}>{label(e.toStatus)}</div>
                      <div className="text-[11px] text-ink-3">{f.dateTime(e.createdAt)}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
}
