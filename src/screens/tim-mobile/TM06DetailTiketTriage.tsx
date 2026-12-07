import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon, EllipsisIcon, FileTextIcon, MessageCircleIcon, MessagesSquareIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SlaChip, ClassChip, PriorityChip, avatarTone, waHref } from "@/components/team-mobile/TicketBits";
import { useTeamText } from "@/components/team-mobile/useTeamText";
import { primarySla } from "@/components/team-mobile/TicketSla";
import { initialsOf } from "@/components/team-mobile/TasksLinks";
import { TicketActionsProvider, TicketActionsTrigger, TriagePanel, type Member } from "@/components/team-mobile/TicketTeamActions";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import type { TicketDetail } from "@/server/services/ticket-query";
import type { SlaProgress } from "@/server/services/team-mobile-extra";

/**
 * T-M06 · Detail Tiket – Triage
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node l7Hkr), 390x844 px.
 * Data: `getTicketDetail` (panel tim). Aksi: Respon Awal + prioritas, klasifikasi, PIC, Butuh Info,
 * Eskalasi L2, Jawab & Tutup, keputusan L2 (Bug → kartu / CR → Ruang Lingkup), "Tanya via WA" ke pelapor.
 */
export default function TM06DetailTiketTriage({ detail: t, members, sla }: { detail: TicketDetail; members: Member[]; sla: SlaProgress[] }) {
  const tr = useTranslations("TM06");
  const tc = useTranslations("common");
  const L = useLabels();
  const sys = useSystemText();
  const tt = useTeamText();
  const team = t.team!;
  const wa = waHref(team.reporterWa, tt.waText(t.reporter.name, t.number, t.title));
  const files = t.attachments.filter((a) => a.ownerType === "ticket");
  const main = primarySla(sla);
  const discuss = `/t-m17?no=${encodeURIComponent(t.number)}`;
  return (
    <TicketActionsProvider t={t} members={members}>
      <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
        <StatusBar />
        {/* App Header */}
        <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
          <BackButton fallback="/t-m02" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
            <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
          </BackButton>
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[18px] text-ink font-bold whitespace-nowrap">{t.number}</div>
            <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">
              {tr("received", { age: tt.age(t.reportedAt) })} · {L.responseStatus(team.responseStatus)}
            </div>
          </div>
          <TicketActionsTrigger aria-label={tr("actions")} className="block size-[40px] shrink-0 bg-surface outline outline-line outline-offset-[-0.5px] rounded-full relative">
            <EllipsisIcon className="size-[18px] absolute left-[11px] top-[11px] z-0 text-ink" />
          </TicketActionsTrigger>
        </div>
        {/* Scroll */}
        <div className="w-full flex-1 flex flex-col gap-[14px] pt-[8px] px-[16px] pb-[16px] items-start">
          {/* Badges */}
          <div className="w-full h-fit shrink-0 flex flex-wrap gap-[6px] items-start">
            <TicketStatusBadge status={t.status} audience="team" />
            <ClassChip classification={t.classification} size="md" />
            {!t.classification && t.typeSuggested && <Badge tone="gray">{tr("suggested", { type: L.classification(t.typeSuggested) })}</Badge>}
            <PriorityChip priority={team.priority} />
            {main && <SlaChip sla={main} />}
          </div>
          <div className="text-[20px] leading-[30px] w-full text-ink font-bold break-words">{t.title.startsWith(t.module) ? t.title : `${t.module} – ${t.title}`}</div>
          {/* Reporter */}
          <Card as="div" className="h-fit shrink-0 flex-row gap-[10px] p-[12px] items-center">
            <div className={`size-[36px] shrink-0 flex justify-center items-center rounded-full ${t.reporter.id ? "bg-[#0F766E]" : avatarTone(t.reporter.name)}`}>
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">{initialsOf(t.reporter.name)}</div>
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[13px] text-ink font-semibold truncate max-w-full">
                {t.reporter.name}
                {t.reporter.jobTitle ? ` · ${t.reporter.jobTitle}` : ""}
              </div>
              <div className="text-[11px] text-ink-2 font-normal truncate max-w-full">{tr("urgency", { urgency: L.urgency(t.urgency).toLowerCase() })}
                {t.legacyNumber ? ` · ${tr("legacy", { number: t.legacyNumber })}` : ""}</div>
            </div>
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" aria-label={tr("askWa")} className="size-[36px] shrink-0 flex justify-center items-center rounded-full bg-success-tint">
                <MessageCircleIcon className="size-[18px] shrink-0 text-success" />
              </a>
            )}
            <Link href={discuss} aria-label={tr("discussion")} className="size-[36px] shrink-0 flex justify-center items-center rounded-full">
              <MessagesSquareIcon className="size-[18px] shrink-0 text-ink-2" />
            </Link>
          </Card>
          {/* Desc */}
          <Card as="div" className="h-fit shrink-0 gap-[8px] p-[14px]">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{tr("problem")}</div>
            <div className="text-[13px] leading-[20px] w-full text-ink font-normal whitespace-pre-wrap break-words">{t.description}</div>
            {t.expectedResult && (
              <>
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{tr("expected")}</div>
                <div className="text-[13px] leading-[20px] w-full text-ink font-normal whitespace-pre-wrap break-words">{t.expectedResult}</div>
              </>
            )}
            {files.length > 0 && (
              <div className="w-full h-fit shrink-0 flex flex-wrap gap-[8px] items-start">
                {files.map((f) =>
                  f.mime.startsWith("image/") ? (
                    <a key={f.id} href={f.url} target="_blank" rel="noreferrer" title={f.fileName} className="size-[64px] shrink-0 overflow-hidden bg-line-2 rounded-[8px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f.url} alt={f.fileName} className="size-full object-cover" />
                    </a>
                  ) : (
                    <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex h-[64px] max-w-[160px] shrink-0 flex-col items-center justify-center gap-[4px] rounded-[8px] bg-line-2 px-[8px]">
                      <FileTextIcon className="size-[20px] shrink-0 text-ink-3" />
                      <span className="w-full truncate text-center text-[10px] text-ink-2">{f.fileName}</span>
                    </a>
                  ),
                )}
              </div>
            )}
          </Card>
          {t.followUpNote && (
            <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] p-[14px] items-start bg-info-tint/50 outline outline-[#BFDBFE] outline-offset-[-0.5px] rounded-[12px]">
              <div className="text-[12px] text-info-dark font-semibold">{tr("followUp")}</div>
              <div className="text-[13px] leading-[20px] w-full text-ink whitespace-pre-wrap break-words">{sys(t.followUpNote)}</div>
            </div>
          )}
          {/* Triage Form + Action Bar */}
          <TriagePanel t={t} members={members} />
        </div>
      </div>
    </TicketActionsProvider>
  );
}
