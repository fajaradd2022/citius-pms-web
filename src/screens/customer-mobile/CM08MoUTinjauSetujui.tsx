import Link from "next/link";
import { ArrowLeftIcon, DownloadIcon, InfoIcon } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { StatusBar } from "@/components/layout/StatusBar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MouSignActions } from "@/components/customer/MouSignActions";
import { BANNER_TONE, useMouText, type MouDetail, type MouExtras } from "@/components/customer/MouStatus";
import { useCustomerFmt } from "@/components/customer/format";
import { useTranslations } from "next-intl";

/**
 * C-M08 · MoU – Tinjau & Setujui
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node D7MjEI), 390x837 px.
 * Data & aksi sama dengan C-D05 (`getMou` + `mouExtras`, `signMouAction`).
 */
export default function CM08MoUTinjauSetujui({ mou: m, extras: x, showCredit }: { mou: MouDetail; extras: MouExtras; showCredit: boolean }) {
  const t = useTranslations("CM08");
  const tc = useTranslations("common");
  const M = useMouText();
  const f = useCustomerFmt();
  const pill = M.pill(m.status, m.can.sign);
  const banner = M.banner(m, x);
  const B = banner ? BANNER_TONE[banner.tone] : null;
  const BannerIcon = banner?.icon;
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      {/* App Header */}
      <div className="sticky top-[var(--statusbar-h)] z-20 bg-canvas/90 backdrop-blur-md w-full h-fit shrink-0 flex gap-[12px] pt-[8px] px-[16px] pb-[12px] items-center">
        {/* Icon Button arrow-left */}
        <BackButton aria-label={tc("back")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left">
          <ArrowLeftIcon className="size-[18px] shrink-0 text-ink" />
        </BackButton>
        {/* Header Text */}
        <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
          <div className="text-[18px] text-ink font-bold whitespace-nowrap">{m.number}</div>
          <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{pill.label}</div>
        </div>
        <a href={`/api/mous/${encodeURIComponent(m.number)}/pdf`} target="_blank" rel="noreferrer" aria-label={t("downloadPdf")} className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full">
          <DownloadIcon className="size-[18px] shrink-0 text-ink" />
        </a>
      </div>
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[14px] pt-[4px] px-[16px] pb-[24px] items-start">
        {/* MoU Summary */}
        <Card as="div" className="h-fit shrink-0 gap-[12px] p-[16px] rounded-[14px]">
          <div className={`w-fit h-fit shrink-0 flex gap-[6px] py-[4px] px-[10px] items-center rounded-full ${pill.pill}`}>
            <div className={`size-[6px] shrink-0 rounded-[50%] ${pill.dot}`} />
            <div className="text-[12px] font-semibold whitespace-nowrap">{pill.label}</div>
          </div>
          <div className="w-full h-fit shrink-0 flex justify-between items-end">
            <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-start">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("totalEstimate")}</div>
              <div className="text-[24px] text-ink font-bold whitespace-nowrap">{t("mandaysValue", { value: f.md(m.totalMandays) })}</div>
            </div>
            {showCredit && (
            <div className="w-fit shrink-0 h-fit flex flex-col gap-[2px] items-end">
              <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">{t("availableAfter")}</div>
              <div className={`text-[14px] font-bold whitespace-nowrap ${m.credit.after < 0 ? "text-danger-dark" : "text-success-dark"}`}>
                {f.md(m.credit.before)} → {f.mandays(m.credit.after)}
              </div>
            </div>
            )}
          </div>
          <div className="text-[12px] text-ink-2 font-normal">
            {t("scheduleLine", { range: f.range(m.scheduleStart, m.scheduleEnd, true) })}
            {x.scheduleDays != null ? ` · ${t("workDays", { days: x.scheduleDays })}` : ""}
          </div>
        </Card>
        {banner && B && BannerIcon && (
          <div className={`w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-start outline outline-offset-[-0.5px] rounded-[12px] ${B.box}`}>
            <BannerIcon className={`size-[16px] shrink-0 ${B.icon}`} />
            <div className="flex-1 flex flex-col gap-[2px]">
              <div className={`text-[12px] leading-[18px] font-bold ${B.title}`}>{banner.title}</div>
              {banner.body && <div className={`text-[12px] leading-[18px] ${B.body}`}>{banner.body}</div>}
            </div>
          </div>
        )}
        <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("crInMou", { count: m.items.length })}</div>
        {m.items.map((i) => (
          <Card as="div" key={i.id} className="h-fit shrink-0 gap-[6px] p-[14px]">
            <div className="w-full h-fit shrink-0 flex justify-between items-center">
              <div className="w-fit shrink-0 h-fit flex gap-[6px] items-center">
                <Link href={`/c-m07?no=${encodeURIComponent(i.ticketNumber)}`} className="text-[12px] text-ink-2 font-normal whitespace-nowrap">
                  {i.ticketNumber}
                </Link>
                <Badge tone="gray" size="sm" dot>
                  {i.module}
                </Badge>
              </div>
              <div className="text-[14px] text-ink font-bold whitespace-nowrap">{i.mandays == null ? "—" : f.mandays(i.mandays)}</div>
            </div>
            <div className="text-[14px] leading-[21px] w-full text-ink font-semibold">{i.title}</div>
            <details className="w-full group">
              <summary className="list-none cursor-pointer text-[12px] text-primary font-semibold whitespace-nowrap [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">{t("showScope")}</span>
                <span className="hidden group-open:inline">{t("hideScope")}</span>
              </summary>
              <div className="mt-[8px] flex flex-col gap-[8px] rounded-[10px] bg-canvas p-[10px]">
                <div className="flex flex-col gap-[2px]">
                  <div className="text-[11px] text-ink-2 font-bold">{t("scope")}</div>
                  <div className="text-[12px] leading-[18px] text-ink whitespace-pre-wrap">{i.scope || "—"}</div>
                </div>
                <div className="flex flex-col gap-[2px]">
                  <div className="text-[11px] text-ink-2 font-bold">{t("outOfScope")}</div>
                  <div className="text-[12px] leading-[18px] text-ink whitespace-pre-wrap">{i.outOfScope || "—"}</div>
                </div>
                <div className="flex flex-col gap-[2px]">
                  <div className="text-[11px] text-ink-2 font-bold">{t("schedule")}</div>
                  <div className="text-[12px] leading-[18px] text-ink">
                    {f.range(i.scheduleStart, i.scheduleEnd, true)}
                    {x.itemDays[i.id] != null ? ` · ${t("workDays", { days: x.itemDays[i.id]! })}` : ""}
                  </div>
                </div>
              </div>
            </details>
          </Card>
        ))}
        {/* Note */}
        {m.can.sign && (
          <div className="w-full h-fit shrink-0 flex gap-[10px] p-[12px] items-start bg-info-tint rounded-[12px]">
            <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
            <div className="text-[12px] leading-[18px] flex-1 text-info-dark font-normal">
              {t("signNote", { value: f.md(m.totalMandays) })}
            </div>
          </div>
        )}
      </div>
      {/* Action Bar - hanya untuk penandatangan yang berhak */}
      {m.can.sign && (
        <div className="mt-auto sticky bottom-0 z-20 w-full h-[140.5px] shrink-0 flex flex-col gap-[8px] pt-[12px] px-[16px] pb-[28px] items-start bg-surface border-t border-line -mt-[0.5px]">
          <MouSignActions mobile mouId={m.id} number={m.number} total={m.totalMandays} crCount={m.items.length} />
        </div>
      )}
    </div>
  );
}
