import Link from "next/link";
import { FileTextIcon, ImageIcon, MessageCircleIcon, TimerIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { TicketStepper } from "@/components/tickets/TicketStepper";
import { useTranslations } from "next-intl";
import { ClassificationPill, useColumnName, useSlaText } from "@/components/team/ui";
import { TeamActionPanel } from "@/components/team/TeamActionPanel";
import { AnalysisEditor, BaselineEditor } from "@/components/team/TeamFieldEditor";
import { ThreadWithFilter } from "@/components/team/ThreadWithFilter";
import { ScopeStatusChip } from "@/components/tickets/ScopeCard";
import { SCOPE_ANCHOR, activeScopeVersion, scopeChip } from "@/components/tickets/scope-utils";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import { useSystemText } from "@/i18n/system-text";
import type { TicketDetail } from "@/server/services/ticket-query";
import type { ticketTimers } from "@/server/services/team-extra";

/**
 * T-D03 · Detail Tiket Tim (panel aksi)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node pNR43), 1440x1150 px.
 * Data: `getTicketDetail` (panel `team`: status respon, SLA, kartu, WA pelapor, flag aksi) + `ticketTimers`.
 */
export type TD03Props = {
  detail: TicketDetail;
  timers: Awaited<ReturnType<typeof ticketTimers>>;
  members: { id: string; name: string; level: string | null }[];
};

/** Nomor WA → format wa.me (62…). */
const waDigits = (wa: string) => {
  const d = wa.replace(/\D/g, "");
  return d.startsWith("0") ? `62${d.slice(1)}` : d;
};

function LinkRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
      <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{label}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      {children}
    </div>
  );
}

export default function TD03DetailTiketTimPanelAksi({ detail: t, timers, members }: TD03Props) {
  const tr = useTranslations("TD03");
  const tTeam = useTranslations("team");
  const L = useLabels();
  const sys = useSystemText();
  const f = useFmt();
  const slaText = useSlaText();
  const columnName = useColumnName();
  const who = (name: string | null) => (name === "Sistem" ? tTeam("system") : name);
  const team = t.team!;
  const isCR = t.classification === "CR" || t.typeSuggested === "CR";
  const ticketFiles = t.attachments.filter((a) => a.ownerType === "ticket");
  const main = timers[0] ?? null;
  const pct = main ? Math.max(0, Math.min(100, (main.remainingMinutes / Math.max(1, main.targetMinutes)) * 100)) : 0;
  const barTone = !main ? "" : main.state === "breached" ? "bg-primary" : main.state === "warn" ? "bg-[#FBBF24]" : main.state === "paused" ? "bg-line-strong" : "bg-[#86EFAC]";
  const wa = team.reporterWa
    ? `https://wa.me/${waDigits(team.reporterWa)}?text=${encodeURIComponent(tr("waMessage", { name: t.reporter.name, number: t.number, title: t.title }))}`
    : null;
  const audit = [...t.timeline].reverse().slice(0, 6);
  const closed = ["CLOSED", "CANCELLED", "TERMINATED"].includes(t.status);
  const scopeVersion = activeScopeVersion(t.scope);

  return (
    <>
      <DesktopTopbar
        breadcrumb={tr("breadcrumb")}
        title={t.number}
        actions={
          wa && !closed ? (
            <a href={wa} target="_blank" rel="noreferrer" className={buttonClass("success", "sm")}>
              <MessageCircleIcon className="size-[14px] shrink-0" />
              {tr("askWa")}
            </a>
          ) : undefined
        }
      />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
          <div className="flex-1 h-fit flex flex-col gap-[20px] items-start max-xl:w-full min-w-0">
            <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start max-w-full">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                <TicketStatusBadge status={t.status} audience="team" />
                <Badge tone="blue">{L.status(t.status, "customer")}</Badge>
                <Badge>{t.module}</Badge>
                {t.classification && <ClassificationPill value={t.classification} />}
                <span className="text-[12px] font-semibold text-ink-2">{tr("priority", { priority: L.priority(team.priority), level: team.currentLevel })}</span>
                {t.replaces && <span className="text-[12px] text-ink-2">{tr("replaces", { number: t.replaces })}</span>}
                {t.replacedBy && <span className="text-[12px] text-ink-2">{tr("replacedBy", { number: t.replacedBy })}</span>}
              </div>
              <h1 className="text-[24px] text-ink font-bold tracking-[-0.3px]">{t.title}</h1>
              <div className="text-[13px] text-ink-2 font-normal">
                {t.reporter.name}
                {t.reporter.jobTitle ? ` (${t.reporter.jobTitle})` : ""} · {f.dateTime(t.reportedAt)} WIB{team.reporterWa ? ` · ${team.reporterWa}` : ""} · {tr("urgency", { urgency: L.urgency(t.urgency) })}
              </div>
            </div>
            <Card as="div" className="h-fit shrink-0 px-[12px] py-[20px]">
              <TicketStepper status={t.status} isCR={isCR} />
            </Card>
            <Card className="h-fit shrink-0">
              <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("summary")}</h2>
              <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{tr("description")}</div>
                <p className="whitespace-pre-wrap text-[14px] leading-[21px] w-full text-ink font-normal">{t.description}</p>
              </div>
              {t.expectedResult && (
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{tr("expected")}</div>
                  <p className="whitespace-pre-wrap text-[14px] leading-[21px] w-full text-ink font-normal">{t.expectedResult}</p>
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
            <AnalysisEditor ticketId={t.id} value={team.developerAnalysis} canEdit={team.actions.editAnalysis && !closed} />
            <ThreadWithFilter detail={t} canReply={t.actions.reply} />
          </div>
          <aside className="w-full max-w-[380px] shrink-0 h-fit flex flex-col gap-[16px] items-start max-xl:w-full">
            <section className="w-full h-fit shrink-0 flex flex-col gap-[12px] p-[18px] items-start bg-ink rounded-[12px] max-w-full">
              <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                <TimerIcon className="size-[16px] shrink-0 text-[#FBBF24]" />
                <div className="text-[12px] text-line-strong font-semibold whitespace-nowrap">{main ? tr("sla.titleTimer", { label: L.slaKind(main.kind), target: f.minutes(main.targetMinutes) }) : tr("sla.title")}</div>
              </div>
              <div className="text-[26px] text-white font-bold whitespace-nowrap">{main ? (main.state === "paused" ? tr("sla.paused") : main.state === "breached" ? slaText(main) : tr("sla.remaining", { duration: f.minutes(main.remainingMinutes) })) : closed ? tr("sla.done") : tr("sla.none")}</div>
              {main && (
                <div className="w-full h-[6px] shrink-0 flex items-start bg-ink-soft rounded-full">
                  <div style={{ width: `${main.state === "breached" ? 100 : pct}%` }} className={`shrink-0 h-[6px] rounded-full ${barTone}`} />
                </div>
              )}
              {timers.slice(1).map((x) => (
                <div key={x.kind} className="text-[12px] text-line-strong">
                  {tr("sla.other", { label: L.slaKind(x.kind), state: slaText(x).toLowerCase() })}
                </div>
              ))}
              <div className={`text-[12px] font-normal ${team.responseStatus === "LATE" ? "text-[#FCA5A5]" : team.responseStatus === "ON_TIME" ? "text-[#86EFAC]" : "text-line-strong"}`}>
                {team.responseStatus === "PENDING"
                  ? tr("sla.responsePending")
                  : tr(team.responseStatus === "ON_TIME" ? "sla.responseOnTime" : "sla.responseLate", { duration: team.responseMinutes != null ? f.minutes(team.responseMinutes) : "—" })}
                {team.customerSideIssue ? ` · ${tTeam("panel.sideIssueHint")}` : ""}
              </div>
            </section>
            <TeamActionPanel detail={t} members={members} />
            <Card className="h-fit shrink-0 gap-[10px] p-[18px]">
              <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("links.title")}</h2>
              <LinkRow label={tr("links.card")}>
                {team.card ? (
                  <Link href={`/t-d04?card=${team.card.id}`} className="text-[13px] text-primary font-semibold whitespace-nowrap hover:underline">
                    #{team.card.id} · {columnName(team.card.column)}
                  </Link>
                ) : (
                  <span className="text-[13px] text-ink-3 font-semibold whitespace-nowrap">{tr("links.noCard")}</span>
                )}
              </LinkRow>
              {isCR && (
                <LinkRow label={tr("links.scope")}>
                  {t.scope && scopeVersion ? (
                    <a href={`#${SCOPE_ANCHOR}`} className="flex items-center gap-[6px] text-[13px] text-primary font-semibold whitespace-nowrap hover:underline">
                      {tr("links.scopeVersion", { version: scopeVersion.version })}
                      <ScopeStatusChip chip={scopeChip(t.scope, scopeVersion)} />
                    </a>
                  ) : (
                    <span className="text-[13px] text-ink-3 font-semibold whitespace-nowrap">{tr("links.noScope")}</span>
                  )}
                </LinkRow>
              )}
              {t.scope?.mandays != null && (
                <LinkRow label={tr("links.mandays")}>
                  <span className="text-[13px] text-ink font-semibold text-right">
                    {f.mandays(t.scope.mandays)}
                    {t.scope.scheduleStart && t.scope.scheduleEnd ? ` · ${f.longDate(t.scope.scheduleStart)} – ${f.longDate(t.scope.scheduleEnd)}` : ""}
                  </span>
                </LinkRow>
              )}
              {t.release && (
                <LinkRow label={tr("links.release")}>
                  <span className="text-[13px] text-ink font-semibold whitespace-nowrap">{t.release.version}</span>
                </LinkRow>
              )}
              <LinkRow label={tr("links.baseline")}>
                <BaselineEditor ticketId={t.id} value={t.baselineRef} canEdit={team.actions.editBaseline && !closed} />
              </LinkRow>
              {t.legacyNumber && (
                <LinkRow label={tr("links.legacy")}>
                  <span className="text-[13px] text-ink font-semibold whitespace-nowrap">{t.legacyNumber}</span>
                </LinkRow>
              )}
            </Card>
            <Card className="h-fit shrink-0 gap-[10px] p-[18px]">
              <h2 className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("audit.title")}</h2>
              {audit.map((e, i) => (
                <div key={`${e.createdAt}-${i}`} className="w-full h-fit shrink-0 flex gap-[8px] items-start">
                  <div className="text-[12px] leading-[18px] flex-1 min-w-0 text-ink-2 font-normal">
                    {!e.fromStatus || e.fromStatus === "DRAFT" ? tr("audit.created", { status: e.toStatus ?? "" }) : e.fromStatus === e.toStatus ? (e.note ?? tr("audit.changed")) : `${e.fromStatus} → ${e.toStatus}`}
                    {e.note && e.fromStatus !== e.toStatus && e.fromStatus && e.fromStatus !== "DRAFT" ? ` – ${sys(e.note)}` : ""} · {who(e.actorName)}
                  </div>
                  <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">{f.dateTime(e.createdAt).slice(0, 5) + f.dateTime(e.createdAt).slice(10)}</div>
                </div>
              ))}
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
}
