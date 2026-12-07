import { useTranslations } from "next-intl";
import { CircleCheckIcon, CircleDotIcon, PlusIcon } from "lucide-react";
import { StatusBar } from "@/components/layout/StatusBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLabels } from "@/i18n/labels";
import type { TicketDetail } from "@/server/services/ticket-query";

/**
 * C-M05 · Tiket Berhasil Dibuat
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node GSWSs), 390x844 px.
 * Data: `getTicketDetail` tiket yang baru dibuat (`?no=`).
 */
export default function CM05TiketBerhasilDibuat({ detail: t }: { detail: TicketDetail }) {
  const tr = useTranslations("CM05");
  const L = useLabels();
  const isCR = t.typeSuggested === "CR" || t.classification === "CR";
  // Langkah berikutnya menurut jenis permintaan; CR pengganti langsung masuk analisis (PRD §11.5).
  const steps = [
    { label: tr("steps.received"), done: true },
    { label: tr("steps.reviewing"), done: t.status !== "NEW" },
    { label: isCR ? tr("steps.scope") : t.typeSuggested === "QUESTION" ? tr("steps.answered") : tr("steps.fixed"), done: false },
  ];
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* Success Body */}
      <div className="w-full flex-1 flex flex-col gap-[20px] pt-[40px] px-[24px] pb-[24px] justify-center items-center">
        {/* Success Icon */}
        <div className="size-[88px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
          <CircleCheckIcon className="size-[44px] shrink-0 text-success" />
        </div>
        <div className="text-[24px] text-ink font-bold whitespace-nowrap">{tr("title")}</div>
        {/* Ticket No */}
        <div className="w-fit h-fit shrink-0 flex py-[8px] px-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
          <div className="text-[16px] text-primary font-bold whitespace-nowrap">{t.number}</div>
        </div>
        <div className="w-full flex flex-col items-center gap-[4px] text-center">
          <div className="text-[14px] font-semibold leading-[20px] text-ink">{t.title}</div>
          <div className="text-[12px] text-ink-2">
            {t.module}
            {t.typeSuggested && ` · ${L.requestType(t.typeSuggested)}`}
            {t.replaces && ` · ${tr("replaces", { number: t.replaces })}`}
          </div>
        </div>
        <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal text-center">{tr("note")}</div>
        {/* Next Steps */}
        <Card as="div" className="h-fit shrink-0 gap-[12px] p-[16px] rounded-[14px]">
          {steps.map((s) => (
            <div key={s.label} className="w-fit h-fit shrink-0 flex gap-[10px] items-center">
              {s.done ? <CircleCheckIcon className="size-[16px] shrink-0 text-success" /> : <CircleDotIcon className="size-[16px] shrink-0 text-ink-3" />}
              <div className={`text-[13px] whitespace-nowrap ${s.done ? "text-ink font-semibold" : "text-ink-2 font-medium"}`}>{s.label}</div>
            </div>
          ))}
        </Card>
        <div className="w-full flex-1 flex items-start" />
        {/* Button Lihat Tiket */}
        <Button href={`/c-m07?no=${encodeURIComponent(t.number)}`} size="lg" className="w-full h-[52px] px-[24px] text-[16px]">
          {tr("viewTicket")}
        </Button>
        {/* Button Buat Tiket Lain */}
        <Button href="/c-m03" variant="secondary" size="lg" className="w-full">
          <PlusIcon className="size-[16px] shrink-0 text-ink" />
          {tr("createAnother")}
        </Button>
      </div>
    </div>
  );
}
