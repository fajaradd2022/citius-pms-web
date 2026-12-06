import Link from "next/link";
import { CalendarDaysIcon, CircleCheckIcon, DownloadIcon, LayersIcon, TimerIcon, WalletIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { MouSignActions } from "@/components/customer/MouSignActions";
import { BANNER_TONE, useMouText, type MouDetail, type MouExtras } from "@/components/customer/MouStatus";
import { useCustomerFmt, yearOf } from "@/components/customer/format";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * C-D05 · MoU – Tinjau & Tanda Tangan
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node XFbmR), 1440x1115 px.
 * Data: `getMou` + `mouExtras` (PRD §11.1–11.2). Tombol keputusan hanya untuk penandatangan yang berhak (`can.sign`).
 */
export default function CD05MoUTinjauTandaTangan({ mou: m, extras: x, showCredit }: { mou: MouDetail; extras: MouExtras; showCredit: boolean }) {
  const t = useTranslations("CD05");
  const M = useMouText();
  const f = useCustomerFmt();
  const banner = M.banner(m, x);
  const B = banner ? BANNER_TONE[banner.tone] : null;
  const pill = M.pill(m.status, m.can.sign);
  const BannerIcon = banner?.icon;
  const pdfHref = `/api/mous/${encodeURIComponent(m.number)}/pdf`;
  return (
    <>
      <DesktopTopbar
        breadcrumb={t("breadcrumb")}
        title={m.number}
        actions={
          <a href={pdfHref} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
            <DownloadIcon className="size-[14px] shrink-0" />
            {t("downloadPdf")}
          </a>
        }
      />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start">
        {banner && B && BannerIcon && (
          <div className={`w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[18px] items-center outline outline-offset-[-0.5px] rounded-[12px] max-w-full ${B.box}`}>
            <BannerIcon className={`size-[20px] shrink-0 ${B.icon}`} />
            <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
              <div className={`text-[14px] font-bold ${B.title}`}>{banner.title}</div>
              {banner.body && <div className={`text-[13px] font-normal ${B.body}`}>{banner.body}</div>}
            </div>
          </div>
        )}
        <div className="w-full h-fit shrink-0 flex gap-[24px] items-end max-w-full">
          <div className="flex-1 h-fit flex flex-col gap-[8px] items-start">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
              <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[4px] px-[10px] items-center rounded-full ${pill.pill}`}>
                <div className={`size-[6px] shrink-0 rounded-[50%] ${pill.dot}`} />
                <div className="text-[12px] font-semibold whitespace-nowrap">{pill.label}</div>
              </div>
              {m.revision > 0 && (
                <Badge tone="gray">{t("revision", { n: m.revision })}</Badge>
              )}
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.4px]">{M.title(m)}</div>
            <div className="text-[13px] text-ink-2 font-normal">
              {x.authorName ? t("authorBy", { name: x.authorName }) : t("authorTeam")}
              {m.sentAt ? ` · ${t("sentAt", { date: f.dateTime(m.sentAt) })}` : ""}
            </div>
          </div>
        </div>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <LayersIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("crCount")}</div>
            </div>
            <div className="text-[24px] text-ink font-bold whitespace-nowrap">{m.items.length}</div>
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{t("tickets", { count: m.items.length })}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("totalMandays")}</div>
            </div>
            <div className="text-[24px] text-ink font-bold whitespace-nowrap">{f.mandays(m.totalMandays)}</div>
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{m.items.map((i) => (i.mandays == null ? "?" : f.md(i.mandays))).join(" + ") || "—"}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <CalendarDaysIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("schedule")}</div>
            </div>
            <div className="text-[24px] text-ink font-bold whitespace-nowrap">{f.range(m.scheduleStart, m.scheduleEnd)}</div>
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">
              {yearOf(m.scheduleEnd)}
              {x.scheduleDays != null ? ` · ${t("workDays", { days: x.scheduleDays })}` : ""}
            </div>
          </Card>
          {showCredit && (
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center">
              <WalletIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("balanceAfter")}</div>
            </div>
            <div className="text-[24px] text-ink font-bold whitespace-nowrap">{f.mandays(m.credit.after)}</div>
            <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">{t("fromBalance", { value: f.mandays(m.credit.before) })}</div>
          </Card>
          )}
        </div>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <div data-table-scroll className="w-full overflow-x-auto">
            <div className="w-full min-w-[1136px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
              <div className="w-[120px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.ticket")}</div>
              </div>
              <div className="w-[260px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.titleModule")}</div>
              </div>
              <div className="flex-1 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.scope")}</div>
              </div>
              <div className="w-[220px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.outOfScope")}</div>
              </div>
              <div className="w-[90px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.mandays")}</div>
              </div>
              <div className="w-[150px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                <div className="text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap">{t("col.schedule")}</div>
              </div>
            </div>
            {m.items.map((i, idx) => (
              <div key={i.id} className={`w-full min-w-[1136px] min-h-[76.5px] shrink-0 flex items-stretch border-b border-line-2 -mb-[0.5px] ${idx % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
                <div className="w-[120px] shrink-0 flex gap-[6px] px-[12px] items-center">
                  <Link href={`/c-d04?no=${encodeURIComponent(i.ticketNumber)}`} className="text-[13px] leading-[18px] flex-1 text-primary font-semibold hover:underline">
                    {i.ticketNumber}
                  </Link>
                </div>
                <div className="w-[260px] shrink-0 flex flex-col gap-[2px] px-[12px] py-[10px] justify-center items-start">
                  <div className="text-[13px] leading-[17px] w-full text-ink font-medium">{i.title}</div>
                  <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">{i.module}</div>
                </div>
                <div className="flex-1 flex gap-[6px] px-[12px] py-[10px] items-center">
                  <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal whitespace-pre-wrap">{i.scope || "—"}</div>
                </div>
                <div className="w-[220px] shrink-0 flex gap-[6px] px-[12px] py-[10px] items-center">
                  <div className="text-[12px] leading-[17px] flex-1 text-ink-2 font-normal whitespace-pre-wrap">{i.outOfScope || "—"}</div>
                </div>
                <div className="w-[90px] shrink-0 flex gap-[6px] px-[12px] items-center">
                  <div className="text-[13px] leading-[18px] flex-1 text-ink font-bold">{i.mandays == null ? "—" : f.mandays(i.mandays)}</div>
                </div>
                <div className="w-[150px] shrink-0 flex flex-col gap-[2px] px-[12px] justify-center items-start">
                  <div className="text-[13px] leading-[17px] w-full text-ink font-medium">{f.range(i.scheduleStart, i.scheduleEnd, true)}</div>
                  {x.itemDays[i.id] != null && <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal">{t("workDays", { days: x.itemDays[i.id]! })}</div>}
                </div>
              </div>
            ))}
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] py-[14px] px-[12px] items-center bg-canvas flex-wrap">
            <div className="text-[14px] text-ink font-bold whitespace-nowrap">{t("total")}</div>
            <div className="flex-1 h-[1px] flex items-start" />
            <div className="text-[16px] text-ink font-bold whitespace-nowrap">{t("mandaysValue", { value: f.md(m.totalMandays) })}</div>
            <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">· {f.range(m.scheduleStart, m.scheduleEnd, true)}</div>
          </div>
        </Card>
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          {showCredit && (
          <Card as="div" className="flex-1 h-fit gap-[12px]">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("credit.title")}</div>
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("credit.current")}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{f.mandays(m.credit.before)}</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("credit.thisMou")}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">− {f.mandays(m.credit.total)}</div>
            </div>
            <div className="w-full h-[1px] shrink-0 bg-line" />
            <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
              <div className="text-[13px] text-ink-2 font-normal whitespace-nowrap">{t("credit.afterRelease")}</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap">{f.mandays(m.credit.after)}</div>
            </div>
            <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{t("credit.note")}</div>
          </Card>
          )}
          <Card as="div" className="flex-1 h-fit gap-[10px]">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("terms")}</div>
            {m.terms
              .split(/\n+/)
              .map((line) => line.replace(/^\s*(\d+[.)]|[-•])\s*/, "").trim())
              .filter(Boolean)
              .map((line, i) => (
                <div key={i} className="w-full h-fit shrink-0 flex gap-[10px] items-start">
                  <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
                  <div className="text-[13px] leading-[19px] flex-1 text-ink-2 font-normal">{line}</div>
                </div>
              ))}
            <div className="w-full h-fit shrink-0 flex gap-[10px] items-start">
              <CircleCheckIcon className="size-[16px] shrink-0 text-success" />
              <div className="text-[13px] leading-[19px] flex-1 text-ink-2 font-normal">{t("termsAudit")}</div>
            </div>
          </Card>
        </div>
      </div>
      {/* Sticky Action Bar - hanya untuk penandatangan yang berhak */}
      {m.can.sign && (
        <div className="sticky bottom-0 z-20 w-full h-[80.5px] shrink-0 flex gap-[12px] py-[16px] px-[32px] items-center bg-surface border-t border-line -mt-[0.5px] max-w-full">
          <div className="w-fit h-fit flex flex-col gap-[2px] items-start min-w-0">
            <div className="text-[14px] text-ink font-semibold">{t("decisionAll", { count: m.items.length })}</div>
            <div className="text-[12px] text-ink-2 font-normal">{t("rejectHint")}</div>
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          <MouSignActions mouId={m.id} number={m.number} total={m.totalMandays} crCount={m.items.length} />
        </div>
      )}
    </>
  );
}
