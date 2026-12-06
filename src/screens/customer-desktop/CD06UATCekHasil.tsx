import Link from "next/link";
import { BadgeCheckIcon, Clock3Icon, ExternalLinkIcon, InfoIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { UatDecision } from "@/components/customer/UatDecision";
import { ReplyBox } from "@/components/tickets/ReplyBox";
import { TicketStepper } from "@/components/tickets/TicketStepper";
import { TicketThread } from "@/components/tickets/TicketThread";
import { TICKET_STATUS } from "@/lib/ticket-status";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { useFmt } from "@/i18n/format";
import { useLabels } from "@/i18n/labels";
import type { TicketDetail } from "@/server/services/ticket-query";
import type { UatInfo } from "@/server/services/customer-extra";

/**
 * C-D06 · UAT – Cek Hasil
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node dI8f0), 1440x1103 px.
 * Data: `getTicketDetail` (tanpa data internal tim) + `uatInfo` (catatan UAT & batas UAT customer).
 */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
      <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{label}</div>
      <div className="flex-1 h-[1px] flex items-start" />
      <div className="text-[13px] text-ink font-semibold text-right">{children}</div>
    </div>
  );
}

/** Catatan UAT → langkah bernomor + tautan server UAT (bila ada). */
function noteSteps(note: string | null): { steps: string[]; links: string[] } {
  if (!note) return { steps: [], links: [] };
  const links = [...note.matchAll(/\b((?:https?:\/\/)?[\w-]+(?:\.[\w-]+)+\.[a-z]{2,}(?:\/[^\s]*)?)/gi)].map((m) => m[1]).filter((l) => /^https?:\/\//.test(l) || /^(uat|www)\./i.test(l));
  const steps = note
    .split(/\n+/)
    .map((s) => s.replace(/^\s*(\d+[.)]|[-•])\s*/, "").trim())
    .filter(Boolean);
  return { steps, links };
}

export default function CD06UATCekHasil({ detail: t, uat }: { detail: TicketDetail; uat: UatInfo | null }) {
  const tr = useTranslations("CD06");
  const L = useLabels();
  const f = useFmt();
  const isCR = t.classification === "CR" || t.typeSuggested === "CR";
  const def = TICKET_STATUS[t.status];
  const typeLabel = t.classification ? L.classification(t.classification) : t.typeSuggested ? L.requestType(t.typeSuggested) : null;
  const statusLabel = L.status(t.status);
  const { steps, links } = noteSteps(uat?.note ?? null);
  const inUat = t.status === "UAT";
  const msgCount = t.messages.filter((m) => m.kind !== "system").length;
  const late = uat?.remainingDays != null && uat.remainingDays <= 1;
  return (
    <>
      <DesktopTopbar breadcrumb={tr("breadcrumb")} title={t.number} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-w-full">
        <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] items-start max-w-full">
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start flex-wrap">
            <Badge tone={def.tone} dot>
              {statusLabel}
            </Badge>
            {typeLabel && (
              <Badge tone={isCR ? "blue" : "red"} className={isCR ? undefined : "text-danger-dark"}>
                {typeLabel}
              </Badge>
            )}
            <Badge tone="gray">{t.module}</Badge>
          </div>
          <div className="text-[26px] text-ink font-bold tracking-[-0.4px]">{t.title}</div>
        </div>
        <Card as="div" className="h-fit shrink-0 py-[24px] px-[16px]">
          <TicketStepper status={t.status} isCR={isCR} />
        </Card>
        <div className="w-full h-fit shrink-0 flex gap-[24px] items-start max-xl:flex-col">
          <div className="flex-1 h-fit flex flex-col gap-[24px] items-start max-xl:w-full min-w-0">
            {inUat ? (
              <div className="w-full h-fit shrink-0 flex flex-col gap-[18px] p-[24px] items-start bg-surface outline-[1.5px] outline-warning outline-offset-[-0.75px] rounded-[14px]">
                <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                  <div className="size-[40px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[10px]">
                    <BadgeCheckIcon className="size-[20px] shrink-0 text-warning-dark" />
                  </div>
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                    <div className="text-[12px] text-warning-dark font-bold whitespace-nowrap">{tr("todo")}</div>
                    <div className="text-[18px] text-ink font-bold">{isCR ? tr("checkChange") : tr("checkFix")}</div>
                  </div>
                  {uat?.remainingDays != null && (
                    <Badge tone={late ? "red" : "yellow"} className={late ? "text-danger-dark" : undefined}>
                      <Clock3Icon className="size-[12px] shrink-0" />
                      {uat.remainingDays > 0 ? tr("daysLeft", { days: uat.remainingDays }) : tr("dueToday")}
                    </Badge>
                  )}
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[10px] p-[16px] items-start bg-canvas rounded-[10px]">
                  <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">{tr("teamNote")}</div>
                  {steps.length === 0 && <div className="text-[14px] leading-[21px] text-ink-2">{tr("seeDiscussion")}</div>}
                  {steps.map((s, i) => (
                    <div key={i} className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                      <div className="size-[22px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
                        <div className="text-[11px] text-ink font-bold whitespace-nowrap">{i + 1}</div>
                      </div>
                      <div className="text-[14px] leading-[21px] flex-1 text-ink font-normal whitespace-pre-wrap">{s}</div>
                    </div>
                  ))}
                  {links.map((l) => (
                    <a key={l} href={/^https?:\/\//.test(l) ? l : `https://${l}`} target="_blank" rel="noreferrer" className="w-fit h-fit shrink-0 flex gap-[6px] items-center hover:underline">
                      <ExternalLinkIcon className="size-[14px] shrink-0 text-primary" />
                      <div className="text-[13px] text-primary font-semibold whitespace-nowrap">{l.replace(/^https?:\/\//, "")}</div>
                    </a>
                  ))}
                </div>
                {t.actions.uat && <UatDecision ticketId={t.id} number={t.number} listHref="/c-d12" />}
                <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">
                  {uat?.dueAt ? tr("autoOkDate", { date: f.longDate(uat.dueAt) }) : tr("autoOk")}
                </div>
              </div>
            ) : (
              <Card as="div" className="h-fit shrink-0 flex-row gap-[12px] rounded-[14px]">
                <InfoIcon className="size-[20px] shrink-0 text-info" />
                <div className="flex-1 flex flex-col gap-[4px]">
                  <div className="text-[16px] text-ink font-bold">{tr("notInUat")}</div>
                  <div className="text-[13px] leading-[20px] text-ink-2">
                    {tr("currentStatus")} <span className="font-semibold text-ink">{statusLabel}</span>.{" "}
                    <Link href={`/c-d04?no=${encodeURIComponent(t.number)}`} className="font-semibold text-primary hover:underline">
                      {tr("openDetail")}
                    </Link>
                  </div>
                </div>
              </Card>
            )}
            <Card as="div" className="h-fit shrink-0 gap-[18px]">
              <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
                <div className="text-[16px] text-ink font-bold whitespace-nowrap">{tr("discussion")}</div>
                <div className="flex-1 h-[1px] flex items-start" />
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{tr("messages", { count: msgCount })}</div>
              </div>
              <TicketThread detail={t} audience="customer" />
              {t.actions.reply && <ReplyBox ticketId={t.id} />}
            </Card>
          </div>
          <div className="w-full max-w-[380px] shrink-0 h-fit flex flex-col gap-[20px] items-start max-xl:w-full">
            <Card as="div" className="h-fit shrink-0 gap-[12px]">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">{tr("details")}</div>
              <Row label={tr("module")}>{t.module}</Row>
              <Row label={tr("type")}>
                {typeLabel ? (
                  <span className={`w-fit shrink-0 h-fit inline-flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${isCR ? "bg-info-tint text-info-dark" : "bg-primary-tint text-danger-dark"}`}>
                    <span className={`size-[6px] shrink-0 rounded-[50%] ${isCR ? "bg-info-dark" : "bg-danger-dark"}`} />
                    <span className="text-[11px] font-semibold whitespace-nowrap">{typeLabel}</span>
                  </span>
                ) : (
                  "—"
                )}
              </Row>
              <Row label={tr("reporter")}>{t.reporter.name}</Row>
              <Row label={tr("reportedAt")}>
                {f.date(t.reportedAt)} · {f.time(t.reportedAt)}
              </Row>
              {inUat && uat?.readySince && <Row label={tr("readySince")}>{f.dateTime(uat.readySince).replace(" ", " · ")}</Row>}
              {inUat && uat?.dueAt && <Row label={tr("uatDue")}>{f.date(uat.dueAt)}</Row>}
              {t.mou && (
                <Row label={tr("mou")}>
                  <Link href={`/c-d05?no=${encodeURIComponent(t.mou.number)}`} className="text-primary hover:underline">
                    {t.mou.number}
                  </Link>
                </Row>
              )}
              <Row label={tr("credit")}>{t.classification === "CR" ? tr("creditYes", { mandays: f.mandays(t.mou?.mandays) }) : typeLabel ? tr("creditNoType", { type: typeLabel }) : tr("creditNo")}</Row>
            </Card>
            <Card as="div" className="h-fit shrink-0 gap-[10px] bg-canvas">
              <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
                <InfoIcon className="size-[16px] shrink-0 text-info" />
                <div className="text-[14px] text-ink font-bold whitespace-nowrap">{tr("ifNotOk")}</div>
              </div>
              <div className="text-[13px] leading-[20px] w-full text-ink-2 font-normal">{tr("ifNotOkBody")}</div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
