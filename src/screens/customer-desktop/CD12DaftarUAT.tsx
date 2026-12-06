import Link from "next/link";
import { useTranslations } from "next-intl";
import { CircleCheckIcon, CircleXIcon, ClipboardCheckIcon, InfoIcon, TimerIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { UatListTable, type UatRow } from "@/components/customer/UatListTable";
import { useCustomerFmt } from "@/components/customer/format";
import { Card } from "@/components/ui/card";

/**
 * C-D12 · Daftar UAT
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node F1PcG), 1440x823 px.
 * Data: `listTickets(status UAT)` + `uatInfo` (batas UAT) + `uatHistory` (keputusan UAT sebelumnya).
 */
export type UatTab = "pending" | "done" | "all";

export type CD12Props = {
  rows: UatRow[];
  total: number;
  page: number;
  size: number;
  pageCount: number;
  tab: UatTab;
  counts: { pending: number; done: number; all: number };
  stats: { pending: number; nearDue: number; okMonth: number; rejectedMonth: number; uatDays: number };
};

const TABS: UatTab[] = ["pending", "done", "all"];

export default function CD12DaftarUAT(p: CD12Props) {
  const t = useTranslations("CD12");
  const tt = useTranslations("table");
  const f = useCustomerFmt();
  const from = p.total === 0 ? 0 : (p.page - 1) * p.size + 1;
  const to = Math.min(p.page * p.size, p.total);
  return (
    <>
      <DesktopTopbar title={t("title")} subtitle={t("subtitle")} />
      {/* Content */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] p-[32px] items-start max-w-full">
        <div className="w-full h-fit shrink-0 flex gap-[16px] items-start flex-wrap">
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <ClipboardCheckIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("stat.pending")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{p.stats.pending}</div>
            <div className={`text-[12px] font-medium whitespace-nowrap ${p.stats.nearDue ? "text-warning-dark" : "text-ink-2"}`}>{p.stats.nearDue ? t("stat.nearDue", { count: p.stats.nearDue }) : t("stat.noUrgent")}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleCheckIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("stat.okMonth")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{p.stats.okMonth}</div>
            <div className="text-[12px] text-success font-medium whitespace-nowrap">{t("stat.toRelease")}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <CircleXIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("stat.rejected")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{p.stats.rejectedMonth}</div>
            <div className="text-[12px] text-danger-dark font-medium whitespace-nowrap">{t("stat.backToDev")}</div>
          </Card>
          <Card as="div" className="flex-1 h-fit gap-[8px] p-[18px]">
            <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
              <TimerIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">{t("stat.uatLimit")}</div>
            </div>
            <div className="text-[26px] text-ink font-bold tracking-[-0.5px] whitespace-nowrap">{t("stat.uatDays", { days: f.md(p.stats.uatDays) })}</div>
            <div className="text-[12px] text-ink-2 font-medium whitespace-nowrap">{t("stat.autoOk")}</div>
          </Card>
        </div>
        <nav aria-label={t("filterLabel")} className="w-full h-fit shrink-0 flex gap-[8px] items-start">
          {TABS.map((key) => {
            const on = key === p.tab;
            return (
              <Link
                key={key}
                href={key === "pending" ? "/c-d12" : `/c-d12?tab=${key}`}
                aria-current={on ? "page" : undefined}
                className={`w-fit shrink-0 h-fit flex gap-[6px] py-[8px] px-[14px] items-center outline outline-offset-[-0.5px] rounded-full text-left ${on ? "bg-primary-tint outline-primary" : "bg-surface outline-line hover:bg-canvas"}`}
              >
                <div className={`text-[13px] font-medium whitespace-nowrap ${on ? "text-primary-hover" : "text-ink"}`}>{key === "all" ? t(`tabs.${key}`) : `${t(`tabs.${key}`)} · ${p.counts[key]}`}</div>
              </Link>
            );
          })}
        </nav>
        <Card as="div" padded={false} className="h-fit shrink-0">
          <UatListTable rows={p.rows} total={p.total} />
          <TablePagination urlState summary={tt("summary", { from, to, total: p.total })} pageCount={p.pageCount} />
        </Card>
        <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center max-w-full">
          <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
          <div className="text-[12px] text-ink-3 font-normal">{t("hint")}</div>
        </div>
      </div>
    </>
  );
}
