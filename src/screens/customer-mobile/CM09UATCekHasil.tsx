import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon, ChevronRightIcon, ClipboardCheckIcon, ExternalLinkIcon, InfoIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/customer-mobile/cards";
import { UatForm } from "@/components/customer-mobile/uat-form";
import { useFmt } from "@/i18n/format";
import type { TicketDetail } from "@/server/services/ticket-query";
import type { UatDeadline } from "@/server/services/customer-mobile-extra";

/**
 * C-M09 · UAT – Cek Hasil
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node Zezhg), 390x776 px.
 * Data: `getTicketDetail` (catatan UAT dari tim = pesan `uat_note` terakhir) + batas UAT; aksi `uatAcceptAction` / `uatRejectAction`.
 */
export default function CM09UATCekHasil({ detail: t, deadline }: { detail: TicketDetail; deadline: UatDeadline | null }) {
  const uatMsg = [...t.messages].reverse().find((m) => m.kind === "uat_note");
  const note = uatMsg?.body.replace(/^Siap dicek \(UAT\)\.?\s*/i, "").trim() || null;
  const url = note?.match(/https?:\/\/[^\s)]+/)?.[0] ?? null;
  const detailHref = `/c-m07?no=${encodeURIComponent(t.number)}`;
  const open = t.actions.uat;
  const tr = useTranslations("CM09");
  const tc = useTranslations("common");
  const f = useFmt();
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        <BackButton fallback="/c-m15" aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <h1 className="text-[18px] text-ink font-bold whitespace-nowrap">{tr("title")}</h1>
          <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">
            {t.number} · {t.module}
          </div>
        </div>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[14px] items-start">
        {open ? (
          <div className="w-full h-fit shrink-0 flex flex-col gap-[8px] p-[16px] items-start bg-warning-tint outline outline-[#FDE68A] outline-offset-[-0.5px] rounded-[14px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <ClipboardCheckIcon className="size-[18px] shrink-0 text-warning-dark" />
              <div className="text-[14px] text-warning-dark font-bold whitespace-nowrap">{tr("ready")}</div>
            </div>
            <div className="text-[13px] leading-[20px] w-full text-warning-dark font-normal">
              {tr("readyBody")} {deadline ? tr("deadline", { days: deadline.totalDays, date: f.longDate(deadline.dueAt) }) : tr("noDeadline")}
            </div>
          </div>
        ) : (
          <Card as="div" className="h-fit shrink-0 gap-[10px] p-[16px] rounded-[14px]">
            <div className="w-full flex gap-[8px] items-center">
              <InfoIcon className="size-[18px] shrink-0 text-info-dark" />
              <div className="text-[14px] text-ink font-bold">{tr("notWaiting")}</div>
            </div>
            <StatusPill status={t.status} />
            <Link href={detailHref} className="text-[13px] font-semibold text-primary">
              {tr("viewDetail")}
            </Link>
          </Card>
        )}
        <Link href={detailHref} className="text-[18px] leading-[27px] w-full text-ink font-bold break-words hover:underline">
          {t.title}
        </Link>
        {/* Catatan Developer */}
        {note && (
          <Card as="div" className="h-fit shrink-0 gap-[8px] p-[14px]">
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{tr("teamNote")}</div>
            <div className="text-[13px] leading-[20px] w-full text-ink font-normal whitespace-pre-wrap break-words">{note}</div>
          </Card>
        )}
        {/* UAT Link (bila tim menuliskan alamat server UAT di catatan) */}
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="w-full h-fit shrink-0 flex gap-[10px] p-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] hover:bg-canvas">
            <ExternalLinkIcon className="size-[18px] shrink-0 text-primary" />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{tr("openUat")}</div>
              <div className="text-[12px] text-ink-2 font-normal truncate max-w-full">{url.replace(/^https?:\/\//, "")}</div>
            </div>
            <ChevronRightIcon className="size-[16px] shrink-0 text-ink-3" />
          </a>
        )}
      </div>
      {open && <UatForm ticketId={t.id} number={t.number} />}
    </div>
  );
}
