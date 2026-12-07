import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import { ArrowLeftIcon, ChevronUpIcon, Columns3Icon, EllipsisIcon, FileTextIcon, ImageIcon, MessageCircleIcon, UserIcon, ZapIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ReplyBox } from "@/components/tickets/ReplyBox";
import { TicketStepper } from "@/components/tickets/TicketStepper";
import { ThreadWithFilter } from "@/components/team-mobile/TicketDetailBits";
import { SlaCard, primarySla, useSlaText } from "@/components/team-mobile/TicketSla";
import { ActionsLabel, DeveloperAnalysisCard, TicketActionsProvider, TicketActionsTrigger, type Member } from "@/components/team-mobile/TicketTeamActions";
import { ClassChip, PriorityChip, waHref } from "@/components/team-mobile/TicketBits";
import { ScopeStatusChip } from "@/components/tickets/ScopeCard";
import { SCOPE_ANCHOR, activeScopeVersion, scopeChip } from "@/components/tickets/scope-utils";
import type { TicketDetail } from "@/server/services/ticket-query";
import type { SlaProgress } from "@/server/services/team-mobile-extra";

/**
 * T-M17 · Detail Tiket (diskusi & progres)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node RWvGd), 390x1098 px.
 * Data: `getTicketDetail` (panel tim) + progres SLA. Thread tim (termasuk komentar internal) + ReplyBox dengan toggle Internal.
 * `sheetOpen` = T-M17b (sheet "Tindakan L1" langsung terbuka).
 */
export default function TM17DetailTiketDiskusiProgres({ detail: t, members, sla, sheetOpen = false }: { detail: TicketDetail; members: Member[]; sla: SlaProgress[]; sheetOpen?: boolean }) {
  const tr = useTranslations("TM17");
  const tc = useTranslations("common");
  const f = useFmt();
  const L = useLabels();
  const sys = useSystemText();
  const tt = useTeamText();
  const slaText = useSlaText();
  const team = t.team!;
  const main = primarySla(sla);
  const isCR = t.classification === "CR" || t.typeSuggested === "CR";
  const wa = waHref(team.reporterWa, tt.waText(t.reporter.name, t.number, t.title));
  const files = t.attachments.filter((a) => a.ownerType === "ticket");
  const short = (iso: string) => f.dateTime(iso).replace(/-\d{4} /, " ");
  const scopeVersion = activeScopeVersion(t.scope);
  return (
    <TicketActionsProvider
      t={t}
      members={members}
      initialOpen={sheetOpen}
      closeHref={sheetOpen ? `/t-m17?no=${encodeURIComponent(t.number)}` : undefined}
      slaText={main ? slaText.summary(main) : null}
    >
      <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
        <StatusBar />
        {/* App Header */}
        <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
          <BackButton
            fallback="/t-m02"
            aria-label={tc("back")}
            className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left"
          >
            <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
          </BackButton>
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t.number}</div>
            <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{tr("subtitle", { module: t.module })}</div>
          </div>
          {/* Header Btn WhatsApp: Tanya via WA */}
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" aria-label={tr("askWa")} className="size-[40px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
              <MessageCircleIcon className="size-[18px] shrink-0 text-success" />
            </a>
          )}
          <TicketActionsTrigger aria-label={tr("actions")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
            <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          </TicketActionsTrigger>
        </div>
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] pt-[2px] px-[16px] pb-[16px] items-start">
          {/* Title Block */}
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] items-start">
            <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-center">
              <TicketStatusBadge status={t.status} audience="team" />
              <Badge tone="blue" size="sm" className="gap-[5px] px-[9px] py-[3px]">
                {L.status(t.status, "customer")}
              </Badge>
              <ClassChip classification={t.classification} />
              <PriorityChip priority={team.priority} />
              <Badge tone="gray" size="sm" className="gap-[5px] px-[9px] py-[3px] text-ink-2">
                {t.module}
              </Badge>
            </div>
            <div className="text-[19px] leading-[25px] w-full text-ink font-bold break-words">{t.title}</div>
            <div className="w-full h-fit shrink-0 flex gap-[6px] items-center min-w-0">
              <UserIcon className="size-[13px] shrink-0 text-ink-2" />
              <div className="text-[12px] text-ink-2 font-normal truncate">
                {t.reporter.name}
                {t.reporter.jobTitle ? ` (${t.reporter.jobTitle})` : ""} · {short(t.reportedAt)}
                {t.assignee ? ` · ${tr("pic", { name: t.assignee.name })}` : ""}
              </div>
            </div>
          </div>
          {/* SLA Card */}
          <SlaCard sla={main} responseStatus={team.responseStatus} responseMinutes={team.responseMinutes} />
          {/* Stepper Card */}
          <Card as="div" className="h-fit shrink-0 flex-row gap-0 py-[14px] px-[4px] rounded-[14px]">
            <TicketStepper status={t.status} isCR={isCR} compact />
          </Card>
          {/* Ringkasan Card */}
          <details open className="group w-full h-fit shrink-0 flex flex-col gap-[8px] py-[12px] px-[14px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px]">
            <summary className="w-full h-fit shrink-0 flex items-center cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <div className="text-[14px] flex-1 text-ink font-bold">{tr("summary")}</div>
              <ChevronUpIcon className="size-[16px] shrink-0 text-ink-2 transition-transform group-open:rotate-0 rotate-180" />
            </summary>
            <div className="mt-[8px] flex w-full flex-col gap-[8px]">
              <Row label={tr("problem")}>{t.description}</Row>
              {t.expectedResult && <Row label={tr("expected")}>{t.expectedResult}</Row>}
              {t.baselineRef && <Row label={tr("baseline")}>{t.baselineRef}</Row>}
              {t.followUpNote && <Row label={tr("followUp")}>{sys(t.followUpNote)}</Row>}
              {scopeVersion && t.scope && (
                <Row label={tr("scope")}>
                  <a href={`#${SCOPE_ANCHOR}`} className="inline-flex flex-wrap items-center gap-[6px] text-primary">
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
              {team.card && (
                <Row label={tr("card")}>
                  <Link href={`/t-m05?card=${team.card.id}`} className="inline-flex items-center gap-[4px] text-primary">
                    <Columns3Icon className="size-[12px]" /> {tt.column(team.card.column)}
                  </Link>
                </Row>
              )}
              {t.release && <Row label={tr("release")}>{t.release.version}</Row>}
              {files.length > 0 && (
                <div className="flex flex-wrap gap-[8px] pl-[72px]">
                  {files.map((f) => (
                    <a
                      key={f.id}
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex max-w-full items-center gap-[6px] rounded-[8px] px-[8px] py-[6px] outline outline-offset-[-0.5px] outline-line"
                    >
                      {f.mime.startsWith("image/") ? <ImageIcon className="size-[14px] shrink-0 text-ink-2" /> : <FileTextIcon className="size-[14px] shrink-0 text-ink-2" />}
                      <span className="truncate text-[12px] font-semibold text-ink">{f.fileName}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </details>
          {/* Analisis Dev Note */}
          <DeveloperAnalysisCard t={t} />
          {/* Diskusi */}
          <ThreadWithFilter detail={t} />
        </div>
        {/* Reply Bar */}
        <div className="mt-auto sticky bottom-0 z-20 w-full h-fit shrink-0 flex flex-col gap-[8px] pt-[10px] px-[12px] pb-[16px] items-start bg-surface border-t border-line -mt-[0.5px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] px-[4px] items-center">
            <div className="text-[12px] flex-1 text-ink-2 font-medium">{t.actions.reply ? tr("replyToCustomer") : tr("closed")}</div>
            <TicketActionsTrigger className="w-fit shrink-0 h-[32px] flex gap-[6px] px-[12px] items-center bg-ink rounded-full text-left">
              <ZapIcon className="size-[14px] shrink-0 text-white" />
              <div className="text-[12px] text-white font-bold whitespace-nowrap">
                <ActionsLabel />
              </div>
              <ChevronUpIcon className="size-[14px] shrink-0 text-white" />
            </TicketActionsTrigger>
          </div>
          {t.actions.reply && <ReplyBox ticketId={t.id} team compact placeholder={tr("replyPlaceholder")} />}
        </div>
      </div>
    </TicketActionsProvider>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
      <div className="text-[12px] w-[62px] shrink-0 text-ink-2 font-normal">{label}</div>
      <div className="text-[13px] leading-[19px] flex-1 min-w-0 text-ink font-medium whitespace-pre-wrap break-words">{children}</div>
    </div>
  );
}
